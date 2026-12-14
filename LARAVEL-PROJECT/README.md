# Barangay Incident & Blotter Ledger (Katarungang Pambarangay)

An original, locally runnable **Laravel 12 + MySQL** civic case-management and blotter system built with a bespoke **Anti-Slop Philippine Civic Ledger UI** (Archival Ivory & Forest-Pine Light / Obsidian Graphite Dark), **true real-time advanced CRUD**, and **defense-in-depth credentials & information security**.

## Security & Information Protection Architecture

- **Official Desk Authentication & Credential Hardening:**
  - Protected behind Laravel `auth` middleware with a bespoke split-screen sign-in portal (`/login`).
  - Passwords hashed with **Bcrypt (12 rounds)**; strong password policy (`min:8`, mixed case, numbers, symbols) on Account Password Rotation (`/security/account`).
  - **Brute-Force Rate Limiting:** Locks repeated failed logins after **5 attempts per minute** per email + IP with audit trail recording (`LOGIN_FAILED`, `LOGIN_LOCKOUT`).
  - **Encrypted Session Hardening:** `SESSION_ENCRYPT=true`, `SESSION_HTTP_ONLY=true`, `SESSION_SAME_SITE=lax`, session ID regeneration on login/password change, and full session invalidation + CSRF token rotation on logout.
- **Role-Based Access Control (RBAC):**
  - **Barangay Secretary (`admin`):** Full Create, Read, Update, Delete, Bulk Delete, CSV Export, and **Security & Audit Center** (`/security/audit`).
  - **Duty Desk Officer (`officer`):** Create, Read, Update, Inline Status Progression, and CSV Export — strictly denied permanent deletion, bulk deletion, and admin audit logs (`403 Forbidden` server-side via `EnsureRole` middleware + logged as `UNAUTHORIZED_ACTION`).
- **Data-at-Rest Encryption & Tamper Detection:**
  - Sensitive **`narrative`** and resident **`contact_number`** columns are encrypted in **MySQL** using Laravel's **AES-256-CBC + MAC** (`'encrypted'` casts) so raw SQL dumps expose only ciphertext.
  - Every saved record is signed with a server-computed **HMAC-SHA256 Integrity Seal** (`integrity_hash`, guarded from mass assignment) and verified live on every Case Sheet (`Verified Integrity (HMAC-SHA256)`).
  - **Privacy Shield Toggle:** One-click shoulder-surfing protection masking resident names & contact numbers on screen (`M•••• S••••`, `••••••3109`) without altering stored data.
- **Immutable Security Audit Trail & Hardened HTTP Headers:**
  - `security_audit_logs` records logins, failures, lockouts, logouts, password changes, CRUD mutations, bulk updates/deletes, CSV exports, and `403` RBAC blocks.
  - `SecurityHeadersMiddleware` enforces strict zero-inline-script `Content-Security-Policy: default-src 'self'; script-src 'self'; ...`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Cache-Control: no-store, private` on authenticated pages.
  - **CSV Formula Injection (DDE) Neutralization** on exported CSV cells.

## Core Functional & UX Features

- **Bespoke Anti-Slop Civic Shell:** Fixed 224px Forest-Pine sidebar (collapsible drawer on mobile), asymmetric hairline telemetry strip, underline status tabs, editorial serif headings + tabular monospace indices, Light Ivory / Dark Obsidian themes, and responsive mobile case cards.
- **Conditional `"Other"` Incident Type:** Selecting `Other` dynamically reveals a required `"Specify Other Incident Type *"` input (`required_if:incident_type,Other|min:3|max:100`).
- **4-Step Detailed Philippine Location Builder:** Step 1 Municipality/City → Step 2 Barangay (with offline cascading presets) → Step 3 Purok/Zone/Street → Step 4 Sitio/Landmark with live step checkmarks and Complete Address Preview.
- **Real-Time Advanced CRUD:** Live debounced search, instant filters/sorting, inline status progression (`PATCH`), slide-over Quick Log / Quick Edit / Quick View drawers, atomic bulk actions, 3-second lightweight live sync (`GET /incidents/live`) + instant `BroadcastChannel` cross-tab sync, filtered CSV export, and printable Official Barangay Blotter Certification.

---

## Local Setup & Seeded Demo Accounts (XAMPP / Windows)

1. Start **MySQL** in **XAMPP Control Panel** (managed via **phpMyAdmin**) and create database `barangay_blotter_db` (`utf8mb4_unicode_ci`). Laravel connects strictly via its `mysql` driver (`DB_CONNECTION=mysql` on `127.0.0.1:3306`).
2. Run:
   ```powershell
   composer install
   Copy-Item .env.example .env
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve
   ```
3. Open **http://127.0.0.1:8000** and sign in with either local seeded officer account:
   - **Administrator (Barangay Secretary):** `secretary@barangay.gov.ph` / `Barangay@2026`
   - **Desk Officer (Restricted RBAC):** `officer@barangay.gov.ph` / `Officer@2026`
   *(Do not commit or submit `.env` with real secrets; `.env` is excluded via `.gitignore`.)*

## Automated Test Suite

```powershell
php artisan test
```
Runs automated unit & feature tests against isolated in-memory SQLite covering authentication, brute-force lockout, RBAC `403`, AES-256 encryption at rest, HMAC-SHA256 tamper detection, strict CSP headers, CSV formula-injection neutralization, password rotation, strict MySQL driver configuration, and all real-time & full-page MVC CRUD flows without touching your MySQL demo data.

---

## MVC Architecture & Face-to-Face Examination Reference

| Layer | Key File(s) | Responsibility |
|---|---|---|
| **Routes** | `routes/web.php` | RESTful `Route::resource('incidents', ...)` + named `incidents.destroy` (Admin RBAC), `incidents.live`, `incidents.export`, `incidents.bulk`, `incidents.update-status`, `login`, `logout`, `security.account`, `security.password.update`, `security.audit`. |
| **Controllers** | `app/Http/Controllers/IncidentRecordController.php`, `AuthController.php`, `SecurityController.php` | All Eloquent queries, filtering, pagination, CRUD persistence, CSV export, authentication, lockout throttling, password rotation, and audit views (zero DB logic inside Blade views). |
| **Form Requests** | `app/Http/Requests/StoreIncidentRecordRequest.php`, `UpdateIncidentRecordRequest.php` | Input normalization (`prepareForValidation`), server-side validation rules, conditional `required_if:incident_type,Other`, `before_or_equal:today`, and unique `case_number` ignoring current ID on update. |
| **Eloquent Models** | `app/Models/IncidentRecord.php`, `User.php`, `SecurityAuditLog.php` | `$fillable` mass-assignment allowlist, `'encrypted'` AES-256 casts (`narrative`, `contact_number`), automatic HMAC-SHA256 `integrity_hash` signing in `booted()`, reusable query scopes (`search`, `status`, `priority`, `sort`), and PII masking helpers. |
| **Migrations & Seeders** | `database/migrations/2026_12_14_000001..000003_*.php`, `database/seeders/UserSeeder.php`, `IncidentRecordSeeder.php` | Creates `incident_records` (16 meaningful fields + PK + timestamps), `users` RBAC columns, and `security_audit_logs`; pre-loads 2 officers and 6 realistic barangay blotter records. |
| **Blade Views** | `resources/views/layouts/app.blade.php`, `auth/login.blade.php`, `incidents/{index,create,edit,show,_form,_records,_drawer,_pagination}.blade.php`, `security/{audit,account}.blade.php` | Dynamic Blade layouts, `@csrf`, `@method('PUT')`, `@method('DELETE')`, `old()` input preservation, inline `@error()` messages, custom Delete confirmation modal, and flash alerts. |
| **Middleware & Styling** | `app/Http/Middleware/SecurityHeadersMiddleware.php`, `EnsureRole.php`, `public/css/blotter.css`, `public/js/blotter.js`, `public/js/theme-init.js`, `public/favicon.svg` | Strict zero-inline-script CSP, RBAC route guard, 100% original Anti-Slop CSS (Light Ivory / Dark Obsidian), real-time drawer/sync JS, and bespoke Barangay Civic Shield favicon. |

### Source Code Submission Checklist
- `.env` is ignored via `.gitignore` — **never submit `.env`** containing local keys or passwords.
- `.env.example` contains safe defaults (`DB_CONNECTION=mysql`, `DB_DATABASE=barangay_blotter_db`, empty `APP_KEY=` and `DB_PASSWORD=`).
- All 6 sample records (`BLT-2026-001`–`BLT-2026-006`) can be freshly recreated anytime via `php artisan migrate:fresh --seed`.
