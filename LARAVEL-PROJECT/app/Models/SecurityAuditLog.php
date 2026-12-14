<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SecurityAuditLog extends Model
{
    protected $table = 'security_audit_logs';

    public $timestamps = false;

    /**
     * Allowed audit event categories.
     *
     * @var list<string>
     */
    public const EVENT_TYPES = [
        'LOGIN_SUCCESS',
        'LOGIN_FAILED',
        'LOGIN_LOCKOUT',
        'LOGOUT',
        'PASSWORD_CHANGED',
        'RECORD_CREATED',
        'RECORD_UPDATED',
        'STATUS_UPDATED',
        'RECORD_DELETED',
        'BULK_UPDATED',
        'BULK_DELETED',
        'CSV_EXPORTED',
        'UNAUTHORIZED_ACTION',
    ];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'actor_name',
        'actor_role',
        'event_type',
        'target_reference',
        'ip_address',
        'user_agent',
        'details',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Append an immutable security audit record for authentication, RBAC, or data events.
     */
    public static function record(
        string $eventType,
        ?string $targetReference = null,
        ?string $details = null,
        ?User $actor = null,
        ?string $guestActorLabel = null
    ): self {
        $resolvedUser = $actor ?? auth()->user();
        $request = request();

        return static::create([
            'user_id' => $resolvedUser?->id,
            'actor_name' => $resolvedUser?->name ?? ($guestActorLabel ?: 'Unauthenticated Visitor'),
            'actor_role' => $resolvedUser?->role ?? 'guest',
            'event_type' => $eventType,
            'target_reference' => $targetReference,
            'ip_address' => $request?->ip(),
            'user_agent' => substr((string) ($request?->userAgent() ?? ''), 0, 250),
            'details' => $details,
            'created_at' => now(),
        ]);
    }

    public function severityClass(): string
    {
        return match ($this->event_type) {
            'LOGIN_FAILED', 'LOGIN_LOCKOUT', 'UNAUTHORIZED_ACTION', 'RECORD_DELETED', 'BULK_DELETED' => 'audit--alert',
            'LOGIN_SUCCESS', 'RECORD_CREATED', 'PASSWORD_CHANGED' => 'audit--ok',
            'CSV_EXPORTED', 'STATUS_UPDATED', 'RECORD_UPDATED', 'BULK_UPDATED' => 'audit--info',
            default => 'audit--neutral',
        };
    }
}
