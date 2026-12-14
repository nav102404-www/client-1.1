<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed official officer credentials and sample barangay blotter cases.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            IncidentRecordSeeder::class,
        ]);
    }
}
