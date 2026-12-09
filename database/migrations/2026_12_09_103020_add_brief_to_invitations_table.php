<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->string('brief_token', 32)->nullable()->unique()->after('gallery_token');
            $table->jsonb('brief')->nullable()->after('brief_token');
            $table->timestamp('brief_submitted_at')->nullable()->after('brief');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->dropColumn(['brief_token', 'brief', 'brief_submitted_at']);
        });
    }
};
