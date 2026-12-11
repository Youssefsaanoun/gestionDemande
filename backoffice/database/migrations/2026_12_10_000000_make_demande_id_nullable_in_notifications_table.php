<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Les notifications envoyées par l'admin ne sont liées à aucune demande
        Schema::table('notifications', function (Blueprint $table) {
            $table->unsignedBigInteger('demande_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->unsignedBigInteger('demande_id')->nullable(false)->change();
        });
    }
};
