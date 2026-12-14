<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed the official Barangay Secretary (Admin) and Duty Desk Officer accounts.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'secretary@barangay.gov.ph'],
            [
                'name' => 'Elena M. Cruz',
                'role' => User::ROLE_ADMIN,
                'position_title' => 'Barangay Secretary',
                'password' => Hash::make('Barangay@2026'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'officer@barangay.gov.ph'],
            [
                'name' => 'Ramon D. Aguilar',
                'role' => User::ROLE_OFFICER,
                'position_title' => 'Duty Desk Officer',
                'password' => Hash::make('Officer@2026'),
            ]
        );
    }
}
