<?php

namespace Database\Seeders;

use App\Models\Artist;
use App\Models\Song;
use Illuminate\Database\Seeder;

/**
 * Playable demo catalogue: NoCopyrightSounds tracks shipped with the Angular
 * build (assets/music). Safe to run on every boot — it only upserts.
 */
class DemoMusicSeeder extends Seeder
{
    public function run(): void
    {
        $tracks = [
            ['Heroes Tonight', 'Janji', 'Janji.mp3', 'ncs-janji.jpg', 208, 'HAPPY', 'POP', 'DANCING', 'FAST', 42],
            ['On & On', 'Cartoon', 'Cartoon.mp3', 'ncs-cartoon.jpg', 208, 'NOSTALGIC', 'POP', 'CHILLING', 'MODERATE', 37],
            ['Force', 'Alan Walker', 'force.mp3', 'ncs-force.jpg', 241, 'MOTIVATED', 'ROCK', 'TRAINING', 'FAST', 31],
            ['Hope', 'Tobu', 'hope.mp3', 'ncs-hope.jpg', 285, 'CALM', 'CLASSIC', 'STUDYING', 'SLOW', 25],
        ];

        $keep = [];
        foreach ($tracks as [$title, $artistName, $file, $cover, $duration, $mood, $category, $activity, $tempo, $likes]) {
            $artist = Artist::firstOrCreate(['name' => $artistName], ['bio' => 'NoCopyrightSounds artist']);
            $song = Song::updateOrCreate(['title' => $title, 'artist_id' => $artist->id], [
                'path' => "assets/music/$file",
                'cover_path' => "assets/img/$cover",
                'duration' => $duration,
                'mood' => $mood, 'category' => $category, 'activity' => $activity, 'tempo' => $tempo,
                'likes_count' => $likes,
            ]);
            $keep[] = $song->id;
        }

        // The first sample rows pointed at audio files that were never uploaded:
        // drop them so the playlist only offers tracks that actually play.
        Song::whereIn('path', ['songs/sample1.mp3', 'songs/sample2.mp3', 'songs/admin.mp3'])
            ->whereNotIn('id', $keep)->delete();
    }
}
