<?php

namespace App\Http\Controllers;

use App\Models\Artist;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    /**
     * Toggle follow on an artist.
     * POST /api/follow  body: { artist_id }
     */
    public function toggle(Request $request)
    {
        $request->validate(['artist_id' => 'required|exists:artists,id']);

        $user     = $request->user();
        $artistId = $request->artist_id;

        if ($user->follows()->where('artist_id', $artistId)->exists()) {
            $user->follows()->detach($artistId);
            return response()->json(['result' => 'success', 'following' => false]);
        }

        $user->follows()->attach($artistId);
        return response()->json(['result' => 'success', 'following' => true]);
    }

    /**
     * Get followers of an artist.
     * POST /api/follow/followers  body: { artist_id }
     */
    public function followers(Request $request)
    {
        $request->validate(['artist_id' => 'required|exists:artists,id']);
        $artist = Artist::findOrFail($request->artist_id);
        return response()->json([
            'result'    => 'success',
            'followers' => $artist->followers()->count(),
        ]);
    }

    /**
     * Check if user follows an artist.
     * POST /api/follow/status  body: { artist_id }
     */
    public function status(Request $request)
    {
        $request->validate(['artist_id' => 'required|exists:artists,id']);
        $following = $request->user()->follows()->where('artist_id', $request->artist_id)->exists();
        return response()->json([
            'result'    => 'success',
            'following' => $following,
        ]);
    }
}
