<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Artist;
use App\Models\Song;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin and regular users
        $admin = User::create(["name" => "Admin", "email" => "admin@example.com", "password" => bcrypt('password'), "is_admin" => true]);
        $user = User::create(["name" => "Demo User", "email" => "demo@example.com", "password" => bcrypt('password')]);

        // Create artists
        $artist1 = Artist::create(['name' => 'The Moody Blues', 'bio' => 'Classic band sample']);
        $artist2 = Artist::create(['name' => 'Indie Star', 'bio' => 'Indie artist sample']);

        // Create songs
        $song1 = Song::create(['title' => 'Dreamscape', 'artist_id' => $artist1->id, 'path' => 'songs/sample1.mp3', 'cover_path' => 'covers/sample1.jpg']);
        $song2 = Song::create(['title' => 'Morning Light', 'artist_id' => $artist2->id, 'path' => 'songs/sample2.mp3']);

        // Likes
        $user->likes()->attach($song1->id);

        // Follows
        $user->follows()->attach($artist1->id);

        // Admin owns a song
        $song3 = Song::create(['title' => 'Admin Track', 'artist_id' => $artist1->id, 'path' => 'songs/admin.mp3']);

        $this->call(DemoMusicSeeder::class);

        $this->command->info('Seeded: users, artists, songs, likes, follows');
    }
}
