<?php

namespace Tests\Feature;

use App\Models\IncidentRecord;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IncidentRecordCrudTest extends TestCase
{
    use RefreshDatabase;

    private function adminUser(): User
    {
        return User::where('email', 'secretary@barangay.gov.ph')->first()
            ?? User::factory()->create([
                'name' => 'Elena M. Cruz',
                'email' => 'secretary@barangay.gov.ph',
                'role' => User::ROLE_ADMIN,
                'position_title' => 'Barangay Secretary',
            ]);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'case_number' => 'BLT-2026-007',
            'incident_type' => 'Noise Complaint',
            'incident_type_other' => '',
            'complainant_name' => 'Pedro Penduko',
            'respondent_name' => '',
            'contact_number' => '0917-555-0192',
            'location_municipality' => 'Calamba City',
            'location_barangay' => 'Brgy. San Isidro',
            'location_purok' => 'Purok 7 - Acacia St.',
            'location_sitio' => 'Sitio Bagong Pag-asa',
            'incident_date' => now()->subDay()->toDateString(),
            'resolution_status' => 'Pending',
            'priority' => 'High',
            'mediation_date' => now()->addDays(3)->toDateString(),
            'recorded_by' => 'Brgy. Sec. Elena Cruz',
            'narrative' => 'Loud construction hammering reported past 10:00 PM near the residential alley.',
        ], $overrides);
    }

    public function test_dashboard_displays_seeded_records_summary_analytics_and_status_tabs(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->actingAs($this->adminUser())->get(route('incidents.index'));

        $response->assertOk()
            ->assertViewIs('incidents.index')
            ->assertViewHas('summary', [
                'total' => 6,
                'active' => 3,
                'settled' => 2,
                'urgent' => 0,
                'activePct' => 50,
                'settledPct' => 33,
            ])
            ->assertViewHas('statusCounts', [
                'Pending' => 2,
                'For Mediation' => 1,
                'Settled' => 2,
                'Referred to PNP' => 1,
            ])
            ->assertSee('BLT-2026-001')
            ->assertSee('BLT-2026-006')
            ->assertSee('Sitio Palengke')
            ->assertSee('Calamba City');
    }

    public function test_dashboard_filters_by_search_location_status_priority_and_empty_state(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = $this->adminUser();

        $this->actingAs($admin)->get(route('incidents.index', ['search' => 'Santa Rosa City']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 1)
            ->assertSee('BLT-2026-003');

        $this->actingAs($admin)->get(route('incidents.index', ['search' => 'Sitio Maligaya']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 1)
            ->assertSee('BLT-2026-002');

        $this->actingAs($admin)->get(route('incidents.index', ['search' => 'Sidewalk Waste']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 1)
            ->assertSee('BLT-2026-006');

        $this->actingAs($admin)->get(route('incidents.index', ['status' => 'active']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 3);

        $this->actingAs($admin)->get(route('incidents.index', ['priority' => 'Urgent']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 1)
            ->assertSee('BLT-2026-003');

        $this->actingAs($admin)->get(route('incidents.index', ['search' => 'NON-EXISTENT-CASE']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 0)
            ->assertSee('No blotter records found');
    }

    public function test_dashboard_escapes_sql_like_wildcards_in_search(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = $this->adminUser();

        $this->actingAs($admin)->get(route('incidents.index', ['search' => '%']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 0);

        $this->actingAs($admin)->get(route('incidents.index', ['search' => '___']))
            ->assertOk()
            ->assertViewHas('incidents', fn ($paginator) => $paginator->total() === 0);
    }

    public function test_conditional_other_incident_type_requires_specification_and_clears_when_not_other(): void
    {
        $admin = $this->adminUser();

        $this->actingAs($admin)
            ->from(route('incidents.create'))
            ->post(route('incidents.store'), $this->validPayload([
                'case_number' => 'BLT-2026-070',
                'incident_type' => 'Other',
                'incident_type_other' => '',
            ]))->assertRedirect(route('incidents.create'))
            ->assertSessionHasErrors(['incident_type_other']);

        $this->actingAs($admin)
            ->post(route('incidents.store'), $this->validPayload([
                'case_number' => 'BLT-2026-071',
                'incident_type' => 'Other',
                'incident_type_other' => 'Stray Dog Bite Complaint',
            ]))->assertRedirect(route('incidents.index'));

        $record = IncidentRecord::where('case_number', 'BLT-2026-071')->firstOrFail();
        $this->assertSame('Stray Dog Bite Complaint', $record->incident_type_other);
        $this->assertSame('Other — Stray Dog Bite Complaint', $record->displayIncidentType());

        $this->actingAs($admin)
            ->put(route('incidents.update', $record), $this->validPayload([
                'case_number' => 'BLT-2026-071',
                'incident_type' => 'Noise Complaint',
                'incident_type_other' => 'Should be cleared',
            ]))->assertRedirect(route('incidents.show', $record));

        $record->refresh();
        $this->assertSame('Noise Complaint', $record->incident_type);
        $this->assertNull($record->incident_type_other);
    }

    public function test_four_step_location_validation_and_formatted_full_address(): void
    {
        $admin = $this->adminUser();

        $this->actingAs($admin)
            ->from(route('incidents.create'))
            ->post(route('incidents.store'), $this->validPayload([
                'location_municipality' => '',
                'location_barangay' => '',
                'location_purok' => '',
                'location_sitio' => '',
            ]))->assertRedirect(route('incidents.create'))
            ->assertSessionHasErrors([
                'location_municipality',
                'location_barangay',
                'location_purok',
                'location_sitio',
            ]);

        $this->actingAs($admin)
            ->post(route('incidents.store'), $this->validPayload([
                'case_number' => 'BLT-2026-072',
                'location_municipality' => 'Quezon City',
                'location_barangay' => 'Brgy. Commonwealth',
                'location_purok' => 'Purok 2 - IBP Road',
                'location_sitio' => 'Sitio Litex',
            ]))->assertRedirect(route('incidents.index'));

        $record = IncidentRecord::where('case_number', 'BLT-2026-072')->firstOrFail();
        $this->assertSame('Sitio Litex, Purok 2 - IBP Road, Brgy. Commonwealth, Quezon City', $record->fullLocation());
    }

    public function test_realtime_json_live_feed_crud_inline_status_and_admin_bulk_actions(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = $this->adminUser();

        $first = $this->actingAs($admin)->getJson(route('incidents.live'));
        $first->assertOk()->assertJsonPath('changed', true)->assertJsonPath('summary.total', 6);
        $version = $first->json('sync_version');

        $this->actingAs($admin)->getJson(route('incidents.live', ['if_version' => $version]))
            ->assertOk()
            ->assertExactJson(['changed' => false, 'sync_version' => $version]);

        $createRes = $this->actingAs($admin)->postJson(route('incidents.store'), $this->validPayload([
            'case_number' => 'BLT-2026-080',
            'incident_type' => 'Other',
            'incident_type_other' => 'Curfew Violation',
        ]));

        $createRes->assertCreated()
            ->assertJsonPath('record.case_number', 'BLT-2026-080')
            ->assertJsonPath('record.integrity_valid', true)
            ->assertJsonPath('live.summary.total', 7);

        $recordId = $createRes->json('record.id');

        $this->actingAs($admin)->patchJson(route('incidents.update-status', $recordId), [
            'resolution_status' => 'For Mediation',
        ])->assertOk()->assertJsonPath('record.resolution_status', 'For Mediation');

        $this->actingAs($admin)->putJson(route('incidents.update', $recordId), $this->validPayload([
            'case_number' => 'BLT-2026-080',
            'incident_type' => 'Other',
            'incident_type_other' => 'Curfew Violation — Resolved',
            'resolution_status' => 'Settled',
        ]))->assertOk()->assertJsonPath('record.resolution_status', 'Settled');

        $this->actingAs($admin)->postJson(route('incidents.bulk'), [
            'action' => 'delete',
            'ids' => [$recordId],
        ])->assertOk()
            ->assertJsonPath('affected', 1)
            ->assertJsonPath('live.summary.total', 6);

        $this->assertDatabaseMissing('incident_records', ['id' => $recordId]);
    }

    public function test_blade_views_escape_html_and_script_payloads_safely(): void
    {
        $admin = $this->adminUser();

        $incident = IncidentRecord::create($this->validPayload([
            'case_number' => 'BLT-2026-088',
            'incident_type' => 'Other',
            'incident_type_other' => '<script>alert("other")</script>',
            'complainant_name' => '<script>alert("xss")</script>',
            'location_sitio' => 'Sitio <img src=x>',
            'narrative' => 'Narrative containing <script>window.hacked=true</script> payload.',
        ]));

        $this->actingAs($admin)->get(route('incidents.index'))
            ->assertOk()
            ->assertDontSee('<script>alert("xss")</script>', false)
            ->assertSee('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;', false);

        $this->actingAs($admin)->get(route('incidents.show', $incident))
            ->assertOk()
            ->assertDontSee('<script>window.hacked=true</script>', false)
            ->assertSee('&lt;script&gt;window.hacked=true&lt;/script&gt;', false);
    }

    public function test_show_edit_update_unique_ignore_and_admin_delete(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = $this->adminUser();
        $incident = IncidentRecord::where('case_number', 'BLT-2026-005')->firstOrFail();

        $this->actingAs($admin)->get(route('incidents.show', $incident))
            ->assertOk()
            ->assertSee('BLT-2026-005')
            ->assertSee('Verified Integrity (HMAC-SHA256)')
            ->assertSee('Print Certification');

        $this->actingAs($admin)->get('/incidents/999999')->assertNotFound();

        $this->actingAs($admin)
            ->from(route('incidents.edit', $incident))
            ->put(route('incidents.update', $incident), $this->validPayload([
                'case_number' => 'BLT-2026-001',
            ]))->assertRedirect(route('incidents.edit', $incident))
            ->assertSessionHasErrors(['case_number']);

        $this->actingAs($admin)->delete(route('incidents.destroy', $incident))
            ->assertRedirect(route('incidents.index'))
            ->assertSessionHas('success', 'Blotter record BLT-2026-005 has been deleted.');

        $this->assertDatabaseMissing('incident_records', ['id' => $incident->id]);
    }

    public function test_full_page_form_validation_preserves_old_input_and_exposes_restful_links(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = $this->adminUser();
        $existing = IncidentRecord::where('case_number', 'BLT-2026-001')->firstOrFail();

        // Dashboard renders progressive-enhancement RESTful href links and CSRF/DELETE forms
        $this->actingAs($admin)->get(route('incidents.index'))
            ->assertOk()
            ->assertSee('href="' . route('incidents.show', $existing) . '"', false)
            ->assertSee('href="' . route('incidents.edit', $existing) . '"', false)
            ->assertSee('name="_method" value="DELETE"', false);

        // Full-page create rejects duplicate case_number, future date, missing Other detail, and short narrative while preserving old()
        $this->actingAs($admin)
            ->from(route('incidents.create'))
            ->post(route('incidents.store'), [
                'case_number' => 'BLT-2026-001',
                'incident_type' => 'Other',
                'incident_type_other' => '',
                'complainant_name' => 'Preserved Resident Name',
                'location_municipality' => 'Calamba City',
                'location_barangay' => 'Brgy. Real',
                'location_purok' => 'Purok 2',
                'location_sitio' => 'Sitio Centro',
                'incident_date' => now()->addDays(3)->format('Y-m-d'),
                'resolution_status' => 'Pending',
                'priority' => 'Medium',
                'narrative' => 'Short',
            ])
            ->assertRedirect(route('incidents.create'))
            ->assertSessionHasErrors(['case_number', 'incident_type_other', 'incident_date', 'narrative'])
            ->assertSessionHasInput('complainant_name', 'Preserved Resident Name')
            ->assertSessionHasInput('location_municipality', 'Calamba City');

        // Full-page edit succeeds when keeping the same case_number (unique ignore)
        $this->actingAs($admin)
            ->from(route('incidents.edit', $existing))
            ->put(route('incidents.update', $existing), $this->validPayload([
                'case_number' => $existing->case_number,
                'resolution_status' => 'For Mediation',
                'narrative' => 'Updated narrative notes appended during full-page MVC edit check.',
            ]))
            ->assertRedirect(route('incidents.show', $existing))
            ->assertSessionHas('success', "Blotter record {$existing->case_number} has been updated.");

        $existing->refresh();
        $this->assertSame('For Mediation', $existing->resolution_status);
        $this->assertTrue($existing->hasValidIntegrity());
    }
}
