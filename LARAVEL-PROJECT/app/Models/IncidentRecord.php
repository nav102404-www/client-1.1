<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IncidentRecord extends Model
{
    use HasFactory;

    protected $table = 'incident_records';

    /**
     * @var list<string>
     */
    public const INCIDENT_TYPES = [
        'Noise Complaint',
        'Property Dispute',
        'Theft / Lost Item',
        'Traffic / Parking',
        'Other',
    ];

    /**
     * @var list<string>
     */
    public const RESOLUTION_STATUSES = [
        'Pending',
        'For Mediation',
        'Settled',
        'Referred to PNP',
    ];

    /**
     * @var list<string>
     */
    public const ACTIVE_STATUSES = [
        'Pending',
        'For Mediation',
    ];

    /**
     * @var list<string>
     */
    public const PRIORITIES = [
        'Low',
        'Medium',
        'High',
        'Urgent',
    ];

    /**
     * @var array<string, string>
     */
    public const SORT_OPTIONS = [
        'newest' => 'Newest Incident Date',
        'oldest' => 'Oldest Incident Date',
        'case_asc' => 'Case Number (A–Z)',
        'updated' => 'Recently Updated',
    ];

    /**
     * Explicit mass-assignment allowlist (integrity_hash intentionally excluded).
     *
     * @var list<string>
     */
    protected $fillable = [
        'case_number',
        'incident_type',
        'incident_type_other',
        'complainant_name',
        'respondent_name',
        'contact_number',
        'location_municipality',
        'location_barangay',
        'location_purok',
        'location_sitio',
        'incident_date',
        'resolution_status',
        'priority',
        'mediation_date',
        'recorded_by',
        'created_by_user_id',
        'narrative',
    ];

    /**
     * Cryptographic field-level AES-256-CBC encryption for sensitive narrative & resident contact PII.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'incident_date' => 'date',
            'mediation_date' => 'date',
            'narrative' => 'encrypted',
            'contact_number' => 'encrypted',
        ];
    }

    /**
     * Automatically sign every saved record with a keyed HMAC-SHA256 tamper-detection seal.
     */
    protected static function booted(): void
    {
        static::saving(function (self $record): void {
            $record->integrity_hash = $record->computeIntegrityHash();
        });
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    /**
     * Compute deterministic HMAC-SHA256 seal across core case data keyed with APP_KEY.
     */
    public function computeIntegrityHash(): string
    {
        $dateString = $this->incident_date instanceof \DateTimeInterface
            ? $this->incident_date->format('Y-m-d')
            : substr((string) $this->incident_date, 0, 10);

        $canonical = implode('|', [
            (string) $this->case_number,
            (string) $this->incident_type,
            (string) ($this->incident_type_other ?? ''),
            (string) $this->complainant_name,
            (string) ($this->respondent_name ?? ''),
            (string) ($this->location_municipality ?? ''),
            (string) ($this->location_barangay ?? ''),
            (string) ($this->location_purok ?? ''),
            (string) ($this->location_sitio ?? ''),
            $dateString,
            (string) $this->narrative,
        ]);

        return hash_hmac('sha256', $canonical, (string) config('app.key'));
    }

    /**
     * Verify in constant time that the stored record has not been altered directly in the database.
     */
    public function hasValidIntegrity(): bool
    {
        if (! is_string($this->integrity_hash) || $this->integrity_hash === '') {
            return false;
        }

        return hash_equals($this->computeIntegrityHash(), $this->integrity_hash);
    }

    /**
     * Mask a personal name for shoulder-surfing Privacy Shield mode (e.g., "Maria Santos" -> "M*** S***").
     */
    public static function maskPersonalName(?string $name): string
    {
        $name = trim((string) $name);
        if ($name === '') {
            return 'Not specified';
        }

        $parts = preg_split('/\s+/', $name) ?: [];
        $masked = array_map(function (string $part): string {
            if (mb_strlen($part) <= 1) {
                return '*';
            }

            return mb_substr($part, 0, 1) . str_repeat('•', min(4, mb_strlen($part) - 1));
        }, $parts);

        return implode(' ', $masked);
    }

    /**
     * Mask resident phone / contact number leaving only last 4 digits visible.
     */
    public function maskedContact(): string
    {
        $raw = trim((string) $this->contact_number);
        if ($raw === '') {
            return 'Not provided';
        }

        $len = strlen($raw);
        if ($len <= 4) {
            return str_repeat('•', $len);
        }

        return str_repeat('•', max(4, $len - 4)) . substr($raw, -4);
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        $term = trim((string) $term);

        if ($term === '') {
            return $query;
        }

        $escaped = addcslashes($term, '%_\\');

        return $query->where(function (Builder $subQuery) use ($escaped): void {
            $subQuery->where('case_number', 'like', "%{$escaped}%")
                ->orWhere('complainant_name', 'like', "%{$escaped}%")
                ->orWhere('respondent_name', 'like', "%{$escaped}%")
                ->orWhere('incident_type_other', 'like', "%{$escaped}%")
                ->orWhere('location_municipality', 'like', "%{$escaped}%")
                ->orWhere('location_barangay', 'like', "%{$escaped}%")
                ->orWhere('location_purok', 'like', "%{$escaped}%")
                ->orWhere('location_sitio', 'like', "%{$escaped}%");
        });
    }

    public function scopeStatus(Builder $query, ?string $status): Builder
    {
        $status = trim((string) $status);

        if ($status === 'active') {
            return $query->whereIn('resolution_status', self::ACTIVE_STATUSES);
        }

        if ($status === '' || ! in_array($status, self::RESOLUTION_STATUSES, true)) {
            return $query;
        }

        return $query->where('resolution_status', $status);
    }

    public function scopePriority(Builder $query, ?string $priority): Builder
    {
        $priority = trim((string) $priority);

        if ($priority === '' || ! in_array($priority, self::PRIORITIES, true)) {
            return $query;
        }

        return $query->where('priority', $priority);
    }

    public function scopeSort(Builder $query, ?string $sort): Builder
    {
        return match ($sort) {
            'oldest' => $query->orderBy('incident_date')->orderBy('id'),
            'case_asc' => $query->orderBy('case_number')->orderByDesc('id'),
            'updated' => $query->orderByDesc('updated_at')->orderByDesc('id'),
            default => $query->orderByDesc('incident_date')->orderByDesc('id'),
        };
    }

    public static function suggestNextCaseNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "BLT-{$year}-";

        $existing = static::query()
            ->where('case_number', 'like', "{$prefix}%")
            ->pluck('case_number');

        $maxSequence = 0;

        foreach ($existing as $caseNumber) {
            if (preg_match('/^BLT-' . preg_quote($year, '/') . '-(\d+)$/', (string) $caseNumber, $matches)) {
                $maxSequence = max($maxSequence, (int) $matches[1]);
            }
        }

        $candidateSequence = $maxSequence + 1;
        $candidate = sprintf('%s%03d', $prefix, $candidateSequence);

        while (static::where('case_number', $candidate)->exists()) {
            $candidateSequence++;
            $candidate = sprintf('%s%03d', $prefix, $candidateSequence);
        }

        return $candidate;
    }

    public static function syncVersion(): string
    {
        $stats = static::query()
            ->selectRaw('COUNT(*) as total_count, MAX(id) as max_id, MAX(updated_at) as latest_updated')
            ->first();

        return sprintf(
            '%d:%d:%s',
            (int) ($stats->total_count ?? 0),
            (int) ($stats->max_id ?? 0),
            (string) ($stats->latest_updated ?? 'none')
        );
    }

    public function displayIncidentType(): string
    {
        if ($this->incident_type === 'Other' && filled($this->incident_type_other)) {
            return "Other — {$this->incident_type_other}";
        }

        return (string) $this->incident_type;
    }

    public function fullLocation(): string
    {
        $parts = array_filter([
            trim((string) $this->location_sitio),
            trim((string) $this->location_purok),
            trim((string) $this->location_barangay),
            trim((string) $this->location_municipality),
        ], fn (string $part): bool => $part !== '');

        return implode(', ', $parts);
    }

    public function locationAreaLine(): string
    {
        $parts = array_filter([
            trim((string) $this->location_barangay),
            trim((string) $this->location_municipality),
        ], fn (string $part): bool => $part !== '');

        return implode(', ', $parts);
    }

    public function statusBadgeClass(): string
    {
        return match ($this->resolution_status) {
            'Pending' => 'badge--pending',
            'For Mediation' => 'badge--mediation',
            'Settled' => 'badge--settled',
            'Referred to PNP' => 'badge--referred',
            default => 'badge--neutral',
        };
    }

    public function priorityBadgeClass(): string
    {
        return match ($this->priority) {
            'Low' => 'priority--low',
            'Medium' => 'priority--medium',
            'High' => 'priority--high',
            'Urgent' => 'priority--urgent',
            default => 'priority--medium',
        };
    }

    public function resolutionStep(): int
    {
        return match ($this->resolution_status) {
            'Pending' => 1,
            'For Mediation' => 2,
            'Settled', 'Referred to PNP' => 3,
            default => 1,
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'case_number' => $this->case_number,
            'incident_type' => $this->incident_type,
            'incident_type_other' => $this->incident_type_other,
            'display_incident_type' => $this->displayIncidentType(),
            'complainant_name' => $this->complainant_name,
            'respondent_name' => $this->respondent_name,
            'contact_number' => $this->contact_number,
            'masked_contact' => $this->maskedContact(),
            'location_municipality' => $this->location_municipality,
            'location_barangay' => $this->location_barangay,
            'location_purok' => $this->location_purok,
            'location_sitio' => $this->location_sitio,
            'full_location' => $this->fullLocation(),
            'incident_date' => $this->incident_date?->format('Y-m-d'),
            'incident_date_formatted' => $this->incident_date?->format('F d, Y'),
            'resolution_status' => $this->resolution_status,
            'status_badge_class' => $this->statusBadgeClass(),
            'resolution_step' => $this->resolutionStep(),
            'priority' => $this->priority,
            'priority_badge_class' => $this->priorityBadgeClass(),
            'mediation_date' => $this->mediation_date?->format('Y-m-d'),
            'mediation_date_formatted' => $this->mediation_date?->format('F d, Y'),
            'recorded_by' => $this->recorded_by,
            'narrative' => $this->narrative,
            'integrity_valid' => $this->hasValidIntegrity(),
            'integrity_short' => substr((string) $this->integrity_hash, 0, 12),
            'created_at_formatted' => $this->created_at?->format('F d, Y \a\t h:i A'),
            'updated_at_formatted' => $this->updated_at?->format('F d, Y \a\t h:i A'),
            'updated_at_human' => $this->updated_at?->diffForHumans(),
            'show_url' => route('incidents.show', $this),
            'edit_url' => route('incidents.edit', $this),
            'update_url' => route('incidents.update', $this),
            'status_url' => route('incidents.update-status', $this),
            'delete_url' => route('incidents.destroy', $this),
        ];
    }
}
