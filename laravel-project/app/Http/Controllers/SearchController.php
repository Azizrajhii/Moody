<?php

namespace App\Http\Controllers;

use App\Models\Song;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    /**
     * Generate a playlist based on mood, category, activity, tempo.
     * POST /api/generate
     */
    public function generate(Request $request)
    {
        // Rank every song by how many of the picked filters it matches, so the
        // playlist is never empty: exact matches first, then the closest ones.
        $filters = array_filter($request->only(['mood', 'category', 'activity', 'tempo']));
        $score = function (Song $song) use ($filters) {
            $n = 0;
            foreach ($filters as $field => $value) {
                if (strcasecmp((string) $song->$field, (string) $value) === 0) $n++;
            }
            return $n;
        };

        $songs = Song::with('artist')->get()->shuffle()
            ->sortByDesc($score)
            ->take(20)
            ->values();

        return response()->json([
            'result'  => 'success',
            'songs'   => $songs,
            'count'   => $songs->count(),
        ]);
    }

    /**
     * Get trending songs (most liked).
     * GET /api/trending
     */
    public function trending()
    {
        $songs = Song::with('artist')
            ->orderByDesc('likes_count')
            ->take(20)
            ->get();

        return response()->json([
            'result' => 'success',
            'songs'  => $songs,
        ]);
    }
}
