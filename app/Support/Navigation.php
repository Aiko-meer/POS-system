<?php

namespace App\Support;

/**
 * Flattens config/navigation.php into pages and filters them by the
 * signed-in user's role. Used by the sidebar, topbar and route registration.
 */
final class Navigation
{
    /**
     * All pages keyed by route name, each tagged with its group label.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function pages(): array
    {
        $pages = [];

        foreach (config('navigation.groups', []) as $group) {
            foreach ($group['items'] as $item) {
                $item['group'] = $group['label'];
                $pages[$item['name']] = $item;
            }
        }

        return $pages;
    }

    /**
     * Groups with items the current role may see; empty groups are dropped.
     *
     * @return list<array<string, mixed>>
     */
    public static function visibleGroups(): array
    {
        $groups = [];

        foreach (config('navigation.groups', []) as $group) {
            $items = array_values(array_filter(
                $group['items'],
                fn (array $item): bool => self::allows($item)
            ));

            if ($items !== []) {
                $groups[] = ['label' => $group['label'], 'items' => $items];
            }
        }

        return $groups;
    }

    /**
     * @param  array<string, mixed>  $item
     */
    public static function allows(array $item): bool
    {
        return Role::allows($item['roles'] ?? []);
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function currentPage(): ?array
    {
        $name = request()->route()?->getName();

        return $name ? (self::pages()[$name] ?? null) : null;
    }

    public static function url(string $name): string
    {
        return route($name);
    }
}
