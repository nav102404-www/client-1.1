<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_root_redirects_to_login_and_authenticated_root_redirects_to_ledger(): void
    {
        $this->get('/')->assertRedirect(route('login'));

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $this->actingAs($admin)
            ->get('/')
            ->assertRedirect(route('incidents.index'));
    }
}
