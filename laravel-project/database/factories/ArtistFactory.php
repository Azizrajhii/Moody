<?php

namespace Database\Factories;

use App\Models\Artist;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ArtistFactory extends Factory
{
    protected $model = Artist::class;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'nickname' => fake()->userName(),
            'bio' => fake()->sentence(),
            'user_id' => User::factory(),
        ];
    }
}
