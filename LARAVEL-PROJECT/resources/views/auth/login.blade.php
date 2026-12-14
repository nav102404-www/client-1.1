<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}?v=2">
    <link rel="icon" type="image/png" sizes="96x96" href="{{ asset('favicon-96x96.png') }}?v=2">
    <link rel="shortcut icon" href="{{ asset('favicon.ico') }}?v=2">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('apple-touch-icon.png') }}?v=2">
    <meta name="apple-mobile-web-app-title" content="Barangay Ledger">
    <meta name="theme-color" content="#14533e">
    <link rel="manifest" href="{{ asset('site.webmanifest') }}">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Officer Sign In — {{ config('app.name', 'Barangay Incident & Blotter Log') }}</title>
    <script src="{{ asset('js/theme-init.js') }}"></script>
    <link rel="stylesheet" href="{{ asset('css/blotter.css') }}">
</head>
<body class="auth-body">
    <main class="auth-split">
        <section class="auth-brand-pane" aria-label="Barangay system security overview">
            <div class="auth-brand-top">
                <div class="civic-seal" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#f7f4ec" stroke-width="1.8"/>
                        <polygon points="12,5.3 13.1,6.5 12,7.7 10.9,6.5" fill="#f2bc57"/>
                        <path d="M8.8 12.4l2.2 2.2 4.3-4.6" stroke="#f2bc57" stroke-width="2.1"/>
                    </svg>
                </div>
                <div>
                    <div class="auth-brand-kicker">Katarungang Pambarangay</div>
                    <div class="auth-brand-name">Barangay Incident &amp; Blotter Ledger</div>
                </div>
            </div>

            <div class="auth-brand-copy">
                <h1 class="auth-display-title">Official community blotter records, encrypted at rest.</h1>
                <p class="auth-display-sub">
                    Authorized access portal for Barangay Secretaries and Duty Desk Officers. Every incident narrative, contact detail, and resolution update is cryptographically protected and audited.
                </p>

                <dl class="auth-security-facts">
                    <div class="auth-fact">
                        <dt>Field Encryption</dt>
                        <dd>AES-256-CBC at rest for narratives &amp; contact PII</dd>
                    </div>
                    <div class="auth-fact">
                        <dt>Tamper Verification</dt>
                        <dd>HMAC-SHA256 integrity seal per case sheet</dd>
                    </div>
                    <div class="auth-fact">
                        <dt>Credential Protection</dt>
                        <dd>Bcrypt hashing, encrypted sessions &amp; 5/min lockout</dd>
                    </div>
                    <div class="auth-fact">
                        <dt>Governance &amp; RBAC</dt>
                        <dd>Role-scoped permissions &amp; immutable audit log</dd>
                    </div>
                </dl>
            </div>

            <div class="auth-brand-foot">
                <span>Local MySQL Persistent Registry</span>
                <span>Strict CSP &middot; CSRF Protected</span>
            </div>
        </section>

        <section class="auth-form-pane">
            <div class="auth-form-wrap">
                <div class="auth-form-head">
                    <h2 class="auth-form-title">Desk Officer Sign In</h2>
                    <p class="auth-form-sub">Enter your authorized barangay credentials to access the blotter ledger.</p>
                </div>

                @if (session('success'))
                    <div class="alert alert-success" role="status" data-flash-alert>
                        <div class="alert-body">
                            <span class="alert-message">{{ session('success') }}</span>
                        </div>
                        <button type="button" class="alert-close" data-dismiss-alert aria-label="Dismiss">&times;</button>
                    </div>
                @endif

                @if ($errors->any())
                    <div class="alert alert-danger" role="alert">
                        <div class="alert-body">
                            <span class="alert-message">{{ $errors->first() }}</span>
                        </div>
                    </div>
                @endif

                <form method="POST" action="{{ route('login.submit') }}" class="auth-form" novalidate data-prevent-double-submit>
                    @csrf

                    <div class="form-group">
                        <label for="email" class="form-label">Official Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value="{{ old('email') }}"
                            placeholder="secretary@barangay.gov.ph"
                            autocomplete="username"
                            class="form-control {{ $errors->has('email') ? 'is-invalid' : '' }}"
                            aria-invalid="{{ $errors->has('email') ? 'true' : 'false' }}"
                            autofocus
                        >
                        @error('email')
                            <p class="field-error" role="alert">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="form-group">
                        <label for="password" class="form-label">Password</label>
                        <div class="password-field-wrap">
                            <input
                                type="password"
                                id="password"
                                name="password"
                                placeholder="Enter your password"
                                autocomplete="current-password"
                                class="form-control password-input {{ $errors->has('password') ? 'is-invalid' : '' }}"
                                aria-invalid="{{ $errors->has('password') ? 'true' : 'false' }}"
                            >
                            <button
                                type="button"
                                class="password-eye-btn"
                                data-toggle-password="password"
                                aria-label="Show or hide password"
                            >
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

                    <label class="remember-row">
                        <input type="checkbox" name="remember" value="1" class="row-checkbox" @checked(old('remember'))>
                        <span>Keep encrypted desk session active on this workstation</span>
                    </label>

                    <button type="submit" class="btn btn-primary btn-lg auth-submit-btn">
                        Sign In to Blotter Ledger
                    </button>
                </form>

                @if (app()->environment('local'))
                    <details class="local-demo-box">
                        <summary>Local examination demo accounts (development environment only)</summary>
                        <div class="local-demo-grid">
                            <div class="local-demo-card">
                                <div class="demo-role">Barangay Secretary (Administrator)</div>
                                <div class="mono-text demo-cred">secretary@barangay.gov.ph</div>
                                <div class="mono-text demo-cred">Barangay@2026</div>
                                <button type="button" class="btn btn-secondary btn-xs" data-fill-demo="secretary@barangay.gov.ph" data-fill-pass="Barangay@2026">
                                    Fill Admin
                                </button>
                            </div>
                            <div class="local-demo-card">
                                <div class="demo-role">Duty Desk Officer (Restricted RBAC)</div>
                                <div class="mono-text demo-cred">officer@barangay.gov.ph</div>
                                <div class="mono-text demo-cred">Officer@2026</div>
                                <button type="button" class="btn btn-secondary btn-xs" data-fill-demo="officer@barangay.gov.ph" data-fill-pass="Officer@2026">
                                    Fill Officer
                                </button>
                            </div>
                        </div>
                    </details>
                @endif
            </div>
        </section>
    </main>

    <script src="{{ asset('js/blotter.js') }}" defer></script>
</body>
</html>
