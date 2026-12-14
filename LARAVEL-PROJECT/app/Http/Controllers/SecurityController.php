<?php

namespace App\Http\Controllers;

use App\Models\IncidentRecord;
use App\Models\SecurityAuditLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\View\View;

class SecurityController extends Controller
{
    /**
     * Admin-only Security & Audit Center displaying posture checks and immutable audit logs.
     */
    public function audit(Request $request): View
    {
        $eventFilter = trim((string) $request->query('event', ''));
        if ($eventFilter !== '' && ! in_array($eventFilter, SecurityAuditLog::EVENT_TYPES, true)) {
            $eventFilter = '';
        }

        $logs = SecurityAuditLog::query()
            ->when($eventFilter !== '', fn ($q) => $q->where('event_type', $eventFilter))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        $allRecords = IncidentRecord::all();
        $verifiedCount = $allRecords->filter(fn (IncidentRecord $record) => $record->hasValidIntegrity())->count();

        $posture = [
            'aes_encryption' => true,
            'session_encrypted' => (bool) config('session.encrypt'),
            'session_http_only' => (bool) config('session.http_only'),
            'total_records' => $allRecords->count(),
            'verified_records' => $verifiedCount,
            'tampered_records' => $allRecords->count() - $verifiedCount,
            'failed_logins_24h' => SecurityAuditLog::whereIn('event_type', ['LOGIN_FAILED', 'LOGIN_LOCKOUT'])
                ->where('created_at', '>=', now()->subDay())
                ->count(),
            'unauthorized_24h' => SecurityAuditLog::where('event_type', 'UNAUTHORIZED_ACTION')
                ->where('created_at', '>=', now()->subDay())
                ->count(),
            'total_officers' => User::count(),
        ];

        return view('security.audit', [
            'logs' => $logs,
            'eventFilter' => $eventFilter,
            'eventTypes' => SecurityAuditLog::EVENT_TYPES,
            'posture' => $posture,
        ]);
    }

    /**
     * Render authenticated officer Account Security & Password Rotation screen.
     */
    public function account(Request $request): View
    {
        /** @var User $user */
        $user = $request->user();

        $recentActivity = SecurityAuditLog::query()
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(8)
            ->get();

        return view('security.account', [
            'user' => $user,
            'recentActivity' => $recentActivity,
        ]);
    }

    /**
     * Rotate the authenticated officer's password after verifying current credentials.
     */
    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()->symbols()],
        ], [
            'current_password.required' => 'Please enter your current password to verify your identity.',
            'current_password.current_password' => 'Your current password does not match our records.',
            'password.confirmed' => 'The new password confirmation does not match.',
        ]);

        /** @var User $user */
        $user = $request->user();
        $user->forceFill([
            'password' => Hash::make($validated['password']),
        ])->save();

        $request->session()->regenerate();

        SecurityAuditLog::record(
            'PASSWORD_CHANGED',
            $user->email,
            'Officer rotated account password with verified current credentials.',
            $user
        );

        return redirect()
            ->route('security.account')
            ->with('success', 'Your account password has been updated and your session key was rotated.');
    }
}
