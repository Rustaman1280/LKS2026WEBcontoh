<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Currency;
use App\Models\Category;
use App\Models\Wallet;
use App\Models\Transaction;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Currencies
        Currency::create([
            'id' => 1,
            'name' => 'Indonesian Rupiah',
            'symbol' => 'Rp',
            'code' => 'IDR',
        ]);

        Currency::create([
            'id' => 2,
            'name' => 'US Dollar',
            'symbol' => '$',
            'code' => 'USD',
        ]);

        // 2. Seed Categories with explicit IDs matching specs
        // INCOME
        Category::create([
            'id' => 1,
            'name' => 'Salary',
            'icon' => '💼',
            'color' => '#2ECC71',
            'type' => 'INCOME',
        ]);

        Category::create([
            'id' => 2,
            'name' => 'Incoming Transfer',
            'icon' => '⬇',
            'color' => '#00B894',
            'type' => 'INCOME',
        ]);

        Category::create([
            'id' => 4,
            'name' => 'Bonus',
            'icon' => '🎁',
            'color' => '#F1C40F',
            'type' => 'INCOME',
        ]);

        // EXPENSE
        Category::create([
            'id' => 3,
            'name' => 'Food & Drinks',
            'icon' => '🍔',
            'color' => '#E74C3C',
            'type' => 'EXPENSE',
        ]);

        Category::create([
            'id' => 13,
            'name' => 'Groceries',
            'icon' => '🛒',
            'color' => '#55EFC4',
            'type' => 'EXPENSE',
        ]);

        Category::create([
            'id' => 5,
            'name' => 'Transportation',
            'icon' => '🚗',
            'color' => '#3498DB',
            'type' => 'EXPENSE',
        ]);

        Category::create([
            'id' => 6,
            'name' => 'Outgoing Transfer',
            'icon' => '⬆',
            'color' => '#D63031',
            'type' => 'EXPENSE',
        ]);

        // 3. Seed Users
        // User Budi (ID 1)
        User::create([
            'id' => 1,
            'name' => 'Budi',
            'email' => 'budi@webtech.id',
            'password' => Hash::make('secret123'),
        ]);

        // User Joko (ID 2) for Authorization Testing
        User::create([
            'id' => 2,
            'name' => 'Joko',
            'email' => 'joko@webtech.id',
            'password' => Hash::make('secret123'),
        ]);

        // 4. Seed Wallets for Budi
        // Wallet ID 1 (Cash IDR) - Target balance: 4,865,000
        Wallet::create([
            'id' => 1,
            'user_id' => 1,
            'name' => 'Cash IDR',
            'currency_code' => 'IDR',
        ]);

        // Wallet ID 2 (Bank) - Target balance: 12,250,000
        Wallet::create([
            'id' => 2,
            'user_id' => 1,
            'name' => 'Bank',
            'currency_code' => 'IDR',
        ]);

        // Wallet for Joko (ID 3) - so we can test 403 Forbidden
        Wallet::create([
            'id' => 3,
            'user_id' => 2,
            'name' => 'Joko Wallet',
            'currency_code' => 'IDR',
        ]);

        // 5. Seed Transactions to set Wallet balances
        // Cash IDR: 4,865,000
        Transaction::create([
            'id' => 101,
            'wallet_id' => 1,
            'category_id' => 2, // Incoming Transfer (INCOME)
            'amount' => 4865000,
            'date' => '2025-07-01',
            'note' => 'Initial balance',
        ]);

        // Bank: 12,250,000
        Transaction::create([
            'id' => 102,
            'wallet_id' => 2,
            'category_id' => 2, // Incoming Transfer (INCOME)
            'amount' => 12250000,
            'date' => '2025-07-01',
            'note' => 'Initial bank deposit',
        ]);
    }
}
