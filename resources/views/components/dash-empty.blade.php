@props([
    'panel',
    'title',
    'message',
    'href' => null,
    'action' => null,
])

<div class="dash-empty" data-empty="{{ $panel }}" hidden>
    <svg class="dash-empty-art" viewBox="0 0 132 92" fill="none" stroke="currentColor"
         stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 26l52-16 52 16v44l-52 16-52-16V26z" opacity=".28"/>
        <path d="M14 26l52 16 52-16M66 42v44" opacity=".28"/>
        <rect x="30" y="34" width="26" height="18" rx="2"/>
        <rect x="76" y="34" width="26" height="18" rx="2"/>
        <rect x="30" y="58" width="26" height="14" rx="2" opacity=".65"/>
        <path d="M30 42h26M76 42h26" opacity=".5"/>
        <circle cx="43" cy="66" r="1.6" fill="currentColor" stroke="none" opacity=".55"/>
        <circle cx="86" cy="43" r="1.6" fill="currentColor" stroke="none" opacity=".55"/>
    </svg>
    <strong>{{ $title }}</strong>
    <p>{{ $message }}</p>
    @if ($href && $action)
        <a class="btn btn-sm btn-primary" href="{{ $href }}">
            {{ $action }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </a>
    @endif
</div>
