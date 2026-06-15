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
        $query = Song::with('artist');

        if ($request->filled('mood')) {
            $query->where('mood', $request->mood);
        }
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }
        if ($request->filled('activity')) {
            $query->where('activity', $request->activity);
        }
        if ($request->filled('tempo')) {
            $query->where('tempo', $request->tempo);
        }

        $songs = $query->inRandomOrder()->take(20)->get();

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
