<?php

namespace App\Http\Controllers;

use App\Models\SecurityAuditLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\View\View;

class AuthController extends Controller
{
    private const MAX_ATTEMPTS = 5;
    private const DECAY_SECONDS = 60;

    /**
     * Render the official Barangay Desk Officer sign-in page.
     */
    public function showLogin(): View
    {
        return view('auth.login');
    }

    /**
     * Authenticate an officer with brute-force rate limiting, session regeneration, and audit logging.
     */
    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email', 'max:150'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Please enter your official barangay officer email address.',
            'email.email' => 'Please enter a valid email address.',
            'password.required' => 'Please enter your account password.',
        ]);

        $normalizedEmail = Str::lower(trim($credentials['email']));
        $throttleKey = Str::transliterate($normalizedEmail . '|' . $request->ip());

        if (RateLimiter::tooManyAttempts($throttleKey, self::MAX_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            SecurityAuditLog::record(
                'LOGIN_LOCKOUT',
                $normalizedEmail,
                "Brute-force protection triggered; locked out for {$seconds}s.",
                null,
                $normalizedEmail
            );

            return back()
                ->withInput($request->only('email', 'remember'))
                ->withErrors([
                    'email' => "Too many failed login attempts. For security, please try again in {$seconds} seconds.",
                ]);
        }

        $remember = $request->boolean('remember');

        if (! Auth::attempt(['email' => $normalizedEmail, 'password' => $credentials['password']], $remember)) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);
            $remaining = max(0, self::MAX_ATTEMPTS - RateLimiter::attempts($throttleKey));

            SecurityAuditLog::record(
                'LOGIN_FAILED',
                $normalizedEmail,
                "Invalid password or unknown email. Remaining attempts before lockout: {$remaining}.",
                null,
                $normalizedEmail
            );

            return back()
                ->withInput($request->only('email', 'remember'))
                ->withErrors([
                    'email' => 'Invalid officer credentials. Please verify your email and password.',
                ]);
        }

        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        /** @var User $user */
        $user = Auth::user();
        $user->forceFill([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
        ])->save();

        SecurityAuditLog::record(
            'LOGIN_SUCCESS',
            $user->email,
            "Authenticated as {$user->roleLabel()} ({$user->position_title}).",
            $user
        );

        return redirect()
            ->intended(route('incidents.index'))
            ->with('success', "Welcome back, {$user->name}. Encrypted desk session started.");
    }

    /**
     * Securely terminate the officer session and rotate CSRF token.
     */
    public function logout(Request $request): RedirectResponse
    {
        /** @var User|null $user */
        $user = Auth::user();

        if ($user) {
            SecurityAuditLog::record('LOGOUT', $user->email, 'Officer signed out cleanly.', $user);
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()
            ->route('login')
            ->with('success', 'You have been signed out securely.');
    }
}
