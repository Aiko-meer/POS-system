<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Dashboard read model.
 *
 * The real inventory, sales and session tables arrive in Prompts 5–9. Until
 * then this provider produces a deterministic hardware-store dataset (stable
 * for a given day) so every KPI, chart and table is internally consistent.
 * Swapping in real queries later only touches this class.
 */
final class DashboardData
{
    /** Estimated margin used for gross profit until costing lands. */
    public const MARGIN = 0.315;

    /**
     * @var list<array{sku: string, name: string, unit: string, stock: float, min: float, cost: float, price: float, sold: int}>
     */
    private const PRODUCTS = [
        ['sku' => 'PVC-002', 'name' => 'PVC Pipe 2 inch', 'unit' => 'm', 'stock' => 2.75, 'min' => 10, 'cost' => 118.00, 'price' => 178.00, 'sold' => 342],
        ['sku' => 'CEM-040', 'name' => 'Cement 40kg', 'unit' => 'bag', 'stock' => 8, 'min' => 20, 'cost' => 245.00, 'price' => 285.00, 'sold' => 512],
        ['sku' => 'ELC-020', 'name' => 'Circuit Breaker 20A', 'unit' => 'pc', 'stock' => 0, 'min' => 5, 'cost' => 410.00, 'price' => 520.00, 'sold' => 48],
        ['sku' => 'NAI-020', 'name' => 'Common Nails 2 inch', 'unit' => 'kg', 'stock' => 46, 'min' => 15, 'cost' => 68.00, 'price' => 95.00, 'sold' => 388],
        ['sku' => 'PNT-4LW', 'name' => 'Flat Latex Paint White 4L', 'unit' => 'can', 'stock' => 18, 'min' => 6, 'cost' => 620.00, 'price' => 780.00, 'sold' => 96],
        ['sku' => 'WIR-016', 'name' => 'GI Wire #16', 'unit' => 'roll', 'stock' => 12, 'min' => 5, 'cost' => 1450.00, 'price' => 1780.00, 'sold' => 45],
        ['sku' => 'BLK-04', 'name' => 'Hollow Blocks 4 inch', 'unit' => 'pc', 'stock' => 320, 'min' => 100, 'cost' => 12.00, 'price' => 18.00, 'sold' => 1240],
        ['sku' => 'PVC-ELB', 'name' => 'PVC Elbow 1/2 inch', 'unit' => 'pc', 'stock' => 240, 'min' => 50, 'cost' => 6.00, 'price' => 10.00, 'sold' => 860],
        ['sku' => 'SND-120', 'name' => 'Sandpaper #120', 'unit' => 'sheet', 'stock' => 9, 'min' => 25, 'cost' => 8.00, 'price' => 14.00, 'sold' => 420],
        ['sku' => 'HRD-04', 'name' => 'Door Hinge 4 inch', 'unit' => 'pair', 'stock' => 60, 'min' => 20, 'cost' => 55.00, 'price' => 85.00, 'sold' => 150],
        ['sku' => 'STL-010', 'name' => 'Steel Bar 10mm', 'unit' => 'pc', 'stock' => 28, 'min' => 10, 'cost' => 210.00, 'price' => 265.00, 'sold' => 210],
        ['sku' => 'SCR-010', 'name' => 'Wood Screw 1 inch', 'unit' => 'box', 'stock' => 0, 'min' => 8, 'cost' => 145.00, 'price' => 190.00, 'sold' => 300],
    ];

    /**
     * KPI cards each role may see. The view renders skeletons from this list,
     * then the JSON endpoint fills the same keys.
     *
     * @return list<array{key: string, label: string, icon: string, format: string}>
     */
    public static function kpiDefinitions(string $role): array
    {
        if ($role === Role::CASHIER) {
            return [
                ['key' => 'my_sales', 'label' => 'My sales today', 'icon' => 'bi-cash-coin', 'format' => 'currency'],
                ['key' => 'my_transactions', 'label' => 'My transactions', 'icon' => 'bi-receipt', 'format' => 'number'],
                ['key' => 'my_average', 'label' => 'Average sale', 'icon' => 'bi-calculator', 'format' => 'currency'],
            ];
        }

        if ($role === Role::INVENTORY) {
            return [
                ['key' => 'products', 'label' => 'Active products', 'icon' => 'bi-box-seam', 'format' => 'number'],
                ['key' => 'reorder', 'label' => 'Need reordering', 'icon' => 'bi-exclamation-triangle', 'format' => 'number'],
                ['key' => 'stock_value', 'label' => 'Stock value', 'icon' => 'bi-boxes', 'format' => 'currency'],
            ];
        }

        return [
            ['key' => 'today_sales', 'label' => "Today's sales", 'icon' => 'bi-cash-coin', 'format' => 'currency'],
            ['key' => 'week_sales', 'label' => 'This week', 'icon' => 'bi-calendar-week', 'format' => 'currency'],
            ['key' => 'month_sales', 'label' => 'This month', 'icon' => 'bi-graph-up-arrow', 'format' => 'currency'],
            ['key' => 'gross_profit', 'label' => 'Estimated gross profit', 'icon' => 'bi-piggy-bank', 'format' => 'currency'],
            ['key' => 'products', 'label' => 'Total products', 'icon' => 'bi-box-seam', 'format' => 'number'],
            ['key' => 'stock_value', 'label' => 'Estimated stock value', 'icon' => 'bi-safe2', 'format' => 'currency'],
        ];
    }

    public static function capabilities(string $role): array
    {
        $sales = in_array($role, [Role::ADMIN, Role::MANAGER, Role::CASHIER], true);
        $management = in_array($role, [Role::ADMIN, Role::MANAGER], true);

        return [
            'sales' => $sales,
            'profit' => $management,
            'inventory' => in_array($role, [Role::ADMIN, Role::MANAGER, Role::INVENTORY], true),
            'cashiers' => $management,
        ];
    }

    public static function for(User $user): array
    {
        $role = Role::current($user) ?: Role::ADMIN;
        $days = self::dailyValues();
        $today = Carbon::today();

        $series = static function (int $back, int $length) use ($days, $today): array {
            $values = [];

            for ($i = $length - 1; $i >= 0; $i--) {
                $values[] = $days[$today->copy()->subDays($back + $i)->toDateString()] ?? 0.0;
            }

            return $values;
        };

        $todayValue = $days[$today->toDateString()] ?? 0.0;
        $yesterdayValue = $days[$today->copy()->subDay()->toDateString()] ?? 0.0;
        $week = array_sum($series(0, 7));
        $previousWeek = array_sum($series(7, 7));
        $month = array_sum($series(0, 30));
        $previousMonth = array_sum($series(30, 30));

        $products = array_map(fn (array $product): array => [
            ...$product,
            'status' => self::status($product),
        ], self::PRODUCTS);

        $counts = ['available' => 0, 'low' => 0, 'out' => 0];
        $units = 0.0;
        $stockValue = 0.0;

        foreach ($products as $product) {
            $counts[$product['status']]++;
            $units += $product['stock'];
            $stockValue += $product['stock'] * $product['cost'];
        }

        $capabilities = self::capabilities($role);
        $personalShare = $role === Role::CASHIER ? self::cashierShare($user->name) : 1.0;
        $isCashier = $role === Role::CASHIER;

        $kpis = [];

        foreach (self::kpiDefinitions($role) as $definition) {
            [$value, $hint, $trend] = match ($definition['key']) {
                'today_sales' => [$todayValue, self::delta($todayValue, $yesterdayValue).' vs yesterday', self::direction($todayValue, $yesterdayValue)],
                'week_sales' => [$week, self::delta($week, $previousWeek).' vs previous 7 days', self::direction($week, $previousWeek)],
                'month_sales' => [$month, self::delta($month, $previousMonth).' vs previous 30 days', self::direction($month, $previousMonth)],
                'gross_profit' => [round($month * self::MARGIN, 2), number_format(self::MARGIN * 100, 1).'% estimated margin', 'flat'],
                'products' => [count($products), number_format($units).' units on hand', 'flat'],
                'stock_value' => [round($stockValue, 2), 'At purchase cost', 'flat'],
                'my_sales' => [round($todayValue * $personalShare, 2), 'Share of '.self::money($todayValue).' store sales', 'flat'],
                'my_transactions' => [max(1, (int) round(34 * $personalShare)), 'Tickets rung today', 'flat'],
                'my_average' => [round(($todayValue * $personalShare) / max(1, (int) round(34 * $personalShare)), 2), 'Per completed sale', 'flat'],
                'reorder' => [$counts['low'] + $counts['out'], $counts['low'].' low · '.$counts['out'].' out of stock', 'flat'],
                default => [0, '', 'flat'],
            };

            $kpis[] = [...$definition, 'value' => $value, 'hint' => $hint, 'trend' => $trend];
        }

        $top = $capabilities['sales'] ? self::topProducts($products, $isCashier ? 5 : 6) : [];
        $transactions = $capabilities['sales'] ? self::recentTransactions($user, $todayValue, $isCashier) : [];
        $cashiers = $capabilities['cashiers'] ? self::cashierActivity($todayValue) : [];
        $shift = $isCashier ? self::shift($user, $todayValue, (int) round(34 * $personalShare)) : null;

        return [
            'role' => $role,
            'generated_at' => Carbon::now()->toIso8601String(),
            'kpis' => $kpis,
            'trend' => $capabilities['sales'] ? [
                'default' => 'daily',
                'ranges' => [
                    'daily' => self::dailyTrend($days, $today),
                    'weekly' => self::weeklyTrend($days, $today),
                    'monthly' => self::monthlyTrend($days, $today),
                ],
            ] : null,
            'stock' => [
                'counts' => $counts,
                'units' => $units,
                'value' => round($stockValue, 2),
            ],
            'reorder' => $capabilities['inventory'] ? self::reorderList($products) : [],
            'top' => $top,
            'transactions' => $transactions,
            'cashiers' => $cashiers,
            'shift' => $shift,
        ];
    }

    /**
     * Deterministic daily takings keyed by Y-m-d, one year back from today.
     *
     * @return array<string, float>
     */
    private static function dailyValues(): array
    {
        $today = Carbon::today();
        $values = [];

        for ($i = 0; $i <= 370; $i++) {
            $date = $today->copy()->subDays($i);
            $weekday = [0 => 0.62, 1 => 0.86, 2 => 0.92, 3 => 1.0, 4 => 1.06, 5 => 1.24, 6 => 1.34][$date->dayOfWeek];
            $noise = (crc32($date->toDateString().'|pos') % 1000) / 1000;
            $season = 1 + 0.08 * sin(($date->dayOfYear / 365) * 2 * M_PI);
            $values[$date->toDateString()] = round(14500 * $weekday * (0.72 + 0.56 * $noise) * $season, 2);
        }

        return $values;
    }

    private static function dailyTrend(array $days, Carbon $today): array
    {
        $labels = [];
        $values = [];

        for ($i = 13; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i);
            $labels[] = $date->format('M j');
            $values[] = $days[$date->toDateString()] ?? 0.0;
        }

        return ['labels' => $labels, 'values' => $values, 'total' => array_sum($values)];
    }

    private static function weeklyTrend(array $days, Carbon $today): array
    {
        $labels = [];
        $values = [];

        for ($w = 11; $w >= 0; $w--) {
            $end = $today->copy()->subDays($w * 7);
            $sum = 0.0;

            for ($d = 0; $d < 7; $d++) {
                $sum += $days[$end->copy()->subDays($d)->toDateString()] ?? 0.0;
            }

            $labels[] = $end->copy()->subDays(6)->format('M j');
            $values[] = round($sum, 2);
        }

        return ['labels' => $labels, 'values' => $values, 'total' => array_sum($values)];
    }

    private static function monthlyTrend(array $days, Carbon $today): array
    {
        $labels = [];
        $values = [];

        for ($m = 11; $m >= 0; $m--) {
            $start = $today->copy()->startOfMonth()->subMonths($m);
            $end = $start->copy()->endOfMonth();
            $sum = 0.0;

            for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
                $sum += $days[$date->toDateString()] ?? 0.0;
            }

            $labels[] = $start->format('M y');
            $values[] = round($sum, 2);
        }

        return ['labels' => $labels, 'values' => $values, 'total' => array_sum($values)];
    }

    private static function topProducts(array $products, int $limit): array
    {
        usort($products, fn (array $a, array $b): int => $b['sold'] <=> $a['sold']);

        $max = max(array_column($products, 'sold')) ?: 1;

        return array_map(fn (array $product): array => [
            'sku' => $product['sku'],
            'name' => $product['name'],
            'unit' => $product['unit'],
            'sold' => $product['sold'],
            'revenue' => round($product['sold'] * $product['price'], 2),
            'share' => (int) round(($product['sold'] / $max) * 100),
        ], array_slice($products, 0, $limit));
    }

    /**
     * Eight tickets that add up to roughly today's takings.
     */
    private static function recentTransactions(User $user, float $todayTotal, bool $personal): array
    {
        $weights = [1.9, 1.5, 1.25, 1.0, 0.85, 0.7, 0.6, 0.5];
        $times = ['4:42 PM', '4:18 PM', '3:55 PM', '3:31 PM', '2:58 PM', '2:12 PM', '1:30 PM', '11:05 AM'];
        $cashierNames = [$user->name, $user->name, 'Jomar Reyes', $user->name, 'Maria Santos', $user->name, 'Jomar Reyes', 'Maria Santos'];
        $methods = ['Cash', 'GCash', 'Cash', 'Cash', 'Maya', 'Cash', 'Cash', 'GCash'];
        $items = [3, 1, 5, 2, 4, 1, 2, 6];
        $share = $personal ? self::cashierShare($user->name) : 1.0;

        $rows = [];
        $kept = [];

        foreach ($weights as $i => $weight) {
            if ($personal && $cashierNames[$i] !== $user->name) {
                continue;
            }

            $kept[$i] = $weight;
        }

        // Personal rows must add up to the cashier's own total, so the kept
        // weights are normalised instead of drawing from the store's weights.
        $denominator = array_sum($kept) ?: 1;

        foreach ($kept as $i => $weight) {
            $rows[] = [
                'receipt' => 'SI-2026-'.str_pad((string) (9124 - $i), 6, '0', STR_PAD_LEFT),
                'time' => $times[$i],
                'cashier' => $cashierNames[$i],
                'items' => $items[$i],
                'total' => round(($todayTotal * $share * $weight) / $denominator, 2),
                'method' => $methods[$i],
                'status' => 'completed',
            ];
        }

        return $rows;
    }

    private static function cashierActivity(float $todayTotal): array
    {
        $people = [
            ['name' => 'Jomar Reyes', 'role' => 'Cashier', 'share' => 0.55, 'transactions' => 34, 'last' => '2 min ago'],
            ['name' => 'Maria Santos', 'role' => 'Manager', 'share' => 0.30, 'transactions' => 18, 'last' => '14 min ago'],
            ['name' => 'Zaeed Cervantes', 'role' => 'Administrator', 'share' => 0.15, 'transactions' => 9, 'last' => '38 min ago'],
        ];

        return array_map(fn (array $person): array => [
            'name' => $person['name'],
            'initials' => self::initials($person['name']),
            'role' => $person['role'],
            'transactions' => $person['transactions'],
            'sales' => round($todayTotal * $person['share'], 2),
            'average' => round(($todayTotal * $person['share']) / $person['transactions'], 2),
            'last' => $person['last'],
        ], $people);
    }

    private static function shift(User $user, float $todayTotal, int $tickets): array
    {
        return [
            'name' => $user->name,
            'initials' => $user->initials(),
            'opened' => '8:02 AM',
            'sales' => round($todayTotal * self::cashierShare($user->name), 2),
            'transactions' => $tickets,
            'average' => round(($todayTotal * self::cashierShare($user->name)) / max(1, $tickets), 2),
            'last' => '2 min ago',
        ];
    }

    private static function reorderList(array $products): array
    {
        $needing = array_values(array_filter(
            $products,
            fn (array $product): bool => $product['status'] !== 'available'
        ));

        usort($needing, function (array $a, array $b): int {
            $rank = ['out' => 0, 'low' => 1];

            return [$rank[$a['status']], $a['stock'] / max(1, $a['min'])] <=> [$rank[$b['status']], $b['stock'] / max(1, $b['min'])];
        });

        return array_map(fn (array $product): array => [
            'sku' => $product['sku'],
            'name' => $product['name'],
            'unit' => $product['unit'],
            'stock' => $product['stock'],
            'min' => $product['min'],
            'reorder' => max($product['min'] * 2 - $product['stock'], $product['min']),
            'status' => $product['status'],
        ], $needing);
    }

    private static function status(array $product): string
    {
        if ($product['stock'] <= 0) {
            return 'out';
        }

        return $product['stock'] <= $product['min'] ? 'low' : 'available';
    }

    private static function cashierShare(string $name): float
    {
        return match ($name) {
            'Jomar Reyes' => 0.55,
            'Maria Santos' => 0.30,
            'Zaeed Cervantes' => 0.15,
            default => 0.35,
        };
    }

    private static function initials(string $name): string
    {
        $words = preg_split('/\s+/', trim($name)) ?: [];
        $initials = '';

        foreach (array_slice($words, 0, 2) as $word) {
            $initials .= mb_strtoupper(mb_substr($word, 0, 1));
        }

        return $initials !== '' ? $initials : '?';
    }

    private static function delta(float $current, float $previous): string
    {
        if ($previous <= 0) {
            return 'New';
        }

        $change = (($current - $previous) / $previous) * 100;

        if (abs($change) < 0.05) {
            return '0.0%';
        }

        return ($change >= 0 ? '+' : '').number_format($change, 1).'%';
    }

    private static function direction(float $current, float $previous): string
    {
        if ($previous <= 0) {
            return 'flat';
        }

        $change = (($current - $previous) / $previous) * 100;

        if (abs($change) < 0.05) {
            return 'flat';
        }

        return $current > $previous ? 'up' : 'down';
    }

    private static function money(float $value): string
    {
        return '₱'.number_format($value, 2);
    }
}
