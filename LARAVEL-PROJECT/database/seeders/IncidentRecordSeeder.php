<?php

namespace Database\Seeders;

use App\Models\IncidentRecord;
use App\Models\User;
use Illuminate\Database\Seeder;

class IncidentRecordSeeder extends Seeder
{
    /**
     * Seed 6 realistic barangay blotter cases with AES-256 encrypted narratives & contact numbers.
     */
    public function run(): void
    {
        $adminId = User::where('email', 'secretary@barangay.gov.ph')->value('id');

        $records = [
            [
                'case_number' => 'BLT-2026-001',
                'incident_type' => 'Noise Complaint',
                'incident_type_other' => null,
                'complainant_name' => 'Maria Lourdes Santos',
                'respondent_name' => 'Roberto Mendoza',
                'contact_number' => '0917-428-3109',
                'location_municipality' => 'Calamba City',
                'location_barangay' => 'Brgy. Poblacion 1',
                'location_purok' => 'Purok 1 - Mabini St.',
                'location_sitio' => 'Sitio Silangan',
                'incident_date' => '2026-01-14',
                'resolution_status' => 'Settled',
                'priority' => 'Low',
                'mediation_date' => '2026-01-16',
                'recorded_by' => 'Brgy. Sec. Elena M. Cruz',
                'created_by_user_id' => $adminId,
                'narrative' => "Complainant reported loud videoke music continuing past 11:30 PM on a weeknight, disturbing nearby households with elderly residents.\n\nInitial Action: Barangay Tanod responded at 11:50 PM and reminded the household of Barangay Ordinance No. 04-2023 on quiet hours. Both parties signed an amicable undertaking the following morning.",
            ],
            [
                'case_number' => 'BLT-2026-002',
                'incident_type' => 'Property Dispute',
                'incident_type_other' => null,
                'complainant_name' => 'Eduardo Villanueva',
                'respondent_name' => 'Danilo Reyes',
                'contact_number' => '0918-551-7724',
                'location_municipality' => 'Calamba City',
                'location_barangay' => 'Brgy. San Isidro',
                'location_purok' => 'Purok 2 - Rizal Ave.',
                'location_sitio' => 'Sitio Maligaya',
                'incident_date' => '2026-01-27',
                'resolution_status' => 'For Mediation',
                'priority' => 'High',
                'mediation_date' => '2026-04-08',
                'recorded_by' => 'Kagawad Mario Dela Rosa',
                'created_by_user_id' => $adminId,
                'narrative' => "Complainant alleged that a newly constructed concrete drainage wall encroaches approximately half a meter onto his family's residential boundary and redirects rainwater toward his veranda.\n\nInitial Action: Logged by the Barangay Secretary and endorsed to the Lupong Tagapamayapa. First mediation conference has been scheduled with both lot sketch plans requested.",
            ],
            [
                'case_number' => 'BLT-2026-003',
                'incident_type' => 'Theft / Lost Item',
                'incident_type_other' => null,
                'complainant_name' => 'Clarissa Bautista',
                'respondent_name' => null,
                'contact_number' => '0927-819-6042',
                'location_municipality' => 'Santa Rosa City',
                'location_barangay' => 'Brgy. Balibago',
                'location_purok' => 'Purok 3 - Sampaguita Lane',
                'location_sitio' => 'Sitio Bagong Buhay',
                'incident_date' => '2026-02-09',
                'resolution_status' => 'Referred to PNP',
                'priority' => 'Urgent',
                'mediation_date' => null,
                'recorded_by' => 'Desk Officer Ramon D. Aguilar',
                'created_by_user_id' => $adminId,
                'narrative' => "Complainant reported that a parked black mountain bike locked inside her front carport went missing between 2:00 AM and 5:00 AM. Padlock appeared forcibly cut.\n\nInitial Action: Barangay CCTV footage along Sampaguita Lane was reviewed and copied. Case formally endorsed with a Barangay Blotter Certification to the local PNP Station for follow-up investigation.",
            ],
            [
                'case_number' => 'BLT-2026-004',
                'incident_type' => 'Traffic / Parking',
                'incident_type_other' => null,
                'complainant_name' => 'Nestor Dalisay',
                'respondent_name' => 'Alvin Cruz',
                'contact_number' => '0919-302-1198',
                'location_municipality' => 'San Pedro City',
                'location_barangay' => 'Brgy. Nueva',
                'location_purok' => 'Purok 4 - Bonifacio Ext.',
                'location_sitio' => 'Sitio Centro',
                'incident_date' => '2026-02-22',
                'resolution_status' => 'Settled',
                'priority' => 'Medium',
                'mediation_date' => '2026-02-24',
                'recorded_by' => 'Kagawad Mario Dela Rosa',
                'created_by_user_id' => $adminId,
                'narrative' => "Complainant reported repeated double-parking of a delivery van obstructing the narrow alley entrance and blocking emergency vehicle access during morning hours.\n\nInitial Action: Duty Kagawad facilitated a dialogue between both neighbors. Respondent agreed to transfer overnight parking to the designated barangay loading bay.",
            ],
            [
                'case_number' => 'BLT-2026-005',
                'incident_type' => 'Noise Complaint',
                'incident_type_other' => null,
                'complainant_name' => 'Teresita Aquino',
                'respondent_name' => 'Mark Anthony Ramos',
                'contact_number' => '0906-741-8853',
                'location_municipality' => 'Calamba City',
                'location_barangay' => 'Brgy. Real',
                'location_purok' => 'Purok 5 - Narra Compound',
                'location_sitio' => 'Sitio Riverside',
                'incident_date' => '2026-03-06',
                'resolution_status' => 'Pending',
                'priority' => 'Medium',
                'mediation_date' => null,
                'recorded_by' => 'Brgy. Sec. Elena M. Cruz',
                'created_by_user_id' => $adminId,
                'narrative' => "Complainant reported repeated revving of a modified motorcycle muffler early in the morning (around 5:15 AM) inside the residential compound.\n\nInitial Action: Blotter entry recorded and initial summons notice prepared for issuance to the respondent through the Purok 5 leader.",
            ],
            [
                'case_number' => 'BLT-2026-006',
                'incident_type' => 'Other',
                'incident_type_other' => 'Sanitation & Sidewalk Waste Obstruction',
                'complainant_name' => 'Jocelyn Navarro',
                'respondent_name' => 'Ernesto Pascual',
                'contact_number' => '0995-214-9360',
                'location_municipality' => 'Calamba City',
                'location_barangay' => 'Brgy. Crossing',
                'location_purok' => 'Purok 6 - Market Road',
                'location_sitio' => 'Sitio Palengke',
                'incident_date' => '2026-03-19',
                'resolution_status' => 'Pending',
                'priority' => 'High',
                'mediation_date' => null,
                'recorded_by' => 'Desk Officer Ramon D. Aguilar',
                'created_by_user_id' => $adminId,
                'narrative' => "Complainant raised a sanitation and safety concern regarding overflowing commercial waste bins left along the pedestrian sidewalk adjacent to her sari-sari store.\n\nInitial Action: Barangay Health and Sanitation Committee notified for ocular inspection and coordination with the stall owner.",
            ],
        ];

        foreach ($records as $record) {
            IncidentRecord::updateOrCreate(
                ['case_number' => $record['case_number']],
                $record
            );
        }
    }
}
