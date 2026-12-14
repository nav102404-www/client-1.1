# Barangay Incident & Blotter Ledger — XAMPP MySQL Database Backup & 1-Command Setup

This folder contains the **full MySQL backup** (`barangay_blotter_db.sql`) and **1-command automatic setup scripts** so you can move the project to another Windows + XAMPP laptop and get it running immediately.

## Files in This Folder

| File | Purpose |
|---|---|
| `barangay_blotter_db.sql` | Complete UTF-8 MySQL dump (`CREATE DATABASE barangay_blotter_db`, all 11 tables, indexes, foreign keys, 6 seeded blotter cases, 2 officer accounts, and audit logs). Compatible with both CLI and **phpMyAdmin -> Import**. |
| `setup-new-laptop.bat` | **1-Command Automatic Full Setup** — imports `barangay_blotter_db.sql` into XAMPP MySQL, checks/creates `.env` and `vendor\`, verifies AES-256 encryption + HMAC-SHA256 integrity compatibility, clears Laravel caches, and verifies live MySQL counts. |
| `restore-database.bat` | **1-Command Database-Only Restore** — directly imports `barangay_blotter_db.sql` into XAMPP MySQL (`root`, no password). |
| `backup-database.bat` | **1-Command Fresh Backup** — exports the latest live `barangay_blotter_db` from XAMPP MySQL into `barangay_blotter_db.sql` (clean UTF-8, no BOM). |

---

## How to Move & Auto-Setup on Another Laptop (1 Command)

1. Copy the entire `CLIENT-1` folder (containing both `LARAVEL-PROJECT` and `DATABASE-BACKUP`) to the new laptop.
2. Open **XAMPP Control Panel** on the new laptop and click **Start** on **MySQL**.
3. Open **CMD** inside `DATABASE-BACKUP` (or double-click `setup-new-laptop.bat`) and run this **single command**:
   ```cmd
   setup-new-laptop.bat
   ```
4. Start the Laravel server:
   ```cmd
   cd ..\LARAVEL-PROJECT
   C:\xampp\php\php.exe artisan serve
   ```
5. Open **http://127.0.0.1:8000** and sign in:
   - **Admin (Barangay Secretary):** `secretary@barangay.gov.ph` / `Barangay@2026`
   - **Desk Officer:** `officer@barangay.gov.ph` / `Officer@2026`

---

## Important Security Note (`APP_KEY` & AES-256 Encrypted Data)

- `narrative` and `contact_number` in `incident_records` are **AES-256-CBC encrypted** and signed with **HMAC-SHA256** using your `.env` `APP_KEY`.
- **Personal Laptop Transfer (keep custom records you added):** Copy your existing `LARAVEL-PROJECT\.env` along with the folders, then run `setup-new-laptop.bat` — it detects the matching `APP_KEY` and preserves 100% of your restored SQL backup rows intact.
- **Clean Laptop / Instructor Submission (without `.env`):** `setup-new-laptop.bat` automatically copies `.env.example` -> `.env`, generates a fresh `APP_KEY`, and cleanly re-encrypts & re-signs the 6 realistic demo cases + 2 officer accounts so you get **zero `DecryptException` errors**.
- **Manual phpMyAdmin Import Alternative:** Open `http://localhost/phpmyadmin` -> **Import** -> choose `barangay_blotter_db.sql` -> click **Import** (auto-creates `barangay_blotter_db`).
