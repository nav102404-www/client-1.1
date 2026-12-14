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
    <title>@yield('title', 'Blotter Ledger') — {{ config('app.name', 'Barangay Incident & Blotter Log') }}</title>
    <script src="{{ asset('js/theme-init.js') }}"></script>
    <link rel="stylesheet" href="{{ asset('css/blotter.css') }}">
</head>
<body>
    @php
        $currentUser = auth()->user();
    @endphp

    <div class="app-shell">
        <div class="sidebar-scrim" id="sidebarScrim" hidden aria-hidden="true"></div>

        <aside class="civic-sidebar" id="civicSidebar" aria-label="Barangay workspace navigation">
            <div class="sidebar-head">
                <a href="{{ route('incidents.index') }}" class="sidebar-brand">
                    <span class="civic-seal civic-seal--sm" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#f7f4ec" stroke-width="1.8"/>
                            <polygon points="12,5.3 13.1,6.5 12,7.7 10.9,6.5" fill="#f2bc57"/>
                            <path d="M8.8 12.4l2.2 2.2 4.3-4.6" stroke="#f2bc57" stroke-width="2.1"/>
                        </svg>
                    </span>
                    <span class="sidebar-brand-copy">
                        <span class="sidebar-brand-title">Barangay Ledger</span>
                        <span class="sidebar-brand-sub">Katarungang Pambarangay</span>
                    </span>
                </a>
                <button type="button" class="sidebar-close-btn" data-close-sidebar aria-label="Close navigation menu">&times;</button>
            </div>

            <nav class="sidebar-nav">
                <div class="sidebar-group">
                    <span class="sidebar-group-label">Blotter Registry</span>
                    <a href="{{ route('incidents.index') }}"
                       class="sidebar-link {{ request()->routeIs('incidents.index') && ! request()->query('status') ? 'is-active' : '' }}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="16" rx="2"/>
                            <path d="M7 9h10M7 13h10M7 17h6"/>
                        </svg>
                        <span>All Blotter Cases</span>
                    </a>
                    <a href="{{ route('incidents.create') }}"
                       class="sidebar-link {{ request()->routeIs('incidents.create') ? 'is-active' : '' }}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                            <circle cx="12" cy="12" r="9"/>
                            <path d="M12 8v8M8 12h8"/>
                        </svg>
                        <span>New Blotter Form</span>
                    </a>
                    <a href="{{ route('incidents.index', ['status' => 'active']) }}"
                       class="sidebar-link {{ request()->routeIs('incidents.index') && request()->query('status') === 'active' ? 'is-active' : '' }}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                            <circle cx="12" cy="12" r="9"/>
                            <path d="M12 7v5l3 2"/>
                        </svg>
                        <span>Pending &amp; Lupon</span>
                    </a>
                    <a href="{{ route('incidents.index', ['status' => 'Settled']) }}"
                       class="sidebar-link {{ request()->routeIs('incidents.index') && request()->query('status') === 'Settled' ? 'is-active' : '' }}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                            <path d="M22 4L12 14.01l-3-3"/>
                        </svg>
                        <span>Settled Archive</span>
                    </a>
                </div>

                <div class="sidebar-group">
                    <span class="sidebar-group-label">Security &amp; Governance</span>
                    @if ($currentUser && $currentUser->isAdmin())
                        <a href="{{ route('security.audit') }}"
                           class="sidebar-link {{ request()->routeIs('security.audit') ? 'is-active' : '' }}">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                                <path d="M12 8v4M12 16h.01"/>
                            </svg>
                            <span>Security &amp; Audit Log</span>
                        </a>
                    @endif
                    <a href="{{ route('security.account') }}"
                       class="sidebar-link {{ request()->routeIs('security.account') ? 'is-active' : '' }}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                            <rect x="3" y="11" width="18" height="11" rx="2"/>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        <span>Account &amp; Password</span>
                    </a>
                </div>
            </nav>

            @if ($currentUser)
                <div class="sidebar-officer">
                    <div class="officer-row">
                        <span class="officer-avatar" aria-hidden="true">{{ $currentUser->initials() }}</span>
                        <div class="officer-meta">
                            <strong class="officer-name">{{ $currentUser->name }}</strong>
                            <span class="officer-role">{{ $currentUser->position_title ?: $currentUser->roleLabel() }}</span>
                        </div>
                    </div>
                    <div class="officer-foot">
                        <span class="role-dot {{ $currentUser->isAdmin() ? 'role-dot--admin' : 'role-dot--officer' }}">
                            {{ $currentUser->roleLabel() }}
                        </span>
                        <form method="POST" action="{{ route('logout') }}" class="inline-form">
                            @csrf
                            <button type="submit" class="sidebar-logout-btn">Sign Out</button>
                        </form>
                    </div>
                </div>
            @endif
        </aside>

        <div class="app-main-column">
            <header class="topbar no-print">
                <div class="topbar-left">
                    <button type="button" class="topbar-menu-btn" data-open-sidebar aria-label="Open navigation menu">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M3 6h18M3 12h18M3 18h18"/>
                        </svg>
                    </button>
                    <span class="topbar-title">@yield('topbar_title', 'Incident & Blotter Ledger')</span>
                    <span class="encryption-chip" title="Narratives & Resident Contacts encrypted with AES-256-CBC">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                            <rect x="3" y="11" width="18" height="11" rx="2"/>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        <span>AES-256 Protected</span>
                    </span>
                </div>

                <div class="topbar-controls">
                    <button
                        type="button"
                        class="topbar-tool-btn"
                        data-privacy-toggle
                        aria-pressed="false"
                        title="Mask resident names & contact numbers on screen for desk privacy"
                    >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                            <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                        <span data-privacy-label>Privacy Shield</span>
                    </button>

                    @if (request()->routeIs('incidents.index'))
                        <button
                            type="button"
                            class="live-sync-pill is-live"
                            data-live-sync-toggle
                            aria-pressed="true"
                            title="Real-time MySQL sync active (click to pause or resume)"
                        >
                            <span class="live-pulse-dot" aria-hidden="true"></span>
                            <span data-live-sync-label>Live Sync</span>
                        </button>
                    @endif

                    <button
                        type="button"
                        class="theme-toggle-btn"
                        data-theme-toggle
                        aria-label="Switch Light Ivory or Dark Obsidian theme"
                        title="Switch Light / Dark Theme"
                    >
                        <svg class="icon-sun" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <circle cx="12" cy="12" r="4"/>
                            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
                        </svg>
                        <svg class="icon-moon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                        </svg>
                    </button>
                </div>
            </header>

            <main class="workspace-main">
                @if (session('success'))
                    <div class="alert alert-success" role="status" data-flash-alert>
                        <div class="alert-body">
                            <span class="alert-icon" aria-hidden="true">
                                <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M4 10.5l4 4 8-8"/>
                                </svg>
                            </span>
                            <span class="alert-message">{{ session('success') }}</span>
                        </div>
                        <button type="button" class="alert-close" data-dismiss-alert aria-label="Dismiss notification">&times;</button>
                    </div>
                @endif

                @if (session('error'))
                    <div class="alert alert-danger" role="alert" data-flash-alert>
                        <div class="alert-body">
                            <span class="alert-icon" aria-hidden="true">!</span>
                            <span class="alert-message">{{ session('error') }}</span>
                        </div>
                        <button type="button" class="alert-close" data-dismiss-alert aria-label="Dismiss alert">&times;</button>
                    </div>
                @endif

                @yield('content')
            </main>

            <footer class="workspace-footer no-print">
                <span>Barangay Incident &amp; Blotter Ledger &middot; Katarungang Pambarangay</span>
                <span>AES-256 Encrypted &middot; HMAC-SHA256 Verified &middot; MySQL</span>
            </footer>
        </div>
    </div>

    <div class="toast-stack" id="toastStack" aria-live="polite" aria-atomic="true"></div>

    <div class="modal-backdrop" id="deleteConfirmModal" hidden aria-hidden="true">
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle" aria-describedby="deleteModalDescription">
            <div class="modal-header">
                <span class="modal-warning-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                </span>
                <div>
                    <h2 class="modal-title" id="deleteModalTitle">Confirm Permanent Deletion</h2>
                    <p class="modal-subtitle">Administrator action — logged permanently to the security audit trail.</p>
                </div>
            </div>
            <div class="modal-body">
                <div class="modal-case-pill" id="deleteModalCasePill" hidden></div>
                <p id="deleteModalDescription">
                    Are you sure you want to permanently delete this blotter record? This action cannot be undone.
                </p>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-modal-cancel>Cancel</button>
                <button type="button" class="btn btn-danger" data-modal-confirm>Permanently Delete</button>
            </div>
        </div>
    </div>

    <script src="{{ asset('js/blotter.js') }}" defer></script>
</body>
</html>
