<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Partners either earn a percent of their orders or resell at their own price (App\Enums\CommissionType). A
     * reseller has no commission percent, and their orders keep the price they charged their client.
     */
    public function up(): void
    {
        Schema::table('partners', function (Blueprint $table) {
            $table->string('commission_type')->default('percent')->after('code');
            $table->decimal('commission_percent', 5, 2)->nullable()->change();
        });

        Schema::table('orders', function (Blueprint $table) {
            // The partner's commission type when they were assigned, like the commission percent
            $table->string('commission_type')->nullable()->after('partner_id');
            // What a reselling partner charged their client; the order's price is what Convite charges the partner
            $table->decimal('partner_price', 10, 2)->nullable()->after('commission_paid_at');
        });

        DB::table('orders')->whereNotNull('partner_id')->update(['commission_type' => 'percent']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['commission_type', 'partner_price']);
        });

        DB::table('partners')->whereNull('commission_percent')->update(['commission_percent' => 0]);

        Schema::table('partners', function (Blueprint $table) {
            $table->decimal('commission_percent', 5, 2)->nullable(false)->change();
            $table->dropColumn('commission_type');
        });
    }
};
