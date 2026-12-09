@php
    $current = \App\Support\Navigation::currentPage();
    $user = auth()->user();
    $currentRole = \App\Support\Role::current();
    $roleLabel = \App\Support\Role::label($currentRole);
    $initials = $user?->initials() ?? '?';

    $productPage = \App\Support\Navigation::pages()['products'] ?? null;
    $sessionPage = \App\Support\Navigation::pages()['sessions'] ?? null;
    $movementsPage = \App\Support\Navigation::pages()['stock-movements'] ?? null;

    $canBrowseProducts = \App\Support\Navigation::allows($productPage);
    $canSeeSessions = \App\Support\Navigation::allows($sessionPage);
    $canSeeMovements = \App\Support\Navigation::allows($movementsPage);

    $searchAction = $canBrowseProducts ? route('products') : route('pos');
    $lowStockUrl = $canBrowseProducts ? route('products').'?status=low' : route('pos');
    $outOfStockUrl = $canBrowseProducts ? route('products').'?status=out' : route('pos');
@endphp

<header class="app-topbar">
    <button type="button" class="icon-btn d-xl-none" data-bs-toggle="offcanvas"
            data-bs-target="#appSidebar" aria-controls="appSidebar" aria-label="Open navigation">
        <i class="bi bi-list" aria-hidden="true"></i>
    </button>

    <button type="button" class="icon-btn sidebar-toggle d-none d-xl-inline-flex" id="sidebarToggle"
            aria-pressed="false" aria-label="Collapse sidebar">
        <i class="bi bi-layout-sidebar-inset" data-icon-expanded aria-hidden="true"></i>
        <i class="bi bi-layout-sidebar" data-icon-collapsed aria-hidden="true"></i>
    </button>

    <nav class="app-breadcrumb d-none d-lg-flex" aria-label="Breadcrumb">
        <ol>
            @if ($current)
                @if ($current['group'])
                    <li><span>{{ $current['group'] }}</span></li>
                @endif
                <li aria-current="page">{{ $current['label'] }}</li>
            @endif
        </ol>
    </nav>

    <form class="app-search" role="search" action="{{ $searchAction }}" method="get" data-global-search>
        <i class="bi bi-search" aria-hidden="true"></i>
        <input type="search" name="q" class="form-control" placeholder="Search products or SKU…"
               aria-label="Search products by name or SKU" autocomplete="off" data-search-input>
        <kbd class="search-kbd" data-search-kbd>Ctrl K</kbd>
    </form>

    @if ($canSeeSessions)
        <a class="session-chip d-none d-lg-inline-flex" href="{{ route('sessions') }}"
           title="Demo session indicator — live with cash sessions in Prompt 9">
            <span class="session-dot" aria-hidden="true"></span>
            Session open
        </a>
    @endif

    <div class="dropdown">
        <button type="button" class="icon-btn" data-bs-toggle="dropdown" aria-expanded="false"
                aria-label="Notifications: 3 stock alerts">
            <i class="bi bi-bell" aria-hidden="true"></i>
            <span class="notif-count" aria-hidden="true">3</span>
        </button>

        <div class="dropdown-menu dropdown-menu-end notif-menu">
            <div class="notif-head">
                <span>Stock alerts</span>
                @if ($canBrowseProducts)
                    <a href="{{ $lowStockUrl }}">View all</a>
                @endif
            </div>

            <a class="notif-item" href="{{ $lowStockUrl }}">
                <span class="notif-icon notif-icon-warning" aria-hidden="true"><i class="bi bi-exclamation-triangle"></i></span>
                <span class="notif-body">
                    <strong>PVC Pipe 2 inch</strong>
                    <small>2.75 m left · minimum 10 m</small>
                </span>
                <x-status-badge status="low-stock" class="d-none d-sm-inline-flex" />
            </a>

            <a class="notif-item" href="{{ $lowStockUrl }}">
                <span class="notif-icon notif-icon-warning" aria-hidden="true"><i class="bi bi-exclamation-triangle"></i></span>
                <span class="notif-body">
                    <strong>Cement 40kg</strong>
                    <small>8 bags left · minimum 20 bags</small>
                </span>
                <x-status-badge status="low-stock" class="d-none d-sm-inline-flex" />
            </a>

            <a class="notif-item" href="{{ $outOfStockUrl }}">
                <span class="notif-icon notif-icon-danger" aria-hidden="true"><i class="bi bi-slash-circle"></i></span>
                <span class="notif-body">
                    <strong>Circuit Breaker 20A</strong>
                    <small>Out of stock since yesterday</small>
                </span>
                <x-status-badge status="out-of-stock" class="d-none d-sm-inline-flex" />
            </a>

            @if ($canSeeMovements)
                <div class="notif-foot">
                    <a class="dropdown-item" href="{{ route('stock-movements') }}">
                        Review stock movements <i class="bi bi-arrow-right" aria-hidden="true"></i>
                    </a>
                </div>
            @endif
        </div>
    </div>

    @include('partials.theme-toggle', ['id' => 'shell'])

    <div class="dropdown">
        <button type="button" class="user-chip" data-bs-toggle="dropdown" aria-expanded="false"
                aria-label="Account menu for {{ $user?->name }}">
            <span class="avatar" aria-hidden="true">{{ $initials }}</span>
            <span class="user-meta d-none d-lg-flex">
                <span class="user-name">{{ $user?->name }}</span>
                <span class="user-role">{{ $roleLabel }}</span>
            </span>
            <i class="bi bi-chevron-down user-caret d-none d-lg-block" aria-hidden="true"></i>
        </button>

        <ul class="dropdown-menu dropdown-menu-end user-menu">
            <li class="user-menu-head">
                <span class="avatar" aria-hidden="true">{{ $initials }}</span>
                <div>
                    <strong>{{ $user?->name }}</strong>
                    <span>{{ $roleLabel }}</span>
                </div>
            </li>
            <li><hr class="dropdown-divider"></li>

            @if ($currentRole === 'administrator')
                <li>
                    <a class="dropdown-item" href="{{ route('system-settings') }}">
                        <i class="bi bi-gear" aria-hidden="true"></i>System settings
                    </a>
                </li>
            @endif

            <li>
                <a class="dropdown-item" href="{{ route('design-system') }}">
                    <i class="bi bi-palette" aria-hidden="true"></i>Design system
                </a>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="dropdown-item">
                        <i class="bi bi-box-arrow-right" aria-hidden="true"></i>Sign out
                    </button>
                </form>
            </li>
        </ul>
    </div>
</header>
