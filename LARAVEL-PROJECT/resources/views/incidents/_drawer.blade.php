{{-- Real-Time Slide-Over Quick Log / Quick Edit Drawer --}}
<div class="drawer-backdrop" id="blotterFormDrawer" hidden aria-hidden="true">
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="formDrawerTitle">
        <header class="drawer-header">
            <div>
                <span class="drawer-eyebrow" id="formDrawerEyebrow">Real-time encrypted blotter entry</span>
                <h2 class="drawer-title" id="formDrawerTitle">Log Official Blotter</h2>
            </div>
            <button type="button" class="drawer-close" data-close-drawer="blotterFormDrawer" aria-label="Close drawer">&times;</button>
        </header>

        <form
            id="realtimeBlotterForm"
            method="POST"
            action="{{ route('incidents.store') }}"
            novalidate
            class="drawer-form"
            data-store-url="{{ route('incidents.store') }}"
        >
            @csrf
            <input type="hidden" name="_method" value="POST" id="drawerMethodInput">

            <div class="drawer-body">
                @include('incidents._form', [
                    'idPrefix' => 'drawer_',
                    'isDrawer' => true,
                    'incident' => null,
                    'incidentTypes' => $incidentTypes,
                    'statuses' => $statuses,
                    'priorities' => $priorities,
                    'suggestedCaseNumber' => $suggestedCaseNumber,
                ])
            </div>

            <footer class="drawer-footer">
                <button type="button" class="btn btn-secondary" data-close-drawer="blotterFormDrawer">Cancel</button>
                <button type="submit" class="btn btn-primary" id="drawerSubmitBtn">
                    Save &amp; Encrypt Record
                </button>
            </footer>
        </form>
    </div>
</div>

{{-- Real-Time Slide-Over Quick View Drawer --}}
<div class="drawer-backdrop" id="blotterViewDrawer" hidden aria-hidden="true">
    <div class="drawer-panel drawer-panel--view" role="dialog" aria-modal="true" aria-labelledby="viewDrawerTitle">
        <header class="drawer-header">
            <div>
                <span class="drawer-eyebrow">Official blotter quick sheet</span>
                <div class="drawer-title-row">
                    <h2 class="drawer-title mono-text" id="viewDrawerTitle">BLT-2026-000</h2>
                    <span class="badge" id="viewDrawerStatusBadge">Pending</span>
                    <span class="priority-pill" id="viewDrawerPriorityBadge">Medium</span>
                </div>
            </div>
            <button type="button" class="drawer-close" data-close-drawer="blotterViewDrawer" aria-label="Close quick view">&times;</button>
        </header>

        <div class="drawer-body" id="viewDrawerContent">
            <div class="integrity-banner integrity-banner--valid" id="qvIntegrityBanner">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    <path d="M9 12l2 2 4-4"/>
                </svg>
                <span id="qvIntegrityText">HMAC-SHA256 Integrity Verified &middot; AES-256 Decrypted</span>
            </div>

            <div class="quick-view-grid">
                <div class="detail-item">
                    <span class="detail-k">Incident Type</span>
                    <strong class="detail-v" id="qvIncidentType">—</strong>
                </div>
                <div class="detail-item">
                    <span class="detail-k">Incident Date</span>
                    <strong class="detail-v" id="qvIncidentDate">—</strong>
                </div>
                <div class="detail-item">
                    <span class="detail-k">Complainant</span>
                    <strong class="detail-v" id="qvComplainant">—</strong>
                </div>
                <div class="detail-item">
                    <span class="detail-k">Respondent</span>
                    <strong class="detail-v" id="qvRespondent">—</strong>
                </div>
                <div class="detail-item">
                    <span class="detail-k">Contact # (Encrypted)</span>
                    <strong class="detail-v mono-text" id="qvContact">—</strong>
                </div>
                <div class="detail-item">
                    <span class="detail-k">Mediation Schedule</span>
                    <strong class="detail-v" id="qvMediationDate">—</strong>
                </div>
                <div class="detail-item detail-item--full">
                    <span class="detail-k">Duty Desk Officer</span>
                    <strong class="detail-v" id="qvRecordedBy">—</strong>
                </div>
            </div>

            <div class="location-card-breakdown">
                <h3 class="section-heading">Step-by-Step Location</h3>
                <div class="location-steps-display">
                    <div class="loc-disp-item"><span>1. Municipality / City</span><strong id="qvMunicipality">—</strong></div>
                    <div class="loc-disp-item"><span>2. Barangay</span><strong id="qvBarangay">—</strong></div>
                    <div class="loc-disp-item"><span>3. Purok / Zone</span><strong id="qvPurok">—</strong></div>
                    <div class="loc-disp-item"><span>4. Sitio / Landmark</span><strong id="qvSitio">—</strong></div>
                </div>
            </div>

            <div class="narrative-section">
                <h3 class="section-heading">Decrypted Incident Narrative</h3>
                <div class="narrative-box" id="qvNarrative">—</div>
            </div>

            <div class="quick-view-timestamps">
                <span><strong>Logged:</strong> <span id="qvCreatedAt">—</span></span>
                <span><strong>Updated:</strong> <span id="qvUpdatedAt">—</span></span>
            </div>
        </div>

        <footer class="drawer-footer drawer-footer--between">
            <a href="#" class="btn btn-outline" id="qvFullSheetLink">Printable Case Sheet &rarr;</a>
            <div class="drawer-footer-actions">
                <button type="button" class="btn btn-primary" id="qvQuickEditBtn">Quick Edit</button>
                <button type="button" class="btn btn-secondary" data-close-drawer="blotterViewDrawer">Close</button>
            </div>
        </footer>
    </div>
</div>
