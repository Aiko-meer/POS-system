@extends('layouts.auth')

@section('title', 'Forgot password')

@section('auth')
    <div class="auth-heading">
        <h2 id="auth-title">Forgot your password?</h2>
        <p>Enter the email on your account and we’ll send a secure reset link.</p>
    </div>

    @if (session('status'))
        <div class="auth-alert auth-alert-success" role="status">
            <i class="bi bi-check2-circle" aria-hidden="true"></i>
            <div>
                <strong>Check your inbox</strong>
                <span>{{ session('status') }}</span>
            </div>
        </div>
    @endif

    <form method="POST" action="{{ route('password.email') }}"
          class="auth-form @if ($errors->any()) has-server-error @endif"
          data-auth-form novalidate>
        @csrf

        <div class="auth-field @error('email') has-error @enderror">
            <label for="email">Email address</label>
            <div class="auth-control">
                <i class="bi bi-envelope auth-control-icon" aria-hidden="true"></i>
                <input type="email"
                       id="email"
                       name="email"
                       class="form-control @error('email') is-invalid @enderror"
                       value="{{ old('email') }}"
                       placeholder="you@store.test"
                       autocomplete="email"
                       autocapitalize="none"
                       spellcheck="false"
                       required
                       autofocus
                       aria-describedby="email-error"
                       data-required-message="Enter the email address on your account."
                       @error('email') aria-invalid="true" @enderror>
            </div>
            <p class="auth-error" id="email-error" data-error-for="email" role="alert" @if (! $errors->has('email')) hidden @endif>
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                <span data-error-text>{{ $errors->first('email') }}</span>
            </p>
        </div>

        <button type="submit" class="btn btn-primary auth-submit" data-auth-submit>
            <span class="auth-submit-idle">
                Send reset link <i class="bi bi-send" aria-hidden="true"></i>
            </span>
            <span class="auth-submit-busy" hidden>
                <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                Sending…
            </span>
        </button>
    </form>

    <p class="auth-alt">
        Remembered it? <a class="auth-link" href="{{ route('login') }}">Back to sign in</a>
    </p>
@endsection
