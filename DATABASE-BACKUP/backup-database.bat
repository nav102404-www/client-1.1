@echo off
setlocal

set "BACKUP_DIR=%~dp0"
set "SQL_FILE=%BACKUP_DIR%barangay_blotter_db.sql"

set "MYSQLDUMP_BIN="
if exist "C:\xampp\mysql\bin\mysqldump.exe" set "MYSQLDUMP_BIN=C:\xampp\mysql\bin\mysqldump.exe"
if not defined MYSQLDUMP_BIN if exist "D:\xampp\mysql\bin\mysqldump.exe" set "MYSQLDUMP_BIN=D:\xampp\mysql\bin\mysqldump.exe"

if not defined MYSQLDUMP_BIN (
    echo [ERROR] XAMPP mysqldump.exe not found in C:\xampp or D:\xampp.
    exit /b 1
)

echo Exporting fresh UTF-8 backup of barangay_blotter_db...
"%MYSQLDUMP_BIN%" --user=root --host=127.0.0.1 --port=3306 --default-character-set=utf8mb4 --databases barangay_blotter_db --add-drop-database --add-drop-table --routines --triggers --single-transaction --hex-blob --result-file="%SQL_FILE%"
if errorlevel 1 (
    echo [ERROR] Backup failed. Make sure MySQL is started in XAMPP Control Panel.
    exit /b 1
)

echo [OK] Fresh database backup saved to: %SQL_FILE%
exit /b 0
