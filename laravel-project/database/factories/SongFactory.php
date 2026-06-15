<?php

namespace Database\Factories;

use App\Models\Artist;
use App\Models\Song;
use Illuminate\Database\Eloquent\Factories\Factory;

class SongFactory extends Factory
{
    protected $model = Song::class;

    public function definition(): array
    {
        return [
            'title' => fake()->sentence(3),
            'artist_id' => Artist::factory(),
            'path' => 'songs/' . fake()->uuid() . '.mp3',
            'cover_path' => 'covers/' . fake()->uuid() . '.jpg',
            'duration' => fake()->numberBetween(60, 300),
            'mood' => fake()->word(),
            'category' => fake()->word(),
            'activity' => fake()->word(),
            'tempo' => fake()->randomElement(['slow', 'medium', 'fast']),
            'likes_count' => fake()->numberBetween(0, 100),
        ];
    }
}
