<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateIncidentRecordRequest extends StoreIncidentRecordRequest
{
    /**
     * Get the validation rules that apply to updating an existing blotter record.
     *
     * Ignores the current record's ID when checking case_number uniqueness.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $rules = parent::rules();
        $incident = $this->route('incident');

        $rules['case_number'] = [
            'required',
            'string',
            'max:30',
            Rule::unique('incident_records', 'case_number')->ignore($incident),
        ];

        return $rules;
    }
}
