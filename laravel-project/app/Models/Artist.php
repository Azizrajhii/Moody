<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Artist extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'nickname', 'bio', 'user_id'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function followers()
    {
        return $this->belongsToMany(\App\Models\User::class, 'follows')->withTimestamps();
    }

    public function songs()
    {
        return $this->hasMany(\App\Models\Song::class);
    }
}
