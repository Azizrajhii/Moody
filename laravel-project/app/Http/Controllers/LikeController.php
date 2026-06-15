<?php

namespace App\Http\Controllers;

use App\Models\Song;
use Illuminate\Http\Request;

class LikeController extends Controller
{
    /**
     * Toggle like on a song.
     * POST /api/like  body: { song_id }
     */
    public function toggle(Request $request)
    {
        $request->validate(['song_id' => 'required|exists:songs,id']);

        $user = $request->user();
        $songId = $request->song_id;

        if ($user->likes()->where('song_id', $songId)->exists()) {
            $user->likes()->detach($songId);
            Song::where('id', $songId)->decrement('likes_count');
            return response()->json(['result' => 'success', 'liked' => false]);
        }

        $user->likes()->attach($songId);
        Song::where('id', $songId)->increment('likes_count');
        return response()->json(['result' => 'success', 'liked' => true]);
    }

    /**
     * Check like status for a song.
     * POST /api/like/status  body: { song_id }
     */
    public function status(Request $request)
    {
        $request->validate(['song_id' => 'required|exists:songs,id']);

        $liked = $request->user()->likes()->where('song_id', $request->song_id)->exists();

        return response()->json(['result' => 'success', 'liked' => $liked]);
    }

    /**
     * Get all liked songs of the current user.
     * POST /api/likes
     */
    public function likedPage(Request $request)
    {
        $songs = $request->user()->likes()->with('artist')->get();

        return response()->json(['result' => 'success', 'songs' => $songs]);
    }
}
