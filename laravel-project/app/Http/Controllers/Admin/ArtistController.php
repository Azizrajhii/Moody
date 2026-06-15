<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Artist;
use Illuminate\Http\Request;

class ArtistController extends Controller
{
    /**
     * List all artists with their songs count and followers count.
     * POST /api/admin/artists
     */
    public function index(Request $request)
    {
        $artists = Artist::withCount(['songs', 'followers'])
            ->latest()
            ->get();

        return response()->json(['result' => 'success', 'artists' => $artists]);
    }

    /**
     * Delete an artist and their songs.
     * POST /api/admin/artists/delete
     */
    public function destroy(Request $request)
    {
        $request->validate(['id' => 'required|exists:artists,id']);

        $artist = Artist::findOrFail($request->id);
        $artist->delete();

        return response()->json(['result' => 'success', 'message' => 'Artist deleted']);
    }
}
