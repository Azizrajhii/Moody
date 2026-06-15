<?php

namespace App\Http\Controllers;

use App\Models\Song;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SongController extends Controller
{
    public function index()
    {
        return Song::with('artist')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'artist_id' => 'required|exists:artists,id',
            'file' => 'required|file',
            'cover' => 'sometimes|file|image',
        ]);

        $path = $request->file('file')->store('songs', 'public');
        $coverPath = $request->hasFile('cover') ? $request->file('cover')->store('covers', 'public') : null;

        $song = Song::create([
            'title' => $data['title'],
            'artist_id' => $data['artist_id'],
            'path' => $path,
            'cover_path' => $coverPath,
        ]);

        return response()->json($song, 201);
    }

    public function show(Song $song)
    {
        return $song->load('artist');
    }

    public function update(Request $request, Song $song)
    {
        $data = $request->validate(['title' => 'sometimes|string|max:255']);
        $song->update($data);
        return $song;
    }

    public function destroy(Song $song)
    {
        // remove files
        Storage::disk('public')->delete($song->path);
        if ($song->cover_path) {
            Storage::disk('public')->delete($song->cover_path);
        }
        $song->delete();
        return response()->json(null, 204);
    }
}
