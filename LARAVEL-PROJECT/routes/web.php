<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\IncidentRecordController;
use App\Http\Controllers\SecurityController;
use Illuminate\Support\Facades\Route;

// Public Guest Routes (Official Desk Sign-In)
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.submit');
});

// Protected Authenticated Routes (All Barangay Blotter & Security Operations)
Route::middleware('auth')->group(function () {
    Route::get('/', fn () => redirect()->route('incidents.index'));
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // Officer Account Security & Password Rotation
    Route::get('/security/account', [SecurityController::class, 'account'])->name('security.account');
    Route::put('/security/password', [SecurityController::class, 'updatePassword'])->name('security.password.update');

    // Admin-Only Security & Audit Center
    Route::get('/security/audit', [SecurityController::class, 'audit'])
        ->middleware('role:admin')
        ->name('security.audit');

    // Real-Time Feed, Sanitized CSV Export, Bulk Actions & Inline Status
    Route::get('/incidents/live', [IncidentRecordController::class, 'live'])->name('incidents.live');
    Route::get('/incidents/export', [IncidentRecordController::class, 'export'])->name('incidents.export');
    Route::post('/incidents/bulk', [IncidentRecordController::class, 'bulk'])->name('incidents.bulk');
    Route::patch('/incidents/{incident}/status', [IncidentRecordController::class, 'updateStatus'])->name('incidents.update-status');

    // RESTful MVC CRUD Routes (DELETE strictly restricted to Administrator role via RBAC)
    Route::resource('incidents', IncidentRecordController::class)->except(['destroy']);
    Route::delete('/incidents/{incident}', [IncidentRecordController::class, 'destroy'])
        ->middleware('role:admin')
        ->name('incidents.destroy');
});
