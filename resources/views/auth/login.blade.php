@extends('layouts.auth')

@section('title', 'Sign in')

@section('auth')
    <div class="auth-heading">
        <h2 id="auth-title">Welcome back</h2>
        <p>Sign in to open the counter.</p>
    </div>

    @if (session('status'))
        <div class="auth-alert auth-alert-success" role="status">
            <i class="bi bi-check2-circle" aria-hidden="true"></i>
            <div>
                <strong>All set</strong>
                <span>{{ session('status') }}</span>
            </div>
        </div>
    @endif

    <form method="POST" action="{{ route('login.store') }}"
          class="auth-form @if ($errors->any()) has-server-error @endif"
          data-auth-form novalidate>
        @csrf

        <div class="auth-field @error('login') has-error @enderror">
            <label for="login">Username or email</label>
            <div class="auth-control">
                <i class="bi bi-person auth-control-icon" aria-hidden="true"></i>
                <input type="text"
                       id="login"
                       name="login"
                       class="form-control @error('login') is-invalid @enderror"
                       value="{{ old('login') }}"
                       placeholder="e.g. admin or you@store.test"
                       autocomplete="username"
                       autocapitalize="none"
                       spellcheck="false"
                       required
                       autofocus
                       aria-describedby="login-error"
                       data-required-message="Enter your username or email."
                       @error('login') aria-invalid="true" @enderror>
            </div>
            <p class="auth-error" id="login-error" data-error-for="login" role="alert" @if (! $errors->has('login')) hidden @endif>
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                <span data-error-text>{{ $errors->first('login') }}</span>
            </p>
        </div>

        <div class="auth-field @error('password') has-error @enderror">
            <label for="password">Password</label>
            <div class="auth-control auth-control-password">
                <i class="bi bi-lock auth-control-icon" aria-hidden="true"></i>
                <input type="password"
                       id="password"
                       name="password"
                       class="form-control @error('password') is-invalid @enderror"
                       placeholder="Enter your password"
                       autocomplete="current-password"
                       required
                       aria-describedby="password-error"
                       data-required-message="Enter your password."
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

        <div class="auth-row">
            <div class="form-check auth-check">
                <input class="form-check-input" type="checkbox" name="remember" id="remember" value="1"
                       @checked(old('remember'))>
                <label class="form-check-label" for="remember">Remember me</label>
            </div>
            <a class="auth-link" href="{{ route('password.request') }}">Forgot password?</a>
        </div>

        <button type="submit" class="btn btn-primary auth-submit" data-auth-submit>
            <span class="auth-submit-idle">
                Sign in <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </span>
            <span class="auth-submit-busy" hidden>
                <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                Signing in…
            </span>
        </button>
    </form>

    @if (app()->environment('local'))
        <div class="auth-demo">
            <p class="auth-demo-title">
                <i class="bi bi-info-circle" aria-hidden="true"></i>
                Demo accounts
                <span>password: <code>password</code></span>
            </p>
            <div class="auth-demo-grid">
                <button type="button" data-demo-login="admin" data-demo-password="password" title="Fill administrator credentials">
                    <strong>Administrator</strong><span>admin</span>
                </button>
                <button type="button" data-demo-login="manager" data-demo-password="password" title="Fill manager credentials">
                    <strong>Manager</strong><span>manager</span>
                </button>
                <button type="button" data-demo-login="cashier" data-demo-password="password" title="Fill cashier credentials">
                    <strong>Cashier</strong><span>cashier</span>
                </button>
                <button type="button" data-demo-login="inventory" data-demo-password="password" title="Fill inventory staff credentials">
                    <strong>Inventory</strong><span>inventory</span>
                </button>
            </div>
        </div>
    @endif
@endsection
