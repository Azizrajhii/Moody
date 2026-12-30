<?php

namespace Tests\Feature;

use App\Models\Song;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class RecommendationIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_recommendations_use_remote_recommender_when_configured(): void
    {
        $user = User::factory()->create();
        $songA = Song::factory()->create(['likes_count' => 10]);
        $songB = Song::factory()->create(['likes_count' => 20]);

        $user->likes()->attach($songA->id);

        config([
            'services.recommender.url' => 'http://localhost:9000',
            'services.recommender.key' => 'change_this_to_a_secret',
        ]);

        Http::fake([
            'http://localhost:9000/recommendations/*' => Http::response([
                'user_id' => $user->id,
                'recommendations' => [$songB->id],
            ], 200),
        ]);

        $response = $this->getJson("/api/recommendations/{$user->id}");

        $response->assertStatus(200);
        $response->assertJson([
            'result' => 'success',
            'source' => 'recommender',
        ]);
        $this->assertCount(1, $response->json('songs'));
        $this->assertEquals($songB->id, $response->json('songs.0.id'));
    }

    public function test_recommendations_fall_back_to_local_when_remote_recommender_is_unavailable(): void
    {
        $user = User::factory()->create();
        $songA = Song::factory()->create(['likes_count' => 10]);
        $songB = Song::factory()->create(['likes_count' => 20]);

        $user->likes()->attach($songA->id);

        config([
            'services.recommender.url' => 'http://localhost:9000',
            'services.recommender.key' => 'change_this_to_a_secret',
        ]);

        Http::fake([
            '*' => Http::response(null, 500),
        ]);

        $response = $this->getJson("/api/recommendations/{$user->id}");

        $response->assertStatus(200);
        $response->assertJson([
            'result' => 'success',
            'source' => 'local',
        ]);
        $this->assertCount(1, $response->json('songs'));
        $this->assertEquals($songB->id, $response->json('songs.0.id'));
    }
}
