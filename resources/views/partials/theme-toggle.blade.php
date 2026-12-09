@props(['id' => 'main'])

<button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false"
        aria-label="Switch to dark theme" title="Switch to dark theme">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <defs>
            <mask id="moon-bite-{{ $id }}">
                <rect width="24" height="24" fill="white"/>
                <circle class="moon-mask" cx="13.2" cy="10.8" r="5.4" fill="black"/>
            </mask>
        </defs>

        <g class="sun-rays" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <line x1="12" y1="2.2" x2="12" y2="4.4"/>
            <line x1="12" y1="19.6" x2="12" y2="21.8"/>
            <line x1="2.2" y1="12" x2="4.4" y2="12"/>
            <line x1="19.6" y1="12" x2="21.8" y2="12"/>
            <line x1="5.1" y1="5.1" x2="6.7" y2="6.7"/>
            <line x1="17.3" y1="17.3" x2="18.9" y2="18.9"/>
            <line x1="5.1" y1="18.9" x2="6.7" y2="17.3"/>
            <line x1="17.3" y1="6.7" x2="18.9" y2="5.1"/>
        </g>

        <circle cx="12" cy="12" r="4.6" fill="currentColor" mask="url(#moon-bite-{{ $id }})"/>
    </svg>
</button>
