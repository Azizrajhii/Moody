<?php

namespace App\Http\Controllers;

use App\Models\Artist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    /**
     * Get the authenticated user's profile with their songs.
     * POST /api/profile
     */
    public function show(Request $request)
    {
        $user   = $request->user();
        $artist = Artist::where('user_id', $user->id)->first();
        $songs  = $artist
            ? $artist->songs()->with('artist')->get()
            : collect();

        $profileImage = $user->profile_image
            ? Storage::disk('public')->url($user->profile_image)
            : null;

        return response()->json([
            'result' => 'success',
            'data'   => [
                'id'            => $user->id,
                'username'      => $user->nickname ?? $user->name,
                'name'          => $user->name,
                'email'         => $user->email,
                'nickname'      => $user->nickname,
                'pdp'           => $profileImage,
                'profile_image' => $profileImage,
                'nb_A'          => $user->follows()->count(),
                'nb_S'          => $songs->count(),
                'is_admin'      => (bool) $user->is_admin,
                'songs'         => $songs,
            ],
        ]);
    }

    /**
     * Get artists followed by the authenticated user.
     * POST /api/profile/followers
     */
    public function followers(Request $request)
    {
        $user = $request->user();

        $artists = $user->follows()->get()->map(fn (Artist $artist) => [
            'id'       => $artist->id,
            'nickname' => $artist->nickname ?? $artist->name,
            'name'     => $artist->name,
            'pdp'      => null,
        ]);

        return response()->json([
            'result'  => 'success',
            'artists' => $artists,
        ]);
    }

    /**
     * Update user profile (name, nickname, profile image).
     * POST /api/profile/update
     */
    public function update(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'name'          => 'sometimes|string|max:255',
            'nickname'      => 'sometimes|string|max:255',
            'profile_image' => 'sometimes|file|image|max:5120',
        ]);

        if ($request->hasFile('profile_image')) {
            if ($user->profile_image) {
                Storage::disk('public')->delete($user->profile_image);
            }
            $path = $request->file('profile_image')->store('profiles', 'public');
            $data['profile_image'] = $path;
        }

        $user->update($data);

        return response()->json([
            'result' => 'success',
            'user'   => $user,
        ]);
    }
}
