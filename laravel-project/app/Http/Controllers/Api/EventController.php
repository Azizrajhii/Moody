<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Play;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EventController extends Controller
{
    /**
     * Record a play event.
     * POST /api/events/play
     */
    public function play(Request $request)
    {
        $data = $request->validate([
            'user_id' => 'nullable|exists:users,id',
            'song_id' => 'required|exists:songs,id',
            'duration' => 'nullable|integer|min:0',
            'completed' => 'nullable|boolean',
            'device' => 'nullable|string|max:255',
        ]);

        $play = Play::create([
            'user_id' => $data['user_id'] ?? null,
            'song_id' => $data['song_id'],
            'duration' => $data['duration'] ?? null,
            'completed' => $data['completed'] ?? false,
            'device' => $data['device'] ?? null,
        ]);

        // Forward event to external recommender microservice if configured
        $recommender = config('services.recommender.url') ?? env('RECOMMENDER_URL');
        if ($recommender) {
            try {
                $apiKey = env('RECOMMENDER_API_KEY') ?? config('services.recommender.key');
                $client = Http::withHeaders([]);
                if ($apiKey) {
                    $client = $client->withHeaders(['X-API-KEY' => $apiKey]);
                }

                $client->post(rtrim($recommender, '/') . '/ingest', [
                    'user_id' => $play->user_id,
                    'song_id' => $play->song_id,
                    'duration' => $play->duration,
                    'completed' => (bool) $play->completed,
                    'device' => $play->device,
                ]);
            } catch (\Exception $e) {
                Log::warning('Failed to forward play event to recommender: ' . $e->getMessage());
            }
        }

        return response()->json(['result' => 'success', 'play' => $play], 201);
    }
}
