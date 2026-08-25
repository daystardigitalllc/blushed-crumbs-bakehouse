<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Lets a product optionally point at a specific flavors-type step
 * (Product::flavor_step_key), so the storefront can show a different
 * flavor list depending on which product was selected — e.g. "Back to
 * School" shows one flavor list, "Event & Custom Cookies" shows another
 * — without retyping flavors per product. See shouldShowStep() in
 * app.js for the storefront-side skip logic this feeds.
 */
class PerProductFlavorListTest extends TestCase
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

    public function test_product_can_be_linked_to_a_real_flavor_step()
    {
        $user = $this->makeUser([
            'form_schema' => [
                ['id' => 'step_flavors_a', 'type' => 'flavors', 'title' => 'Back to School Flavors', 'options' => 'Chocolate Chip'],
                ['id' => 'step_flavors_b', 'type' => 'flavors', 'title' => 'Event Flavors', 'options' => 'Red Velvet'],
            ],
        ]);
        $product = Product::create(['tenant_id' => $user->tenant_id, 'name' => 'Event Cookies', 'price' => 20, 'category' => 'Cookies', 'is_active' => true]);

        $response = $this->actingAs($user)->putJson("/dashboard/products/{$product->id}", [
            'flavor_step_key' => 'step_flavors_b',
        ]);

        $response->assertStatus(200);
        $response->assertJson(['success' => true]);
        $this->assertSame('step_flavors_b', $product->fresh()->flavor_step_key);
    }

    public function test_linking_a_product_to_a_nonexistent_flavor_step_is_rejected()
    {
        $user = $this->makeUser([
            'form_schema' => [
                ['id' => 'step_flavors_a', 'type' => 'flavors', 'title' => 'Flavors', 'options' => 'Vanilla'],
            ],
        ]);
        $product = Product::create(['tenant_id' => $user->tenant_id, 'name' => 'Cookies', 'price' => 20, 'category' => 'Cookies', 'is_active' => true]);

        $response = $this->actingAs($user)->putJson("/dashboard/products/{$product->id}", [
            'flavor_step_key' => 'step_does_not_exist',
        ]);

        $response->assertStatus(422);
        $this->assertNull($product->fresh()->flavor_step_key);
    }

    public function test_flavor_list_dropdown_only_shows_with_two_or_more_flavor_steps()
    {
        $userOne = $this->makeUser([
            'form_schema' => [
                ['id' => 'step_flavors_a', 'type' => 'flavors', 'title' => 'Flavors', 'options' => 'Vanilla'],
            ],
        ]);
        Product::create(['tenant_id' => $userOne->tenant_id, 'name' => 'Solo Product', 'price' => 20, 'category' => 'Cookies', 'is_active' => true]);

        $responseOne = $this->actingAs($userOne)->get('/site/' . $userOne->tenant->subdomain . '/dashboard');
        $responseOne->assertDontSee('Flavor List:');

        $userTwo = $this->makeUser([
            'form_schema' => [
                ['id' => 'step_flavors_a', 'type' => 'flavors', 'title' => 'Back to School', 'options' => 'Vanilla'],
                ['id' => 'step_flavors_b', 'type' => 'flavors', 'title' => 'Event', 'options' => 'Red Velvet'],
            ],
        ]);
        Product::create(['tenant_id' => $userTwo->tenant_id, 'name' => 'Multi Product', 'price' => 20, 'category' => 'Cookies', 'is_active' => true]);

        $responseTwo = $this->actingAs($userTwo)->get('/site/' . $userTwo->tenant->subdomain . '/dashboard');
        $responseTwo->assertSee('Flavor List:');
        $responseTwo->assertSee('Back to School');
        $responseTwo->assertSee('Event');
    }

    public function test_form_builder_carries_the_multi_flavor_list_hint_markup()
    {
        $user = $this->makeUser();

        $response = $this->actingAs($user)->get('/site/' . $user->tenant->subdomain . '/dashboard');

        $response->assertSee('id="flavor-multi-list-hint"', false);
        $response->assertSee("You'll have more than one flavor list.", false);
    }

    public function test_storefront_exposes_claimed_flavor_step_keys_and_product_attribute()
    {
        $tenant = Tenant::create([
            'name' => 'Claim Test Bakery',
            'slug' => 'claim-test-' . Str::random(8),
            'subdomain' => 'claim-test-' . Str::random(8),
            'owner_name' => 'Owner',
            'email' => Str::random(8) . '@example.com',
            'plan_tier' => 'free',
            'theme_id' => 'rustic_kitchen',
            'is_active' => true,
            'form_schema' => [
                ['id' => 'step_products', 'type' => 'products', 'title' => 'Products'],
                ['id' => 'step_flavors_a', 'type' => 'flavors', 'title' => 'Back to School', 'options' => 'Chocolate Chip'],
                ['id' => 'step_flavors_b', 'type' => 'flavors', 'title' => 'Event', 'options' => 'Red Velvet'],
                ['id' => 'step_contact', 'type' => 'contact_info', 'title' => 'Contact'],
            ],
        ]);
        Product::create(['tenant_id' => $tenant->id, 'name' => 'Back to School Cookies', 'price' => 20, 'category' => 'Cookies', 'is_active' => true, 'flavor_step_key' => 'step_flavors_a']);
        Product::create(['tenant_id' => $tenant->id, 'name' => 'Untagged Cookies', 'price' => 15, 'category' => 'Cookies', 'is_active' => true]);

        $response = $this->get('/?bakery=' . $tenant->subdomain);

        $response->assertStatus(200);
        $response->assertSee('window._claimedFlavorStepKeys = ["step_flavors_a"]', false);
        $response->assertSee('data-flavor-step-key="step_flavors_a"', false);
        $response->assertSee('id="flavor-list-2"', false);
        $response->assertSee('id="flavor-list-3"', false);
        $response->assertSee('data-step-key="step_flavors_a"', false);
    }
}
