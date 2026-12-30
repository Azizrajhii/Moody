<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ArtistController;
use App\Http\Controllers\SongController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\FollowController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\Admin\ArtistController as AdminArtistController;
use App\Http\Controllers\Admin\SongController as AdminSongController;
use App\Http\Controllers\Admin\UserController as AdminUserController;

// ─── Public routes ───────────────────────────────────────────────────────────
Route::post('register', [AuthController::class, 'register']);
Route::post('login',    [AuthController::class, 'login']);

// Password reset (public)
Route::post('forgot-password',  [PasswordResetController::class, 'sendCode']);
Route::post('code',             [PasswordResetController::class, 'verifyCode']);
Route::post('reset-password',   [PasswordResetController::class, 'reset']);
Route::post('contact',          [ContactController::class, 'send']);

// Public read endpoints
Route::get('trending',          [SearchController::class, 'trending']);
Route::post('generate',         [SearchController::class, 'generate']); // guests can build a playlist too
Route::get('artists',           [ArtistController::class, 'index']);
Route::get('artists/{artist}',  [ArtistController::class, 'show']);
Route::get('reviews',           [ReviewController::class, 'index']);
// Events & recommendations (prototype)
Route::post('events/play', [\App\Http\Controllers\Api\EventController::class, 'play']);
Route::get('recommendations/{user?}', [\App\Http\Controllers\Api\RecommendationController::class, 'forUser']);

// ─── Authenticated routes ─────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('user',    [AuthController::class, 'user']);

    // Profile
    Route::post('profile',          [ProfileController::class, 'show']);
    Route::post('profile/update',   [ProfileController::class, 'update']);
    Route::post('profile/followers',[ProfileController::class, 'followers']);

    // Artist management
    Route::get('artist/check',  [ArtistController::class, 'check']);
    Route::post('artist/add',   [ArtistController::class, 'addArtiste']);

    // Follow
    Route::post('follow',               [FollowController::class, 'toggle']);
    Route::post('follow/status',        [FollowController::class, 'status']);
    Route::post('follow/followers',     [FollowController::class, 'followers']);

    // Like
    Route::post('like',         [LikeController::class, 'toggle']);
    Route::post('like/status',  [LikeController::class, 'status']);
    Route::post('likes',        [LikeController::class, 'likedPage']);


    // Reviews (Avis)
    Route::post('reviews',      [ReviewController::class, 'store']);
    Route::delete('reviews/{review}', [ReviewController::class, 'destroy']);

    // Upload
    Route::post('upload/nickname',          [UploadController::class, 'nickname']);
    Route::post('upload/song',              [UploadController::class, 'uploadSong']);
    Route::post('upload/forms',             [UploadController::class, 'uploadSongsForms']);
    Route::post('upload/profile-picture',   [UploadController::class, 'updateProfilePic']);

    // Songs (artist actions)
    Route::delete('songs/{id}', [SongController::class, 'destroy']);
});

// ─── Admin routes ─────────────────────────────────────────────────────────────
Route::prefix('admin')->middleware(\App\Http\Middleware\EnsureAdmin::class)->group(function () {
    Route::post('artists',              [AdminArtistController::class, 'index']);
    Route::post('artists/delete',       [AdminArtistController::class, 'destroy']);

    Route::post('songs',                [AdminSongController::class, 'index']);
    Route::post('songs/delete',         [AdminSongController::class, 'destroy']);
    Route::post('songs/update-name',    [AdminSongController::class, 'updateName']);

    Route::post('users',                [AdminUserController::class, 'index']);
});
