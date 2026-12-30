<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Song extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'artist_id', 'path', 'cover_path', 'duration',
        'mood', 'category', 'activity', 'tempo', 'likes_count',
    ];

    protected $appends = ['url', 'cover', 'name', 'nickname'];

    public function artist()
    {
        return $this->belongsTo(Artist::class);
    }

    public function likedByUsers()
    {
        return $this->belongsToMany(User::class, 'likes')->withTimestamps();
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    /** Full URL for audio file (Angular expects `url`) */
    public function getUrlAttribute(): ?string
    {
        return $this->path ? self::publicUrl($this->path) : null;
    }

    /** Full URL for cover image (Angular expects `cover`) */
    public function getCoverAttribute(): ?string
    {
        return $this->cover_path ? self::publicUrl($this->cover_path) : null;
    }

    /** Absolute URLs and Angular `assets/` paths are served as-is; anything else lives on the public disk. */
    private static function publicUrl(string $path): string
    {
        return preg_match('#^(https?://|assets/)#', $path) ? $path : Storage::disk('public')->url($path);
    }

    /** Alias for title (Angular expects `name`) */
    public function getNameAttribute(): string
    {
        return $this->attributes['title'] ?? '';
    }

    /** Artist display name (Angular expects `nickname`) */
    public function getNicknameAttribute(): ?string
    {
        if ($this->relationLoaded('artist') && $this->artist) {
            return $this->artist->nickname ?? $this->artist->name;
        }

        return null;
    }
}
