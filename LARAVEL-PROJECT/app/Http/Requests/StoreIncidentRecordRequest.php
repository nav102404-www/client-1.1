<?php

namespace App\Http\Requests;

use App\Models\IncidentRecord;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIncidentRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $incidentType = is_string($this->input('incident_type')) ? trim($this->input('incident_type')) : $this->input('incident_type');
        $incidentTypeOther = $this->input('incident_type_other');
        $respondent = $this->input('respondent_name');
        $contact = $this->input('contact_number');
        $recordedBy = $this->input('recorded_by');
        $mediationDate = $this->input('mediation_date');

        $this->merge([
            'case_number' => is_string($this->input('case_number'))
                ? strtoupper(trim($this->input('case_number')))
                : $this->input('case_number'),
            'incident_type' => $incidentType,
            'incident_type_other' => $incidentType === 'Other' && is_string($incidentTypeOther) && trim($incidentTypeOther) !== ''
                ? trim($incidentTypeOther)
                : null,
            'complainant_name' => is_string($this->input('complainant_name'))
                ? trim($this->input('complainant_name'))
                : $this->input('complainant_name'),
            'respondent_name' => is_string($respondent) && trim($respondent) !== ''
                ? trim($respondent)
                : null,
            'contact_number' => is_string($contact) && trim($contact) !== ''
                ? trim($contact)
                : null,
            'location_municipality' => is_string($this->input('location_municipality'))
                ? trim($this->input('location_municipality'))
                : $this->input('location_municipality'),
            'location_barangay' => is_string($this->input('location_barangay'))
                ? trim($this->input('location_barangay'))
                : $this->input('location_barangay'),
            'location_purok' => is_string($this->input('location_purok'))
                ? trim($this->input('location_purok'))
                : $this->input('location_purok'),
            'location_sitio' => is_string($this->input('location_sitio'))
                ? trim($this->input('location_sitio'))
                : $this->input('location_sitio'),
            'priority' => is_string($this->input('priority')) && trim($this->input('priority')) !== ''
                ? trim($this->input('priority'))
                : 'Medium',
            'mediation_date' => is_string($mediationDate) && trim($mediationDate) !== ''
                ? trim($mediationDate)
                : null,
            'recorded_by' => is_string($recordedBy) && trim($recordedBy) !== ''
                ? trim($recordedBy)
                : null,
            'narrative' => is_string($this->input('narrative'))
                ? trim($this->input('narrative'))
                : $this->input('narrative'),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'case_number' => ['required', 'string', 'max:30', Rule::unique('incident_records', 'case_number')],
            'incident_type' => ['required', 'string', 'max:50', Rule::in(IncidentRecord::INCIDENT_TYPES)],
            'incident_type_other' => ['nullable', 'required_if:incident_type,Other', 'string', 'min:3', 'max:100'],
            'complainant_name' => ['required', 'string', 'max:100'],
            'respondent_name' => ['nullable', 'string', 'max:100'],
            'contact_number' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
            'location_municipality' => ['required', 'string', 'max:100'],
            'location_barangay' => ['required', 'string', 'max:100'],
            'location_purok' => ['required', 'string', 'max:100'],
            'location_sitio' => ['required', 'string', 'max:100'],
            'incident_date' => ['required', 'date', 'before_or_equal:today'],
            'resolution_status' => ['required', 'string', 'max:30', Rule::in(IncidentRecord::RESOLUTION_STATUSES)],
            'priority' => ['required', 'string', 'max:20', Rule::in(IncidentRecord::PRIORITIES)],
            'mediation_date' => ['nullable', 'date'],
            'recorded_by' => ['nullable', 'string', 'max:100'],
            'narrative' => ['required', 'string', 'min:10'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'case_number.required' => 'Please enter an official blotter case number (e.g., BLT-2026-007).',
            'case_number.unique' => 'That case number is already registered in the barangay blotter log.',
            'incident_type.required' => 'Please select an incident category.',
            'incident_type.in' => 'Please select a valid incident category from the list.',
            'incident_type_other.required_if' => 'Please specify the incident type when selecting "Other".',
            'incident_type_other.min' => 'The specified "Other" incident type must be at least 3 characters.',
            'complainant_name.required' => 'Please enter the complainant\'s full name.',
            'contact_number.regex' => 'Contact number may only contain digits, spaces, +, -, and parentheses.',
            'location_municipality.required' => 'Step 1: Please enter the Municipality or City.',
            'location_barangay.required' => 'Step 2: Please enter the Barangay name.',
            'location_purok.required' => 'Step 3: Please enter the Purok, Zone, or Street.',
            'location_sitio.required' => 'Step 4: Please enter the Sitio, Compound, or Specific Landmark.',
            'incident_date.required' => 'Please choose the date the incident occurred.',
            'incident_date.before_or_equal' => 'The incident date cannot be set in the future.',
            'resolution_status.required' => 'Please select the current resolution status.',
            'resolution_status.in' => 'Please choose a valid resolution status.',
            'priority.required' => 'Please select a priority / severity level.',
            'priority.in' => 'Please select a valid priority level.',
            'narrative.required' => 'Please provide a narrative summary of the incident and initial action taken.',
            'narrative.min' => 'The incident narrative must be at least 10 characters long.',
        ];
    }
}
