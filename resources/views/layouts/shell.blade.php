@extends('layouts.app')

@push('head')
    {{-- Applies the remembered sidebar width before first paint. --}}
    <script>
        (function () {
            try {
                if (localStorage.getItem('pos-sidebar') === 'collapsed') {
                    document.documentElement.setAttribute('data-sidebar', 'collapsed');
                }
            } catch (error) {
                /* keep expanded */
            }
        })();
    </script>
@endpush

@section('content')
    @if (session('status'))
        <div class="d-none" data-flash-status="{{ session('status') }}" data-flash-type="success"></div>
    @endif

    <div class="app-shell">
        @include('partials.sidebar')

        <div class="app-main">
            @include('partials.topbar')

            <main class="app-content" id="main" tabindex="-1">
                <div class="page-enter">
                    @yield('page')
                </div>
            </main>
        </div>
    </div>
@endsection
