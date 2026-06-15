<?php

namespace App\Http\Controllers;

use App\Models\Artist;
use Illuminate\Http\Request;

class ArtistController extends Controller
{
    /**
     * List all artists.
     * GET /api/artists
     */
    public function index()
    {
        return Artist::withCount(['songs', 'followers'])->get();
    }

    /**
     * Check if authenticated user is an artist.
     * POST /api/artist/check
     */
    public function check(Request $request)
    {
        $user   = $request->user();
        $artist = Artist::where('user_id', $user->id)->first();

        return response()->json([
            'result'   => $artist ? 'success' : 'failure',
            'is_artist' => (bool) $artist,
            'artist'   => $artist,
        ]);
    }

    /**
     * Register authenticated user as an artist.
     * POST /api/artist/add  body: { nickname }
     */
    public function addArtiste(Request $request)
    {
        $request->validate(['nickname' => 'required|string|max:255|unique:artists,nickname']);

        $user = $request->user();

        if (Artist::where('user_id', $user->id)->exists()) {
            return response()->json(['result' => 'failure', 'message' => 'Already an artist']);
        }

        $artist = Artist::create([
            'name'    => $user->name,
            'nickname' => $request->nickname,
            'user_id' => $user->id,
        ]);

        return response()->json(['result' => 'success', 'artist' => $artist]);
    }

    /**
     * Get artist by ID with songs.
     * GET /api/artists/{id}
     */
    public function show(Artist $artist)
    {
        return $artist->load(['songs', 'followers']);
    }

    /**
     * Update artist info.
     */
    public function update(Request $request, Artist $artist)
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'bio'  => 'nullable|string',
        ]);
        $artist->update($data);
        return $artist;
    }

    /**
     * Delete artist.
     */
    public function destroy(Artist $artist)
    {
        $artist->delete();
        return response()->json(null, 204);
    }
}
