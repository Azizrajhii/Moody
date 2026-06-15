<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next)
    {
        // Authenticate via Sanctum token
        $token = $request->bearerToken();
        if (!$token) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $accessToken = PersonalAccessToken::findToken($token);
        if (!$accessToken) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $user = $accessToken->tokenable;
        if (!$user || !$user->is_admin) {
            return response()->json(['message' => 'Forbidden – Admin only'], 403);
        }

        // Bind user to request so controllers can use $request->user()
        auth()->setUser($user);

        return $next($request);
    }
}
