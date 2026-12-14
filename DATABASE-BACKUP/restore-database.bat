@echo off
setlocal

set "BACKUP_DIR=%~dp0"
set "SQL_FILE=%BACKUP_DIR%barangay_blotter_db.sql"

set "MYSQL_BIN="
if exist "C:\xampp\mysql\bin\mysql.exe" set "MYSQL_BIN=C:\xampp\mysql\bin\mysql.exe"
if not defined MYSQL_BIN if exist "D:\xampp\mysql\bin\mysql.exe" set "MYSQL_BIN=D:\xampp\mysql\bin\mysql.exe"

if not defined MYSQL_BIN (
    echo [ERROR] XAMPP mysql.exe not found in C:\xampp or D:\xampp.
    exit /b 1
)

if not exist "%SQL_FILE%" (
    echo [ERROR] Backup file not found: %SQL_FILE%
    exit /b 1
)

echo Restoring barangay_blotter_db into XAMPP MySQL...
"%MYSQL_BIN%" --user=root --host=127.0.0.1 --port=3306 --default-character-set=utf8mb4 < "%SQL_FILE%"
if errorlevel 1 (
    echo [ERROR] Restore failed. Make sure MySQL is started in XAMPP Control Panel.
    exit /b 1
)

echo [OK] Database barangay_blotter_db restored successfully from barangay_blotter_db.sql.
exit /b 0
