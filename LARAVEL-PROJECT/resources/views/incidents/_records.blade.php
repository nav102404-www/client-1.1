@php
    $canDelete = auth()->user()?->isAdmin() ?? false;
@endphp

@if ($incidents->isEmpty())
    <div class="empty-state">
        <div class="empty-state-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                <rect x="9" y="3" width="6" height="4" rx="1"/>
                <path d="M9 14l6-4M9 10l6 4"/>
            </svg>
        </div>
        <h2 class="empty-state-title">No blotter records found</h2>
        <p class="empty-state-text">
            @if ($hasActiveFilters)
                No docket entries matched your current search term, severity, or status filter.
            @else
                The barangay blotter ledger is currently empty. Log the first official case to begin.
            @endif
        </p>
        <div class="empty-state-actions">
            @if ($hasActiveFilters)
                <a href="{{ route('incidents.index') }}" class="btn btn-secondary" data-reset-filters>Reset Filters</a>
            @endif
            <button type="button" class="btn btn-primary" data-open-create-drawer>Log Official Blotter</button>
        </div>
    </div>
@else
    <div class="desktop-table-wrap">
        <table class="data-table">
            <thead>
                <tr>
                    <th scope="col" class="col-check">
                        <input type="checkbox" class="row-checkbox" data-select-all aria-label="Select all visible blotter records">
                    </th>
                    <th scope="col">Case docket</th>
                    <th scope="col">Classification &amp; summary</th>
                    <th scope="col">Parties</th>
                    <th scope="col">Location (Purok → City)</th>
                    <th scope="col">Resolution</th>
                    <th scope="col" class="col-actions">Actions</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($incidents as $incident)
                    <tr data-record-id="{{ $incident->id }}">
                        <td class="cell-check">
                            <input
                                type="checkbox"
                                class="row-checkbox"
                                value="{{ $incident->id }}"
                                data-row-select
                                aria-label="Select case {{ $incident->case_number }}"
                            >
                        </td>
                        <td class="cell-case">
                            <a href="{{ route('incidents.show', $incident) }}" class="case-link">
                                {{ $incident->case_number }}
                            </a>
                            <span class="case-date-sub">{{ $incident->incident_date->format('M d, Y') }}</span>
                            <span class="priority-pill {{ $incident->priorityBadgeClass() }}">
                                {{ $incident->priority }}
                            </span>
                        </td>
                        <td class="cell-type">
                            <div class="type-row">
                                <span class="type-name">{{ $incident->incident_type }}</span>
                                @if ($incident->incident_type === 'Other' && filled($incident->incident_type_other))
                                    <span class="other-spec-tag" title="{{ $incident->incident_type_other }}">
                                        {{ \Illuminate\Support\Str::limit($incident->incident_type_other, 32) }}
                                    </span>
                                @endif
                            </div>
                            <span class="narrative-preview">
                                {{ \Illuminate\Support\Str::limit($incident->narrative, 86) }}
                            </span>
                        </td>
                        <td class="cell-party">
                            <span class="party-primary">
                                <span class="pii-real">{{ $incident->complainant_name }}</span>
                                <span class="pii-masked">{{ \App\Models\IncidentRecord::maskPersonalName($incident->complainant_name) }}</span>
                            </span>
                            @if ($incident->respondent_name)
                                <span class="party-secondary">
                                    vs.
                                    <span class="pii-real">{{ $incident->respondent_name }}</span>
                                    <span class="pii-masked">{{ \App\Models\IncidentRecord::maskPersonalName($incident->respondent_name) }}</span>
                                </span>
                            @else
                                <span class="party-secondary party-secondary--muted">Respondent unknown</span>
                            @endif
                        </td>
                        <td class="cell-location">
                            <span class="loc-primary">
                                {{ $incident->location_purok }}@if (filled($incident->location_sitio)), {{ $incident->location_sitio }}@endif
                            </span>
                            @if (filled($incident->locationAreaLine()))
                                <span class="loc-secondary">{{ $incident->locationAreaLine() }}</span>
                            @endif
                        </td>
                        <td class="cell-status">
                            <select
                                class="inline-status-select {{ $incident->statusBadgeClass() }}"
                                data-inline-status
                                data-status-url="{{ route('incidents.update-status', $incident) }}"
                                data-current-status="{{ $incident->resolution_status }}"
                                aria-label="Change resolution status for {{ $incident->case_number }}"
                            >
                                @foreach ($statuses as $statusOption)
                                    <option value="{{ $statusOption }}" @selected($incident->resolution_status === $statusOption)>
                                        {{ $statusOption }}
                                    </option>
                                @endforeach
                            </select>
                        </td>
                        <td class="cell-actions">
                            <div class="action-group">
                                <a
                                    href="{{ route('incidents.show', $incident) }}"
                                    class="btn btn-ghost btn-xs"
                                    data-quick-view="{{ route('incidents.show', $incident) }}"
                                    title="Quick inspect case details (Ctrl+click for full Case Sheet)"
                                >
                                    View
                                </a>
                                <a
                                    href="{{ route('incidents.edit', $incident) }}"
                                    class="btn btn-outline btn-xs"
                                    data-quick-edit="{{ route('incidents.show', $incident) }}"
                                    title="Edit blotter in real time (Ctrl+click for full Edit Page)"
                                >
                                    Edit
                                </a>
                                @if ($canDelete)
                                    <form
                                        method="POST"
                                        action="{{ route('incidents.destroy', $incident) }}"
                                        class="inline-form"
                                        data-confirm-delete
                                        data-realtime-delete="true"
                                        data-case-number="{{ $incident->case_number }}"
                                        data-complainant="{{ $incident->complainant_name }}"
                                    >
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="btn btn-danger-outline btn-xs" title="Delete blotter (Admin only)">
                                            Delete
                                        </button>
                                    </form>
                                @endif
                            </div>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="mobile-cards-list" aria-label="Mobile blotter docket cards">
        @foreach ($incidents as $incident)
            <article class="mobile-case-card" data-record-id="{{ $incident->id }}">
                <div class="mobile-card-top">
                    <div class="mobile-card-id">
                        <input
                            type="checkbox"
                            class="row-checkbox"
                            value="{{ $incident->id }}"
                            data-row-select
                            aria-label="Select case {{ $incident->case_number }}"
                        >
                        <a href="{{ route('incidents.show', $incident) }}" class="case-link">
                            {{ $incident->case_number }}
                        </a>
                        <span class="priority-pill {{ $incident->priorityBadgeClass() }}">{{ $incident->priority }}</span>
                    </div>
                    <span class="mobile-card-date">{{ $incident->incident_date->format('M d, Y') }}</span>
                </div>

                <div class="mobile-card-type">
                    <span class="type-name">{{ $incident->incident_type }}</span>
                    @if ($incident->incident_type === 'Other' && filled($incident->incident_type_other))
                        <span class="other-spec-tag">{{ $incident->incident_type_other }}</span>
                    @endif
                </div>

                <p class="mobile-card-narrative">{{ \Illuminate\Support\Str::limit($incident->narrative, 120) }}</p>

                <div class="mobile-card-meta">
                    <div>
                        <span class="meta-k">Complainant:</span>
                        <strong>
                            <span class="pii-real">{{ $incident->complainant_name }}</span>
                            <span class="pii-masked">{{ \App\Models\IncidentRecord::maskPersonalName($incident->complainant_name) }}</span>
                        </strong>
                        @if ($incident->respondent_name)
                            <span class="meta-vs">
                                vs.
                                <span class="pii-real">{{ $incident->respondent_name }}</span>
                                <span class="pii-masked">{{ \App\Models\IncidentRecord::maskPersonalName($incident->respondent_name) }}</span>
                            </span>
                        @endif
                    </div>
                    <div>
                        <span class="meta-k">Location:</span>
                        <span>{{ $incident->fullLocation() }}</span>
                    </div>
                </div>

                <div class="mobile-card-status">
                    <label class="meta-k" for="mob_status_{{ $incident->id }}">Resolution:</label>
                    <select
                        id="mob_status_{{ $incident->id }}"
                        class="inline-status-select {{ $incident->statusBadgeClass() }}"
                        data-inline-status
                        data-status-url="{{ route('incidents.update-status', $incident) }}"
                        data-current-status="{{ $incident->resolution_status }}"
                    >
                        @foreach ($statuses as $statusOption)
                            <option value="{{ $statusOption }}" @selected($incident->resolution_status === $statusOption)>
                                {{ $statusOption }}
                            </option>
                        @endforeach
                    </select>
                </div>

                <div class="mobile-card-actions">
                    <a
                        href="{{ route('incidents.show', $incident) }}"
                        class="btn btn-ghost btn-sm"
                        data-quick-view="{{ route('incidents.show', $incident) }}"
                    >
                        View
                    </a>
                    <a href="{{ route('incidents.show', $incident) }}" class="btn btn-secondary btn-sm">
                        Sheet
                    </a>
                    <a
                        href="{{ route('incidents.edit', $incident) }}"
                        class="btn btn-outline btn-sm"
                        data-quick-edit="{{ route('incidents.show', $incident) }}"
                    >
                        Edit
                    </a>
                    @if ($canDelete)
                        <form
                            method="POST"
                            action="{{ route('incidents.destroy', $incident) }}"
                            class="inline-form"
                            data-confirm-delete
                            data-realtime-delete="true"
                            data-case-number="{{ $incident->case_number }}"
                            data-complainant="{{ $incident->complainant_name }}"
                        >
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="btn btn-danger-outline btn-sm">Delete</button>
                        </form>
                    @endif
                </div>
            </article>
        @endforeach
    </div>

    @if ($incidents->hasPages())
        <div class="panel-footer" data-live-pagination>
            {{ $incidents->links('incidents._pagination') }}
        </div>
    @endif
@endif
