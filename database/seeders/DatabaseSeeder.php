<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the demo accounts used to review each role.
     * Password for every account: "password".
     */
    public function run(): void
    {
        $accounts = [
            [
                'name' => 'Zaeed Cervantes',
                'username' => 'admin',
                'email' => 'admin@hardwarepos.test',
                'role' => 'administrator',
            ],
            [
                'name' => 'Maria Santos',
                'username' => 'manager',
                'email' => 'manager@hardwarepos.test',
                'role' => 'manager',
            ],
            [
                'name' => 'Jomar Reyes',
                'username' => 'cashier',
                'email' => 'cashier@hardwarepos.test',
                'role' => 'cashier',
            ],
            [
                'name' => 'Liza Domingo',
                'username' => 'inventory',
                'email' => 'inventory@hardwarepos.test',
                'role' => 'inventory',
            ],
        ];

        foreach ($accounts as $account) {
            User::updateOrCreate(
                ['username' => $account['username']],
                [
                    'name' => $account['name'],
                    'email' => $account['email'],
                    'role' => $account['role'],
                    'password' => Hash::make('password'),
                ]
            );
        }

        User::where('email', 'test@example.com')->delete();
    }
}
