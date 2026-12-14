@extends('layouts.app')

@section('title', 'Incident & Blotter Ledger')
@section('topbar_title', 'Incident & Blotter Ledger')

@section('content')
    @php
        $canDelete = auth()->user()?->isAdmin() ?? false;
    @endphp

    <div
        id="dashboardApp"
        data-live-url="{{ route('incidents.live') }}"
        data-bulk-url="{{ route('incidents.bulk') }}"
        data-export-url="{{ route('incidents.export') }}"
        data-index-url="{{ route('incidents.index') }}"
        data-sync-version="{{ $syncVersion }}"
        data-suggested-case="{{ $suggestedCaseNumber }}"
    >
        <header class="workspace-head">
            <div>
                <h1 class="editorial-title">Incident &amp; Blotter Ledger</h1>
                <p class="editorial-sub">Official barangay case intake, 4-step location indexing, and encrypted Lupon mediation tracking.</p>
            </div>
            <div class="workspace-head-actions">
                <a
                    href="{{ route('incidents.export', array_filter(['search' => $search, 'status' => $status, 'priority' => $priority, 'sort' => $sort !== 'newest' ? $sort : null])) }}"
                    class="btn btn-secondary"
                    id="exportCsvBtn"
                >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    <span>Export CSV</span>
                </a>
                <button type="button" class="btn btn-primary" data-open-create-drawer>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                        <path d="M12 5v14M5 12h14"/>
                    </svg>
                    <span>Log Official Blotter</span>
                </button>
            </div>
        </header>

        {{-- Anti-Slop Asymmetric Telemetry Band (Single Hairline Strip + Compact Breakdown Matrix) --}}
        <section class="telemetry-band" aria-label="Registry telemetry and case breakdown">
            <div class="telemetry-ledger" role="group" aria-label="Primary ledger counts">
                <a href="{{ route('incidents.index') }}"
                   class="telemetry-cell {{ $status === '' && $search === '' && $priority === '' ? 'is-selected' : '' }}"
                   data-stat-filter="all">
                    <span class="telemetry-label">Total blotters</span>
                    <strong class="telemetry-figure" data-stat-value="total">{{ $summary['total'] }}</strong>
                    <div class="telemetry-rule"><span class="telemetry-rule-fill telemetry-rule--total" style="width: 100%"></span></div>
                    <span class="telemetry-foot">Complete barangay docket</span>
                </a>

                <a href="{{ route('incidents.index', array_filter(['search' => $search, 'status' => 'active', 'priority' => $priority, 'sort' => $sort !== 'newest' ? $sort : null])) }}"
                   class="telemetry-cell {{ $status === 'active' ? 'is-selected' : '' }}"
                   data-stat-filter="active">
                    <span class="telemetry-label">Pending &amp; mediation</span>
                    <div class="telemetry-figure-row">
                        <strong class="telemetry-figure" data-stat-value="active">{{ $summary['active'] }}</strong>
                        <span class="telemetry-delta telemetry-delta--warn" data-stat-pct="active">{{ $summary['activePct'] }}%</span>
                    </div>
                    <div class="telemetry-rule"><span class="telemetry-rule-fill telemetry-rule--active" data-stat-bar="active" style="width: {{ $summary['activePct'] }}%"></span></div>
                    <span class="telemetry-foot">Open for desk or Lupon action</span>
                </a>

                <a href="{{ route('incidents.index', array_filter(['search' => $search, 'status' => 'Settled', 'priority' => $priority, 'sort' => $sort !== 'newest' ? $sort : null])) }}"
                   class="telemetry-cell {{ $status === 'Settled' ? 'is-selected' : '' }}"
                   data-stat-filter="Settled">
                    <span class="telemetry-label">Settled cases</span>
                    <div class="telemetry-figure-row">
                        <strong class="telemetry-figure" data-stat-value="settled">{{ $summary['settled'] }}</strong>
                        <span class="telemetry-delta telemetry-delta--ok" data-stat-pct="settled">{{ $summary['settledPct'] }}%</span>
                    </div>
                    <div class="telemetry-rule"><span class="telemetry-rule-fill telemetry-rule--settled" data-stat-bar="settled" style="width: {{ $summary['settledPct'] }}%"></span></div>
                    <span class="telemetry-foot">Resolved via conciliation</span>
                </a>
            </div>

            <div class="telemetry-matrix">
                <div class="matrix-section">
                    <div class="matrix-head">
                        <span class="matrix-title">Severity filter</span>
                        <span class="matrix-caption">Click to narrow</span>
                    </div>
                    <div class="severity-segment-row">
                        @foreach ($priorityCounts as $pName => $pStats)
                            <button
                                type="button"
                                class="severity-seg severity-seg--{{ strtolower($pName) }} {{ $priority === $pName ? 'is-active' : '' }}"
                                data-priority-tile="{{ $pName }}"
                                title="Filter by {{ $pName }} severity"
                            >
                                <span class="severity-seg-name">{{ $pName }}</span>
                                <strong class="severity-seg-val" data-priority-count="{{ $pName }}">{{ $pStats['count'] }}</strong>
                            </button>
                        @endforeach
                    </div>
                </div>

                <div class="matrix-section matrix-section--bars">
                    <div class="matrix-head">
                        <span class="matrix-title">Incident distribution</span>
                        <span class="matrix-caption" id="liveSyncTimestamp">Live MySQL</span>
                    </div>
                    <div class="compact-bars">
                        @foreach ($categoryCounts as $catName => $catStats)
                            <div class="compact-bar-row" data-category-bar="{{ $catName }}">
                                <span class="compact-bar-name">{{ $catName }}</span>
                                <div class="compact-bar-track">
                                    <span class="compact-bar-fill" data-category-fill style="width: {{ $catStats['pct'] }}%"></span>
                                </div>
                                <strong class="compact-bar-num" data-category-count>{{ $catStats['count'] }}</strong>
                            </div>
                        @endforeach
                    </div>
                </div>
            </div>
        </section>

        {{-- Unified Ledger Panel with Underline Status Tabs & Page-Level Control Bar --}}
        <section class="ledger-panel" aria-label="Blotter docket records">
            <div class="ledger-tabs" role="navigation" aria-label="Filter by case status">
                <a href="{{ route('incidents.index', array_filter(['search' => $search, 'priority' => $priority, 'sort' => $sort !== 'newest' ? $sort : null])) }}"
                   class="ledger-tab {{ $status === '' ? 'is-active' : '' }}"
                   data-status-chip="">
                    <span>All cases</span>
                    <span class="tab-count" data-chip-count="all">{{ $summary['total'] }}</span>
                </a>
                @foreach ($statuses as $statusOption)
                    <a href="{{ route('incidents.index', array_filter(['search' => $search, 'status' => $statusOption, 'priority' => $priority, 'sort' => $sort !== 'newest' ? $sort : null])) }}"
                       class="ledger-tab {{ $status === $statusOption ? 'is-active' : '' }}"
                       data-status-chip="{{ $statusOption }}">
                        <span>{{ $statusOption }}</span>
                        <span class="tab-count" data-chip-count="{{ $statusOption }}">{{ $statusCounts[$statusOption] ?? 0 }}</span>
                    </a>
                @endforeach
            </div>

            <div class="ledger-toolbar">
                <form method="GET" action="{{ route('incidents.index') }}" class="filter-form" id="dashboardFilterForm" role="search">
                    <div class="filter-field filter-field--search">
                        <label for="search" class="sr-only">Search by Case Number, Complainant, Location, or Custom Incident Type</label>
                        <span class="input-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <circle cx="11" cy="11" r="7"/>
                                <path d="M21 21l-4.35-4.35"/>
                            </svg>
                        </span>
                        <input
                            type="search"
                            id="search"
                            name="search"
                            value="{{ $search }}"
                            placeholder="Search case #, complainant, municipality, barangay, purok, sitio..."
                            class="form-control form-control--with-icon"
                            autocomplete="off"
                        >
                    </div>

                    <div class="filter-field filter-field--status">
                        <label for="status" class="sr-only">Filter by Resolution Status</label>
                        <select id="status" name="status" class="form-control">
                            <option value="">All statuses</option>
                            <option value="active" @selected($status === 'active')>Pending &amp; Mediation</option>
                            @foreach ($statuses as $statusOption)
                                <option value="{{ $statusOption }}" @selected($status === $statusOption)>
                                    {{ $statusOption }}
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="filter-field filter-field--priority">
                        <label for="priorityFilter" class="sr-only">Filter by Severity</label>
                        <select id="priorityFilter" name="priority" class="form-control">
                            <option value="">All severities</option>
                            @foreach ($priorities as $priorityOption)
                                <option value="{{ $priorityOption }}" @selected($priority === $priorityOption)>
                                    {{ $priorityOption }}
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="filter-field filter-field--sort">
                        <label for="sort" class="sr-only">Sort Records</label>
                        <select id="sort" name="sort" class="form-control">
                            @foreach ($sortOptions as $sortKey => $sortLabel)
                                <option value="{{ $sortKey }}" @selected($sort === $sortKey)>
                                    {{ $sortLabel }}
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="filter-actions">
                        <button type="submit" class="btn btn-secondary">Apply</button>
                        <a href="{{ route('incidents.index') }}" class="btn btn-ghost" id="resetFilterBtn" data-reset-filters @if (! $hasActiveFilters) hidden @endif>Reset</a>
                    </div>
                </form>

                <div class="records-meta-bar">
                    <div class="records-meta" id="recordsMetaText">
                        @if ($incidents->total() > 0)
                            Showing <strong>{{ $incidents->firstItem() }}&ndash;{{ $incidents->lastItem() }}</strong> of
                            <strong>{{ $incidents->total() }}</strong>
                            {{ \Illuminate\Support\Str::plural('record', $incidents->total()) }}
                        @else
                            Showing <strong>0</strong> matching records
                        @endif
                    </div>
                    <span class="records-security-note">
                        @if (! $canDelete)
                            Desk Officer view &middot; Permanent delete requires Administrator role
                        @else
                            Administrator RBAC &middot; All actions audit-logged
                        @endif
                    </span>
                </div>
            </div>

            <div id="liveRecordsContainer" class="live-records-container">
                @include('incidents._records')
            </div>
        </section>

        {{-- Floating Frosted Bulk Action Bar --}}
        <div class="bulk-bar" id="bulkActionBar" hidden aria-live="polite">
            <div class="bulk-bar-left">
                <span class="bulk-count-badge" id="bulkSelectedCount">0</span>
                <span class="bulk-label">selected case(s)</span>
            </div>
            <div class="bulk-bar-actions">
                <select id="bulkStatusSelect" class="form-control bulk-status-select" aria-label="Select status for bulk update">
                    @foreach ($statuses as $statusOption)
                        <option value="{{ $statusOption }}">Set to {{ $statusOption }}</option>
                    @endforeach
                </select>
                <button type="button" class="btn btn-primary btn-sm" id="bulkApplyStatusBtn">Update Status</button>
                @if ($canDelete)
                    <button type="button" class="btn btn-danger btn-sm" id="bulkDeleteBtn">Delete Selected</button>
                @endif
                <button type="button" class="btn btn-secondary btn-sm" id="bulkClearBtn">Clear</button>
            </div>
        </div>

        @include('incidents._drawer')
    </div>
@endsection
