@php
    $groups = \App\Support\Navigation::visibleGroups();
    $currentRole = \App\Support\Role::current();
@endphp

<aside class="offcanvas-xl offcanvas-start app-sidebar" tabindex="-1" id="appSidebar" aria-label="Main navigation">
    <div class="offcanvas-header sidebar-mobile-head">
        <span class="sidebar-mobile-title">
            <i class="bi bi-box-seam" aria-hidden="true"></i>
            {{ config('app.name') }}
        </span>
        <button type="button" class="sidebar-close" data-bs-dismiss="offcanvas" data-bs-target="#appSidebar" aria-label="Close navigation">
            <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
    </div>

    <div class="offcanvas-body sidebar-body">
        <a class="sidebar-brand" href="{{ route('dashboard') }}">
            <span class="brand-logo" aria-hidden="true"><i class="bi bi-box-seam"></i></span>
            <span class="brand-text">
                <strong>{{ config('app.name') }}</strong>
                <small>Inventory &amp; Point of Sale</small>
            </span>
        </a>

        <nav class="sidebar-nav" aria-label="Sections">
            @foreach ($groups as $group)
                <div class="nav-group">
                    @if ($group['label'])
                        <p class="nav-group-label">{{ $group['label'] }}</p>
                    @endif

                    <ul class="nav flex-column nav-list">
                        <span class="nav-indicator" aria-hidden="true"></span>

                        @foreach ($group['items'] as $item)
                            @php $isActive = request()->routeIs($item['name']); @endphp
                            <li class="nav-item">
                                <a href="{{ route($item['name']) }}"
                                   class="nav-link {{ $isActive ? 'active' : '' }}"
                                   aria-label="{{ $item['label'] }}"
                                   title="{{ $item['label'] }}"
                                   @if ($isActive) aria-current="page" @endif>
                                    <i class="bi {{ $item['icon'] }} nav-icon" aria-hidden="true"></i>
                                    <span class="nav-label">{{ $item['label'] }}</span>
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </div>
            @endforeach
        </nav>

        <div class="sidebar-foot">
            <span class="role-chip" title="Previewing as {{ \App\Support\Role::label($currentRole) }}">
                <i class="bi {{ \App\Support\Role::icon($currentRole) }}" aria-hidden="true"></i>
                <span class="role-label">{{ \App\Support\Role::label($currentRole) }}</span>
            </span>
        </div>
    </div>
</aside>
