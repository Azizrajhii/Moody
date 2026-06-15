<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    /**
     * Register a new user.
     * POST /api/register
     */
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
        ]);

        $user  = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'result' => 'success',
            'user'   => $this->formatUser($user),
            'token'  => $token,
        ], 201);
    }

    /**
     * Login.
     * POST /api/login
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'nullable|string',
            'username' => 'nullable|string',
            'password' => 'required|string',
        ]);

        $login = trim($data['email'] ?? $data['username'] ?? '');
        if ($login === '') {
            return response()->json([
                'result'  => 'failure',
                'message' => 'Email or username is required',
                'errors'  => ['email' => ['Email or username is required']],
            ], 422);
        }

        $user = User::where('email', $login)
            ->orWhere('name', $login)
            ->orWhere('nickname', $login)
            ->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['result' => 'failure', 'message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'result' => 'success',
            'user'   => $this->formatUser($user),
            'token'  => $token,
        ]);
    }

    /**
     * Logout.
     * POST /api/logout
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['result' => 'success', 'message' => 'Logged out']);
    }

    /**
     * Get authenticated user.
     * GET /api/user
     */
    public function user(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'result' => 'success',
            'user'   => $this->formatUser($user),
        ]);
    }

    /**
     * Format user response with profile image URL.
     */
    private function formatUser(User $user): array
    {
        return [
            'id'            => $user->id,
            'name'          => $user->name,
            'email'         => $user->email,
            'nickname'      => $user->nickname,
            'is_admin'      => (bool) $user->is_admin,
            'profile_image' => $user->profile_image
                ? Storage::disk('public')->url($user->profile_image)
                : null,
        ];
    }
}
