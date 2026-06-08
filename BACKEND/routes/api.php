<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CurrencyController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\WalletController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\ReportController;

// Public Routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected Routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/currencies', [CurrencyController::class, 'index']);
    Route::get('/categories', [CategoryController::class, 'index']);

    // Wallets CRUD
    Route::get('/wallets', [WalletController::class, 'index']);
    Route::post('/wallets', [WalletController::class, 'store']);
    Route::get('/wallets/{walletId}', [WalletController::class, 'show']);
    Route::put('/wallets/{walletId}', [WalletController::class, 'update']);
    Route::delete('/wallets/{walletId}', [WalletController::class, 'destroy']);

    // Transactions CRUD
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::delete('/transactions/{transactionId}', [TransactionController::class, 'destroy']);

    // Financial Reports
    Route::get('/reports/summary-by-category/expense', [ReportController::class, 'expenseSummary']);
    Route::get('/reports/summary-by-category/income', [ReportController::class, 'incomeSummary']);
});
