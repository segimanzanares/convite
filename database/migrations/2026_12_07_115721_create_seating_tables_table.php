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
        Schema::create('seating_tables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invitation_id')->constrained()->cascadeOnDelete();
            $table->string('label', 30);
            $table->string('shape', 16);
            $table->unsignedSmallInteger('capacity');
            // Centre of the table on the venue's plan, in centimetres from its top left corner
            $table->unsignedSmallInteger('x');
            $table->unsignedSmallInteger('y');
            $table->unsignedSmallInteger('rotation')->default(0);
            $table->jsonb('options')->nullable();
            $table->timestamps();
        });

        Schema::create('guest_seating_table', function (Blueprint $table) {
            $table->id();
            $table->foreignId('guest_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seating_table_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('seats');

            $table->unique(['guest_id', 'seating_table_id']);
        });

        Schema::table('invitations', function (Blueprint $table) {
            // Size of the venue the seating chart draws, in centimetres
            $table->unsignedSmallInteger('seating_width')->default(2400);
            $table->unsignedSmallInteger('seating_height')->default(1600);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->dropColumn(['seating_width', 'seating_height']);
        });

        Schema::dropIfExists('guest_seating_table');
        Schema::dropIfExists('seating_tables');
    }
};
