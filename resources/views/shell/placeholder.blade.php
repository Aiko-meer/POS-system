@extends('layouts.shell')

@section('title', $item['label'])

@section('page')
    <div class="page-head">
        <div class="page-head-row">
            <div>
                <span class="page-eyebrow">
                    <i class="bi bi-folder2-open" aria-hidden="true"></i>
                    {{ $item['group'] ?? 'Overview' }}
                </span>
                <h1>{{ $item['label'] }}</h1>
                <p>{{ $item['description'] }}</p>
            </div>
            <span class="prompt-badge"><span class="dot" aria-hidden="true"></span>Prompt {{ $item['prompt'] }}</span>
        </div>
    </div>

    <section class="placeholder-card" aria-labelledby="placeholder-title">
        <span class="placeholder-icon" aria-hidden="true"><i class="bi {{ $item['icon'] }}"></i></span>
        <h2 id="placeholder-title">{{ $item['label'] }} is wired into the shell</h2>
        <p>
            This route already lives behind the application shell, respects the active role, and reports
            itself in the breadcrumb and sidebar. The finished screen arrives in Prompt {{ $item['prompt'] }}.
        </p>
        <div class="placeholder-meta">
            <span class="meta-chip"><i class="bi bi-signpost-2" aria-hidden="true"></i>/{{ $item['name'] }}</span>
            <span class="meta-chip"><i class="bi bi-shield-check" aria-hidden="true"></i>{{ count($item['roles']) }} roles</span>
            <span class="meta-chip"><i class="bi bi-palette" aria-hidden="true"></i>Design tokens</span>
        </div>
        <div class="placeholder-actions">
            <a class="btn btn-primary" href="{{ route('dashboard') }}">
                <i class="bi bi-grid-1x2" aria-hidden="true"></i>Back to dashboard
            </a>
            <a class="btn btn-outline-primary" href="{{ route('design-system') }}">
                <i class="bi bi-palette" aria-hidden="true"></i>Open design system
            </a>
        </div>
    </section>
@endsection
