<!DOCTYPE html>
<html lang="en" data-theme="light" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0B1F3A">
    <title>@yield('title', config('app.name')) · {{ config('app.name') }}</title>

    {{-- Runs before any CSS paints: applies the stored or OS theme with no flash. --}}
    @include('partials.theme-init')

    @stack('head')

    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('styles')
</head>
<body>
    <a class="skip-link" href="#main">Skip to content</a>

    @yield('content')

    @stack('scripts')
</body>
</html>
