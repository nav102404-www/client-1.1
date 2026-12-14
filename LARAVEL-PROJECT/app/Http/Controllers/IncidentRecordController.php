<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreIncidentRecordRequest;
use App\Http\Requests\UpdateIncidentRecordRequest;
use App\Models\IncidentRecord;
use App\Models\SecurityAuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class IncidentRecordController extends Controller
{
    /**
     * Neutralize Excel / spreadsheet CSV Formula Injection (DDE) payloads.
     */
    private function sanitizeCsvCell(?string $value): string
    {
        $str = (string) ($value ?? '');
        if ($str !== '' && preg_match('/^[=+\-@\t\r]/', $str) === 1) {
            return "'" . $str;
        }

        return $str;
    }

    /**
     * Build shared dashboard state (summary counters, analytics, and filtered paginator).
     *
     * @return array<string, mixed>
     */
    private function buildDashboardData(Request $request): array
    {
        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));
        $priority = trim((string) $request->query('priority', ''));
        $sort = trim((string) $request->query('sort', 'newest'));

        $allowedStatuses = array_merge(['active'], IncidentRecord::RESOLUTION_STATUSES);

        if ($status !== '' && ! in_array($status, $allowedStatuses, true)) {
            $status = '';
        }

        if ($priority !== '' && ! in_array($priority, IncidentRecord::PRIORITIES, true)) {
            $priority = '';
        }

        if (! array_key_exists($sort, IncidentRecord::SORT_OPTIONS)) {
            $sort = 'newest';
        }

        $totalCount = IncidentRecord::count();
        $activeCount = IncidentRecord::whereIn('resolution_status', IncidentRecord::ACTIVE_STATUSES)->count();
        $settledCount = IncidentRecord::where('resolution_status', 'Settled')->count();
        $urgentCount = IncidentRecord::where('priority', 'Urgent')
            ->whereIn('resolution_status', IncidentRecord::ACTIVE_STATUSES)
            ->count();

        $summary = [
            'total' => $totalCount,
            'active' => $activeCount,
            'settled' => $settledCount,
            'urgent' => $urgentCount,
            'activePct' => $totalCount > 0 ? (int) round(($activeCount / $totalCount) * 100) : 0,
            'settledPct' => $totalCount > 0 ? (int) round(($settledCount / $totalCount) * 100) : 0,
        ];

        $rawStatusCounts = IncidentRecord::query()
            ->selectRaw('resolution_status, COUNT(*) as aggregate')
            ->groupBy('resolution_status')
            ->pluck('aggregate', 'resolution_status')
            ->all();

        $statusCounts = [];
        foreach (IncidentRecord::RESOLUTION_STATUSES as $statusOption) {
            $statusCounts[$statusOption] = (int) ($rawStatusCounts[$statusOption] ?? 0);
        }

        $rawCategoryCounts = IncidentRecord::query()
            ->selectRaw('incident_type, COUNT(*) as aggregate')
            ->groupBy('incident_type')
            ->pluck('aggregate', 'incident_type')
            ->all();

        $categoryCounts = [];
        foreach (IncidentRecord::INCIDENT_TYPES as $typeOption) {
            $count = (int) ($rawCategoryCounts[$typeOption] ?? 0);
            $categoryCounts[$typeOption] = [
                'count' => $count,
                'pct' => $totalCount > 0 ? (int) round(($count / $totalCount) * 100) : 0,
            ];
        }

        $rawPriorityCounts = IncidentRecord::query()
            ->selectRaw('priority, COUNT(*) as aggregate')
            ->groupBy('priority')
            ->pluck('aggregate', 'priority')
            ->all();

        $priorityCounts = [];
        foreach (IncidentRecord::PRIORITIES as $priorityOption) {
            $count = (int) ($rawPriorityCounts[$priorityOption] ?? 0);
            $priorityCounts[$priorityOption] = [
                'count' => $count,
                'pct' => $totalCount > 0 ? (int) round(($count / $totalCount) * 100) : 0,
            ];
        }

        $incidents = IncidentRecord::query()
            ->search($search)
            ->status($status)
            ->priority($priority)
            ->sort($sort)
            ->paginate(10)
            ->withQueryString();

        return [
            'incidents' => $incidents,
            'summary' => $summary,
            'statusCounts' => $statusCounts,
            'categoryCounts' => $categoryCounts,
            'priorityCounts' => $priorityCounts,
            'search' => $search,
            'status' => $status,
            'priority' => $priority,
            'sort' => $sort,
            'incidentTypes' => IncidentRecord::INCIDENT_TYPES,
            'statuses' => IncidentRecord::RESOLUTION_STATUSES,
            'priorities' => IncidentRecord::PRIORITIES,
            'sortOptions' => IncidentRecord::SORT_OPTIONS,
            'hasActiveFilters' => $search !== '' || $status !== '' || $priority !== '' || $sort !== 'newest',
            'suggestedCaseNumber' => IncidentRecord::suggestNextCaseNumber(),
            'syncVersion' => IncidentRecord::syncVersion(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildLiveJsonPayload(Request $request): array
    {
        $data = $this->buildDashboardData($request);
        $incidents = $data['incidents'];

        $recordsHtml = view('incidents._records', [
            'incidents' => $incidents,
            'statuses' => $data['statuses'],
            'hasActiveFilters' => $data['hasActiveFilters'],
        ])->render();

        $metaText = $incidents->total() > 0
            ? sprintf(
                'Showing %d–%d of %d %s',
                $incidents->firstItem(),
                $incidents->lastItem(),
                $incidents->total(),
                $incidents->total() === 1 ? 'record' : 'records'
            )
            : 'Showing 0 matching records';

        return [
            'changed' => true,
            'sync_version' => $data['syncVersion'],
            'summary' => $data['summary'],
            'status_counts' => $data['statusCounts'],
            'category_counts' => $data['categoryCounts'],
            'priority_counts' => $data['priorityCounts'],
            'suggested_case_number' => $data['suggestedCaseNumber'],
            'total_matching' => $incidents->total(),
            'meta_text' => $metaText,
            'has_active_filters' => $data['hasActiveFilters'],
            'html_records' => $recordsHtml,
        ];
    }

    public function index(Request $request): View
    {
        return view('incidents.index', $this->buildDashboardData($request));
    }

    public function live(Request $request): JsonResponse
    {
        $ifVersion = trim((string) $request->query('if_version', ''));
        $currentVersion = IncidentRecord::syncVersion();

        if ($ifVersion !== '' && $ifVersion === $currentVersion) {
            return response()->json([
                'changed' => false,
                'sync_version' => $currentVersion,
            ]);
        }

        return response()->json($this->buildLiveJsonPayload($request));
    }

    public function create(Request $request): View
    {
        return view('incidents.create', [
            'incident' => null,
            'incidentTypes' => IncidentRecord::INCIDENT_TYPES,
            'statuses' => IncidentRecord::RESOLUTION_STATUSES,
            'priorities' => IncidentRecord::PRIORITIES,
            'suggestedCaseNumber' => IncidentRecord::suggestNextCaseNumber(),
            'defaultOfficer' => $request->user()?->name,
        ]);
    }

    public function store(StoreIncidentRecordRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if (empty($validated['recorded_by']) && $user) {
            $validated['recorded_by'] = trim(($user->position_title ? $user->position_title . ' ' : '') . $user->name);
        }
        $validated['created_by_user_id'] = $user?->id;

        $incident = IncidentRecord::create($validated);

        SecurityAuditLog::record(
            'RECORD_CREATED',
            $incident->case_number,
            "Logged {$incident->displayIncidentType()} ({$incident->priority} priority, AES-256 encrypted)."
        );

        $message = "Blotter record {$incident->case_number} has been saved & encrypted.";

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'record' => $incident->toApiArray(),
                'live' => $this->buildLiveJsonPayload($request),
            ], 201);
        }

        return redirect()
            ->route('incidents.index')
            ->with('success', $message);
    }

    public function show(Request $request, IncidentRecord $incident): View|JsonResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'record' => $incident->toApiArray(),
            ]);
        }

        return view('incidents.show', [
            'incident' => $incident,
            'integrityValid' => $incident->hasValidIntegrity(),
        ]);
    }

    public function edit(IncidentRecord $incident): View
    {
        return view('incidents.edit', [
            'incident' => $incident,
            'incidentTypes' => IncidentRecord::INCIDENT_TYPES,
            'statuses' => IncidentRecord::RESOLUTION_STATUSES,
            'priorities' => IncidentRecord::PRIORITIES,
            'suggestedCaseNumber' => null,
        ]);
    }

    public function update(UpdateIncidentRecordRequest $request, IncidentRecord $incident): RedirectResponse|JsonResponse
    {
        $incident->update($request->validated());
        $incident->refresh();

        SecurityAuditLog::record(
            'RECORD_UPDATED',
            $incident->case_number,
            "Updated blotter record (Status: {$incident->resolution_status}, Priority: {$incident->priority}); HMAC seal re-signed."
        );

        $message = "Blotter record {$incident->case_number} has been updated.";

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'record' => $incident->toApiArray(),
                'live' => $this->buildLiveJsonPayload($request),
            ]);
        }

        return redirect()
            ->route('incidents.show', $incident)
            ->with('success', $message);
    }

    public function updateStatus(Request $request, IncidentRecord $incident): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'resolution_status' => ['required', 'string', Rule::in(IncidentRecord::RESOLUTION_STATUSES)],
        ]);

        $previous = $incident->resolution_status;
        $incident->update([
            'resolution_status' => $validated['resolution_status'],
        ]);
        $incident->refresh();

        SecurityAuditLog::record(
            'STATUS_UPDATED',
            $incident->case_number,
            "Status changed from {$previous} to {$incident->resolution_status}."
        );

        $message = "Case {$incident->case_number} status updated to {$incident->resolution_status}.";

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'record' => $incident->toApiArray(),
                'live' => $this->buildLiveJsonPayload($request),
            ]);
        }

        return redirect()
            ->back()
            ->with('success', $message);
    }

    public function destroy(Request $request, IncidentRecord $incident): RedirectResponse|JsonResponse
    {
        $caseNumber = $incident->case_number;
        $incident->delete();

        SecurityAuditLog::record(
            'RECORD_DELETED',
            $caseNumber,
            'Permanently deleted blotter record via Administrator RBAC.'
        );

        $message = "Blotter record {$caseNumber} has been deleted.";

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'deleted_case_number' => $caseNumber,
                'live' => $this->buildLiveJsonPayload($request),
            ]);
        }

        return redirect()
            ->route('incidents.index')
            ->with('success', $message);
    }

    public function bulk(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'string', Rule::in(['status', 'delete'])],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:incident_records,id'],
            'resolution_status' => [
                'nullable',
                'required_if:action,status',
                'string',
                Rule::in(IncidentRecord::RESOLUTION_STATUSES),
            ],
        ]);

        // Strict server-side RBAC check: only Administrators may execute bulk permanent deletion
        if ($validated['action'] === 'delete' && ! $request->user()?->isAdmin()) {
            SecurityAuditLog::record(
                'UNAUTHORIZED_ACTION',
                'incidents/bulk',
                'Desk Officer attempted bulk permanent deletion without Administrator role.'
            );

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Access denied. Only Administrators can permanently delete blotter records.',
                ], 403);
            }

            abort(403, 'Access denied. Only Administrators can permanently delete blotter records.');
        }

        $ids = array_values(array_unique(array_map('intval', $validated['ids'])));
        $caseNumbers = IncidentRecord::whereIn('id', $ids)->pluck('case_number')->all();
        $affected = 0;

        DB::transaction(function () use ($validated, $ids, &$affected): void {
            if ($validated['action'] === 'delete') {
                $affected = IncidentRecord::whereIn('id', $ids)->delete();
            } else {
                $affected = IncidentRecord::whereIn('id', $ids)->update([
                    'resolution_status' => $validated['resolution_status'],
                    'updated_at' => now(),
                ]);
            }
        });

        $plural = $affected === 1 ? 'record' : 'records';
        if ($validated['action'] === 'delete') {
            SecurityAuditLog::record('BULK_DELETED', implode(', ', $caseNumbers), "Bulk deleted {$affected} {$plural}.");
            $message = "{$affected} blotter {$plural} permanently deleted.";
        } else {
            SecurityAuditLog::record(
                'BULK_UPDATED',
                implode(', ', $caseNumbers),
                "Bulk updated {$affected} {$plural} to {$validated['resolution_status']}."
            );
            $message = "{$affected} blotter {$plural} updated to {$validated['resolution_status']}.";
        }

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'affected' => $affected,
                'live' => $this->buildLiveJsonPayload($request),
            ]);
        }

        return redirect()
            ->route('incidents.index')
            ->with('success', $message);
    }

    public function export(Request $request): StreamedResponse
    {
        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));
        $priority = trim((string) $request->query('priority', ''));
        $sort = trim((string) $request->query('sort', 'newest'));

        $records = IncidentRecord::query()
            ->search($search)
            ->status($status)
            ->priority($priority)
            ->sort($sort)
            ->get();

        SecurityAuditLog::record(
            'CSV_EXPORTED',
            "{$records->count()} records",
            'Exported sanitized UTF-8 CSV report.'
        );

        $filename = 'barangay-blotter-log-' . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($records): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Case Number',
                'Incident Date',
                'Incident Type',
                'Other Type Detail',
                'Priority',
                'Resolution Status',
                'Complainant',
                'Respondent',
                'Contact Number',
                'Municipality / City',
                'Barangay',
                'Purok / Zone',
                'Sitio / Landmark',
                'Mediation Schedule',
                'Duty Desk Officer',
                'Narrative',
                'Integrity Seal (HMAC-SHA256)',
                'Logged At',
            ]);

            foreach ($records as $record) {
                fputcsv($handle, [
                    $this->sanitizeCsvCell($record->case_number),
                    $this->sanitizeCsvCell($record->incident_date?->format('Y-m-d')),
                    $this->sanitizeCsvCell($record->incident_type),
                    $this->sanitizeCsvCell($record->incident_type_other ?? ''),
                    $this->sanitizeCsvCell($record->priority),
                    $this->sanitizeCsvCell($record->resolution_status),
                    $this->sanitizeCsvCell($record->complainant_name),
                    $this->sanitizeCsvCell($record->respondent_name ?? 'Not specified'),
                    $this->sanitizeCsvCell($record->contact_number ?? ''),
                    $this->sanitizeCsvCell($record->location_municipality),
                    $this->sanitizeCsvCell($record->location_barangay),
                    $this->sanitizeCsvCell($record->location_purok),
                    $this->sanitizeCsvCell($record->location_sitio),
                    $this->sanitizeCsvCell($record->mediation_date?->format('Y-m-d') ?? ''),
                    $this->sanitizeCsvCell($record->recorded_by ?? ''),
                    $this->sanitizeCsvCell($record->narrative),
                    $this->sanitizeCsvCell($record->integrity_hash ?? ''),
                    $this->sanitizeCsvCell($record->created_at?->format('Y-m-d H:i:s')),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
