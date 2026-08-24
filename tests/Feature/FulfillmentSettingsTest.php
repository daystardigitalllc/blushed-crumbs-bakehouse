<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Pickup and Delivery became real, independently toggleable fulfillment
 * methods (each with their own time slot list; Delivery also gets a fee)
 * instead of being hardcoded always-on with one shared, unlabeled time
 * list. Covers the legacy-data fallback (Tenant::
 * normalizedFulfillmentSettings()) that keeps every already-configured
 * tenant's existing time slots working with no manual migration, plus
 * the new save endpoint fields.
 */
class FulfillmentSettingsTest extends TestCase
{
    use RefreshDatabase;

    private function makeUser(array $tenantOverrides = []): User
    {
        $tenant = Tenant::create(array_merge([
            'name' => 'Test Bakery',
            'slug' => 'test-bakery-' . Str::random(8),
            'subdomain' => 'test-bakery-' . Str::random(8),
            'owner_name' => 'Test Owner',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
        ], $tenantOverrides));

        return User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Test Owner',
            'email' => Str::random(8) . '@example.com',
            'password' => bcrypt('password'),
            'role' => 'owner',
            'email_verified_at' => now(),
        ]);
    }

    public function test_legacy_fulfillment_step_options_become_pickup_times_when_unconfigured()
    {
        $tenant = Tenant::create([
            'name' => 'Legacy Bakery',
            'slug' => 'legacy-bakery-' . Str::random(8),
            'subdomain' => 'legacy-bakery-' . Str::random(8),
            'owner_name' => 'Owner',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
            'fulfillment_settings' => null,
            'form_schema' => [
                ['id' => 'step_1', 'type' => 'products', 'title' => 'Products'],
                ['id' => 'step_2', 'type' => 'fulfillment', 'title' => 'Fulfillment', 'options' => '9:00 AM, 11:00 AM, 1:00 PM'],
            ],
        ]);

        $settings = $tenant->normalizedFulfillmentSettings();

        $this->assertSame(['9:00 AM', '11:00 AM', '1:00 PM'], $settings['pickup_times']);
        $this->assertTrue($settings['pickup_enabled']);
        $this->assertTrue($settings['delivery_enabled']);
    }

    public function test_explicitly_saved_fulfillment_settings_take_precedence_over_legacy_options()
    {
        $tenant = Tenant::create([
            'name' => 'Configured Bakery',
            'slug' => 'configured-bakery-' . Str::random(8),
            'subdomain' => 'configured-bakery-' . Str::random(8),
            'owner_name' => 'Owner',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
            'fulfillment_settings' => ['pickup_times' => ['5:00 PM']],
            'form_schema' => [
                ['id' => 'step_2', 'type' => 'fulfillment', 'title' => 'Fulfillment', 'options' => '9:00 AM, 11:00 AM'],
            ],
        ]);

        $this->assertSame(['5:00 PM'], $tenant->normalizedFulfillmentSettings()['pickup_times']);
    }

    public function test_save_fulfillment_settings_accepts_pickup_and_delivery_fields()
    {
        $user = $this->makeUser();

        $response = $this->actingAs($user)->postJson('/dashboard/settings/fulfillment', [
            'pickup_enabled' => true,
            'pickup_times' => ['8:00 AM', '10:00 AM'],
            'delivery_enabled' => true,
            'delivery_times' => ['1:00 PM'],
            'delivery_fee' => 12.50,
        ]);

        $response->assertStatus(200);
        $response->assertJson(['success' => true]);

        $fresh = $user->tenant->fresh()->normalizedFulfillmentSettings();
        $this->assertSame(['8:00 AM', '10:00 AM'], $fresh['pickup_times']);
        $this->assertSame(['1:00 PM'], $fresh['delivery_times']);
        $this->assertEquals(12.50, $fresh['delivery_fee']);
    }

    public function test_disabling_every_fulfillment_method_is_rejected()
    {
        $user = $this->makeUser();

        $response = $this->actingAs($user)->postJson('/dashboard/settings/fulfillment', [
            'pickup_enabled' => false,
            'delivery_enabled' => false,
            'shipping_enabled' => false,
        ]);

        $response->assertStatus(422);
        $this->assertTrue($user->tenant->fresh()->normalizedFulfillmentSettings()['pickup_enabled']);
    }

    public function test_order_submission_stores_delivery_fee()
    {
        $tenant = Tenant::create([
            'name' => 'Order Test Bakery',
            'slug' => 'order-test-bakery-' . Str::random(8),
            'subdomain' => 'order-test-bakery-' . Str::random(8),
            'owner_name' => 'Owner',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
        ]);

        $response = $this->postJson('/order?bakery=' . $tenant->subdomain, [
            'client_name' => 'Jane Doe',
            'client_email' => 'jane@example.com',
            'client_phone' => '555-1234',
            'fulfillment_type' => 'delivery',
            'delivery_address' => '123 Main St',
            'delivery_fee' => 15.00,
            'total_price' => 65.00,
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('orders', [
            'tenant_id' => $tenant->id,
            'fulfillment_type' => 'delivery',
            'delivery_fee' => 15.00,
        ]);
    }
}
