<?php

namespace App\Http\Controllers;

use App\Models\PasswordResetCode;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class PasswordResetController extends Controller
{
    /**
     * Send reset code to email.
     * POST /api/forgot-password
     */
    public function sendCode(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();
        if (!$user) {
            return response()->json(['result' => 'failure', 'message' => 'Email not found'], 404);
        }

        // Delete existing codes
        PasswordResetCode::where('email', $request->email)->delete();

        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        PasswordResetCode::create([
            'email'      => $request->email,
            'code'       => $code,
            'expires_at' => now()->addMinutes(15),
        ]);

        // Log the code (replace with Mail::send in production)
        \Log::info("Password reset code for {$request->email}: {$code}");

        return response()->json([
            'result'  => 'success',
            'message' => 'Reset code sent to your email',
            // Remove in production:
            'code'    => $code,
        ]);
    }

    /**
     * Verify the reset code.
     * POST /api/code
     */
    public function verifyCode(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'code'  => 'required|string',
        ]);

        $record = PasswordResetCode::where('email', $request->email)
            ->where('code', $request->code)
            ->where('expires_at', '>', now())
            ->first();

        if (!$record) {
            return response()->json(['result' => 'failure', 'message' => 'Invalid or expired code'], 422);
        }

        return response()->json(['result' => 'success', 'message' => 'Code verified']);
    }

    /**
     * Reset the password.
     * POST /api/reset-password
     */
    public function reset(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'code'     => 'required|string',
            'password' => 'required|string|min:6',
        ]);

        $record = PasswordResetCode::where('email', $request->email)
            ->where('code', $request->code)
            ->where('expires_at', '>', now())
            ->first();

        if (!$record) {
            return response()->json(['result' => 'failure', 'message' => 'Invalid or expired code'], 422);
        }

        $user = User::where('email', $request->email)->first();
        if (!$user) {
            return response()->json(['result' => 'failure', 'message' => 'User not found'], 404);
        }

        $user->update(['password' => Hash::make($request->password)]);

        // Delete used code
        $record->delete();

        // Revoke all tokens
        $user->tokens()->delete();

        return response()->json(['result' => 'success', 'message' => 'Password reset successfully']);
    }
}
