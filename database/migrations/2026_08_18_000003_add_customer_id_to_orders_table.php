<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Reconciles a real schema drift discovered while adding delivery_fee
 * (unrelated to that change): Order::create() and Customer::
 * findOrCreateFromOrder() have relied on orders.customer_id for a long
 * time, and production genuinely has the column (bigint unsigned,
 * nullable, no FK constraint) — but no migration in this repo ever added
 * it, so a fresh local/test database has never had it. Guarded with
 * hasColumn() so running this on production (where the column already
 * exists) is a safe no-op rather than a duplicate-column failure.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('orders', 'customer_id')) {
            return;
        }

        Schema::table('orders', function (Blueprint $table) {
            $table->unsignedBigInteger('customer_id')->nullable()->after('tenant_id');
        });
    }

    public function down(): void
    {
        // Never drop it — production already had this column before this
        // migration existed, so a rollback here must not touch it.
    }
};
