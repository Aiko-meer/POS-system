@extends('layouts.auth')

@section('title', 'Choose a new password')

@section('auth')
    <div class="auth-heading">
        <h2 id="auth-title">Choose a new password</h2>
        <p>Pick something you have not used before. At least 8 characters.</p>
    </div>

    <form method="POST" action="{{ route('password.store') }}"
          class="auth-form @if ($errors->any()) has-server-error @endif"
          data-auth-form novalidate>
        @csrf
        <input type="hidden" name="token" value="{{ $token }}">

        <div class="auth-field @error('email') has-error @enderror">
            <label for="email">Email address</label>
            <div class="auth-control">
                <i class="bi bi-envelope auth-control-icon" aria-hidden="true"></i>
                <input type="email"
                       id="email"
                       name="email"
                       class="form-control @error('email') is-invalid @enderror"
                       value="{{ old('email', $email) }}"
                       placeholder="you@store.test"
                       autocomplete="email"
                       autocapitalize="none"
                       spellcheck="false"
                       required
                       aria-describedby="email-error"
                       data-required-message="Enter the email address on your account."
                       @error('email') aria-invalid="true" @enderror>
            </div>
            <p class="auth-error" id="email-error" data-error-for="email" role="alert" @if (! $errors->has('email')) hidden @endif>
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                <span data-error-text>{{ $errors->first('email') }}</span>
            </p>
        </div>

        <div class="auth-field @error('password') has-error @enderror">
            <label for="password">New password</label>
            <div class="auth-control auth-control-password">
                <i class="bi bi-lock auth-control-icon" aria-hidden="true"></i>
                <input type="password"
                       id="password"
                       name="password"
                       class="form-control @error('password') is-invalid @enderror"
                       placeholder="At least 8 characters"
                       autocomplete="new-password"
                       minlength="8"
                       required
                       autofocus
                       aria-describedby="password-error"
                       data-required-message="Choose a new password."
                       data-min-message="Use at least 8 characters."
                       @error('password') aria-invalid="true" @enderror>
                <button type="button" class="auth-reveal" data-password-toggle
                        aria-controls="password" aria-pressed="false" aria-label="Show password"
                        title="Show password">
                    <i class="bi bi-eye" data-reveal-icon aria-hidden="true"></i>
                </button>
            </div>
            <p class="auth-error" id="password-error" data-error-for="password" role="alert" @if (! $errors->has('password')) hidden @endif>
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                <span data-error-text>{{ $errors->first('password') }}</span>
            </p>
        </div>

        <div class="auth-field @error('password_confirmation') has-error @enderror">
            <label for="password_confirmation">Confirm new password</label>
            <div class="auth-control auth-control-password">
                <i class="bi bi-shield-lock auth-control-icon" aria-hidden="true"></i>
                <input type="password"
                       id="password_confirmation"
                       name="password_confirmation"
                       class="form-control @error('password_confirmation') is-invalid @enderror"
                       placeholder="Type it again"
                       autocomplete="new-password"
                       required
                       aria-describedby="password_confirmation-error"
                       data-required-message="Type the new password again."
                       data-match="password"
                       data-match-message="The passwords do not match."
                       @error('password_confirmation') aria-invalid="true" @enderror>
                <button type="button" class="auth-reveal" data-password-toggle
                        aria-controls="password_confirmation" aria-pressed="false" aria-label="Show password"
                        title="Show password">
                    <i class="bi bi-eye" data-reveal-icon aria-hidden="true"></i>
                </button>
            </div>
            <p class="auth-error" id="password_confirmation-error" data-error-for="password_confirmation" role="alert" @if (! $errors->has('password_confirmation')) hidden @endif>
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                <span data-error-text>{{ $errors->first('password_confirmation') }}</span>
            </p>
        </div>

        <button type="submit" class="btn btn-primary auth-submit" data-auth-submit>
            <span class="auth-submit-idle">
                Update password <i class="bi bi-check2" aria-hidden="true"></i>
            </span>
            <span class="auth-submit-busy" hidden>
                <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                Updating…
            </span>
        </button>
    </form>

    <p class="auth-alt">
        Changed your mind? <a class="auth-link" href="{{ route('login') }}">Back to sign in</a>
    </p>
@endsection
