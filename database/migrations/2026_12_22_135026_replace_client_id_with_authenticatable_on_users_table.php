<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Who a panel user belongs to becomes polymorphic, so users of other kinds of accounts than clients (e.g. partners)
     * fit in the same column. The role stays the source of truth for authorization: the check ties it to the type, so a
     * user without an owner is always an admin and an admin never has one.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->nullableMorphs('authenticatable');
        });

        DB::table('users')->whereNotNull('client_id')->update([
            'authenticatable_type' => 'client',
            'authenticatable_id' => DB::raw('client_id'),
        ]);

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('client_id');
        });

        DB::statement(<<<'SQL'
            ALTER TABLE users ADD CONSTRAINT users_role_matches_authenticatable CHECK (
                (role = 'admin' AND authenticatable_type IS NULL AND authenticatable_id IS NULL)
                OR (role <> 'admin' AND authenticatable_type = role AND authenticatable_id IS NOT NULL)
            )
            SQL);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('ALTER TABLE users DROP CONSTRAINT users_role_matches_authenticatable');

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('client_id')->nullable()->after('role')->constrained()->cascadeOnDelete();
        });

        DB::table('users')->where('authenticatable_type', 'client')->update([
            'client_id' => DB::raw('authenticatable_id'),
        ]);

        Schema::table('users', function (Blueprint $table) {
            $table->dropMorphs('authenticatable');
        });
    }
};
