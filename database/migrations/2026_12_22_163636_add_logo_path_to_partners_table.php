<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The optional logo a reseller's site shows instead of Convite's: a path on the public disk.
     */
    public function up(): void
    {
        Schema::table('partners', function (Blueprint $table) {
            $table->string('logo_path')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('partners', function (Blueprint $table) {
            $table->dropColumn('logo_path');
        });
    }
};
