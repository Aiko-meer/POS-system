<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\DashboardController;
use App\Support\Navigation;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard');

// Public screens.
Route::view('/design-system', 'design-system')->name('design-system');

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->name('login.store');

    Route::get('/forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])->name('password.email');

    Route::get('/reset-password/{token}', [PasswordResetController::class, 'create'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'store'])->name('password.store');
});

Route::post('/logout', [LoginController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

// Placeholder pages for every sidebar entry. Each prompt replaces the
// matching closure with a real controller and view.
Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/data', [DashboardController::class, 'data'])->name('dashboard.data');

    foreach (Navigation::pages() as $name => $page) {
        if ($name === 'dashboard') {
            continue;
        }

        Route::get('/'.$name, function () use ($page) {
            abort_unless(Navigation::allows($page), 403);

            return view('shell.placeholder', ['item' => $page]);
        })->name($name);
    }
});
