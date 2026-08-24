<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Nullable and additive on purpose — this lets a product optionally point
 * at a specific flavor/frosting/fillings-type step in the tenant's
 * form_schema (matched by that step's step_key), so the storefront order
 * form can show a different flavor list depending on which product was
 * selected. Every existing product on every existing tenant has this null,
 * which the storefront wizard treats as "no override — behave exactly like
 * today" (see resources/views/storefront/partials/order_modal.blade.php and
 * public/js/app.js's step-visibility logic). No existing tenant's order
 * form changes at all unless a baker deliberately sets this on a product.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('flavor_step_key')->nullable()->after('category');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('flavor_step_key');
        });
    }
};
