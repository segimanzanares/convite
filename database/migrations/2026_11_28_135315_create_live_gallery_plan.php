<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The live gallery is also sold on its own, as a service of /servicios (PlanType::LiveGallery), and its plan's price
 * is the one suggested for the gallery as an extra of a web invitation. This creates that plan unless its slug
 * already exists; it is edited from the panel from now on.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // The tests create the plans they need
        if (app()->runningUnitTests() || DB::table('plans')->where('slug', 'galeria-en-vivo')->exists()) {
            return;
        }

        DB::table('plans')->insert([
            'slug' => 'galeria-en-vivo',
            'type' => 'live_gallery',
            'name' => 'Galería en vivo',
            'price' => 1200,
            'details' => json_encode([
                'Un código QR para las mesas, sin instalar nada',
                'Muro de fotos para proyectar en el salón',
                'Moderación de las fotos desde su panel',
                'Todas las fotos en un solo archivo al terminar',
            ], JSON_UNESCAPED_UNICODE),
            'features' => json_encode([]),
            'is_active' => true,
            'is_featured' => false,
            'sort_order' => 40,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    /**
     * Reverse the migrations. A plan already sold stays.
     */
    public function down(): void
    {
        DB::table('plans')
            ->where('slug', 'galeria-en-vivo')
            ->whereNotExists(fn ($query) => $query->select(DB::raw(1))->from('orders')->whereColumn('orders.plan_id', 'plans.id'))
            ->delete();
    }
};
