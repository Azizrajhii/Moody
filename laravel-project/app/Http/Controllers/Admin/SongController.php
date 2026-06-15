<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Song;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SongController extends Controller
{
    /**
     * List all songs with artist info.
     * POST /api/admin/songs
     */
    public function index(Request $request)
    {
        $songs = Song::with('artist')
            ->latest()
            ->get();

        return response()->json(['result' => 'success', 'songs' => $songs]);
    }

    /**
     * Delete a song.
     * POST /api/admin/songs/delete
     */
    public function destroy(Request $request)
    {
        $request->validate(['id' => 'required|exists:songs,id']);

        $song = Song::findOrFail($request->id);

        // Remove files from storage
        if ($song->path) {
            Storage::disk('public')->delete($song->path);
        }
        if ($song->cover_path) {
            Storage::disk('public')->delete($song->cover_path);
        }

        $song->delete();

        return response()->json(['result' => 'success', 'message' => 'Song deleted']);
    }

    /**
     * Update song title.
     * POST /api/admin/songs/update-name
     */
    public function updateName(Request $request)
    {
        $request->validate([
            'id'    => 'required|exists:songs,id',
            'title' => 'required|string|max:255',
        ]);

        $song = Song::findOrFail($request->id);
        $song->update(['title' => $request->title]);

        return response()->json(['result' => 'success', 'song' => $song->load('artist')]);
    }
}
