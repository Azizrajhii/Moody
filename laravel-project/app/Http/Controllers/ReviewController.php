<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Song;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * Get reviews for a song.
     * GET /api/reviews?song_id=X
     */
    public function index(Request $request)
    {
        $request->validate(['song_id' => 'nullable|exists:songs,id']);

        $query = Review::with('user:id,name,profile_image');
        if ($request->has('song_id')) {
            $query->where('song_id', $request->song_id);
        } else {
            $query->whereNull('song_id');
        }

        $reviews = $query->latest()->get();

        return response()->json(['result' => 'success', 'reviews' => $reviews]);
    }

    /**
     * Add or update a review.
     * POST /api/reviews
     */
    public function store(Request $request)
    {
        $request->validate([
            'song_id' => 'nullable|exists:songs,id',
            'rating'  => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $songId = $request->song_id;

        $review = Review::updateOrCreate(
            ['user_id' => $request->user()->id, 'song_id' => $songId],
            ['rating' => $request->rating, 'comment' => $request->comment]
        );

        return response()->json([
            'result' => 'success',
            'review' => $review->load('user:id,name,profile_image'),
        ]);
    }

    /**
     * Delete a review.
     * DELETE /api/reviews/{id}
     */
    public function destroy(Request $request, Review $review)
    {
        if ($review->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $review->delete();
        return response()->json(['result' => 'success']);
    }
}
