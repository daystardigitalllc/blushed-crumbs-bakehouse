<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Every step already gets a stable 'id' client-side the moment it's
 * created (app.js), and it's confirmed present on every step across every
 * live tenant's saved schema — but per-product flavor list linking
 * (Product::flavor_step_key) depends on that id existing, so
 * AdminController::saveFormSchema() backfills one server-side too as a
 * defensive backstop, not just a client-side guarantee.
 */
class FormSchemaStepIdTest extends TestCase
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

    public function test_step_missing_an_id_gets_one_backfilled_on_save()
    {
        $user = $this->makeUser();

        $response = $this->actingAs($user)->postJson('/dashboard/form-builder', [
            'schema' => [
                ['id' => 'step_products_default', 'type' => 'products', 'title' => 'Products'],
                ['type' => 'flavors', 'title' => 'Flavors', 'options' => 'Vanilla, Chocolate'], // no id
            ],
        ]);

        $response->assertStatus(200);
        $response->assertJson(['success' => true]);

        $saved = $user->tenant->fresh()->form_schema;
        $this->assertSame('step_products_default', $saved[0]['id']);
        $this->assertNotEmpty($saved[1]['id']);
    }

    public function test_step_with_an_existing_id_keeps_it_unchanged()
    {
        $user = $this->makeUser();

        $response = $this->actingAs($user)->postJson('/dashboard/form-builder', [
            'schema' => [
                ['id' => 'step_flavors_abc123', 'type' => 'flavors', 'title' => 'Flavors', 'options' => 'Vanilla'],
            ],
        ]);

        $response->assertStatus(200);
        $this->assertSame('step_flavors_abc123', $user->tenant->fresh()->form_schema[0]['id']);
    }
}
