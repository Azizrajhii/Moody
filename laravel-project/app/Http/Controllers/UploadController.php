<?php

namespace App\Http\Controllers;

use App\Models\Artist;
use App\Models\Song;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    /**
     * Get/set nickname (artist name).
     * POST /api/upload/nickname
     */
    public function nickname(Request $request)
    {
        $user   = $request->user();
        $artist = Artist::where('user_id', $user->id)->first();

        if (!$artist) {
            return response()->json(['result' => 'failure', 'message' => 'Artist not found']);
        }

        return response()->json([
            'result'   => 'success',
            'nickname' => $artist->nickname ?? $artist->name,
            'artist'   => $artist,
        ]);
    }

    /**
     * Upload a song file (audio + cover).
     * POST /api/upload/song
     */
    public function uploadSong(Request $request)
    {
        $request->validate([
            'song'  => 'required|file|mimes:mp3,wav,ogg,flac',
            'cover' => 'nullable|file|image',
        ]);

        $songPath  = $request->file('song')->store('songs', 'public');
        $coverPath = null;

        if ($request->hasFile('cover')) {
            $coverPath = $request->file('cover')->store('covers', 'public');
        }

        return response()->json([
            'result' => 'success',
            'url'    => Storage::disk('public')->url($songPath),
            'cover'  => $coverPath ? Storage::disk('public')->url($coverPath) : null,
            'path'   => $songPath,
            'cover_path' => $coverPath,
        ]);
    }

    /**
     * Save song metadata after upload.
     * POST /api/upload/forms
     */
    public function uploadSongsForms(Request $request)
    {
        $request->validate([
            'title'      => 'required|string|max:255',
            'path'       => 'required|string',
            'cover_path' => 'nullable|string',
            'mood'       => 'nullable|string',
            'category'   => 'nullable|string',
            'activity'   => 'nullable|string',
            'tempo'      => 'nullable|string',
        ]);

        $user   = $request->user();
        $artist = Artist::where('user_id', $user->id)->first();

        if (!$artist) {
            return response()->json(['result' => 'failure', 'message' => 'You are not an artist']);
        }

        $song = Song::create([
            'title'      => $request->title,
            'artist_id'  => $artist->id,
            'path'       => $request->path,
            'cover_path' => $request->cover_path,
            'mood'       => $request->mood,
            'category'   => $request->category,
            'activity'   => $request->activity,
            'tempo'      => $request->tempo,
        ]);

        return response()->json(['result' => 'success', 'song' => $song->load('artist')]);
    }

    /**
     * Update user profile picture.
     * POST /api/upload/profile-picture
     */
    public function updateProfilePic(Request $request)
    {
        $request->validate([
            'image' => 'required|file|image|max:5120',
        ]);

        $user = $request->user();

        // Delete old image if exists
        if ($user->profile_image) {
            Storage::disk('public')->delete($user->profile_image);
        }

        $path = $request->file('image')->store('profiles', 'public');
        $user->update(['profile_image' => $path]);

        return response()->json([
            'result'        => 'success',
            'profile_image' => Storage::disk('public')->url($path),
            'user'          => $user,
        ]);
    }
}
