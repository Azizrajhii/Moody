<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Song;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RecommendationController extends Controller
{
    /**
     * Simple personalized recommendations endpoint.
     * GET /api/recommendations/{user?}
     */
    public function forUser(Request $request, $userId = null)
    {
        $recommenderUrl = config('services.recommender.url') ?? env('RECOMMENDER_URL');
        $apiKey = config('services.recommender.key') ?? env('RECOMMENDER_API_KEY');

        if ($recommenderUrl && $userId) {
            try {
                $client = Http::timeout(5);
                if ($apiKey) {
                    $client = $client->withHeaders(['X-API-KEY' => $apiKey]);
                }

                $response = $client->get(rtrim($recommenderUrl, '/') . "/recommendations/{$userId}", [
                    'n' => 20,
                ]);

                if ($response->successful()) {
                    $payload = $response->json();
                    $recommendations = $payload['recommendations'] ?? $payload['recommender']['recommendations'] ?? [];

                    if (is_array($recommendations) && count($recommendations) > 0) {
                        $songIds = array_filter($recommendations, fn($value) => is_numeric($value));
                        if (!empty($songIds)) {
                            $songs = Song::with('artist')->whereIn('id', $songIds)->get()->keyBy('id');
                            $ordered = [];
                            foreach ($songIds as $id) {
                                if ($songs->has((int) $id)) {
                                    $ordered[] = $songs->get((int) $id);
                                }
                            }

                            return response()->json([
                                'result' => 'success',
                                'source' => 'recommender',
                                'songs' => $ordered,
                            ]);
                        }
                    }

                    return response()->json([
                        'result' => 'success',
                        'source' => 'recommender',
                        'recommender' => $payload,
                    ]);
                }

                Log::warning('Recommender API failed: ' . $response->status() . ' ' . $response->body());
            } catch (\Exception $e) {
                Log::warning('Recommender API exception: ' . $e->getMessage());
            }
        }

        $query = Song::with('artist')->orderByDesc('likes_count');

        if ($userId) {
            $user = User::find($userId);
            if ($user) {
                $liked = $user->likes()->pluck('song_id')->toArray();
                if (!empty($liked)) {
                    $query->whereNotIn('id', $liked);
                }
            }
        }

        $songs = $query->take(20)->get();

        return response()->json(['result' => 'success', 'source' => 'local', 'songs' => $songs]);
    }
}
