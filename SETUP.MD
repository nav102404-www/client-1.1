# Complete Setup Guide (`CLIENT-1` Repository)

Step-by-step instructions to clone and run **both** applications in this repository on a fresh Windows laptop:
1. **Web Application (`LARAVEL-PROJECT` + `DATABASE-BACKUP`)** — *Barangay Incident & Blotter Ledger* (Laravel 12 + MySQL)
2. **Mobile Application (`REACT-NATIVE-PROJECT`)** — *Kinetic Studio: Workout Log* (React Native Community CLI + AsyncStorage)

---

## Repository Structure

```text
CLIENT-1/
├── DATABASE-BACKUP/                 # MySQL dump (.sql) + 1-command auto-setup scripts for Laravel
├── LARAVEL-PROJECT/                 # Laravel 12 + MySQL web application
├── REACT-NATIVE-PROJECT/            # React Native Community CLI + AsyncStorage mobile app
├── README-MOBILE-APPLICATION.md     # Mobile app architecture, demo script & instructor Q&A
├── readme-WEBSITE-LARAVEL.md        # Web app architecture, demo script & instructor Q&A
└── SETUP.MD                         # This setup guide
```

---

## Step 1: Clone the Repository from GitHub

Open **Command Prompt** or **PowerShell** and run:

```powershell
git clone https://github.com/nav102404-www/client-1.git CLIENT-1
cd CLIENT-1
```

> **Windows SSL Note:** If `git clone` shows `schannel: SEC_E_UNTRUSTED_ROOT`, run:
> ```powershell
> git -c http.sslBackend=openssl clone https://github.com/nav102404-www/client-1.git CLIENT-1
> ```

---

## Step 2: Setup & Run the Laravel Web Application (`LARAVEL-PROJECT`)

### Prerequisites
- **XAMPP** (`C:\xampp` or `D:\xampp`) with **PHP 8.2+** and **MySQL**
- **Composer** (`composer --version`)

### Option A: 1-Command Automatic Setup (Recommended)
1. Open **XAMPP Control Panel** and click **Start** on **MySQL** (port `3306`).
2. Run the setup script inside `DATABASE-BACKUP`:
   ```cmd
   cd DATABASE-BACKUP
   setup-new-laptop.bat
   ```
   This automatically creates `barangay_blotter_db`, imports `barangay_blotter_db.sql`, creates `.env` from `.env.example`, runs `composer install`, generates `APP_KEY`, and re-encrypts/seeds demo data cleanly.

### Option B: Manual Setup
1. Start **MySQL** (and **Apache** for phpMyAdmin) in **XAMPP Control Panel**.
2. Create database `barangay_blotter_db` (`utf8mb4_unicode_ci`) or import `DATABASE-BACKUP\barangay_blotter_db.sql` in `http://localhost/phpmyadmin`.
3. Run inside `LARAVEL-PROJECT`:
   ```powershell
   cd ..\LARAVEL-PROJECT
   composer install
   Copy-Item .env.example .env
   C:\xampp\php\php.exe artisan key:generate
   C:\xampp\php\php.exe artisan migrate:fresh --seed
   ```

### Start the Laravel Server & Sign In
```powershell
cd C:\path\to\CLIENT-1\LARAVEL-PROJECT
C:\xampp\php\php.exe artisan serve
```
Open **http://127.0.0.1:8000** in your browser:
- **Admin (Barangay Secretary):** `secretary@barangay.gov.ph` / `Barangay@2026`
- **Desk Officer:** `officer@barangay.gov.ph` / `Officer@2026`

*(See [readme-WEBSITE-LARAVEL.md](readme-WEBSITE-LARAVEL.md) for full details and presentation guide.)*

---

## Step 3: Setup & Run the React Native Mobile Application (`REACT-NATIVE-PROJECT`)

### Prerequisites
- **Node.js** `>= 22.11.0` and **npm**
- **JDK 17** (`JAVA_HOME` configured)
- **Android Studio / Android SDK** (`ANDROID_HOME` configured) with an **Android Emulator** running or a **physical Android device** connected via USB debugging (`adb devices`)

### Installation & Run
1. Install Node dependencies (excluded from Git via `.gitignore`):
   ```powershell
   cd C:\path\to\CLIENT-1\REACT-NATIVE-PROJECT
   npm install
   ```
2. Verify connected Android emulator or device:
   ```powershell
   adb devices
   ```
3. **Terminal 1 — Start Metro Bundler:**
   ```powershell
   cd C:\path\to\CLIENT-1\REACT-NATIVE-PROJECT
   npm start
   ```
4. **Terminal 2 — Build & Launch on Android:**
   ```powershell
   cd C:\path\to\CLIENT-1\REACT-NATIVE-PROJECT
   npm run android
   ```

### Optional: Build Standalone Release APK
```powershell
cd C:\path\to\CLIENT-1\REACT-NATIVE-PROJECT\android
.\gradlew.bat assembleRelease
```
Output APK: `REACT-NATIVE-PROJECT\android\app\build\outputs\apk\release\app-release.apk`

> **Windows Device Guard Note:** `android\app\build.gradle` uses `android\noop-hermesc.bat` so release bundling completes cleanly even if Windows Application Control blocks unsigned `hermesc.exe` binaries.

### Optional: Run Mobile Automated Checks
```powershell
cd C:\path\to\CLIENT-1\REACT-NATIVE-PROJECT
npx tsc --noEmit
npm run lint
npm test -- --watchAll=false
```

### Reset Mobile App Storage Before a Fresh Live Demo
```powershell
adb shell pm clear com.workoutlog
```

*(See [README-MOBILE-APPLICATION.md](README-MOBILE-APPLICATION.md) for full architecture, sample records, and presentation script.)*
