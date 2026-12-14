@extends('layouts.app')

@section('title', 'Account & Credential Security')
@section('topbar_title', 'Account Security')

@section('content')
    <div class="workspace-head">
        <div>
            <h1 class="editorial-title">Account &amp; Credential Security</h1>
            <p class="editorial-sub">Review your desk role permissions, active session metadata, and rotate your account password securely.</p>
        </div>
        <div class="workspace-head-actions">
            <a href="{{ route('incidents.index') }}" class="btn btn-secondary">&larr; Back to Ledger</a>
        </div>
    </div>

    <div class="account-grid">
        <section class="ledger-panel account-card">
            <h2 class="section-subtitle">Officer Identity &amp; Permissions</h2>
            <dl class="account-meta-list">
                <div class="account-meta-row">
                    <dt>Officer Name</dt>
                    <dd>{{ $user->name }}</dd>
                </div>
                <div class="account-meta-row">
                    <dt>Position Title</dt>
                    <dd>{{ $user->position_title ?: 'Barangay Staff' }}</dd>
                </div>
                <div class="account-meta-row">
                    <dt>Official Email</dt>
                    <dd class="mono-text">{{ $user->email }}</dd>
                </div>
                <div class="account-meta-row">
                    <dt>RBAC Access Role</dt>
                    <dd>
                        <span class="role-badge {{ $user->isAdmin() ? 'role-badge--admin' : 'role-badge--officer' }}">
                            {{ $user->roleLabel() }}
                        </span>
                    </dd>
                </div>
                <div class="account-meta-row">
                    <dt>Permissions Scope</dt>
                    <dd>
                        {{ $user->isAdmin()
                            ? 'Full CRUD, Permanent Deletion, Bulk Delete, CSV Export, Security Audit Center'
                            : 'Create, Read, Update, Inline Status Progression, CSV Export (Delete restricted to Admin)' }}
                    </dd>
                </div>
                <div class="account-meta-row">
                    <dt>Last Sign-In</dt>
                    <dd class="mono-text">
                        {{ $user->last_login_at ? $user->last_login_at->format('M d, Y H:i') . ' (' . ($user->last_login_ip ?: '127.0.0.1') . ')' : 'Current session' }}
                    </dd>
                </div>
            </dl>
        </section>

        <section class="ledger-panel account-card">
            <h2 class="section-subtitle">Rotate Account Password</h2>
            <p class="account-card-hint">Passwords are hashed with Bcrypt (12 rounds) and require at least 8 characters with uppercase, lowercase, number, and symbol.</p>

            <form method="POST" action="{{ route('security.password.update') }}" class="account-pass-form" novalidate data-prevent-double-submit>
                @csrf
                @method('PUT')

                <div class="form-group">
                    <label for="current_password" class="form-label">Current Password <span class="required-mark">*</span></label>
                    <div class="password-field-wrap">
                        <input
                            type="password"
                            id="current_password"
                            name="current_password"
                            autocomplete="current-password"
                            class="form-control password-input {{ $errors->has('current_password') ? 'is-invalid' : '' }}"
                        >
                        <button type="button" class="password-eye-btn" data-toggle-password="current_password" aria-label="Toggle current password visibility">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                                <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
                                <circle cx="12" cy="12" r="3"/>
                            </svg>
                        </button>
                    </div>
                    @error('current_password')
                        <p class="field-error" role="alert">{{ $message }}</p>
                    @enderror
                </div>

                <div class="form-group">
                    <label for="new_password" class="form-label">New Password <span class="required-mark">*</span></label>
                    <div class="password-field-wrap">
                        <input
                            type="password"
                            id="new_password"
                            name="password"
                            autocomplete="new-password"
                            class="form-control password-input {{ $errors->has('password') ? 'is-invalid' : '' }}"
                        >
                        <button type="button" class="password-eye-btn" data-toggle-password="new_password" aria-label="Toggle new password visibility">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                                <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
                                <circle cx="12" cy="12" r="3"/>
                            </svg>
                        </button>
                    </div>
                    @error('password')
                        <p class="field-error" role="alert">{{ $message }}</p>
                    @enderror
                </div>

                <div class="form-group">
                    <label for="password_confirmation" class="form-label">Confirm New Password <span class="required-mark">*</span></label>
                    <input
                        type="password"
                        id="password_confirmation"
                        name="password_confirmation"
                        autocomplete="new-password"
                        class="form-control"
                    >
                </div>

                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Update Password &amp; Rotate Session</button>
                </div>
            </form>
        </section>
    </div>

    <section class="ledger-panel account-activity-panel">
        <div class="ledger-toolbar">
            <h2 class="section-subtitle">Your Recent Security Activity</h2>
        </div>
        @if ($recentActivity->isEmpty())
            <div class="empty-state">
                <p class="empty-state-text">No recent events recorded for your account yet.</p>
            </div>
        @else
            <div class="desktop-table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Time</th>
                            <th scope="col">Event</th>
                            <th scope="col">Target</th>
                            <th scope="col">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($recentActivity as $entry)
                            <tr>
                                <td class="mono-text cell-nowrap">{{ $entry->created_at?->format('M d, Y H:i') }}</td>
                                <td><span class="audit-tag {{ $entry->severityClass() }}">{{ $entry->event_type }}</span></td>
                                <td class="mono-text">{{ $entry->target_reference ?: '—' }}</td>
                                <td>{{ $entry->details ?: '—' }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </section>
@endsection
