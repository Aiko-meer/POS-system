@extends('layouts.app')

@section('title', 'Design System')

@php
    $lightPalette = [
        ['token' => '--nav-bg', 'hex' => '#0B1F3A', 'use' => 'Sidebar & top nav'],
        ['token' => '--page-bg', 'hex' => '#F4F6FA', 'use' => 'Page background'],
        ['token' => '--surface', 'hex' => '#FFFFFF', 'use' => 'Cards, panels'],
        ['token' => '--primary', 'hex' => '#2563EB', 'use' => 'Button fills'],
        ['token' => '--primary-text', 'hex' => '#2563EB', 'use' => 'Links & active text'],
        ['token' => '--success', 'hex' => '#16A34A', 'use' => 'Available stock'],
        ['token' => '--warning', 'hex' => '#F97316', 'use' => 'Low stock'],
        ['token' => '--danger', 'hex' => '#DC2626', 'use' => 'Out of stock, voids'],
        ['token' => '--text', 'hex' => '#0F172A', 'use' => 'Body text'],
        ['token' => '--text-muted', 'hex' => '#5B6B84', 'use' => 'Secondary text'],
        ['token' => '--border', 'hex' => '#E2E8F0', 'use' => 'Dividers & outlines'],
    ];

    $darkPalette = [
        ['token' => '--nav-bg', 'hex' => '#07142A', 'use' => 'Sidebar & top nav'],
        ['token' => '--page-bg', 'hex' => '#0F172A', 'use' => 'Page background'],
        ['token' => '--surface', 'hex' => '#172033', 'use' => 'Cards, panels'],
        ['token' => '--primary', 'hex' => '#2563EB', 'use' => 'Button fills'],
        ['token' => '--primary-text', 'hex' => '#60A5FA', 'use' => 'Links & active text'],
        ['token' => '--success', 'hex' => '#22C55E', 'use' => 'Available stock'],
        ['token' => '--warning', 'hex' => '#FB923C', 'use' => 'Low stock'],
        ['token' => '--danger', 'hex' => '#F87171', 'use' => 'Out of stock, voids'],
        ['token' => '--text', 'hex' => '#E5E7EB', 'use' => 'Body text'],
        ['token' => '--text-muted', 'hex' => '#94A3B8', 'use' => 'Secondary text'],
        ['token' => '--border', 'hex' => '#263248', 'use' => 'Dividers & outlines'],
    ];

    $typeScale = [
        ['size' => '32', 'token' => '--text-2xl', 'sample' => 'Daily sales', 'note' => 'Page titles'],
        ['size' => '24', 'token' => '--text-xl', 'sample' => 'Section heading', 'note' => 'Section titles'],
        ['size' => '20', 'token' => '--text-lg', 'sample' => 'Card heading', 'note' => 'Card & modal titles'],
        ['size' => '16', 'token' => '--text-md', 'sample' => 'Body copy for long shifts', 'note' => 'Body'],
        ['size' => '14', 'token' => '--text-sm', 'sample' => 'Table cells and form labels', 'note' => 'Controls, tables'],
        ['size' => '12', 'token' => '--text-xs', 'sample' => 'BADGES AND META', 'note' => 'Meta, badges'],
    ];

    $badges = [
        ['status' => 'in-stock', 'label' => 'In Stock'],
        ['status' => 'low-stock', 'label' => 'Low Stock'],
        ['status' => 'out-of-stock', 'label' => 'Out of Stock'],
        ['status' => 'completed', 'label' => 'Completed'],
        ['status' => 'pending', 'label' => 'Pending / On Hold'],
        ['status' => 'voided', 'label' => 'Voided'],
        ['status' => 'archived', 'label' => 'Archived'],
    ];
@endphp

@push('styles')
<style>
    .guide-header {
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
        background: color-mix(in srgb, var(--page-bg) 88%, transparent);
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--border);
    }

    .guide-header-inner,
    .guide-shell {
        max-width: 1180px;
        margin: 0 auto;
        padding-inline: var(--space-6);
    }

    .guide-header-inner {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding-block: var(--space-3);
    }

    .brand-mark {
        width: 2.5rem;
        height: 2.5rem;
        flex: none;
        display: grid;
        place-items: center;
        border-radius: 10px;
        background: var(--nav-bg);
        color: var(--nav-text);
        font-size: 1.15rem;
        box-shadow: var(--shadow-sm);
    }

    .guide-title {
        font-size: var(--text-md);
        font-weight: var(--weight-semibold);
        line-height: 1.2;
        margin: 0;
    }

    .guide-subtitle {
        font-size: var(--text-xs);
        color: var(--text-muted);
        margin: 0;
    }

    .guide-nav {
        display: flex;
        gap: var(--space-1);
        overflow-x: auto;
        padding-block: var(--space-2);
        border-top: 1px solid var(--border);
    }

    .guide-nav a {
        flex: none;
        padding: 0.3rem 0.7rem;
        border-radius: var(--radius-pill);
        font-size: var(--text-xs);
        font-weight: var(--weight-medium);
        color: var(--text-muted);
    }

    .guide-nav a:hover {
        background: var(--surface-2);
        color: var(--text);
        text-decoration: none;
    }

    .guide-main {
        padding-bottom: var(--space-16);
    }

    .guide-section {
        padding-top: var(--space-10);
        scroll-margin-top: 7.5rem;
    }

    .guide-section-head {
        display: flex;
        align-items: baseline;
        gap: var(--space-3);
        flex-wrap: wrap;
        margin-bottom: var(--space-4);
    }

    .guide-section-head h2 {
        font-size: var(--text-xl);
        margin: 0;
    }

    .guide-section-head p {
        margin: 0;
        color: var(--text-muted);
        font-size: var(--text-sm);
    }

    .guide-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        box-shadow: var(--shadow-sm);
        padding: var(--space-5);
    }

    .guide-split {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: var(--space-4);
    }

    .palette-list {
        display: flex;
        flex-direction: column;
    }

    .palette-row {
        display: grid;
        grid-template-columns: 1.75rem 1fr auto;
        align-items: center;
        gap: var(--space-3);
        padding: 0.4rem 0;
        border-bottom: 1px dashed var(--border);
        font-size: var(--text-xs);
    }

    .palette-row:last-child { border-bottom: 0; }

    .swatch-chip {
        width: 1.75rem;
        height: 1.75rem;
        border-radius: var(--radius-xs);
        border: 1px solid var(--border);
    }

    .palette-token {
        font-family: var(--font-mono);
        font-size: 11px;
        color: var(--text);
    }

    .palette-use {
        display: block;
        font-family: var(--font-sans);
        color: var(--text-muted);
        font-size: 11px;
    }

    .palette-hex {
        font-family: var(--font-mono);
        font-size: 11px;
        color: var(--text-muted);
    }

    .type-row {
        display: flex;
        align-items: baseline;
        gap: var(--space-4);
        padding: var(--space-3) 0;
        border-bottom: 1px solid var(--border);
    }

    .type-row:last-child { border-bottom: 0; }

    .type-meta {
        width: 7.5rem;
        flex: none;
        font-family: var(--font-mono);
        font-size: 11px;
        color: var(--text-muted);
    }

    .demo-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
    }

    .demo-stack {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
    }

    .guide-divider {
        height: 1px;
        background: var(--border);
        margin: var(--space-5) 0;
    }

    .swatch-note {
        font-size: var(--text-xs);
        color: var(--text-muted);
        margin-top: var(--space-3);
        margin-bottom: 0;
    }

    .contrast-table td,
    .contrast-table th {
        font-size: var(--text-xs);
        padding: 0.55rem 0.75rem;
    }

    .contrast-preview {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 5.5rem;
        padding: 0.2rem 0.5rem;
        border-radius: var(--radius-xs);
        font-size: var(--text-xs);
        font-weight: var(--weight-semibold);
        border: 1px solid var(--border);
    }

    .guide-footer {
        border-top: 1px solid var(--border);
        padding-top: var(--space-6);
        margin-top: var(--space-12);
        color: var(--text-muted);
        font-size: var(--text-sm);
    }

    .file-list {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin: var(--space-3) 0 0;
        padding: 0;
        list-style: none;
    }

    .file-list code {
        display: inline-block;
        padding: 0.2rem 0.5rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-xs);
        background: var(--surface-2);
        color: var(--text);
        font-size: 11px;
    }

    @media (max-width: 767.98px) {
        .guide-header-inner,
        .guide-shell {
            padding-inline: var(--space-4);
        }

        .guide-title { font-size: var(--text-sm); }

        .type-meta { width: 5rem; }
    }
</style>
@endpush

@section('content')
<header class="guide-header">
    <div class="guide-header-inner">
        <span class="brand-mark" aria-hidden="true"><i class="bi bi-box-seam"></i></span>
        <div class="me-auto">
            <h1 class="guide-title">Hardware POS · Design System</h1>
            <p class="guide-subtitle">Prompt 1 · tokens, theme engine, Bootstrap bridge</p>
        </div>
        <span class="small-caps d-none d-sm-inline" aria-hidden="true"><span data-theme-label>Light</span> theme</span>
        @include('partials.theme-toggle', ['id' => 'guide'])
    </div>
    <nav class="guide-nav" aria-label="Design system sections">
        <a href="#colors">Colors</a>
        <a href="#type">Type</a>
        <a href="#badges">Badges</a>
        <a href="#buttons">Buttons</a>
        <a href="#forms">Forms</a>
        <a href="#tables">Tables</a>
        <a href="#alerts">Alerts</a>
        <a href="#overlays">Overlays</a>
        <a href="#loading">Loading</a>
        <a href="#motion">Motion</a>
        <a href="#contrast">Contrast</a>
    </nav>
</header>

<main class="guide-shell guide-main" id="main">
    <div class="fade-rise">
        <p class="mt-4 mb-0 text-muted-token" style="max-width: 62ch;">
            Every value on this page comes from <code>tokens.css</code>. Components use the tokens only —
            no raw colours. Toggle the theme in the header: the navy chrome stays navy, and every
            surface, control and status colour swaps through <code>data-theme</code> on the html element.
        </p>
    </div>

    {{-- Colors ------------------------------------------------------------- --}}
    <section class="guide-section" id="colors" aria-labelledby="colors-title">
        <div class="guide-section-head">
            <h2 id="colors-title">Color</h2>
            <p>Two palettes, one set of variable names.</p>
        </div>

        <div class="guide-split stagger">
            @foreach ([['Light', $lightPalette], ['Dark', $darkPalette]] as [$name, $palette])
                <div class="guide-card">
                    <h3 class="small-caps mb-3">{{ $name }} palette</h3>
                    <div class="palette-list">
                        @foreach ($palette as $swatch)
                            <div class="palette-row">
                                <span class="swatch-chip" style="background: {{ $swatch['hex'] }};" aria-hidden="true"></span>
                                <div>
                                    <span class="palette-token">{{ $swatch['token'] }}</span>
                                    <span class="palette-use">{{ $swatch['use'] }}</span>
                                </div>
                                <span class="palette-hex">{{ $swatch['hex'] }}</span>
                            </div>
                        @endforeach
                    </div>
                </div>
            @endforeach
        </div>
        <p class="swatch-note">
            Status colours always ship with a ~12% tint background and a dot or icon plus text label —
            meaning never depends on colour alone.
        </p>
    </section>

    {{-- Type --------------------------------------------------------------- --}}
    <section class="guide-section" id="type" aria-labelledby="type-title">
        <div class="guide-section-head">
            <h2 id="type-title">Typography</h2>
            <p>Inter variable · 12 / 14 / 16 / 20 / 24 / 32 · tabular numerals for money and quantity.</p>
        </div>

        <div class="guide-card">
            @foreach ($typeScale as $row)
                <div class="type-row">
                    <span class="type-meta">{{ $row['size'] }}px · {{ $row['token'] }}</span>
                    <span style="font-size: {{ $row['size'] }}px; line-height: 1.3; font-weight: {{ (int) $row['size'] >= 20 ? 600 : 400 }};">
                        {{ $row['sample'] }}
                    </span>
                </div>
            @endforeach

            <div class="guide-divider"></div>

            <div class="d-flex flex-wrap gap-4 align-items-baseline">
                <div>
                    <span class="small-caps d-block">Tabular money</span>
                    <span class="num" style="font-size: 24px; font-weight: 600;">₱ 128,940.75</span>
                </div>
                <div>
                    <span class="small-caps d-block">Quantity with decimals</span>
                    <span class="num" style="font-size: 24px; font-weight: 600;">2.75 m</span>
                </div>
                <div>
                    <span class="small-caps d-block">Proportional (avoid)</span>
                    <span style="font-size: 24px; font-weight: 600;">₱ 128,940.75</span>
                </div>
            </div>
        </div>
    </section>

    {{-- Badges ------------------------------------------------------------- --}}
    <section class="guide-section" id="badges" aria-labelledby="badges-title">
        <div class="guide-section-head">
            <h2 id="badges-title">Status badges</h2>
            <p>Icon or dot + label, always.</p>
        </div>

        <div class="guide-card">
            <div class="demo-row">
                @foreach ($badges as $badge)
                    <x-status-badge :status="$badge['status']" :label="$badge['label']" />
                @endforeach
            </div>
            <div class="guide-divider"></div>
            <div class="demo-row">
                <x-status-badge status="completed" :icon="true" />
                <x-status-badge status="low-stock" :icon="true" />
                <x-status-badge status="out-of-stock" :icon="true" />
                <x-status-badge status="voided" :icon="true" />
                <x-status-badge status="archived" :icon="true" />
            </div>
        </div>
    </section>

    {{-- Buttons ------------------------------------------------------------ --}}
    <section class="guide-section" id="buttons" aria-labelledby="buttons-title">
        <div class="guide-section-head">
            <h2 id="buttons-title">Buttons</h2>
            <p>8px radius · 600 weight · 150ms press feedback.</p>
        </div>

        <div class="guide-card demo-stack">
            <div class="demo-row">
                <button type="button" class="btn btn-primary"><i class="bi bi-cart-plus" aria-hidden="true"></i>New Sale</button>
                <button type="button" class="btn btn-secondary">Secondary</button>
                <button type="button" class="btn btn-outline-primary">Outline</button>
                <button type="button" class="btn btn-ghost"><i class="bi bi-funnel" aria-hidden="true"></i>Filter</button>
                <button type="button" class="btn btn-success">Confirm</button>
                <button type="button" class="btn btn-danger">Void</button>
            </div>

            <div class="demo-row">
                <button type="button" class="btn btn-primary btn-sm">Small</button>
                <button type="button" class="btn btn-primary">Default</button>
                <button type="button" class="btn btn-primary btn-lg">Large — Pay ₱1,240.00</button>
            </div>

            <div class="demo-row">
                <button type="button" class="btn btn-primary" disabled>Disabled</button>
                <button type="button" class="btn btn-secondary" disabled>Disabled secondary</button>
                <button type="button" class="btn btn-primary" disabled>
                    <span class="spinner-border" aria-hidden="true"></span>Processing…
                </button>
                <button type="button" class="btn btn-ghost btn-icon" aria-label="Edit product">
                    <i class="bi bi-pencil-square" aria-hidden="true"></i>
                </button>
                <button type="button" class="btn btn-ghost btn-icon" aria-label="Archive product">
                    <i class="bi bi-archive" aria-hidden="true"></i>
                </button>
            </div>
        </div>
    </section>

    {{-- Forms -------------------------------------------------------------- --}}
    <section class="guide-section" id="forms" aria-labelledby="forms-title">
        <div class="guide-section-head">
            <h2 id="forms-title">Forms</h2>
            <p>Visible focus ring, inline validation, disabled states.</p>
        </div>

        <div class="guide-card">
            <div class="row g-4">
                <div class="col-md-6">
                    <label for="demo-name" class="form-label">Product name</label>
                    <input type="text" class="form-control" id="demo-name" value="PVC Pipe 2 inch"
                           aria-describedby="demo-name-help">
                    <div class="form-text" id="demo-name-help">Shown on receipts and search results.</div>
                </div>

                <div class="col-md-6">
                    <label for="demo-sku" class="form-label">SKU</label>
                    <input type="text" class="form-control is-invalid" id="demo-sku" value="PVC-002"
                           aria-invalid="true" aria-describedby="demo-sku-error">
                    <div class="invalid-feedback" id="demo-sku-error">
                        <i class="bi bi-exclamation-circle" aria-hidden="true"></i>This SKU already exists.
                    </div>
                </div>

                <div class="col-md-6">
                    <label for="demo-category" class="form-label">Category</label>
                    <select class="form-select" id="demo-category">
                        <option>Plumbing</option>
                        <option>Electrical</option>
                        <option>Hardware &amp; Fasteners</option>
                        <option>Paint &amp; Chemicals</option>
                    </select>
                </div>

                <div class="col-md-6">
                    <label for="demo-qty" class="form-label">Quantity in base unit</label>
                    <input type="text" class="form-control num" id="demo-qty" value="30.00" disabled>
                </div>

                <div class="col-md-6">
                    <label for="demo-cost" class="form-label">Selling price</label>
                    <div class="input-group">
                        <span class="input-group-text">₱</span>
                        <input type="text" class="form-control num is-valid" id="demo-cost" value="245.50">
                    </div>
                </div>

                <div class="col-md-6">
                    <label for="demo-notes" class="form-label">Notes</label>
                    <textarea class="form-control" id="demo-notes" rows="1">Delivered by supplier every Monday.</textarea>
                </div>

                <div class="col-md-6">
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="demo-tax" checked>
                        <label class="form-check-label" for="demo-tax">VAT inclusive pricing</label>
                    </div>
                </div>

                <div class="col-md-6">
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" role="switch" id="demo-active" checked>
                        <label class="form-check-label" for="demo-active">Product is active</label>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {{-- Tables ------------------------------------------------------------- --}}
    <section class="guide-section" id="tables" aria-labelledby="tables-title">
        <div class="guide-section-head">
            <h2 id="tables-title">Tables</h2>
            <p>Sticky header, tabular quantities, status badges, inline actions.</p>
        </div>

        <div class="table-wrap">
            <table class="table table-hover table-sticky align-middle">
                <thead>
                    <tr>
                        <th scope="col">Product</th>
                        <th scope="col">Base unit</th>
                        <th scope="col" class="num">On hand</th>
                        <th scope="col" class="num">Price</th>
                        <th scope="col">Status</th>
                        <th scope="col"><span class="visually-hidden">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            Cement 40kg
                            <span class="d-block text-muted-token" style="font-size: 12px;">CEM-40</span>
                        </td>
                        <td>bag</td>
                        <td class="num">120</td>
                        <td class="num">₱ 285.00</td>
                        <td><x-status-badge status="in-stock" /></td>
                        <td class="text-end">
                            <button type="button" class="btn btn-ghost btn-icon" aria-label="Adjust stock for Cement 40kg">
                                <i class="bi bi-sliders" aria-hidden="true"></i>
                            </button>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            PVC Pipe 2 inch
                            <span class="d-block text-muted-token" style="font-size: 12px;">PVC-002</span>
                        </td>
                        <td>meter</td>
                        <td class="num">2.75</td>
                        <td class="num">₱ 245.50</td>
                        <td><x-status-badge status="low-stock" /></td>
                        <td class="text-end">
                            <button type="button" class="btn btn-ghost btn-icon" aria-label="Adjust stock for PVC Pipe 2 inch">
                                <i class="bi bi-sliders" aria-hidden="true"></i>
                            </button>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            Circuit Breaker 20A
                            <span class="d-block text-muted-token" style="font-size: 12px;">ELC-114</span>
                        </td>
                        <td>piece</td>
                        <td class="num">0</td>
                        <td class="num">₱ 410.00</td>
                        <td><x-status-badge status="out-of-stock" /></td>
                        <td class="text-end">
                            <button type="button" class="btn btn-ghost btn-icon" aria-label="Adjust stock for Circuit Breaker 20A">
                                <i class="bi bi-sliders" aria-hidden="true"></i>
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    {{-- Alerts ------------------------------------------------------------- --}}
    <section class="guide-section" id="alerts" aria-labelledby="alerts-title">
        <div class="guide-section-head">
            <h2 id="alerts-title">Alerts</h2>
            <p>Tinted surface, coloured border, icon and message.</p>
        </div>

        <div class="guide-card demo-stack">
            <div class="alert alert-success" role="status">
                <i class="bi bi-check2-circle" aria-hidden="true"></i>
                <div><strong>Purchase order received.</strong> Inventory was updated for 4 lines after confirmation.</div>
            </div>
            <div class="alert alert-warning" role="status">
                <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                <div><strong>Low stock.</strong> 12 products are at or below their minimum threshold.</div>
            </div>
            <div class="alert alert-danger" role="alert">
                <i class="bi bi-x-octagon" aria-hidden="true"></i>
                <div><strong>Transaction voided.</strong> Stock has been returned and the receipt is locked.</div>
            </div>
            <div class="alert alert-info" role="status">
                <i class="bi bi-info-circle" aria-hidden="true"></i>
                <div><strong>VAT inclusive pricing is active.</strong> Displayed prices already include 12% VAT.</div>
            </div>
        </div>
    </section>

    {{-- Overlays ----------------------------------------------------------- --}}
    <section class="guide-section" id="overlays" aria-labelledby="overlays-title">
        <div class="guide-section-head">
            <h2 id="overlays-title">Overlays</h2>
            <p>Modal, dropdown and toast, all token-driven and keyboard accessible.</p>
        </div>

        <div class="guide-card demo-row">
            <button type="button" class="btn btn-secondary" data-bs-toggle="modal" data-bs-target="#demoModal">
                Open modal
            </button>

            <div class="dropdown">
                <button type="button" class="btn btn-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                    Row actions
                </button>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="#overlays"><i class="bi bi-eye" aria-hidden="true"></i>View detail</a></li>
                    <li><a class="dropdown-item" href="#overlays"><i class="bi bi-pencil-square" aria-hidden="true"></i>Edit product</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#overlays"><i class="bi bi-archive" aria-hidden="true"></i>Archive</a></li>
                </ul>
            </div>

            <button type="button" class="btn btn-outline-secondary"
                    onclick="posToast({ type: 'success', title: 'Sale completed', message: '₱1,240.00 · Receipt A-0042' })">
                Toast: success
            </button>
            <button type="button" class="btn btn-outline-secondary"
                    onclick="posToast({ type: 'warning', title: 'Low stock', message: 'PVC Pipe 2 inch is down to 2.75 m' })">
                Toast: warning
            </button>
            <button type="button" class="btn btn-outline-secondary"
                    onclick="posToast({ type: 'danger', title: 'Add blocked', message: 'Only 2 pieces remain in stock' })">
                Toast: danger
            </button>
            <button type="button" class="btn btn-outline-secondary"
                    onclick="posToast({ type: 'info', title: 'Session open', message: 'Cash session started with ₱2,000.00' })">
                Toast: info
            </button>
        </div>
    </section>

    {{-- Loading ------------------------------------------------------------ --}}
    <section class="guide-section" id="loading" aria-labelledby="loading-title">
        <div class="guide-section-head">
            <h2 id="loading-title">Loading states</h2>
            <p>Skeletons hold layout so nothing jumps when data arrives.</p>
        </div>

        <div class="guide-split">
            <div class="guide-card" aria-hidden="true">
                <div class="d-flex align-items-center gap-3 mb-3">
                    <div class="skeleton skeleton-avatar"></div>
                    <div class="flex-grow-1">
                        <div class="skeleton skeleton-text" style="width: 40%;"></div>
                        <div class="skeleton skeleton-text" style="width: 65%; margin-bottom: 0;"></div>
                    </div>
                </div>
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-text" style="width: 80%;"></div>
                <div class="skeleton skeleton-text" style="width: 55%; margin-bottom: 0;"></div>
            </div>

            <div class="guide-card" aria-hidden="true">
                <div class="skeleton skeleton-text" style="width: 30%;"></div>
                <div class="d-flex gap-3 mt-3">
                    <div class="skeleton flex-fill" style="height: 4.5rem;"></div>
                    <div class="skeleton flex-fill" style="height: 4.5rem;"></div>
                    <div class="skeleton flex-fill" style="height: 4.5rem;"></div>
                </div>
                <div class="skeleton skeleton-text mt-3" style="width: 90%;"></div>
                <div class="skeleton skeleton-text" style="width: 70%; margin-bottom: 0;"></div>
            </div>
        </div>
    </section>

    {{-- Motion ------------------------------------------------------------- --}}
    <section class="guide-section" id="motion" aria-labelledby="motion-title">
        <div class="guide-section-head">
            <h2 id="motion-title">Motion</h2>
            <p>150–250ms ease-out · transform and opacity only · reduced-motion respected.</p>
        </div>

        <div class="guide-card">
            <div class="demo-row">
                <button type="button" class="btn btn-secondary" id="replayStagger">
                    <i class="bi bi-arrow-repeat" aria-hidden="true"></i>Replay card entrance
                </button>
                <button type="button" class="btn btn-secondary" id="replayShake">
                    <i class="bi bi-emoji-frown" aria-hidden="true"></i>Failed login shake
                </button>
            </div>

            <div class="demo-row mt-4" id="staggerDemo" aria-hidden="true">
                @foreach ([1, 2, 3, 4] as $i)
                    <div class="guide-card flex-fill" style="padding: var(--space-4);">
                        <div class="skeleton skeleton-text" style="width: 45%;"></div>
                        <div class="num" style="font-size: 20px; font-weight: 600;">₱ {{ number_format(12480 * $i, 2) }}</div>
                        <div style="font-size: 12px; color: var(--text-muted);">Staggered tile {{ $i }}</div>
                    </div>
                @endforeach
            </div>

            <div class="swatch-note">
                With <code>prefers-reduced-motion: reduce</code>, animations collapse to ~0ms and the skeleton shimmer is removed —
                state changes still read instantly.
            </div>
        </div>
    </section>

    {{-- Contrast ----------------------------------------------------------- --}}
    <section class="guide-section" id="contrast" aria-labelledby="contrast-title">
        <div class="guide-section-head">
            <h2 id="contrast-title">Contrast checks</h2>
            <p>Measured live from the computed tokens for the active theme.</p>
        </div>

        <div class="guide-card p-0">
            <div class="table-wrap" style="border: 0;">
                <table class="table contrast-table mb-0">
                    <thead>
                        <tr>
                            <th scope="col">Pair</th>
                            <th scope="col">Preview</th>
                            <th scope="col" class="num">Ratio</th>
                            <th scope="col" class="num">Required</th>
                            <th scope="col">Result</th>
                        </tr>
                    </thead>
                    <tbody id="contrastRows">
                        <tr><td colspan="5" class="text-muted-token">Measuring…</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </section>

    <footer class="guide-footer">
        <strong style="color: var(--text);">Files in this foundation</strong>
        <ul class="file-list">
            <li><code>resources/css/tokens.css</code></li>
            <li><code>resources/css/components.css</code></li>
            <li><code>resources/js/theme.js</code></li>
            <li><code>resources/js/app.js</code></li>
            <li><code>resources/views/layouts/app.blade.php</code></li>
        </ul>
        <p class="mt-3 mb-0">Bootstrap 5.3 and Inter ship through Vite; there is no CDN dependency.</p>
    </footer>
</main>

{{-- Modal ---------------------------------------------------------------- --}}
<div class="modal fade" id="demoModal" tabindex="-1" aria-labelledby="demoModalTitle" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h2 class="modal-title" id="demoModalTitle">Void this transaction?</h2>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div class="alert alert-danger mb-3" style="margin: 0;">
                    <i class="bi bi-x-octagon" aria-hidden="true"></i>
                    <div>Stock will be returned and the receipt locked. This cannot be undone.</div>
                </div>
                <p class="mb-0 text-muted-token">
                    Later prompts add manager PIN authorization for voids and exceptional discounts.
                </p>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Keep sale</button>
                <button type="button" class="btn btn-danger" data-bs-dismiss="modal">Void transaction</button>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    (function () {
        // ---------------------------------------------------------------
        // Live contrast checker — reads computed tokens for the active theme
        // ---------------------------------------------------------------
        const root = document.documentElement;
        const rows = document.getElementById('contrastRows');

        function css(name) {
            return getComputedStyle(root).getPropertyValue(name).trim();
        }

        function parseColor(value) {
            if (!value) return [0, 0, 0, 1];

            if (value.startsWith('#')) {
                const hex = value.slice(1);
                const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
                const int = parseInt(full, 16);

                return [(int >> 16) & 255, (int >> 8) & 255, int & 255, 1];
            }

            const match = value.match(/rgba?\(([^)]+)\)/);

            if (!match) return [0, 0, 0, 1];

            const parts = match[1].split(/[ ,/]+/).filter(Boolean).map(Number);

            return [parts[0], parts[1], parts[2], parts[3] ?? 1];
        }

        function blend(foreground, background) {
            const fg = parseColor(foreground);
            const bg = parseColor(background);
            const alpha = fg[3];

            return [
                Math.round(fg[0] * alpha + bg[0] * (1 - alpha)),
                Math.round(fg[1] * alpha + bg[1] * (1 - alpha)),
                Math.round(fg[2] * alpha + bg[2] * (1 - alpha)),
                1,
            ];
        }

        function toCss(color) {
            return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
        }

        function luminance(color) {
            const [r, g, b] = color.slice(0, 3).map((channel) => {
                const c = channel / 255;

                return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });

            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }

        function ratio(foreground, background) {
            const fg = luminance(parseColor(foreground));
            const bg = luminance(parseColor(background));
            const lighter = Math.max(fg, bg);
            const darker = Math.min(fg, bg);

            return (lighter + 0.05) / (darker + 0.05);
        }

        function render() {
            const surface = css('--surface');
            const page = css('--page-bg');

            const checks = [
                ['Body text on page', css('--text'), page, 4.5],
                ['Muted text on page', css('--text-muted'), page, 4.5],
                ['Muted text on card', css('--text-muted'), surface, 4.5],
                ['Primary link on card', css('--primary-text'), surface, 4.5],
                ['White label on primary', css('--text-on-accent'), css('--primary'), 4.5],
                ['White label on success', css('--text-on-accent'), css('--success-solid'), 4.5],
                ['White label on warning', css('--text-on-accent'), css('--warning-solid'), 4.5],
                ['White label on danger', css('--text-on-accent'), css('--danger-solid'), 4.5],
                ['Nav text on navy', css('--nav-text'), css('--nav-bg'), 4.5],
                ['In Stock badge', css('--badge-green'), toCss(blend(css('--badge-green-bg'), surface)), 4.5],
                ['Low Stock badge', css('--badge-orange'), toCss(blend(css('--badge-orange-bg'), surface)), 4.5],
                ['Out of Stock badge', css('--badge-red'), toCss(blend(css('--badge-red-bg'), surface)), 4.5],
                ['Pending badge', css('--badge-blue'), toCss(blend(css('--badge-blue-bg'), surface)), 4.5],
                ['Archived badge', css('--badge-gray'), toCss(blend(css('--badge-gray-bg'), surface)), 4.5],
                ['Warning alert text', css('--warning-text'), toCss(blend(css('--warning-tint'), surface)), 4.5],
                ['Danger alert text', css('--danger-text'), toCss(blend(css('--danger-tint'), surface)), 4.5],
            ];

            rows.replaceChildren();

            checks.forEach(([label, fg, bg, required]) => {
                const value = ratio(fg, bg);
                const pass = value >= required;
                const tr = document.createElement('tr');

                const name = document.createElement('td');
                name.textContent = label;

                const previewCell = document.createElement('td');
                const preview = document.createElement('span');
                preview.className = 'contrast-preview';
                preview.style.color = fg;
                preview.style.backgroundColor = bg;
                preview.textContent = 'Aa 1,240';
                previewCell.appendChild(preview);

                const ratioCell = document.createElement('td');
                ratioCell.className = 'num';
                ratioCell.textContent = `${value.toFixed(2)}:1`;

                const requiredCell = document.createElement('td');
                requiredCell.className = 'num';
                requiredCell.textContent = `${required}:1`;

                const resultCell = document.createElement('td');
                const badge = document.createElement('span');
                badge.className = `badge-status ${pass ? 'badge-instock' : 'badge-outofstock'}`;
                badge.innerHTML = pass
                    ? '<i class="bi bi-check2" aria-hidden="true"></i>Pass'
                    : '<i class="bi bi-x" aria-hidden="true"></i>Fail';
                resultCell.appendChild(badge);

                tr.append(name, previewCell, ratioCell, requiredCell, resultCell);
                rows.appendChild(tr);
            });
        }

        render();
        window.addEventListener('pos:themechange', render);

        // ---------------------------------------------------------------
        // Motion demos
        // ---------------------------------------------------------------
        const staggerDemo = document.getElementById('staggerDemo');

        document.getElementById('replayStagger')?.addEventListener('click', () => {
            staggerDemo.classList.remove('stagger');
            void staggerDemo.offsetWidth;
            staggerDemo.classList.add('stagger');
        });

        document.getElementById('replayShake')?.addEventListener('click', (event) => {
            const button = event.currentTarget;
            button.classList.remove('shake');
            void button.offsetWidth;
            button.classList.add('shake');
        });
    })();
</script>
@endpush
