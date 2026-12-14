@extends('layouts.app')

@section('title', 'Case Sheet ' . $incident->case_number)
@section('topbar_title', 'Case Sheet ' . $incident->case_number)

@section('content')
    @php
        $currentStep = $incident->resolutionStep();
        $isReferred = $incident->resolution_status === 'Referred to PNP';
        $canDelete = auth()->user()?->isAdmin() ?? false;
    @endphp

    <nav class="breadcrumb no-print" aria-label="Breadcrumb">
        <a href="{{ route('incidents.index') }}">Blotter Ledger</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ $incident->case_number }}</span>
    </nav>

    <article class="case-sheet ledger-panel">
        <div class="print-letterhead" aria-hidden="true">
            <div class="print-republic">Republic of the Philippines</div>
            <div class="print-barangay">{{ $incident->location_barangay ?: 'Barangay Hall' }}, {{ $incident->location_municipality ?: 'Local Government Unit' }}</div>
            <div class="print-doc-title">OFFICIAL BARANGAY BLOTTER CERTIFICATION</div>
        </div>

        <header class="case-sheet-header">
            <div>
                <span class="case-sheet-kicker">Official Barangay Blotter Case Sheet</span>
                <div class="case-sheet-title-row">
                    <h1 class="case-sheet-title">{{ $incident->case_number }}</h1>
                    <span class="badge badge--lg {{ $incident->statusBadgeClass() }}">
                        <span class="badge-dot" aria-hidden="true"></span>
                        <span>{{ $incident->resolution_status }}</span>
                    </span>
                    <span class="priority-pill priority-pill--lg {{ $incident->priorityBadgeClass() }}">
                        {{ $incident->priority }}
                    </span>
                </div>
            </div>

            <div class="case-sheet-actions no-print">
                <a href="{{ route('incidents.index') }}" class="btn btn-secondary">&larr; Ledger</a>
                <button type="button" class="btn btn-outline" data-print-sheet>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                        <polyline points="6 9 6 2 18 2 18 9"/>
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                        <rect x="6" y="14" width="12" height="8"/>
                    </svg>
                    <span>Print Certification</span>
                </button>
                <a href="{{ route('incidents.edit', $incident) }}" class="btn btn-primary">Edit Record</a>
                @if ($canDelete)
                    <form
                        method="POST"
                        action="{{ route('incidents.destroy', $incident) }}"
                        class="inline-form"
                        data-confirm-delete
                        data-case-number="{{ $incident->case_number }}"
                        data-complainant="{{ $incident->complainant_name }}"
                    >
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="btn btn-danger">Delete</button>
                    </form>
                @endif
            </div>
        </header>

        <div class="case-integrity-strip no-print">
            @if ($integrityValid)
                <div class="integrity-banner integrity-banner--valid">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                        <path d="M9 12l2 2 4-4"/>
                    </svg>
                    <span>
                        <strong>Verified Integrity (HMAC-SHA256)</strong> &middot; Seal <code class="mono-text">{{ substr((string) $incident->integrity_hash, 0, 16) }}…</code> &middot; Narrative &amp; Contact AES-256 Encrypted at Rest
                    </span>
                </div>
            @else
                <div class="integrity-banner integrity-banner--tampered" role="alert">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                    <span><strong>Integrity Warning:</strong> Stored HMAC-SHA256 seal does not match database contents. Investigate unauthorized modification.</span>
                </div>
            @endif
        </div>

        <div class="case-stepper-bar" aria-label="Resolution progress">
            <ol class="case-stepper">
                <li class="stepper-step {{ $currentStep >= 1 ? 'is-completed' : '' }} {{ $currentStep === 1 ? 'is-current' : '' }}">
                    <span class="stepper-node" aria-hidden="true">1</span>
                    <span class="stepper-text">
                        <span class="stepper-title">Logged / Pending</span>
                        <span class="stepper-desc">Initial blotter entry filed</span>
                    </span>
                </li>
                <li class="stepper-step {{ $currentStep >= 2 ? 'is-completed' : '' }} {{ $currentStep === 2 ? 'is-current' : '' }}">
                    <span class="stepper-node" aria-hidden="true">2</span>
                    <span class="stepper-text">
                        <span class="stepper-title">For Mediation</span>
                        <span class="stepper-desc">Lupon conciliation / hearing</span>
                    </span>
                </li>
                <li class="stepper-step {{ $currentStep === 3 ? ($isReferred ? 'is-escalated is-current' : 'is-completed is-current') : '' }}">
                    <span class="stepper-node" aria-hidden="true">3</span>
                    <span class="stepper-text">
                        <span class="stepper-title">{{ $isReferred ? 'Referred to PNP' : 'Settled' }}</span>
                        <span class="stepper-desc">
                            {{ $isReferred ? 'Endorsed to local police station' : 'Amicably resolved at barangay' }}
                        </span>
                    </span>
                </li>
            </ol>
        </div>

        <section class="case-sheet-body">
            <dl class="detail-grid">
                <div class="detail-item">
                    <dt>Case Number</dt>
                    <dd class="mono-text">{{ $incident->case_number }}</dd>
                </div>

                <div class="detail-item">
                    <dt>Incident Category</dt>
                    <dd>
                        <span>{{ $incident->incident_type }}</span>
                        @if ($incident->incident_type === 'Other' && filled($incident->incident_type_other))
                            <span class="other-spec-block">Specified: {{ $incident->incident_type_other }}</span>
                        @endif
                    </dd>
                </div>

                <div class="detail-item">
                    <dt>Incident Date</dt>
                    <dd>{{ $incident->incident_date->format('F d, Y') }}</dd>
                </div>

                <div class="detail-item">
                    <dt>Lupon Mediation Schedule</dt>
                    <dd>
                        @if ($incident->mediation_date)
                            {{ $incident->mediation_date->format('F d, Y') }}
                        @else
                            <span class="muted-italic">Not yet scheduled</span>
                        @endif
                    </dd>
                </div>

                <div class="detail-item">
                    <dt>Complainant Name</dt>
                    <dd>
                        <span class="pii-real">{{ $incident->complainant_name }}</span>
                        <span class="pii-masked">{{ \App\Models\IncidentRecord::maskPersonalName($incident->complainant_name) }}</span>
                    </dd>
                </div>

                <div class="detail-item">
                    <dt>Respondent Name</dt>
                    <dd>
                        @if ($incident->respondent_name)
                            <span class="pii-real">{{ $incident->respondent_name }}</span>
                            <span class="pii-masked">{{ \App\Models\IncidentRecord::maskPersonalName($incident->respondent_name) }}</span>
                        @else
                            <span class="muted-italic">Not specified / Unknown</span>
                        @endif
                    </dd>
                </div>

                <div class="detail-item">
                    <dt>Resident Contact # (AES-256 Encrypted)</dt>
                    <dd class="mono-text">
                        @if ($incident->contact_number)
                            <span class="pii-real">{{ $incident->contact_number }}</span>
                            <span class="pii-masked">{{ $incident->maskedContact() }}</span>
                        @else
                            <span class="muted-italic">Not provided</span>
                        @endif
                    </dd>
                </div>

                <div class="detail-item">
                    <dt>Duty Desk Officer</dt>
                    <dd>
                        @if ($incident->recorded_by)
                            {{ $incident->recorded_by }}
                        @else
                            <span class="muted-italic">Barangay Desk on Duty</span>
                        @endif
                    </dd>
                </div>
            </dl>

            <div class="location-card-breakdown">
                <h2 class="section-heading">Detailed Step-by-Step Incident Location</h2>
                <div class="location-steps-display">
                    <div class="loc-disp-item">
                        <span>1. Municipality / City</span>
                        <strong>{{ $incident->location_municipality ?: '—' }}</strong>
                    </div>
                    <div class="loc-disp-item">
                        <span>2. Barangay</span>
                        <strong>{{ $incident->location_barangay ?: '—' }}</strong>
                    </div>
                    <div class="loc-disp-item">
                        <span>3. Purok / Zone / Street</span>
                        <strong>{{ $incident->location_purok ?: '—' }}</strong>
                    </div>
                    <div class="loc-disp-item">
                        <span>4. Sitio / Compound / Landmark</span>
                        <strong>{{ $incident->location_sitio ?: '—' }}</strong>
                    </div>
                </div>
                <div class="full-address-banner">
                    <strong>Complete Address:</strong> {{ $incident->fullLocation() }}
                </div>
            </div>

            <div class="narrative-section">
                <h2 class="section-heading">Incident Narrative &amp; Initial Action Taken</h2>
                <div class="narrative-box">{{ $incident->narrative }}</div>
            </div>

            <div class="print-signatures" aria-hidden="true">
                <div class="signature-block">
                    <div class="signature-line"></div>
                    <span>Complainant Signature</span>
                </div>
                <div class="signature-block">
                    <div class="signature-line"></div>
                    <span>{{ $incident->recorded_by ?: 'Duty Barangay Secretary / Officer' }}</span>
                </div>
            </div>
        </section>

        <footer class="case-sheet-footer">
            <div class="audit-item">
                <span class="audit-label">Logged On:</span>
                <time datetime="{{ $incident->created_at->toIso8601String() }}">
                    {{ $incident->created_at->format('F d, Y \a\t h:i A') }}
                </time>
                <span class="audit-relative">({{ $incident->created_at->diffForHumans() }})</span>
            </div>
            <div class="audit-item">
                <span class="audit-label">Last Updated:</span>
                <time datetime="{{ $incident->updated_at->toIso8601String() }}">
                    {{ $incident->updated_at->format('F d, Y \a\t h:i A') }}
                </time>
                <span class="audit-relative">({{ $incident->updated_at->diffForHumans() }})</span>
            </div>
        </footer>
    </article>
@endsection
