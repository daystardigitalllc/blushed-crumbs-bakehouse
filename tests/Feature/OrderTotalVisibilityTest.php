<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Some bakers price by discretion (rush fees, haggling on custom orders)
 * and don't want the customer anchoring on a running total that might
 * change before the baker follows up with the real number. Tenant::
 * show_order_total lets a baker turn that off — defaults to true so every
 * existing tenant keeps today's behavior unless they opt out.
 */
class OrderTotalVisibilityTest extends TestCase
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
            'form_schema' => [
                ['id' => 'step_products', 'type' => 'products', 'title' => 'Products'],
                ['id' => 'step_contact', 'type' => 'contact_info', 'title' => 'Contact'],
            ],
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

    public function test_order_total_defaults_to_visible_for_a_new_tenant()
    {
        $tenant = Tenant::create([
            'name' => 'Default Bakery',
            'slug' => 'default-bakery-' . Str::random(8),
            'subdomain' => 'default-bakery-' . Str::random(8),
            'owner_name' => 'Owner',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
        ]);

        $this->assertTrue($tenant->fresh()->show_order_total);
    }

    public function test_baker_can_turn_off_the_order_total()
    {
        $user = $this->makeUser();

        $response = $this->actingAs($user)->postJson('/dashboard/settings/order-total-visibility', [
            'show_order_total' => false,
        ]);

        $response->assertStatus(200);
        $response->assertJson(['success' => true, 'show_order_total' => false]);
        $this->assertFalse($user->tenant->fresh()->show_order_total);
    }

    /**
     * A superadmin previewing a bakery's dashboard via /site/{subdomain}/dashboard
     * saves through un-scoped /dashboard/settings/... routes with no subdomain in
     * the URL — AdminController::tenant() only resolves the previewed tenant
     * (instead of the superadmin's own) when the request body carries a
     * "subdomain" field. Without it, this save would silently land on the
     * superadmin's own tenant instead of the one they're actually looking at.
     */
    public function test_superadmin_previewing_a_tenant_saves_to_that_tenant_not_their_own()
    {
        $superAdminTenant = Tenant::create([
            'name' => 'Super Admin Own Bakery',
            'slug' => 'superadmin-own-' . Str::random(8),
            'subdomain' => 'superadmin-own-' . Str::random(8),
            'owner_name' => 'Super Admin',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
        ]);
        $superAdmin = User::create([
            'tenant_id' => $superAdminTenant->id,
            'name' => 'Super Admin',
            'email' => Str::random(8) . '@example.com',
            'password' => bcrypt('password'),
            'role' => 'superadmin',
            'email_verified_at' => now(),
        ]);

        $previewedUser = $this->makeUser();
        $previewedTenant = $previewedUser->tenant;

        $response = $this->actingAs($superAdmin)->postJson('/dashboard/settings/order-total-visibility', [
            'show_order_total' => false,
            'subdomain' => $previewedTenant->subdomain,
        ]);

        $response->assertStatus(200);
        $this->assertFalse($previewedTenant->fresh()->show_order_total, 'the previewed tenant should be updated');
        $this->assertTrue($superAdminTenant->fresh()->show_order_total, "the superadmin's own tenant must be untouched");
    }

    public function test_storefront_hides_total_markup_when_disabled()
    {
        $user = $this->makeUser(['show_order_total' => false]);

        $response = $this->get('/?bakery=' . $user->tenant->subdomain);

        $response->assertStatus(200);
        $response->assertSee('window._showOrderTotal = false', false);
        $response->assertDontSee('Estimated Total');
        $response->assertDontSee('<strong>Total: $0</strong>', false);
    }

    public function test_storefront_shows_total_markup_by_default()
    {
        $user = $this->makeUser();

        $response = $this->get('/?bakery=' . $user->tenant->subdomain);

        $response->assertStatus(200);
        $response->assertSee('window._showOrderTotal = true', false);
        $response->assertSee('Estimated Total');
        $response->assertSee('<strong>Total: $0</strong>', false);
    }
}
