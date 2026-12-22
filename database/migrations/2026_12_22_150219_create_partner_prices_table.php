<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The prices a reselling partner sells at: one per plan or per extra (a App\Enums\PlanFeature sold on top of a
     * plan). A plan or extra without one is not offered on the partner's site.
     */
    public function up(): void
    {
        Schema::create('partner_prices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('partner_id')->constrained()->cascadeOnDelete();
            $table->foreignId('plan_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('feature')->nullable();
            $table->decimal('price', 10, 2);
            $table->timestamps();
        });

        DB::statement('ALTER TABLE partner_prices ADD CONSTRAINT partner_prices_plan_or_feature CHECK ((plan_id IS NULL) <> (feature IS NULL))');
        DB::statement('CREATE UNIQUE INDEX partner_prices_partner_plan_unique ON partner_prices (partner_id, plan_id) WHERE plan_id IS NOT NULL');
        DB::statement('CREATE UNIQUE INDEX partner_prices_partner_feature_unique ON partner_prices (partner_id, feature) WHERE feature IS NOT NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('partner_prices');
    }
};
