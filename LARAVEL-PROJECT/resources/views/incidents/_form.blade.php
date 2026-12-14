@php
    $idPrefix = $idPrefix ?? '';
    $isDrawer = (bool) ($isDrawer ?? false);
    $selectedIncidentType = $isDrawer ? '' : old('incident_type', $incident?->incident_type ?? '');
    $showOtherInitial = $selectedIncidentType === 'Other' || (! $isDrawer && $errors->has('incident_type_other'));
    $cityListId = $idPrefix . 'ph_municipalities_list';
    $brgyListId = $idPrefix . 'ph_barangays_list';
@endphp

@if (! $isDrawer && $errors->any())
    <div class="alert alert-danger alert-validation" role="alert">
        <div class="alert-body">
            <span class="alert-icon" aria-hidden="true">!</span>
            <div>
                <strong>Please correct the highlighted {{ \Illuminate\Support\Str::plural('field', $errors->count()) }} before saving.</strong>
                <span class="alert-subtext">Your entered values have been preserved.</span>
            </div>
        </div>
    </div>
@endif

@if ($isDrawer)
    <div class="alert alert-danger alert-validation" role="alert" data-drawer-error-banner hidden>
        <div class="alert-body">
            <span class="alert-icon" aria-hidden="true">!</span>
            <div>
                <strong>Please correct the highlighted fields below.</strong>
                <span class="alert-subtext" data-drawer-error-summary>Review your entries and try again.</span>
            </div>
        </div>
    </div>
@endif

<fieldset class="form-section">
    <legend class="form-section-legend">
        <span class="section-step" aria-hidden="true">1</span>
        <span>Case Identification, Classification &amp; Priority</span>
    </legend>

    <div class="form-grid">
        <div class="form-group">
            <div class="label-row">
                <label for="{{ $idPrefix }}case_number" class="form-label">
                    Case Number <span class="required-mark" aria-hidden="true">*</span>
                </label>
                @if (! empty($suggestedCaseNumber) || $isDrawer)
                    <button
                        type="button"
                        class="btn-suggest"
                        data-suggest-case="{{ $suggestedCaseNumber ?? '' }}"
                        data-target-input="{{ $idPrefix }}case_number"
                        @if (empty($suggestedCaseNumber)) hidden @endif
                    >
                        Use {{ $suggestedCaseNumber ?? '' }}
                    </button>
                @endif
            </div>
            <input
                type="text"
                id="{{ $idPrefix }}case_number"
                name="case_number"
                maxlength="30"
                value="{{ $isDrawer ? '' : old('case_number', $incident?->case_number ?? '') }}"
                placeholder="{{ $suggestedCaseNumber ?? 'BLT-2026-007' }}"
                class="form-control mono-input {{ ! $isDrawer && $errors->has('case_number') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('case_number') ? 'true' : 'false' }}"
                autocomplete="off"
            >
            <span class="form-hint">Official docket format: BLT-YYYY-NNN.</span>
            <p class="field-error" role="alert" data-error-for="case_number" @if ($isDrawer || ! $errors->has('case_number')) hidden @endif>
                @if (! $isDrawer) @error('case_number') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}incident_date" class="form-label">
                Incident Date <span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
                type="date"
                id="{{ $idPrefix }}incident_date"
                name="incident_date"
                max="{{ now()->toDateString() }}"
                value="{{ $isDrawer ? '' : old('incident_date', $incident?->incident_date?->format('Y-m-d') ?? '') }}"
                class="form-control {{ ! $isDrawer && $errors->has('incident_date') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('incident_date') ? 'true' : 'false' }}"
            >
            <span class="form-hint">Date the incident occurred (today or earlier).</span>
            <p class="field-error" role="alert" data-error-for="incident_date" @if ($isDrawer || ! $errors->has('incident_date')) hidden @endif>
                @if (! $isDrawer) @error('incident_date') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}incident_type" class="form-label">
                Incident Type <span class="required-mark" aria-hidden="true">*</span>
            </label>
            <select
                id="{{ $idPrefix }}incident_type"
                name="incident_type"
                data-incident-type-select
                class="form-control {{ ! $isDrawer && $errors->has('incident_type') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('incident_type') ? 'true' : 'false' }}"
            >
                <option value="">-- Select Incident Category --</option>
                @foreach ($incidentTypes as $typeOption)
                    <option value="{{ $typeOption }}" @selected(! $isDrawer && $selectedIncidentType === $typeOption)>
                        {{ $typeOption }}
                    </option>
                @endforeach
            </select>
            <p class="field-error" role="alert" data-error-for="incident_type" @if ($isDrawer || ! $errors->has('incident_type')) hidden @endif>
                @if (! $isDrawer) @error('incident_type') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}priority" class="form-label">
                Severity / Priority <span class="required-mark" aria-hidden="true">*</span>
            </label>
            <select
                id="{{ $idPrefix }}priority"
                name="priority"
                class="form-control {{ ! $isDrawer && $errors->has('priority') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('priority') ? 'true' : 'false' }}"
            >
                @foreach ($priorities as $priorityOption)
                    <option value="{{ $priorityOption }}" @selected((! $isDrawer ? old('priority', $incident?->priority ?? 'Medium') : 'Medium') === $priorityOption)>
                        {{ $priorityOption }}
                    </option>
                @endforeach
            </select>
            <p class="field-error" role="alert" data-error-for="priority" @if ($isDrawer || ! $errors->has('priority')) hidden @endif>
                @if (! $isDrawer) @error('priority') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group form-group--full other-type-box" data-other-type-wrapper @if (! $showOtherInitial) hidden @endif>
            <div class="other-type-inner">
                <label for="{{ $idPrefix }}incident_type_other" class="form-label">
                    Specify Other Incident Type <span class="required-mark" aria-hidden="true">*</span>
                    <span class="conditional-pill">Required when &ldquo;Other&rdquo; is selected</span>
                </label>
                <input
                    type="text"
                    id="{{ $idPrefix }}incident_type_other"
                    name="incident_type_other"
                    maxlength="100"
                    value="{{ $isDrawer ? '' : old('incident_type_other', $incident?->incident_type_other ?? '') }}"
                    placeholder="e.g., Stray Animal Complaint, Sanitation Hazard, Curfew Violation..."
                    class="form-control {{ ! $isDrawer && $errors->has('incident_type_other') ? 'is-invalid' : '' }}"
                    aria-invalid="{{ ! $isDrawer && $errors->has('incident_type_other') ? 'true' : 'false' }}"
                    data-other-type-input
                >
                <span class="form-hint">Enter at least 3 characters describing this custom incident category.</span>
                <p class="field-error" role="alert" data-error-for="incident_type_other" @if ($isDrawer || ! $errors->has('incident_type_other')) hidden @endif>
                    @if (! $isDrawer) @error('incident_type_other') {{ $message }} @enderror @endif
                </p>
            </div>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}resolution_status" class="form-label">
                Resolution Status <span class="required-mark" aria-hidden="true">*</span>
            </label>
            <select
                id="{{ $idPrefix }}resolution_status"
                name="resolution_status"
                class="form-control {{ ! $isDrawer && $errors->has('resolution_status') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('resolution_status') ? 'true' : 'false' }}"
            >
                @foreach ($statuses as $statusOption)
                    <option value="{{ $statusOption }}" @selected((! $isDrawer ? old('resolution_status', $incident?->resolution_status ?? 'Pending') : 'Pending') === $statusOption)>
                        {{ $statusOption }}
                    </option>
                @endforeach
            </select>
            <p class="field-error" role="alert" data-error-for="resolution_status" @if ($isDrawer || ! $errors->has('resolution_status')) hidden @endif>
                @if (! $isDrawer) @error('resolution_status') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}mediation_date" class="form-label">
                Lupon Mediation Schedule <span class="optional-tag">Optional</span>
            </label>
            <input
                type="date"
                id="{{ $idPrefix }}mediation_date"
                name="mediation_date"
                value="{{ $isDrawer ? '' : old('mediation_date', $incident?->mediation_date?->format('Y-m-d') ?? '') }}"
                class="form-control {{ ! $isDrawer && $errors->has('mediation_date') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('mediation_date') ? 'true' : 'false' }}"
            >
            <p class="field-error" role="alert" data-error-for="mediation_date" @if ($isDrawer || ! $errors->has('mediation_date')) hidden @endif>
                @if (! $isDrawer) @error('mediation_date') {{ $message }} @enderror @endif
            </p>
        </div>
    </div>
</fieldset>

<fieldset class="form-section">
    <legend class="form-section-legend">
        <span class="section-step" aria-hidden="true">2</span>
        <span>Involved Parties, Encrypted Contact &amp; 4-Step Location</span>
    </legend>

    <div class="form-grid">
        <div class="form-group">
            <label for="{{ $idPrefix }}complainant_name" class="form-label">
                Complainant Name <span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
                type="text"
                id="{{ $idPrefix }}complainant_name"
                name="complainant_name"
                maxlength="100"
                value="{{ $isDrawer ? '' : old('complainant_name', $incident?->complainant_name ?? '') }}"
                placeholder="Full name of resident filing the report"
                class="form-control {{ ! $isDrawer && $errors->has('complainant_name') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('complainant_name') ? 'true' : 'false' }}"
            >
            <p class="field-error" role="alert" data-error-for="complainant_name" @if ($isDrawer || ! $errors->has('complainant_name')) hidden @endif>
                @if (! $isDrawer) @error('complainant_name') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}respondent_name" class="form-label">
                Respondent Name <span class="optional-tag">Optional</span>
            </label>
            <input
                type="text"
                id="{{ $idPrefix }}respondent_name"
                name="respondent_name"
                maxlength="100"
                value="{{ $isDrawer ? '' : old('respondent_name', $incident?->respondent_name ?? '') }}"
                placeholder="Name of person reported (leave blank if unknown)"
                class="form-control {{ ! $isDrawer && $errors->has('respondent_name') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('respondent_name') ? 'true' : 'false' }}"
            >
            <p class="field-error" role="alert" data-error-for="respondent_name" @if ($isDrawer || ! $errors->has('respondent_name')) hidden @endif>
                @if (! $isDrawer) @error('respondent_name') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}contact_number" class="form-label">
                Complainant Contact # <span class="encrypted-tag">AES-256 Encrypted</span>
            </label>
            <input
                type="tel"
                id="{{ $idPrefix }}contact_number"
                name="contact_number"
                maxlength="30"
                value="{{ $isDrawer ? '' : old('contact_number', $incident?->contact_number ?? '') }}"
                placeholder="e.g., 0917-555-0192 (encrypted in database)"
                class="form-control mono-input {{ ! $isDrawer && $errors->has('contact_number') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('contact_number') ? 'true' : 'false' }}"
            >
            <p class="field-error" role="alert" data-error-for="contact_number" @if ($isDrawer || ! $errors->has('contact_number')) hidden @endif>
                @if (! $isDrawer) @error('contact_number') {{ $message }} @enderror @endif
            </p>
        </div>

        <div class="form-group">
            <label for="{{ $idPrefix }}recorded_by" class="form-label">
                Duty Desk Officer <span class="optional-tag">Optional</span>
            </label>
            <input
                type="text"
                id="{{ $idPrefix }}recorded_by"
                name="recorded_by"
                maxlength="100"
                value="{{ $isDrawer ? '' : old('recorded_by', $incident?->recorded_by ?? '') }}"
                placeholder="Defaults to signed-in officer if blank"
                class="form-control {{ ! $isDrawer && $errors->has('recorded_by') ? 'is-invalid' : '' }}"
                aria-invalid="{{ ! $isDrawer && $errors->has('recorded_by') ? 'true' : 'false' }}"
            >
            <p class="field-error" role="alert" data-error-for="recorded_by" @if ($isDrawer || ! $errors->has('recorded_by')) hidden @endif>
                @if (! $isDrawer) @error('recorded_by') {{ $message }} @enderror @endif
            </p>
        </div>
    </div>

    <div class="location-builder" data-location-builder>
        <div class="location-builder-head">
            <div>
                <h3 class="location-builder-title">Step-by-Step Incident Location</h3>
                <p class="location-builder-sub">Complete all 4 administrative levels from Municipality / City down to Sitio.</p>
            </div>
            <div class="location-step-pills" aria-label="Location completion steps">
                <span class="loc-pill" data-loc-pill="1"><span class="loc-pill-num">1</span> City/Mun</span>
                <span class="loc-pill" data-loc-pill="2"><span class="loc-pill-num">2</span> Barangay</span>
                <span class="loc-pill" data-loc-pill="3"><span class="loc-pill-num">3</span> Purok</span>
                <span class="loc-pill" data-loc-pill="4"><span class="loc-pill-num">4</span> Sitio</span>
            </div>
        </div>

        <div class="location-grid">
            <div class="form-group">
                <label for="{{ $idPrefix }}location_municipality" class="form-label">
                    <span class="step-mini-badge">Step 1</span> Municipality / City <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                    type="text"
                    id="{{ $idPrefix }}location_municipality"
                    name="location_municipality"
                    maxlength="100"
                    list="{{ $cityListId }}"
                    data-loc-step="1"
                    data-loc-municipality
                    value="{{ $isDrawer ? '' : old('location_municipality', $incident?->location_municipality ?? '') }}"
                    placeholder="e.g., Calamba City, Quezon City, Cebu City"
                    class="form-control {{ ! $isDrawer && $errors->has('location_municipality') ? 'is-invalid' : '' }}"
                    aria-invalid="{{ ! $isDrawer && $errors->has('location_municipality') ? 'true' : 'false' }}"
                >
                <datalist id="{{ $cityListId }}">
                    <option value="Calamba City"></option>
                    <option value="Santa Rosa City"></option>
                    <option value="San Pedro City"></option>
                    <option value="Biñan City"></option>
                    <option value="Cabuyao City"></option>
                    <option value="Quezon City"></option>
                    <option value="Manila City"></option>
                    <option value="Makati City"></option>
                    <option value="Cebu City"></option>
                    <option value="Davao City"></option>
                    <option value="San Fernando City"></option>
                    <option value="Antipolo City"></option>
                    <option value="Bacoor City"></option>
                    <option value="Dasmariñas City"></option>
                    <option value="Iloilo City"></option>
                </datalist>
                <p class="field-error" role="alert" data-error-for="location_municipality" @if ($isDrawer || ! $errors->has('location_municipality')) hidden @endif>
                    @if (! $isDrawer) @error('location_municipality') {{ $message }} @enderror @endif
                </p>
            </div>

            <div class="form-group">
                <label for="{{ $idPrefix }}location_barangay" class="form-label">
                    <span class="step-mini-badge">Step 2</span> Barangay <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                    type="text"
                    id="{{ $idPrefix }}location_barangay"
                    name="location_barangay"
                    maxlength="100"
                    list="{{ $brgyListId }}"
                    data-loc-step="2"
                    data-loc-barangay
                    value="{{ $isDrawer ? '' : old('location_barangay', $incident?->location_barangay ?? '') }}"
                    placeholder="e.g., Brgy. San Isidro, Brgy. Poblacion 1"
                    class="form-control {{ ! $isDrawer && $errors->has('location_barangay') ? 'is-invalid' : '' }}"
                    aria-invalid="{{ ! $isDrawer && $errors->has('location_barangay') ? 'true' : 'false' }}"
                >
                <datalist id="{{ $brgyListId }}" data-barangay-datalist></datalist>
                <p class="field-error" role="alert" data-error-for="location_barangay" @if ($isDrawer || ! $errors->has('location_barangay')) hidden @endif>
                    @if (! $isDrawer) @error('location_barangay') {{ $message }} @enderror @endif
                </p>
            </div>

            <div class="form-group">
                <label for="{{ $idPrefix }}location_purok" class="form-label">
                    <span class="step-mini-badge">Step 3</span> Purok / Zone / Street <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                    type="text"
                    id="{{ $idPrefix }}location_purok"
                    name="location_purok"
                    maxlength="100"
                    data-loc-step="3"
                    data-loc-purok
                    value="{{ $isDrawer ? '' : old('location_purok', $incident?->location_purok ?? '') }}"
                    placeholder="e.g., Purok 3 - Sampaguita Lane"
                    class="form-control {{ ! $isDrawer && $errors->has('location_purok') ? 'is-invalid' : '' }}"
                    aria-invalid="{{ ! $isDrawer && $errors->has('location_purok') ? 'true' : 'false' }}"
                >
                <p class="field-error" role="alert" data-error-for="location_purok" @if ($isDrawer || ! $errors->has('location_purok')) hidden @endif>
                    @if (! $isDrawer) @error('location_purok') {{ $message }} @enderror @endif
                </p>
            </div>

            <div class="form-group">
                <label for="{{ $idPrefix }}location_sitio" class="form-label">
                    <span class="step-mini-badge">Step 4</span> Sitio / Compound / Landmark <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                    type="text"
                    id="{{ $idPrefix }}location_sitio"
                    name="location_sitio"
                    maxlength="100"
                    data-loc-step="4"
                    data-loc-sitio
                    value="{{ $isDrawer ? '' : old('location_sitio', $incident?->location_sitio ?? '') }}"
                    placeholder="e.g., Sitio Maligaya / Near Covered Court"
                    class="form-control {{ ! $isDrawer && $errors->has('location_sitio') ? 'is-invalid' : '' }}"
                    aria-invalid="{{ ! $isDrawer && $errors->has('location_sitio') ? 'true' : 'false' }}"
                >
                <p class="field-error" role="alert" data-error-for="location_sitio" @if ($isDrawer || ! $errors->has('location_sitio')) hidden @endif>
                    @if (! $isDrawer) @error('location_sitio') {{ $message }} @enderror @endif
                </p>
            </div>
        </div>

        <div class="location-preview-bar" aria-live="polite">
            <span class="location-preview-label">Complete Address:</span>
            <span class="location-preview-value" data-location-preview>
                Enter Municipality / City, Barangay, Purok, and Sitio above...
            </span>
        </div>
    </div>
</fieldset>

<fieldset class="form-section form-section--last">
    <legend class="form-section-legend">
        <span class="section-step" aria-hidden="true">3</span>
        <span>Encrypted Incident Narrative &amp; Initial Action</span>
    </legend>

    <div class="form-group form-group--full">
        <div class="label-row">
            <label for="{{ $idPrefix }}narrative" class="form-label">
                Detailed Summary <span class="required-mark" aria-hidden="true">*</span>
                <span class="encrypted-tag">AES-256 Encrypted</span>
            </label>
            <span class="char-counter" data-char-counter="{{ $idPrefix }}narrative" data-min-length="10" aria-live="polite">
                0 / 10 min characters
            </span>
        </div>
        <textarea
            id="{{ $idPrefix }}narrative"
            name="narrative"
            rows="5"
            placeholder="Describe what occurred, key context, and initial barangay response or conciliation action (minimum 10 characters)..."
            class="form-control form-textarea {{ ! $isDrawer && $errors->has('narrative') ? 'is-invalid' : '' }}"
            aria-invalid="{{ ! $isDrawer && $errors->has('narrative') ? 'true' : 'false' }}"
        >{{ $isDrawer ? '' : old('narrative', $incident?->narrative ?? '') }}</textarea>
        <span class="form-hint">Encrypted at rest with AES-256-CBC and signed with an HMAC-SHA256 tamper-detection seal upon saving.</span>
        <p class="field-error" role="alert" data-error-for="narrative" @if ($isDrawer || ! $errors->has('narrative')) hidden @endif>
            @if (! $isDrawer) @error('narrative') {{ $message }} @enderror @endif
        </p>
    </div>
</fieldset>
