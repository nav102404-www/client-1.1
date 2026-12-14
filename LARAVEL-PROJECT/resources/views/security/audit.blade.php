@extends('layouts.app')

@section('title', 'Security & Audit Center')
@section('topbar_title', 'Security & Audit Center')

@section('content')
    <div class="workspace-head">
        <div>
            <h1 class="editorial-title">Security Posture &amp; Audit Trail</h1>
            <p class="editorial-sub">Cryptographic verification, credential protection status, and immutable access history for Barangay Administrators.</p>
        </div>
        <div class="workspace-head-actions">
            <a href="{{ route('security.account') }}" class="btn btn-secondary">Password &amp; Session</a>
            <a href="{{ route('incidents.index') }}" class="btn btn-primary">Return to Ledger</a>
        </div>
    </div>

    <section class="posture-strip" aria-label="Cryptographic security posture">
        <div class="posture-cell">
            <span class="posture-label">Field Encryption at Rest</span>
            <strong class="posture-value posture-value--ok">AES-256-CBC Active</strong>
            <span class="posture-meta">Narratives &amp; resident contact numbers stored as ciphertext</span>
        </div>

        <div class="posture-cell">
            <span class="posture-label">HMAC-SHA256 Record Integrity</span>
            <strong class="posture-value {{ $posture['tampered_records'] === 0 ? 'posture-value--ok' : 'posture-value--alert' }}">
                {{ $posture['verified_records'] }} / {{ $posture['total_records'] }} Verified
            </strong>
            <span class="posture-meta">
                {{ $posture['tampered_records'] === 0 ? 'Zero database tampering detected' : $posture['tampered_records'] . ' record(s) failed seal verification' }}
            </span>
        </div>

        <div class="posture-cell">
            <span class="posture-label">Session &amp; HTTP Hardening</span>
            <strong class="posture-value posture-value--ok">
                {{ $posture['session_encrypted'] ? 'Encrypted · HttpOnly' : 'HttpOnly · Strict CSP' }}
            </strong>
            <span class="posture-meta">CSP script-src 'self', X-Frame-Options DENY, CSRF &amp; 5/min lockout</span>
        </div>

        <div class="posture-cell">
            <span class="posture-label">Security Alerts (24h)</span>
            <strong class="posture-value {{ ($posture['failed_logins_24h'] + $posture['unauthorized_24h']) > 0 ? 'posture-value--warn' : '' }}">
                {{ $posture['failed_logins_24h'] }} failed &middot; {{ $posture['unauthorized_24h'] }} blocked
            </strong>
            <span class="posture-meta">{{ $posture['total_officers'] }} authorized officer accounts active</span>
        </div>
    </section>

    <section class="ledger-panel" aria-label="Immutable security audit log">
        <div class="ledger-toolbar">
            <form method="GET" action="{{ route('security.audit') }}" class="audit-filter-bar">
                <div class="audit-filter-left">
                    <h2 class="section-subtitle">Immutable Security Event Ledger</h2>
                    <span class="records-meta">{{ $logs->total() }} recorded {{ \Illuminate\Support\Str::plural('event', $logs->total()) }}</span>
                </div>
                <div class="audit-filter-controls">
                    <label for="eventFilter" class="sr-only">Filter by security event type</label>
                    <select id="eventFilter" name="event" class="form-control">
                        <option value="">All Security Events</option>
                        @foreach ($eventTypes as $type)
                            <option value="{{ $type }}" @selected($eventFilter === $type)>{{ $type }}</option>
                        @endforeach
                    </select>
                    <button type="submit" class="btn btn-primary">Filter</button>
                    @if ($eventFilter !== '')
                        <a href="{{ route('security.audit') }}" class="btn btn-secondary">Reset</a>
                    @endif
                </div>
            </form>
        </div>

        @if ($logs->isEmpty())
            <div class="empty-state">
                <h3 class="empty-state-title">No security audit entries yet</h3>
                <p class="empty-state-text">Authentication, RBAC blocks, exports, and CRUD mutations will be logged here automatically.</p>
            </div>
        @else
            <div class="desktop-table-wrap">
                <table class="data-table audit-table">
                    <thead>
                        <tr>
                            <th scope="col">Timestamp</th>
                            <th scope="col">Event</th>
                            <th scope="col">Actor &amp; Role</th>
                            <th scope="col">Target</th>
                            <th scope="col">Details</th>
                            <th scope="col">Source IP</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($logs as $log)
                            <tr>
                                <td class="mono-text cell-nowrap">{{ $log->created_at?->format('M d, Y H:i:s') }}</td>
                                <td class="cell-nowrap">
                                    <span class="audit-tag {{ $log->severityClass() }}">{{ $log->event_type }}</span>
                                </td>
                                <td>
                                    <strong class="party-primary">{{ $log->actor_name }}</strong>
                                    <span class="party-secondary">{{ ucfirst($log->actor_role) }}</span>
                                </td>
                                <td class="mono-text">{{ $log->target_reference ?: '—' }}</td>
                                <td class="audit-details-cell">{{ $log->details ?: '—' }}</td>
                                <td class="mono-text cell-nowrap">{{ $log->ip_address ?: '127.0.0.1' }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>

            <div class="mobile-cards-list">
                @foreach ($logs as $log)
                    <article class="mobile-case-card">
                        <div class="mobile-card-top">
                            <span class="audit-tag {{ $log->severityClass() }}">{{ $log->event_type }}</span>
                            <span class="mono-text mobile-card-date">{{ $log->created_at?->format('M d, H:i') }}</span>
                        </div>
                        <div class="mobile-card-meta">
                            <div><span class="meta-k">Actor:</span> <strong>{{ $log->actor_name }}</strong> ({{ $log->actor_role }})</div>
                            <div><span class="meta-k">Target:</span> <span class="mono-text">{{ $log->target_reference ?: '—' }}</span></div>
                            <div><span class="meta-k">IP:</span> <span class="mono-text">{{ $log->ip_address ?: '127.0.0.1' }}</span></div>
                        </div>
                        <p class="mobile-card-narrative">{{ $log->details }}</p>
                    </article>
                @endforeach
            </div>

            @if ($logs->hasPages())
                <div class="panel-footer">
                    {{ $logs->links('incidents._pagination') }}
                </div>
            @endif
        @endif
    </section>
@endsection
