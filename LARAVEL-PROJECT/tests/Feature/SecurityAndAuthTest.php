<?php

namespace Tests\Feature;

use App\Models\IncidentRecord;
use App\Models\SecurityAuditLog;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SecurityAndAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_visitors_cannot_access_protected_routes(): void
    {
        $this->get(route('incidents.index'))->assertRedirect(route('login'));
        $this->get(route('incidents.create'))->assertRedirect(route('login'));
        $this->get(route('incidents.export'))->assertRedirect(route('login'));
        $this->get(route('security.audit'))->assertRedirect(route('login'));
        $this->get(route('security.account'))->assertRedirect(route('login'));

        $this->getJson(route('incidents.live'))->assertUnauthorized();
    }

    public function test_strict_http_security_headers_and_zero_inline_script_csp_are_enforced(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::where('email', 'secretary@barangay.gov.ph')->firstOrFail();

        $loginRes = $this->get(route('login'));
        $loginRes->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

        $csp = (string) $loginRes->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("script-src 'self'", $csp);
        $this->assertStringNotContainsString("script-src 'self' 'unsafe-inline'", $csp);

        // Authenticated pages enforce no-store anti-caching
        $authRes = $this->actingAs($admin)->get(route('incidents.index'));
        $authRes->assertOk();
        $this->assertStringContainsString('no-store', (string) $authRes->headers->get('Cache-Control'));
    }

    public function test_login_rate_limiting_locks_out_after_five_failed_attempts_and_logs_audit_events(): void
    {
        $this->seed(DatabaseSeeder::class);

        for ($i = 1; $i <= 5; $i++) {
            $this->from(route('login'))->post(route('login.submit'), [
                'email' => 'secretary@barangay.gov.ph',
                'password' => 'WrongPassword!' . $i,
            ])->assertRedirect(route('login'))
                ->assertSessionHasErrors('email');
        }

        // 6th attempt triggers brute-force lockout
        $lockoutRes = $this->from(route('login'))->post(route('login.submit'), [
            'email' => 'secretary@barangay.gov.ph',
            'password' => 'Barangay@2026',
        ]);

        $lockoutRes->assertRedirect(route('login'))
            ->assertSessionHasErrors('email');

        $this->assertDatabaseHas('security_audit_logs', [
            'event_type' => 'LOGIN_FAILED',
            'target_reference' => 'secretary@barangay.gov.ph',
        ]);
        $this->assertDatabaseHas('security_audit_logs', [
            'event_type' => 'LOGIN_LOCKOUT',
            'target_reference' => 'secretary@barangay.gov.ph',
        ]);
    }

    public function test_valid_login_and_logout_log_audit_trail_and_track_last_login(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->post(route('login.submit'), [
            'email' => 'secretary@barangay.gov.ph',
            'password' => 'Barangay@2026',
        ])->assertRedirect(route('incidents.index'));

        $this->assertAuthenticated();
        $admin = User::where('email', 'secretary@barangay.gov.ph')->firstOrFail();
        $this->assertNotNull($admin->last_login_at);

        $this->assertDatabaseHas('security_audit_logs', [
            'event_type' => 'LOGIN_SUCCESS',
            'user_id' => $admin->id,
        ]);

        $this->post(route('logout'))->assertRedirect(route('login'));
        $this->assertGuest();

        $this->assertDatabaseHas('security_audit_logs', [
            'event_type' => 'LOGOUT',
            'user_id' => $admin->id,
        ]);
    }

    public function test_rbac_blocks_desk_officer_from_deleting_bulk_deleting_and_viewing_audit_center(): void
    {
        $this->seed(DatabaseSeeder::class);
        $officer = User::where('email', 'officer@barangay.gov.ph')->firstOrFail();
        $incident = IncidentRecord::where('case_number', 'BLT-2026-006')->firstOrFail();

        // Officer CAN view ledger & update status
        $this->actingAs($officer)->get(route('incidents.index'))->assertOk();
        $this->actingAs($officer)->patchJson(route('incidents.update-status', $incident), [
            'resolution_status' => 'For Mediation',
        ])->assertOk();

        // Officer CANNOT delete single record (403 Forbidden)
        $this->actingAs($officer)
            ->delete(route('incidents.destroy', $incident))
            ->assertForbidden();

        // Officer CANNOT bulk delete (403 Forbidden)
        $this->actingAs($officer)
            ->postJson(route('incidents.bulk'), [
                'action' => 'delete',
                'ids' => [$incident->id],
            ])->assertForbidden();

        // Officer CANNOT view Admin Security & Audit Center (403 Forbidden)
        $this->actingAs($officer)
            ->get(route('security.audit'))
            ->assertForbidden();

        // Record still exists and unauthorized attempts were logged
        $this->assertDatabaseHas('incident_records', ['id' => $incident->id]);
        $this->assertGreaterThanOrEqual(
            3,
            SecurityAuditLog::where('event_type', 'UNAUTHORIZED_ACTION')->where('user_id', $officer->id)->count()
        );
    }

    public function test_aes256_encryption_at_rest_and_hmac_sha256_tamper_detection(): void
    {
        $this->seed(DatabaseSeeder::class);
        $record = IncidentRecord::where('case_number', 'BLT-2026-001')->firstOrFail();

        // Raw SQL value must NOT contain plaintext narrative or phone number
        $rawRow = DB::table('incident_records')->where('id', $record->id)->first();
        $this->assertNotNull($rawRow);
        $this->assertStringNotContainsString('videoke music', (string) $rawRow->narrative);
        $this->assertStringNotContainsString('0917-428-3109', (string) $rawRow->contact_number);

        // Eloquent decrypts transparently and validates HMAC-SHA256 integrity seal
        $this->assertStringContainsString('videoke music', $record->narrative);
        $this->assertSame('0917-428-3109', $record->contact_number);
        $this->assertTrue($record->hasValidIntegrity());

        // Direct unauthorized DB tampering breaks HMAC-SHA256 verification immediately
        DB::table('incident_records')
            ->where('id', $record->id)
            ->update(['complainant_name' => 'Tampered Name']);

        $record->refresh();
        $this->assertFalse($record->hasValidIntegrity());
    }

    public function test_csv_export_neutralizes_excel_formula_injection_payloads(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::where('email', 'secretary@barangay.gov.ph')->firstOrFail();

        IncidentRecord::create([
            'case_number' => 'BLT-2026-091',
            'incident_type' => 'Other',
            'incident_type_other' => '=SUM(A1:A5)',
            'complainant_name' => '+CMD|"/C calc"!A0',
            'respondent_name' => '@evil',
            'contact_number' => '0917-000-1111',
            'location_municipality' => 'Calamba City',
            'location_barangay' => 'Brgy. Real',
            'location_purok' => 'Purok 1',
            'location_sitio' => 'Sitio Test',
            'incident_date' => '2026-03-10',
            'resolution_status' => 'Pending',
            'priority' => 'Low',
            'narrative' => '-1+1 formula payload narrative test for security verification.',
        ]);

        $response = $this->actingAs($admin)->get(route('incidents.export', ['search' => 'BLT-2026-091']));
        $response->assertOk();
        $csv = $response->streamedContent();

        $this->assertStringContainsString("'=SUM(A1:A5)", $csv);
        $this->assertStringContainsString("'+CMD", $csv);
        $this->assertStringContainsString("'@evil", $csv);
        $this->assertStringContainsString("'-1+1 formula", $csv);
    }

    public function test_authenticated_officer_can_rotate_password_with_verified_current_password(): void
    {
        $this->seed(DatabaseSeeder::class);
        $officer = User::where('email', 'officer@barangay.gov.ph')->firstOrFail();

        // Wrong current password rejected
        $this->actingAs($officer)
            ->from(route('security.account'))
            ->put(route('security.password.update'), [
                'current_password' => 'WrongCurrent@1',
                'password' => 'NewStrong#2026',
                'password_confirmation' => 'NewStrong#2026',
            ])->assertRedirect(route('security.account'))
            ->assertSessionHasErrors(['current_password']);

        // Valid password rotation succeeds & logs PASSWORD_CHANGED
        $this->actingAs($officer)
            ->put(route('security.password.update'), [
                'current_password' => 'Officer@2026',
                'password' => 'NewStrong#2026',
                'password_confirmation' => 'NewStrong#2026',
            ])->assertRedirect(route('security.account'))
            ->assertSessionHas('success');

        $officer->refresh();
        $this->assertTrue(Hash::check('NewStrong#2026', $officer->password));
        $this->assertDatabaseHas('security_audit_logs', [
            'event_type' => 'PASSWORD_CHANGED',
            'user_id' => $officer->id,
        ]);
    }

    public function test_database_configuration_uses_strict_mysql_driver(): void
    {
        $connections = config('database.connections');

        $this->assertArrayHasKey('mysql', $connections);
        $this->assertSame('mysql', $connections['mysql']['driver']);
        $this->assertSame('utf8mb4', $connections['mysql']['charset']);
        $this->assertSame('utf8mb4_unicode_ci', $connections['mysql']['collation']);
        $this->assertArrayNotHasKey('mariadb', $connections);

        $configSource = file_get_contents(config_path('database.php'));
        $this->assertIsString($configSource);
        $this->assertStringContainsString("'default' => env('DB_CONNECTION', 'mysql')", $configSource);
    }

    public function test_https_reverse_proxy_headers_emit_https_asset_and_form_urls(): void
    {
        $response = $this->withServerVariables([
            'REMOTE_ADDR' => '127.0.0.1',
            'HTTP_HOST' => 'demo-barangay.trycloudflare.com',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_HOST' => 'demo-barangay.trycloudflare.com',
            'HTTP_X_FORWARDED_PORT' => '443',
        ])->get('/login');

        $response->assertOk()
            ->assertSee('https://demo-barangay.trycloudflare.com/css/blotter.css', false)
            ->assertSee('https://demo-barangay.trycloudflare.com/js/theme-init.js', false)
            ->assertSee('action="https://demo-barangay.trycloudflare.com/login"', false)
            ->assertDontSee('http://demo-barangay.trycloudflare.com/css/blotter.css', false);
    }
}
