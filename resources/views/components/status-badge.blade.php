@props([
    'status' => 'in-stock',
    'label' => null,
    'icon' => false,
])

@php
    $map = [
        'in-stock' => ['class' => 'badge-instock', 'label' => 'In Stock', 'icon' => 'bi-check2-circle'],
        'low-stock' => ['class' => 'badge-lowstock', 'label' => 'Low Stock', 'icon' => 'bi-exclamation-triangle'],
        'out-of-stock' => ['class' => 'badge-outofstock', 'label' => 'Out of Stock', 'icon' => 'bi-slash-circle'],
        'completed' => ['class' => 'badge-completed', 'label' => 'Completed', 'icon' => 'bi-check2-circle'],
        'pending' => ['class' => 'badge-pending', 'label' => 'Pending', 'icon' => 'bi-clock'],
        'voided' => ['class' => 'badge-voided', 'label' => 'Voided', 'icon' => 'bi-x-octagon'],
        'archived' => ['class' => 'badge-archived', 'label' => 'Archived', 'icon' => 'bi-archive'],
    ];

    $variant = $map[$status] ?? $map['in-stock'];
@endphp

<span {{ $attributes->merge(['class' => 'badge-status ' . $variant['class']]) }}>
    @if ($icon)
        <i class="bi {{ $variant['icon'] }}" aria-hidden="true"></i>
    @else
        <span class="dot" aria-hidden="true"></span>
    @endif
    {{ $label ?? $variant['label'] }}
</span>
