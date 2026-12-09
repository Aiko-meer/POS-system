<!DOCTYPE html>
<html lang="en" data-theme="light" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0B1F3A">
    <meta name="robots" content="noindex">
    <title>@yield('title', 'Sign in') · {{ config('app.name') }}</title>

    @include('partials.theme-init')

    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
</head>
<body class="auth-body">
    <div class="auth-shell">
        @include('partials.auth-brand')

        <section class="auth-panel" aria-labelledby="auth-title">
            <div class="auth-panel-tools">
                <span class="auth-tools-note">
                    <i class="bi bi-shield-lock" aria-hidden="true"></i>
                    Secure sign-in
                </span>
                @include('partials.theme-toggle', ['id' => 'auth'])
            </div>

            <div class="auth-card">
                @yield('auth')
            </div>

            <p class="auth-panel-foot">
                {{ config('app.name') }} · Single branch · Cash &amp; immediate payments
            </p>
        </section>
    </div>

    @stack('scripts')
</body>
</html>
