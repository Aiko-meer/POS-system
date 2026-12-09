<?php

/*
|--------------------------------------------------------------------------
| Navigation and roles
|--------------------------------------------------------------------------
| Single source of truth for the sidebar, breadcrumbs, placeholder routes
| and role filtering. "roles" lists who may see (and open) each page.
| "role_icons" drives the account chip. "prompt" records which design
| prompt builds the real screen.
*/

return [

    'roles' => [
        'administrator' => 'Administrator',
        'manager' => 'Manager',
        'cashier' => 'Cashier',
        'inventory' => 'Inventory Staff',
    ],

    'role_icons' => [
        'administrator' => 'bi-shield-check',
        'manager' => 'bi-person-badge',
        'cashier' => 'bi-cash-coin',
        'inventory' => 'bi-boxes',
    ],

    'groups' => [
        [
            'label' => null,
            'items' => [
                [
                    'name' => 'dashboard',
                    'label' => 'Dashboard',
                    'icon' => 'bi-grid-1x2',
                    'roles' => ['administrator', 'manager', 'cashier', 'inventory'],
                    'prompt' => 4,
                    'description' => 'Sales KPIs, stock health, sales trend and cashier activity.',
                ],
            ],
        ],
        [
            'label' => 'Sales',
            'items' => [
                [
                    'name' => 'pos',
                    'label' => 'POS',
                    'icon' => 'bi-cart3',
                    'roles' => ['administrator', 'manager', 'cashier'],
                    'prompt' => 8,
                    'description' => 'Fast, keyboard-first cashier workspace with cart and payment.',
                ],
                [
                    'name' => 'sales',
                    'label' => 'Sales History',
                    'icon' => 'bi-receipt',
                    'roles' => ['administrator', 'manager', 'cashier'],
                    'prompt' => 11,
                    'description' => 'Receipt-level history, transaction detail, voids and returns.',
                ],
                [
                    'name' => 'returns',
                    'label' => 'Returns',
                    'icon' => 'bi-arrow-return-left',
                    'roles' => ['administrator', 'manager', 'cashier'],
                    'prompt' => 11,
                    'description' => 'Return and refund wizard with item condition and refund method.',
                ],
            ],
        ],
        [
            'label' => 'Inventory',
            'items' => [
                [
                    'name' => 'products',
                    'label' => 'Products',
                    'icon' => 'bi-box-seam',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 5,
                    'description' => 'Product list and tabbed form with pricing, units and stock settings.',
                ],
                [
                    'name' => 'categories',
                    'label' => 'Categories',
                    'icon' => 'bi-tags',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 5,
                    'description' => 'Inline-editable category table with archive support.',
                ],
                [
                    'name' => 'brands',
                    'label' => 'Brands',
                    'icon' => 'bi-bookmark',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 5,
                    'description' => 'Brand management and product counts.',
                ],
                [
                    'name' => 'units',
                    'label' => 'Units',
                    'icon' => 'bi-rulers',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 5,
                    'description' => 'Units of measure and conversion factors.',
                ],
                [
                    'name' => 'stock-adjustments',
                    'label' => 'Stock Adjustments',
                    'icon' => 'bi-sliders2',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 6,
                    'description' => 'Increase, decrease, damaged and defective corrections with reasons.',
                ],
                [
                    'name' => 'stock-movements',
                    'label' => 'Stock Movements',
                    'icon' => 'bi-arrow-left-right',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 6,
                    'description' => 'Filterable movement timeline by product, type, date and user.',
                ],
            ],
        ],
        [
            'label' => 'Purchasing',
            'items' => [
                [
                    'name' => 'suppliers',
                    'label' => 'Suppliers',
                    'icon' => 'bi-truck',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 7,
                    'description' => 'Supplier records with purchase history.',
                ],
                [
                    'name' => 'purchase-orders',
                    'label' => 'Purchase Orders',
                    'icon' => 'bi-file-earmark-text',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 7,
                    'description' => 'Order builder with purchasing units and running totals.',
                ],
                [
                    'name' => 'receiving',
                    'label' => 'Receiving',
                    'icon' => 'bi-box-arrow-in-down',
                    'roles' => ['administrator', 'manager', 'inventory'],
                    'prompt' => 7,
                    'description' => 'Partial deliveries, ordered vs received, confirmation step.',
                ],
            ],
        ],
        [
            'label' => 'Cash',
            'items' => [
                [
                    'name' => 'sessions',
                    'label' => 'Sessions',
                    'icon' => 'bi-cash-stack',
                    'roles' => ['administrator', 'manager', 'cashier'],
                    'prompt' => 9,
                    'description' => 'Open, monitor and close cashier sessions with variance review.',
                ],
            ],
        ],
        [
            'label' => null,
            'items' => [
                [
                    'name' => 'customers',
                    'label' => 'Customers',
                    'icon' => 'bi-people',
                    'roles' => ['administrator', 'manager', 'cashier'],
                    'prompt' => 11,
                    'description' => 'Optional customer records and purchase history.',
                ],
                [
                    'name' => 'reports',
                    'label' => 'Reports',
                    'icon' => 'bi-graph-up',
                    'roles' => ['administrator', 'manager'],
                    'prompt' => 12,
                    'description' => 'Sales, inventory, profit, cashier and tax reports.',
                ],
            ],
        ],
        [
            'label' => 'Administration',
            'items' => [
                [
                    'name' => 'users',
                    'label' => 'Users & Roles',
                    'icon' => 'bi-person-gear',
                    'roles' => ['administrator'],
                    'prompt' => 13,
                    'description' => 'Accounts and the permission matrix.',
                ],
                [
                    'name' => 'tax-settings',
                    'label' => 'Tax Settings',
                    'icon' => 'bi-percent',
                    'roles' => ['administrator'],
                    'prompt' => 13,
                    'description' => 'VAT or non-VAT, rates and inclusive/exclusive pricing.',
                ],
                [
                    'name' => 'receipt-settings',
                    'label' => 'Receipt Settings',
                    'icon' => 'bi-printer',
                    'roles' => ['administrator'],
                    'prompt' => 13,
                    'description' => 'Receipt content, 58mm/80mm defaults and printer preferences.',
                ],
                [
                    'name' => 'system-settings',
                    'label' => 'System Settings',
                    'icon' => 'bi-gear',
                    'roles' => ['administrator'],
                    'prompt' => 13,
                    'description' => 'Business profile, inventory thresholds and global options.',
                ],
                [
                    'name' => 'audit-logs',
                    'label' => 'Audit Logs',
                    'icon' => 'bi-shield-check',
                    'roles' => ['administrator'],
                    'prompt' => 13,
                    'description' => 'Filterable trail of sensitive actions.',
                ],
                [
                    'name' => 'backup',
                    'label' => 'Backup',
                    'icon' => 'bi-cloud-arrow-down',
                    'roles' => ['administrator'],
                    'prompt' => 13,
                    'description' => 'Backup and restore with explicit warnings.',
                ],
            ],
        ],
    ],
];
