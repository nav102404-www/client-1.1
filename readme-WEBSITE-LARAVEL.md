# Barangay Incident & Blotter Ledger (`Katarungang Pambarangay`)

An original **Laravel 12 + MySQL (XAMPP)** web application for logging, tracking, mediating, and auditing official community barangay incident & blotter reports—built with **full MVC & real-time CRUD**, **4-step Philippine location indexing**, **conditional `"Other"` incident specification**, **bespoke Anti-Slop Civic Ledger UI**, and **defense-in-depth credentials & information security**.

---

## Table of Contents

1. [Part 1: Step-by-Step Setup Guide (Moving to Another Laptop)](#part-1-step-by-step-setup-guide-moving-to-another-laptop)
2. [Part 2: How This System Works (Architecture, Database, CRUD & Security)](#part-2-how-this-system-works-architecture-database-crud--security)
3. [Part 3: Paliwanag at Presentation Guide (Face-to-Face Defense Script & Q&A)](#part-3-paliwanag-at-presentation-guide-face-to-face-defense-script--qa)

---

# Part 1: Step-by-Step Setup Guide (Moving to Another Laptop)

## Prerequisites on the New Laptop
- **Windows** with **XAMPP** installed (`C:\xampp` or `D:\xampp` with **PHP 8.2+** and **MySQL**).
- *(Optional)* **Composer** — needed only if you did not copy the `LARAVEL-PROJECT\vendor` folder.
- *(Optional)* **Google Chrome / Microsoft Edge** for viewing the web application.

---

## Method 1: Recommended — 1-Command Automatic Setup (Pinakamabilis)

Gamitin ito kapag nilipat mo ang buong `CLIENT-1` folder (flash drive / ZIP / Git) sa ibang laptop na may XAMPP:

### Step 1: Copy the Folder
Kopyahin ang buong folder na **`CLIENT-1`** sa bagong laptop (siguraduhing magkatabi ang dalawang subfolder):
```text
CLIENT-1/
├── DATABASE-BACKUP/       <-- MySQL backup (.sql) at 1-command auto-setup scripts
├── LARAVEL-PROJECT/       <-- Buong Laravel 12 web application
└── readme.md              <-- Setup, documentation, at defense guide na ito
```

### Step 2: Start MySQL in XAMPP Control Panel
1. Buksan ang **XAMPP Control Panel**.
2. I-click ang **Start** sa **MySQL** (siguraduhing berde ang `MySQL` at tumatakbo sa port `3306`).
3. *(Optional)* I-click din ang **Start** sa **Apache** kung gusto mong buksan ang **phpMyAdmin** (`http://localhost/phpmyadmin`).

### Step 3: Run 1 Command to Auto-Setup Everything
Buksan ang **Command Prompt (CMD)** sa loob ng `CLIENT-1\DATABASE-BACKUP` at i-run ang **isang command lang**:
```cmd
setup-new-laptop.bat
```

**Ano ang automatic na ginagawa ng `setup-new-laptop.bat`?**
1. Hinahanap automatic ang XAMPP (`C:\xampp` o `D:\xampp`) at chine-check kung naka-Start ang MySQL.
2. Ini-import ang buong database mula sa `DATABASE-BACKUP\barangay_blotter_db.sql` (automatic gumagawa ng `barangay_blotter_db` with `utf8mb4_unicode_ci` + lahat ng 11 tables at records).
3. Kung wala pang `.env` sa bagong laptop, automatic nitong kino-copy ang `.env.example` → `.env` at nagge-generate ng bagong `APP_KEY`.
4. Kung wala pang `vendor\`, automatic nagra-run ng `composer install`.
5. **Smart AES-256 / HMAC Key Check:**
   - Kung **magkapareho ang `.env` (`APP_KEY`)** mula sa lumang laptop → preserved ang 100% ng exact rows mula sa `.sql` backup!
   - Kung **bagong laptop na walang `.env`** (bagong `APP_KEY`) → automatic nitong nire-re-encrypt at nire-re-sign ang 6 demo records at 2 officer accounts (`migrate:fresh --seed`) para **zero `DecryptException` errors**.
6. Nililinis ang Laravel caches at ipinapakita ang live confirmation (`Driver: mysql | Database: barangay_blotter_db | Blotter Records: 6 | Officers: 2`).

### Step 4: Start the Laravel Application Server
Sa CMD, pumunta sa `LARAVEL-PROJECT` at i-start ang server:
```cmd
cd ..\LARAVEL-PROJECT
C:\xampp\php\php.exe artisan serve
```

### Step 5: Open & Sign In
Buksan sa browser: **http://127.0.0.1:8000**

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Administrator (Barangay Secretary)** | `secretary@barangay.gov.ph` | `Barangay@2026` | Full CRUD + **Delete** + **Bulk Delete** + CSV Export + **Security & Audit Center** |
| **Desk Officer** | `officer@barangay.gov.ph` | `Officer@2026` | Create, Read, Update, Inline Status, CSV Export (**Delete & Audit Center blocked by RBAC `403`**) |

> **Tip bago ka lumipat ulit ng laptop:** Kung may bagong blotter cases kang nilagay at gusto mong isama sa backup, i-run lang ang `DATABASE-BACKUP\backup-database.bat` bago kopyahin ang folder.

---

## Method 2: Manual Setup (Para sa Instructor Checking o Kung Walang `.bat`)

Kung gusto mong i-setup nang mano-mano (halimbawa sa gitna ng demo):

1. Buksan ang **XAMPP Control Panel** → **Start** ang **MySQL** (at **Apache** para sa phpMyAdmin).
2. Buksan ang `http://localhost/phpmyadmin` → gumawa ng database na `barangay_blotter_db` (`utf8mb4_unicode_ci`) **OR** i-click ang **Import** → piliin ang `DATABASE-BACKUP\barangay_blotter_db.sql`.
3. Buksan ang CMD/PowerShell sa loob ng `LARAVEL-PROJECT` at i-run:
   ```powershell
   composer install
   Copy-Item .env.example .env
   C:\xampp\php\php.exe artisan key:generate
   C:\xampp\php\php.exe artisan migrate:fresh --seed
   C:\xampp\php\php.exe artisan serve
   ```
4. Buksan ang **http://127.0.0.1:8000**.

---

## Optional: Public Live Preview Using Cloudflare Tunnel
Kung gusto mong i-test sa cellphone o ibang device gamit ang Cloudflare Quick Tunnel:
```cmd
cloudflared tunnel --url http://127.0.0.1:8000
```
- **Mahalaga:** Huwag magdagdag ng `/incidents` sa `--url` — base URL lang (`http://127.0.0.1:8000`).
- Naka-configure na ang loopback `trustProxies` sa `bootstrap/app.php` kaya automatic na `https://` ang CSS, JS, at forms sa Cloudflare Tunnel (walang Mixed Content error).

---

## Quick Troubleshooting

| Problema | Dahilan & Solusyon |
|---|---|
| `SQLSTATE[HY000] [2002] Connection refused` | Hindi pa naka-Start ang **MySQL** sa XAMPP Control Panel. I-click ang **Start** sa MySQL at i-refresh. |
| Walang **Delete** button sa dashboard | Naka-login ka sa **Desk Officer** (`officer@barangay.gov.ph`). Mag-Sign Out at mag-login gamit ang **Admin** (`secretary@barangay.gov.ph` / `Barangay@2026`). |
| `The MAC is invalid` / `DecryptException` | Nagbago ang `APP_KEY` sa `.env` kumpara sa nag-encrypt ng lumang `.sql` dump. I-run lang ang `DATABASE-BACKUP\setup-new-laptop.bat` o `php artisan migrate:fresh --seed`. |
| Lumang favicon o CSS ang lumalabas | Mag-hard refresh gamit ang **`Ctrl + F5`** sa browser. |

---
---

# Part 2: How This System Works (Architecture, Database, CRUD & Security)

## 1. End-to-End MVC Request Flow

Sinusunod ng system ang malinis na **Laravel MVC (Model–View–Controller)** architecture — **walang database queries na nakahalo sa Blade views**:

```text
Browser (Light/Dark Responsive UI + Real-Time JS)
   │
   ▼
Middleware Pipeline (bootstrap/app.php)
   ├── TrustProxies (127.0.0.1 / ::1 — HTTPS tunnel support)
   ├── SecurityHeadersMiddleware (Strict CSP, X-Frame-Options: DENY, No-Store)
   ├── auth (Requires authenticated officer session)
   └── role:admin (EnsureRole — blocks Desk Officer on Delete & Audit Center -> 403)
   │
   ▼
Routes (routes/web.php — 18 named & resource routes)
   │
   ▼
Controllers & Form Requests
   ├── AuthController (Login, 5/min RateLimiter lockout, Logout, Audit logging)
   ├── IncidentRecordController (Index, Live JSON, Create, Store, Show, Edit, Update, Patch Status, Bulk, Destroy, CSV Export)
   ├── SecurityController (Admin Security & Audit Center, Officer Password Rotation)
   └── StoreIncidentRecordRequest / UpdateIncidentRecordRequest (Server-side validation & normalization)
   │
   ▼
Eloquent Models (ORM — Zero raw SQL injection risk)
   ├── IncidentRecord (AES-256 casts, automatic HMAC-SHA256 signing, search/filter scopes)
   ├── User (Bcrypt passwords, admin/officer roles, last login metadata)
   └── SecurityAuditLog (Append-only security event trail)
   │
   ▼
MySQL Database (`barangay_blotter_db` on 127.0.0.1:3306, strict `mysql` driver)
```

---

## 2. Database Schema (`barangay_blotter_db`)

Ginawa ang lahat ng tables gamit ang **Laravel Migrations** (walang hardcoded array):

### Primary Table: `incident_records` (16 Meaningful Fields + Primary Key + Timestamps)
| Column | Type & Constraints | Purpose |
|---|---|---|
| `id` | `BIGINT UNSIGNED` PK Auto-Increment | Primary Key |
| `case_number` | `VARCHAR(30)` **UNIQUE**, Required | Official blotter reference (e.g., `BLT-2026-001`) |
| `incident_type` | `VARCHAR(50)` Required | Category (`Noise Complaint`, `Property Dispute`, `Theft / Lost Item`, `Traffic / Parking`, `Other`) |
| `incident_type_other` | `VARCHAR(100)` Nullable | Conditional custom description — **required when `incident_type = Other`** |
| `complainant_name` | `VARCHAR(100)` Required | Full name of resident filing the complaint |
| `respondent_name` | `VARCHAR(100)` Nullable | Name of person reported (optional if unknown) |
| `contact_number` | `TEXT` Nullable (**AES-256 Encrypted**) | Resident mobile/phone stored as ciphertext at rest |
| `location_municipality` | `VARCHAR(100)` Required | **Step 1** of 4-step address (Municipality / City) |
| `location_barangay` | `VARCHAR(100)` Required | **Step 2** of 4-step address (Barangay) |
| `location_purok` | `VARCHAR(100)` Required | **Step 3** of 4-step address (Purok / Zone / Street) |
| `location_sitio` | `VARCHAR(100)` Required | **Step 4** of 4-step address (Sitio / Compound / Landmark) |
| `incident_date` | `DATE` Required, Indexed | Date incident occurred (`before_or_equal:today` validation) |
| `resolution_status` | `VARCHAR(30)` Required, Indexed | Workflow state (`Pending`, `For Mediation`, `Settled`, `Referred to PNP`) |
| `priority` | `VARCHAR(20)` Required, Indexed | Severity (`Low`, `Medium`, `High`, `Urgent`) |
| `mediation_date` | `DATE` Nullable | Scheduled Lupong Tagapamayapa mediation hearing |
| `recorded_by` | `VARCHAR(100)` Nullable | Duty officer who logged the case |
| `created_by_user_id` | Foreign Key → `users.id` (`NULL ON DELETE`) | Links case to authenticated officer account |
| `narrative` | `LONGTEXT` Required (**AES-256 Encrypted**) | Full incident summary & initial action taken (stored as ciphertext) |
| `integrity_hash` | `VARCHAR(64)` | Server-computed **HMAC-SHA256 tamper-detection seal** (excluded from `$fillable`) |
| `created_at` / `updated_at` | `TIMESTAMP` | Automatic Laravel audit timestamps |

### Supporting Security Tables
- **`users`**: Officer credentials (`email`, Bcrypt `password`, `role` [`admin`/`officer`], `position_title`, `last_login_at`, `last_login_ip`).
- **`security_audit_logs`**: Immutable append-only ledger recording `LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGIN_LOCKOUT`, `LOGOUT`, `PASSWORD_CHANGED`, `RECORD_CREATED`, `RECORD_UPDATED`, `STATUS_UPDATED`, `RECORD_DELETED`, `BULK_UPDATED`, `BULK_DELETED`, `CSV_EXPORTED`, and `UNAUTHORIZED_ACTION`.

---

## 3. Core CRUD & Real-Time Features

### A. CREATE (`GET /incidents/create` & `POST /incidents` + Quick Log Drawer)
- Gumagana sa **parehong full-page MVC form** (`New Blotter Form` sa sidebar) at **slide-over Quick Log Drawer** (`+ Log Official Blotter`).
- **Auto-Suggested Case Number:** Awtomatikong nagmumungkahi ng susunod na sequential case number (e.g., `BLT-2026-007`).
- **Conditional `"Other"` Specification:** Kapag pinili ang `Other`, dynamic na lumilitaw ang required textbox (`Specify Other Incident Type *`, validated via `required_if:incident_type,Other|min:3|max:100`). Kapag nagpalit sa ibang category, automatic na kini-clear ito.
- **4-Step Philippine Location Builder:** Step 1 Municipality/City → Step 2 Barangay (with offline cascading suggestions) → Step 3 Purok/Zone/Street → Step 4 Sitio/Landmark na may live step-completion pills at Complete Address preview.
- **Server-Side Validation & Input Preservation:** Lahat ng fields ay may `old('field_name')` preservation at inline red `@error` messages. Protected ng `@csrf`.

### B. READ (`GET /incidents` & `GET /incidents/{incident}`)
- **Dashboard (`index.blade.php`):**
  - Editorial telemetry strip (Total Blotters, Pending & Mediation, Settled Cases) + Severity filter tiles + Incident Category distribution bars.
  - Underline status tabs (`All cases`, `Pending`, `For Mediation`, `Settled`, `Referred to PNP`).
  - Live debounced search (Case #, Complainant, Respondent, Custom `"Other"` type, Municipality, Barangay, Purok, Sitio) na naka-escape ang SQL LIKE wildcards (`%`, `_`, `\`).
  - Clean empty state (`"No blotter records found"`) + Reset Filters button, plus responsive mobile case cards.
- **Individual Case Sheet (`show.blade.php`) & Quick View Drawer:**
  - Ipinapakita ang buong decrypted narrative, resident contact, 4-step address breakdown, Resolution Stepper (`Logged/Pending → For Mediation → Settled / Referred to PNP`), live **`Verified Integrity (HMAC-SHA256)`** banner, `created_at`/`updated_at` timestamps, at **Print Certification** layout (`Official Barangay Blotter Certification`).
  - **Progressive Enhancement:** Normal click sa `View` / `Edit` ay nagbubukas ng instant Real-Time Drawer; Ctrl+Click o direct link ay nagbubukas ng full-page RESTful routes (`show.blade.php` / `edit.blade.php`).

### C. UPDATE (`GET /incidents/{incident}/edit` & `PUT /incidents/{incident}` + Inline `PATCH` + Bulk Update)
- Pre-filled form gamit ang `old('field_name', $incident->field_name)` at protected ng `@csrf` + `@method('PUT')`.
- **Unique Rule Ignore:** Gamit ang `Rule::unique('incident_records', 'case_number')->ignore($incident)` sa `UpdateIncidentRecordRequest` kaya pwedeng mag-edit nang hindi pinapalitan ang `case_number` nang walang false duplicate error.
- **Inline Real-Time Status Progression:** Pwedeng i-update agad ang status mula sa dropdown sa table row (`PATCH /incidents/{incident}/status`) o sa Bulk Action Bar.
- Automatic na nire-re-sign ang HMAC-SHA256 `integrity_hash` sa bawat save.

### D. DELETE (`DELETE /incidents/{incident}` & Bulk Delete — Admin Only)
- Protected ng `@csrf`, `@method('DELETE')`, at **Administrator RBAC middleware (`role:admin`)**.
- Gumagamit ng custom accessible **Confirmation Modal (`Confirm Permanent Deletion`)** na pwedeng i-Cancel o i-Confirm bago burahin sa MySQL.

### E. Real-Time Sync, Export & UX Enhancements
- **Real-Time Live Feed:** Lightweight 3-second polling (`GET /incidents/live?if_version=...`, returns tiny `{"changed": false}` kapag walang pagbabago) + instant cross-tab sync via browser `BroadcastChannel`.
- **Sanitized CSV Export (`GET /incidents/export`):** UTF-8 CSV with Excel Formula Injection (`=`, `+`, `-`, `@`) neutralization.
- **Privacy Shield Toggle:** 1-click shoulder-surfing protection na nag-ma-mask ng pangalan (`M•••• S••••`) at contact number (`••••••3109`) sa screen nang hindi binabago ang database.
- **Bespoke Anti-Slop Civic UI:** Archival Ivory & Philippine Forest-Pine (Light) / Obsidian Graphite (Dark), fixed collapsible 224px sidebar, custom Barangay Civic Shield favicon & seal, zero external CDN dependencies (100% works offline).

---

## 4. Security Architecture Summary

| Security Control | Implementation |
|---|---|
| **Authentication & Lockout** | Bcrypt 12-round password hashing; **5 failed attempts / minute** `RateLimiter` lockout per email+IP (`AuthController`). |
| **Encrypted Sessions** | `SESSION_ENCRYPT=true`, `SESSION_HTTP_ONLY=true`, `SESSION_SAME_SITE=lax`, session ID regeneration on login/password rotation, full invalidation + CSRF rotation on logout. |
| **Role-Based Access Control (RBAC)** | Server-side `EnsureRole` middleware (`role:admin`) enforces `403 Forbidden` on Desk Officers attempting Delete, Bulk Delete, or `/security/audit`. |
| **Encryption at Rest (AES-256)** | Laravel `'encrypted'` casts on `narrative` and `contact_number` — raw SQL rows show only AES-256-CBC + MAC ciphertext (`eyJpdiI6...`). |
| **Tamper Detection (HMAC-SHA256)** | `IncidentRecord::booted()` signs core fields with `hash_hmac('sha256', ..., APP_KEY)` and verifies in constant time via `hash_equals()`. |
| **Strict HTTP Headers & CSP** | `SecurityHeadersMiddleware` sets zero-inline-script `Content-Security-Policy: script-src 'self'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store, private`. |
| **Account Password Rotation** | `/security/account` verifies `current_password` and enforces strong password policy (`min:8`, mixed case, numbers, symbols). |

---

## 5. Exact Source Code File Map (Sa Loob ng `LARAVEL-PROJECT/`)

- **Routes:** `routes/web.php`
- **Controllers:** `app/Http/Controllers/IncidentRecordController.php`, `AuthController.php`, `SecurityController.php`
- **Validation (Form Requests):** `app/Http/Requests/StoreIncidentRecordRequest.php`, `UpdateIncidentRecordRequest.php`
- **Models:** `app/Models/IncidentRecord.php`, `User.php`, `SecurityAuditLog.php`
- **Middleware & Bootstrap:** `app/Http/Middleware/SecurityHeadersMiddleware.php`, `EnsureRole.php`, `bootstrap/app.php`, `app/Providers/AppServiceProvider.php`
- **Migrations & Seeders:** `database/migrations/2026_12_14_000001..000003_*.php`, `database/seeders/DatabaseSeeder.php`, `UserSeeder.php`, `IncidentRecordSeeder.php`
- **Blade Views:** `resources/views/layouts/app.blade.php`, `auth/login.blade.php`, `incidents/{index,create,edit,show,_form,_records,_drawer,_pagination}.blade.php`, `security/{audit,account}.blade.php`
- **Original CSS, JS & Favicon:** `public/css/blotter.css`, `public/js/blotter.js`, `public/js/theme-init.js`, `public/favicon.svg`, `public/favicon.ico`
- **Automated Tests:** `tests/Feature/IncidentRecordCrudTest.php`, `tests/Feature/SecurityAndAuthTest.php`, `tests/Feature/ExampleTest.php` (**21 passed, 208 assertions** via `php artisan test`)

---
---

# Part 3: Paliwanag at Presentation Guide (Face-to-Face Defense Script & Q&A)

## 1. Opening Introduction (Pwede Mong Sabihin sa Simula ng Defense — ~1 Minuto)

> *"Good morning/afternoon po, Sir/Ma'am. Ang ginawa ko pong original Laravel + MySQL CRUD web application ay ang **Barangay Incident & Blotter Ledger** na naka-base sa totoong workflow ng **Katarungang Pambarangay**.*
>
> *Sa halip na paper logbook lang sa Barangay Hall na madaling mawala o mabasa ng kahit sino, ginagawa ng system na ito na maayos, searchable, real-time, at secure ang pag-record ng community blotters—mula sa initial complaint, 4-step detailed location (Municipality/City hanggang Sitio), Lupon mediation scheduling, hanggang sa final resolution (`Pending` → `For Mediation` → `Settled` o `Referred to PNP`).*
>
> *Gumagamit po ito ng **Laravel 12** following clean **MVC conventions**, persistent **MySQL database** (`barangay_blotter_db`) via Laravel Migrations at Eloquent ORM, custom original CSS at JavaScript (walang ready-made template), at may built-in **information security layers** tulad ng officer login, Role-Based Access Control (Admin vs. Desk Officer), AES-256 encryption at rest para sa confidential narratives at contact numbers, at HMAC-SHA256 tamper verification."*

---

## 2. Step-by-Step Live Presentation Flow (5–7 Minutes Demonstration)

Sundin ang sequence na ito para maipakita nang malinaw ang **bawat item sa 50-point rubric**:

### Step 1: Show Local Server & Database Setup (30 seconds)
1. Ipakita na naka-Start ang **XAMPP MySQL** at tumatakbo ang `php artisan serve` (`http://127.0.0.1:8000`).
2. Buksan din sa kabilang tab ang **phpMyAdmin** → `barangay_blotter_db` → `incident_records` para ready ipakita ang live MySQL changes!

### Step 2: Authentication & Security Gate (45 seconds)
1. Buksan ang `http://127.0.0.1:8000` → ipakita na automatic nagre-redirect sa `/login` (protected ng `auth` middleware).
2. Mag-enter ng **maling password** → ipakita ang clear inline validation error at na-preserve ang `old('email')` input.
3. Mag-sign in bilang **Administrator (Barangay Secretary)**: `secretary@barangay.gov.ph` / `Barangay@2026`.
4. Ipakita ang green welcome flash banner at ang bespoke **Barangay Civic Shield** logo sa browser tab at sidebar.

### Step 3: READ (Dashboard List, Analytics, Search, Filter & Empty State — 1 minute)
1. Ipakita ang **6 seeded sample blotter records** (`BLT-2026-001` hanggang `BLT-2026-006`) — lampas sa required na ≥ 5 sample records.
2. I-highlight ang real-time Eloquent counters (**Total Blotters**, **Pending & Mediation**, **Settled Cases**), Severity filter, Incident Distribution, at Underline Status Tabs.
3. Mag-type sa search bar (e.g., `Maria` o `BLT-2026-006`) → makikita ang instant filtering.
4. Mag-type ng walang tugma (e.g., `ZZZZ`) → ipakita ang `"No blotter records found"` empty state + **Reset Filters** button.
5. I-demo nang mabilis ang **Privacy Shield** button (nagma-mask ng pangalan para iwas shoulder-surfing) at **Light/Dark Theme** toggle.

### Step 4: CREATE + Server-Side Validation + Live MySQL Proof (1.5 minutes)
1. I-click ang **New Blotter Form** sa sidebar (`GET /incidents/create`) — *para maipakita nang malinaw ang full-page Blade form, `@csrf`, `old()`, at inline `@error()`.*
2. **Test Validation Muna:**
   - Maglagay ng duplicate Case Number (`BLT-2026-001`), future Incident Date, piliin ang **`Other`** pero iwang blanko ang *"Specify Other Incident Type"*, at maglagay ng maikling narrative (`"Test"`).
   - I-submit → ipakita ang pulang server-side validation messages sa ilalim ng bawat invalid field **habang naka-preserve ang ibang valid inputs via `old()`**!
3. **Create Valid Record:**
   - I-click ang **Use `BLT-2026-007`** (auto-suggest), piliin ang **`Other`** at mag-type ng custom detail (e.g., `"Stray Animal Complaint"`), punan ang **4-Step Location** (Municipality/City → Barangay → Purok → Sitio), Complainant Name, Contact #, at Narrative.
   - I-click ang **Save & Encrypt Record** → ipakita ang green flash banner (`Blotter record BLT-2026-007 has been saved & encrypted.`) at `Total Blotters = 7`.
4. **Refresh Browser (`F5`)** → persistent pa rin ang `BLT-2026-007`.
5. **Show in phpMyAdmin:** I-refresh ang `incident_records` table sa phpMyAdmin → ituro ang bagong row `BLT-2026-007`, pati na ang encrypted `narrative` & `contact_number` (`eyJpdiI6...`) at 64-char `integrity_hash`!

### Step 5: READ Individual Details (Case Sheet — 45 seconds)
1. I-click ang case number **`BLT-2026-007`** (o `View` → `Printable Case Sheet →`) para buksan ang `show.blade.php`.
2. Ituro ang:
   - **`Verified Integrity (HMAC-SHA256)`** seal (nagpapatunay na hindi na-tamper sa database),
   - **Resolution Stepper**,
   - **4-Step Location Breakdown**,
   - **Decrypted Narrative & Contact Number**,
   - **`Logged On` / `Last Updated`** audit timestamps,
   - At **Print Certification** button.

### Step 6: UPDATE + Unique Rule Ignore + Live MySQL Proof (1 minute)
1. I-click ang **Edit Record** (`GET /incidents/{id}/edit` — `edit.blade.php`).
2. Ipaliwanag na gumagamit ito ng `@csrf` at `@method('PUT')` at naka-pre-fill via `old('field', $incident->field)`.
3. **Huwag palitan ang `case_number` (`BLT-2026-007`)** — baguhin lang ang Resolution Status mula `Pending` → **`Settled`** at magdagdag ng note sa narrative, tapos i-click ang **Update & Re-Sign Record**.
4. Ipakita na tanggap ang update (walang false duplicate error dahil sa `Rule::unique(...)->ignore($incident)`), nagpakita ng green flash message, at sa **phpMyAdmin** makikita agad na `Settled` na ang status at na-update ang `updated_at` at `integrity_hash`!

### Step 7: DELETE + Confirmation Modal + Live MySQL Proof (45 seconds)
1. Sa Case Sheet (o Dashboard table), i-click ang pulang **Delete** button.
2. Ipakita ang **Confirmation Modal** (`Confirm Permanent Deletion`) — i-click muna ang **Cancel** para ipakita na safe ito, tapos i-click ulit ang **Delete** → **Permanently Delete**.
3. Ipakita ang green flash banner (`Blotter record BLT-2026-007 has been deleted.`), bumalik sa `6` ang count, at i-refresh ang **phpMyAdmin** para patunayan na talagang nabura ang row sa MySQL!

### Step 8: Bonus Closing Impression — RBAC, Audit Log & Automated Tests (45 seconds)
1. Buksan ang **Security & Audit Log** sa sidebar (`/security/audit`) → ipakita ang **6 / 6 Verified** HMAC status at ang complete audit trail ng lahat ng Create, Update, at Delete na ginawa mo kanina!
2. *(Optional)* Mag-Sign Out at mag-login bilang **Desk Officer** (`officer@barangay.gov.ph` / `Officer@2026`) → ipakita na **nakatago ang Delete at Audit Log** (server-enforced RBAC `403`).
3. *(Optional)* Sa terminal, i-run ang `C:\xampp\php\php.exe artisan test` → ipakitang **21 passed (208 assertions)** sa loob ng ~2 segundo!

---

## 3. Source Code Explanation Cheat Sheet (Kapag Pinabuksan ng Instructor ang Code)

| Kapag Tinanong ng Instructor... | File na Bubuksan Mo | Ano ang Ipapaliwanag Mo |
|---|---|---|
| **"Patingin ng Routes mo"** | `routes/web.php` | Gumamit ako ng `Route::resource('incidents', IncidentRecordController::class)->except(['destroy'])` plus named `incidents.destroy` na may `role:admin` middleware, at dedicated routes para sa `live`, `export`, `bulk`, `update-status`, `login`, at `security`. |
| **"Patingin ng Migration at Database Structure"** | `database/migrations/2026_12_14_000001..000003_*.php` | 3 incremental migrations na gumawa ng `incident_records` (16 meaningful columns + PK + unique `case_number` + indexes + timestamps), `users` RBAC fields, at `security_audit_logs`. |
| **"Patingin ng Eloquent Model"** | `app/Models/IncidentRecord.php` | May `$fillable` allowlist (excluded ang `integrity_hash` para iwas mass-assignment tampering), `'encrypted'` casts sa `narrative` & `contact_number`, automatic HMAC-SHA256 signing sa `booted()`, at reusable query scopes (`scopeSearch`, `scopeStatus`, `scopePriority`, `scopeSort`). |
| **"Patingin ng Controller at CRUD queries"** | `app/Http/Controllers/IncidentRecordController.php` | Dito lang nakalagay ang lahat ng Eloquent queries (`index`, `store`, `show`, `edit`, `update`, `updateStatus`, `destroy`, `bulk`, `export`) — walang DB queries sa loob ng Blade views. Gumagamit din ng `DB::transaction()` para sa atomic bulk updates/deletes. |
| **"Patingin ng Validation"** | `app/Http/Requests/StoreIncidentRecordRequest.php` & `UpdateIncidentRecordRequest.php` | Hiwalay na FormRequest classes para malinis ang controller: may `prepareForValidation()` sanitization, `required_if:incident_type,Other`, `before_or_equal:today`, at `Rule::unique('incident_records', 'case_number')->ignore($incident)` sa update. |
| **"Patingin ng Blade Forms, `@csrf`, at `@method`"** | `resources/views/incidents/create.blade.php`, `edit.blade.php`, `_form.blade.php`, `_records.blade.php`, `show.blade.php` | Naka-extend sa `layouts/app.blade.php`; lahat ng modifying forms ay may `@csrf`; ang edit ay may `@method('PUT')`; ang delete forms ay may `@method('DELETE')`; at bawat input ay may `old()` at `@error()`. |

---

## 4. Possible Instructor Defense Questions & Ready Answers (Q&A)

**Q1: Bakit parang random letters (`eyJpdiI6...`) ang laman ng `narrative` at `contact_number` sa phpMyAdmin?**
> *"Sinadya po iyon para sa **Data-at-Rest Security**. Gumagamit po ang `IncidentRecord` model ng Laravel `'encrypted'` cast (AES-256-CBC with MAC) sa `narrative` at `contact_number` dahil confidential resident data ito. Kahit may makakuha ng raw SQL dump, hindi nila mababasa ang blotter narrative; automatic lang itong dine-decrypt ng Eloquent kapag naka-authenticate na officer ang tumitingin."*

**Q2: Paano mo sinisiguradong hindi napapalitan nang direkta sa database ang isang record?**
> *"May automatic **HMAC-SHA256 Integrity Seal (`integrity_hash`)** na kinocompute ng `IncidentRecord::booted()` tuwing nagse-save gamit ang server `APP_KEY`. Sa Case Sheet at Security Center, nire-recompute ito at ikinukumpara via constant-time `hash_equals()`. Kapag may nag-edit nang direkta sa MySQL nang hindi dumaan sa app, lalabas agad ang **Integrity Warning**."*

**Q3: Bakit kailangan pa ng `@method('PUT')` at `@method('DELETE')` sa Blade forms?**
> *"Dahil ang standard HTML `<form>` tag ay `GET` at `POST` lang ang sinusuportahan. Gumagamit ang Laravel ng **HTTP Method Spoofing** (`<input type="hidden" name="_method" value="PUT">`) para ma-route nang tama sa RESTful `update()` at `destroy()` controller actions."*

**Q4: Paano ka nakakaiwas sa duplicate error sa `case_number` kapag nag-e-edit ng existing record?**
> *"Sa `UpdateIncidentRecordRequest.php`, gumamit ako ng `Rule::unique('incident_records', 'case_number')->ignore($incident)` para i-ignore ang sariling ID ng record na ine-edit, habang hinaharang pa rin kung kokopyahin ang case number ng ibang record."*

**Q5: Paano protektado ang system laban sa SQL Injection, XSS, at CSRF?**
> - **SQL Injection:** Lahat ng database queries ay dumadaan sa Eloquent ORM parameterized queries (at naka-escape ang `%`, `_`, `\` sa search).
> - **XSS (Cross-Site Scripting):** Lahat ng Blade outputs ay naka-escape via `{{ }}` at may strict zero-inline-script `Content-Security-Policy: script-src 'self'`.
> - **CSRF:** Lahat ng POST/PUT/PATCH/DELETE forms ay may `@csrf` token (at `X-CSRF-TOKEN` header sa real-time AJAX requests).

**Q6: Bakit hindi makapag-delete ang Desk Officer account?**
> *"May **Role-Based Access Control (RBAC)** po tayo. Sa totoong Barangay Hall, tanging Barangay Secretary (`admin`) lang ang may authority na magbura ng official blotter entry. Hindi lang po ito naka-hide sa UI—naka-enforce din po ito server-side sa `EnsureRole` middleware (`role:admin`), kaya kahit i-forge ang `DELETE` request, **`403 Forbidden`** ang ibabalik at ire-record sa `security_audit_logs`."*

**Q7: Bakit hindi kasama ang `.env` file sa submission?**
> *"Base po sa submission instructions at security best practices, ang `.env` ay naka-exclude sa `.gitignore` dahil naglalaman ito ng private `APP_KEY` at local credentials. Sa halip, kasama ang `.env.example` na may safe defaults (`DB_CONNECTION=mysql`, `DB_DATABASE=barangay_blotter_db`, empty `APP_KEY` at `DB_PASSWORD`) at ang `DATABASE-BACKUP\setup-new-laptop.bat` para sa 1-command setup."*
