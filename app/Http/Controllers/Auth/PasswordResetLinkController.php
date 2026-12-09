<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\View\View;

class PasswordResetLinkController extends Controller
{
    /**
     * Show the forgot-password screen.
     */
    public function create(): View
    {
        return view('auth.forgot-password');
    }

    /**
     * Accept a reset request. Delivery stays neutral so the screen never
     * reveals whether an address belongs to an account.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ], [
            'email.required' => 'Enter the email address on your account.',
            'email.email' => 'Enter a valid email address.',
        ]);

        // The response is identical whether or not the address exists, so the
        // screen cannot be used to probe for accounts.
        Password::sendResetLink($request->only('email'));

        return back()->with(
            'status',
            'If an account matches that email, a reset link is on its way.'
        );
    }
}
