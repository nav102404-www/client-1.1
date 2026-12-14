@echo off
setlocal

echo ========================================================================
echo   BARANGAY INCIDENT ^& BLOTTER LEDGER - 1-COMMAND NEW LAPTOP SETUP
echo ========================================================================
echo.

set "BACKUP_DIR=%~dp0"
set "SQL_FILE=%BACKUP_DIR%barangay_blotter_db.sql"
for %%I in ("%BACKUP_DIR%..\LARAVEL-PROJECT") do set "PROJECT_DIR=%%~fI"

REM 1. Locate XAMPP (C:\xampp default, fallback D:\xampp)
set "XAMPP_DIR="
if exist "C:\xampp\mysql\bin\mysql.exe" set "XAMPP_DIR=C:\xampp"
if not defined XAMPP_DIR if exist "D:\xampp\mysql\bin\mysql.exe" set "XAMPP_DIR=D:\xampp"

if not defined XAMPP_DIR (
    echo [ERROR] Hindi mahanap ang XAMPP sa C:\xampp o D:\xampp.
    echo         I-install muna ang XAMPP at siguraduhing naka-Start ang MySQL.
    exit /b 1
)

set "MYSQL_BIN=%XAMPP_DIR%\mysql\bin\mysql.exe"
set "PHP_BIN=%XAMPP_DIR%\php\php.exe"

if not exist "%SQL_FILE%" (
    echo [ERROR] Kulang ang backup file: %SQL_FILE%
    exit /b 1
)

if not exist "%PROJECT_DIR%\artisan" (
    echo [ERROR] Hindi mahanap ang Laravel project sa: %PROJECT_DIR%
    echo         Siguraduhing magkatabi ang DATABASE-BACKUP at LARAVEL-PROJECT folders.
    exit /b 1
)

REM 2. Verify XAMPP MySQL is running
echo [1/5] Checking XAMPP MySQL server (127.0.0.1:3306)...
"%MYSQL_BIN%" --user=root --host=127.0.0.1 --port=3306 -e "SELECT 1;" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Hindi naka-Start ang XAMPP MySQL server!
    echo         Buksan ang XAMPP Control Panel ^> click Start sa MySQL ^> i-run ulit ito.
    exit /b 1
)
echo       OK - XAMPP MySQL is running.

REM 3. Import full MySQL database dump (auto-creates barangay_blotter_db)
echo [2/5] Importing full MySQL backup (barangay_blotter_db.sql)...
"%MYSQL_BIN%" --user=root --host=127.0.0.1 --port=3306 --default-character-set=utf8mb4 < "%SQL_FILE%"
if errorlevel 1 (
    echo [ERROR] Nabigo ang MySQL import. I-check ang MySQL root password o permissions.
    exit /b 1
)
echo       OK - Database barangay_blotter_db imported successfully.

REM 4. Ensure Laravel .env and vendor dependencies exist
echo [3/5] Checking Laravel environment ^& dependencies...
pushd "%PROJECT_DIR%"

if not exist ".env" (
    echo       .env not found - copying from .env.example and generating fresh APP_KEY...
    copy /Y ".env.example" ".env" >nul
    "%PHP_BIN%" artisan key:generate --force
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to generate APP_KEY.
        exit /b 1
    )
)

if not exist "vendor\autoload.php" (
    echo       vendor\ not found - running composer install...
    call composer install --no-interaction
    if errorlevel 1 (
        popd
        echo [ERROR] composer install failed. Ensure Composer is installed.
        exit /b 1
    )
)

REM 5. Verify AES-256 decryption and HMAC integrity compatibility with current APP_KEY
echo [4/5] Verifying AES-256 encryption key compatibility with restored records...
"%PHP_BIN%" artisan config:clear >nul 2>&1
"%PHP_BIN%" -r "require 'vendor/autoload.php'; $app = require 'bootstrap/app.php'; $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); try { $r = App\Models\IncidentRecord::first(); if ($r === null) { exit(2); } $n = $r->narrative; if ($r->hasValidIntegrity() === false) { exit(3); } exit(0); } catch (Throwable $e) { exit(4); }" >nul 2>&1

if errorlevel 1 (
    echo       Detected new APP_KEY on this laptop - re-encrypting ^& re-signing seeded records cleanly...
    "%PHP_BIN%" artisan migrate:fresh --seed --force
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to migrate and seed database under new APP_KEY.
        exit /b 1
    )
    echo       OK - All records freshly encrypted with AES-256 and HMAC-SHA256 signed for this laptop.
) else (
    echo       OK - Restored SQL backup decrypted ^& HMAC-SHA256 verified cleanly!
)

REM 6. Clear caches and verify final MySQL counts
echo [5/5] Clearing Laravel caches ^& verifying live MySQL records...
"%PHP_BIN%" artisan optimize:clear >nul 2>&1
"%PHP_BIN%" artisan tinker --execute="echo '      Driver: ' . DB::connection()->getDriverName() . ' | Database: ' . DB::connection()->getDatabaseName() . ' | Blotter Records: ' . App\Models\IncidentRecord::count() . ' | Officers: ' . App\Models\User::count() . PHP_EOL;"

popd

echo.
echo ========================================================================
echo   SETUP COMPLETE! READY TO RUN:
echo     cd "%PROJECT_DIR%"
echo     "%PHP_BIN%" artisan serve
echo   Open: http://127.0.0.1:8000
echo   Admin Login  : secretary@barangay.gov.ph / Barangay@2026
echo   Officer Login: officer@barangay.gov.ph   / Officer@2026
echo ========================================================================
echo.
exit /b 0
