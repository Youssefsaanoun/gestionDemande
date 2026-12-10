<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'admin',
                'password' => 'admin123',
                'role' => 'admin',
                'nom' => 'Admin',
                'prenom' => 'Super',
                'age' => 30,
                'phone_number' => '0600000000',
            ]
        );

        User::firstOrCreate(
            ['email' => 'etudiant@gmail.com'],
            [
                'name' => 'etudiant',
                'password' => 'etudiant123',
                'role' => 'etudiant',
                'nom' => 'Etudiant',
                'prenom' => 'Test',
                'age' => 20,
                'phone_number' => '0611111111',
            ]
        );
    }
}
