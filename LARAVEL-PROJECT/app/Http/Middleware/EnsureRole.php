<?php

namespace App\Http\Middleware;

use App\Models\SecurityAuditLog;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Enforce server-side Role-Based Access Control (RBAC) and log unauthorized attempts.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! in_array($user->role, $roles, true)) {
            SecurityAuditLog::record(
                'UNAUTHORIZED_ACTION',
                $request->path(),
                'Blocked access requiring role: ' . implode(', ', $roles)
            );

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Access denied. Administrator privileges are required for this action.',
                ], 403);
            }

            abort(403, 'Access denied. Administrator privileges are required for this action.');
        }

        return $next($request);
    }
}
