<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Restrict active database connections strictly to MySQL (application) and SQLite (isolated tests),
        // preventing Laravel's framework base config merge from re-introducing unused database drivers.
        $connections = config('database.connections', []);

        if (is_array($connections)) {
            config([
                'database.connections' => array_intersect_key(
                    $connections,
                    array_flip(['mysql', 'sqlite'])
                ),
            ]);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
