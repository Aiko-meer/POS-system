@extends('layouts.shell')

@section('title', 'Dashboard')

@php
    $canSales = $capabilities['sales'];
    $canInventory = $capabilities['inventory'];
    $canCashiers = $capabilities['cashiers'];
    $isCashier = $role === \App\Support\Role::CASHIER;
    $isInventory = $role === \App\Support\Role::INVENTORY;
    $transactionCols = $isCashier ? 4 : 5;
@endphp

@section('page')
    <div class="dashboard" data-dashboard data-role="{{ $role }}" data-endpoint="{{ route('dashboard.data') }}">
        <noscript>
            <div class="dash-noscript">
                <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                The dashboard loads its figures with JavaScript. Enable it to see sales and stock data.
            </div>
        </noscript>

        <div class="page-head">
            <div class="page-head-row">
                <div>
                    <span class="page-eyebrow">
                        <i class="bi bi-speedometer2" aria-hidden="true"></i>
                        Overview
                    </span>
                    <h1>Dashboard</h1>
                    <p class="dash-subtitle">
                        {{ $isCashier ? 'Your counter at a glance' : ($isInventory ? 'Stock health across the shop' : 'How the store is doing today') }}
                        <span class="dash-date"><i class="bi bi-calendar3" aria-hidden="true"></i>{{ now()->format('l, F j') }}</span>
                    </p>
                </div>

                <div class="dash-actions">
                    @if ($canSales)
                        <a class="btn btn-primary" href="{{ route('pos') }}">
                            <i class="bi bi-bag-plus" aria-hidden="true"></i>New sale
                        </a>
                    @endif
                    @if ($canInventory && ! $isInventory)
                        <a class="btn btn-outline-primary" href="{{ route('receiving') }}">
                            <i class="bi bi-box-arrow-in-down" aria-hidden="true"></i>Receive stock
                        </a>
                        <a class="btn btn-outline-primary" href="{{ route('products') }}">
                            <i class="bi bi-plus-lg" aria-hidden="true"></i>Add product
                        </a>
                    @endif
                    @if ($isInventory)
                        <a class="btn btn-outline-primary" href="{{ route('receiving') }}">
                            <i class="bi bi-box-arrow-in-down" aria-hidden="true"></i>Receive stock
                        </a>
                        <a class="btn btn-primary" href="{{ route('products') }}">
                            <i class="bi bi-plus-lg" aria-hidden="true"></i>Add product
                        </a>
                    @endif
                </div>
            </div>
        </div>

        <section class="dash-kpis" aria-label="Key performance indicators" data-kpis aria-busy="true">
            @foreach ($kpiDefinitions as $i => $kpi)
                <article class="dash-card kpi-card" style="--enter-delay: {{ $i * 45 }}ms">
                    <div class="kpi-top">
                        <span class="kpi-label">{{ $kpi['label'] }}</span>
                        <span class="kpi-icon" aria-hidden="true"><i class="bi {{ $kpi['icon'] }}"></i></span>
                    </div>
                    <p class="kpi-value num" data-kpi="{{ $kpi['key'] }}">
                        <span class="skeleton skeleton-title" aria-hidden="true"></span>
                    </p>
                    <p class="kpi-hint" data-kpi-hint="{{ $kpi['key'] }}">
                        <span class="skeleton skeleton-text" aria-hidden="true"></span>
                    </p>
                </article>
            @endforeach
        </section>

        @if ($canSales)
            <div class="dash-main">
                <section class="dash-card panel chart-panel" aria-labelledby="trend-title">
                    <header class="panel-head">
                        <div>
                            <h2 id="trend-title">Sales trend</h2>
                            <p data-trend-caption>Last 14 days</p>
                        </div>
                        <div class="segmented" role="group" aria-label="Sales trend range">
                            <button type="button" class="seg-btn is-active" data-trend-range="daily" aria-pressed="true">Daily</button>
                            <button type="button" class="seg-btn" data-trend-range="weekly" aria-pressed="false">Weekly</button>
                            <button type="button" class="seg-btn" data-trend-range="monthly" aria-pressed="false">Monthly</button>
                        </div>
                    </header>

                    <div class="chart-box" data-chart-box>
                        <div class="chart-skeleton skeleton" data-chart-skeleton aria-hidden="true"></div>
                        <canvas data-trend-chart role="img" aria-label="Sales trend chart, loading" hidden></canvas>
                        <p class="visually-hidden" data-chart-summary></p>
                    </div>

                    <x-dash-empty panel="trend" title="No sales yet"
                        message="Once the first ticket is rung, the trend line appears here."
                        :href="route('pos')" action="Start a sale" />
                </section>

                @if ($canInventory)
                    <section class="dash-card panel stock-panel" aria-labelledby="stock-title">
                        <header class="panel-head">
                            <div>
                                <h2 id="stock-title">Stock health</h2>
                                <p>Click a tile to filter products</p>
                            </div>
                            <a class="panel-link" href="{{ route('products') }}">Products <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                        </header>

                        <div class="stock-tiles">
                            <a class="stock-tile is-available" href="{{ route('products') }}?status=available" data-stock-tile="available">
                                <span class="stock-tile-icon" aria-hidden="true"><i class="bi bi-check2-circle"></i></span>
                                <span class="stock-tile-body">
                                    <span class="stock-tile-label">Available</span>
                                    <span class="stock-tile-value num" data-stock="available"><span class="skeleton skeleton-title" aria-hidden="true"></span></span>
                                </span>
                                <i class="bi bi-chevron-right stock-tile-caret" aria-hidden="true"></i>
                            </a>
                            <a class="stock-tile is-low" href="{{ route('products') }}?status=low" data-stock-tile="low">
                                <span class="stock-tile-icon" aria-hidden="true"><i class="bi bi-exclamation-triangle"></i></span>
                                <span class="stock-tile-body">
                                    <span class="stock-tile-label">Low stock</span>
                                    <span class="stock-tile-value num" data-stock="low"><span class="skeleton skeleton-title" aria-hidden="true"></span></span>
                                </span>
                                <i class="bi bi-chevron-right stock-tile-caret" aria-hidden="true"></i>
                            </a>
                            <a class="stock-tile is-out" href="{{ route('products') }}?status=out" data-stock-tile="out">
                                <span class="stock-tile-icon" aria-hidden="true"><i class="bi bi-slash-circle"></i></span>
                                <span class="stock-tile-body">
                                    <span class="stock-tile-label">Out of stock</span>
                                    <span class="stock-tile-value num" data-stock="out"><span class="skeleton skeleton-title" aria-hidden="true"></span></span>
                                </span>
                                <i class="bi bi-chevron-right stock-tile-caret" aria-hidden="true"></i>
                            </a>
                        </div>

                        <p class="stock-foot" data-stock-foot>
                            <span class="skeleton skeleton-text" aria-hidden="true"></span>
                        </p>
                    </section>
                @elseif ($isCashier)
                    <section class="dash-card panel shift-panel" aria-labelledby="shift-title">
                        <header class="panel-head">
                            <div>
                                <h2 id="shift-title">Your shift</h2>
                                <p data-shift-window>Today</p>
                            </div>
                            <span class="shift-state"><span class="dot" aria-hidden="true"></span>Session open</span>
                        </header>

                        <div class="shift-body" data-shift>
                            <div class="shift-person">
                                <span class="avatar avatar-lg" data-shift-initials aria-hidden="true"><span class="skeleton skeleton-avatar"></span></span>
                                <div>
                                    <strong data-shift-name><span class="skeleton skeleton-text" style="width: 7rem"></span></strong>
                                    <span class="shift-opened" data-shift-opened><span class="skeleton skeleton-text" style="width: 9rem"></span></span>
                                </div>
                            </div>

                            <dl class="shift-stats">
                                <div>
                                    <dt>Sales</dt>
                                    <dd class="num" data-shift-sales><span class="skeleton skeleton-text"></span></dd>
                                </div>
                                <div>
                                    <dt>Tickets</dt>
                                    <dd class="num" data-shift-tickets><span class="skeleton skeleton-text"></span></dd>
                                </div>
                                <div>
                                    <dt>Average</dt>
                                    <dd class="num" data-shift-average><span class="skeleton skeleton-text"></span></dd>
                                </div>
                            </dl>

                            <p class="shift-actions">
                                <a class="btn btn-primary btn-sm" href="{{ route('pos') }}">
                                    <i class="bi bi-cart3" aria-hidden="true"></i>Open POS
                                </a>
                                <a class="btn btn-outline-primary btn-sm" href="{{ route('sessions') }}">
                                    View session
                                </a>
                            </p>
                        </div>
                    </section>
                @endif
            </div>

            <div class="dash-bottom">
                <section class="dash-card panel" aria-labelledby="top-title">
                    <header class="panel-head">
                        <div>
                            <h2 id="top-title">Top-selling products</h2>
                            <p>Last 30 days</p>
                        </div>
                    </header>

                    <ol class="top-list" data-top-list>
                        @for ($i = 0; $i < 5; $i++)
                            <li class="top-row is-skeleton" aria-hidden="true">
                                <span class="top-rank"><span class="skeleton" style="width: 1.25rem; height: 0.75rem"></span></span>
                                <div class="top-body">
                                    <div class="top-meta">
                                        <span class="skeleton skeleton-text" style="width: 60%"></span>
                                        <span class="skeleton skeleton-text" style="width: 2.5rem"></span>
                                    </div>
                                    <div class="meter"><span style="width: 30%"></span></div>
                                </div>
                            </li>
                        @endfor
                    </ol>

                    <x-dash-empty panel="top" title="Nothing sold yet"
                        message="Top sellers rank up here after the first completed sales."
                        :href="route('pos')" action="New sale" />
                </section>

                <section class="dash-card panel table-panel" aria-labelledby="tx-title">
                    <header class="panel-head">
                        <div>
                            <h2 id="tx-title">{{ $isCashier ? 'My recent sales' : 'Recent transactions' }}</h2>
                            <p>Today</p>
                        </div>
                        <a class="panel-link" href="{{ route('sales') }}">View all <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                    </header>

                    <div class="dash-table" data-tx-table>
                        <table class="table">
                            <caption class="visually-hidden">Most recent completed transactions</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Receipt</th>
                                    @unless ($isCashier)
                                        <th scope="col">Cashier</th>
                                    @endunless
                                    <th scope="col" class="text-end">Items</th>
                                    <th scope="col" class="text-end">Total</th>
                                    <th scope="col">Status</th>
                                </tr>
                            </thead>
                            <tbody data-tx-body>
                                @for ($i = 0; $i < 6; $i++)
                                    <tr class="is-skeleton" aria-hidden="true">
                                        @for ($c = 0; $c < $transactionCols; $c++)
                                            <td><span class="skeleton skeleton-text"></span></td>
                                        @endfor
                                    </tr>
                                @endfor
                            </tbody>
                        </table>
                    </div>

                    <x-dash-empty panel="transactions" title="No transactions today"
                        message="Completed tickets will appear here as the counter rings them up."
                        :href="route('pos')" action="Open POS" />
                </section>
            </div>

            @if ($canCashiers)
                <section class="dash-card panel activity-panel" aria-labelledby="activity-title">
                    <header class="panel-head">
                        <div>
                            <h2 id="activity-title">Cashier activity</h2>
                            <p>Today</p>
                        </div>
                        <a class="panel-link" href="{{ route('sessions') }}">Sessions <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                    </header>

                    <div class="activity-grid" data-activity-grid>
                        @for ($i = 0; $i < 3; $i++)
                            <div class="activity-card is-skeleton" aria-hidden="true">
                                <span class="avatar skeleton skeleton-avatar"></span>
                                <div class="activity-body">
                                    <span class="skeleton skeleton-text" style="width: 60%"></span>
                                    <span class="skeleton skeleton-text" style="width: 40%"></span>
                                </div>
                            </div>
                        @endfor
                    </div>

                    <x-dash-empty panel="cashiers" title="No cashier activity"
                        message="Sales rung by each cashier will be summarised here."
                        :href="route('sessions')" action="Open sessions" />
                </section>
            @endif
        @else
            {{-- Inventory staff: stock-only dashboard --}}
            <section class="dash-card panel stock-panel" aria-labelledby="stock-title">
                <header class="panel-head">
                    <div>
                        <h2 id="stock-title">Stock health</h2>
                        <p>Click a tile to filter products</p>
                    </div>
                    <a class="panel-link" href="{{ route('products') }}">Products <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                </header>

                <div class="stock-tiles stock-tiles-wide">
                    <a class="stock-tile is-available" href="{{ route('products') }}?status=available" data-stock-tile="available">
                        <span class="stock-tile-icon" aria-hidden="true"><i class="bi bi-check2-circle"></i></span>
                        <span class="stock-tile-body">
                            <span class="stock-tile-label">Available</span>
                            <span class="stock-tile-value num" data-stock="available"><span class="skeleton skeleton-title" aria-hidden="true"></span></span>
                        </span>
                        <i class="bi bi-chevron-right stock-tile-caret" aria-hidden="true"></i>
                    </a>
                    <a class="stock-tile is-low" href="{{ route('products') }}?status=low" data-stock-tile="low">
                        <span class="stock-tile-icon" aria-hidden="true"><i class="bi bi-exclamation-triangle"></i></span>
                        <span class="stock-tile-body">
                            <span class="stock-tile-label">Low stock</span>
                            <span class="stock-tile-value num" data-stock="low"><span class="skeleton skeleton-title" aria-hidden="true"></span></span>
                        </span>
                        <i class="bi bi-chevron-right stock-tile-caret" aria-hidden="true"></i>
                    </a>
                    <a class="stock-tile is-out" href="{{ route('products') }}?status=out" data-stock-tile="out">
                        <span class="stock-tile-icon" aria-hidden="true"><i class="bi bi-slash-circle"></i></span>
                        <span class="stock-tile-body">
                            <span class="stock-tile-label">Out of stock</span>
                            <span class="stock-tile-value num" data-stock="out"><span class="skeleton skeleton-title" aria-hidden="true"></span></span>
                        </span>
                        <i class="bi bi-chevron-right stock-tile-caret" aria-hidden="true"></i>
                    </a>
                </div>

                <p class="stock-foot" data-stock-foot>
                    <span class="skeleton skeleton-text" aria-hidden="true"></span>
                </p>
            </section>

            <section class="dash-card panel reorder-panel" aria-labelledby="reorder-title">
                <header class="panel-head">
                    <div>
                        <h2 id="reorder-title">Reorder now</h2>
                        <p>Below minimum or out of stock, most urgent first</p>
                    </div>
                    <a class="panel-link" href="{{ route('purchase-orders') }}">Purchase orders <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                </header>

                <ul class="reorder-list" data-reorder-list>
                    @for ($i = 0; $i < 5; $i++)
                        <li class="reorder-row is-skeleton" aria-hidden="true">
                            <div class="reorder-main">
                                <span class="skeleton skeleton-text" style="width: 55%"></span>
                                <span class="skeleton skeleton-text" style="width: 30%"></span>
                            </div>
                            <span class="skeleton skeleton-text" style="width: 4rem"></span>
                        </li>
                    @endfor
                </ul>

                <x-dash-empty panel="reorder" title="Everything is stocked"
                    message="No product is below its minimum. Nothing to reorder right now."
                    :href="route('products')" action="Review products" />
            </section>
        @endif
    </div>
@endsection
