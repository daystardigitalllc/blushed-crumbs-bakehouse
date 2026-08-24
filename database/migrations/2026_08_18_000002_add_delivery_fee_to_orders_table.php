<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Mirrors shipping_fee (added alongside it) — Delivery is now a real
 * fulfillment method with its own optional fee (Tenant::
 * normalizedFulfillmentSettings()'s delivery_fee), so orders need
 * somewhere to record it the same way they already do for shipping.
 * Nullable/defaulted to 0, purely additive.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->decimal('delivery_fee', 10, 2)->nullable()->default(0)->after('shipping_fee');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('delivery_fee');
        });
    }
};
