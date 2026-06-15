<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->string('mood')->nullable()->after('duration');
            $table->string('category')->nullable()->after('mood');
            $table->string('activity')->nullable()->after('category');
            $table->string('tempo')->nullable()->after('activity');
            $table->integer('likes_count')->default(0)->after('tempo');
        });
    }

    public function down(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->dropColumn(['mood', 'category', 'activity', 'tempo', 'likes_count']);
        });
    }
};
