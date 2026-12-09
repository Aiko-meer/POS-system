<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\Auth;

/**
 * Role lookup for the signed-in user. Roles are stored on users.role and
 * filtered through config/navigation.php.
 */
final class Role
{
    public const ADMIN = 'administrator';

    public const MANAGER = 'manager';

    public const CASHIER = 'cashier';

    public const INVENTORY = 'inventory';

    /**
     * @return array<string, string>
     */
    public static function all(): array
    {
        return config('navigation.roles', []);
    }

    public static function current(?User $user = null): string
    {
        $user ??= Auth::user();
        $role = $user?->role;

        return is_string($role) && array_key_exists($role, self::all()) ? $role : '';
    }

    public static function label(?string $role = null): string
    {
        $role ??= self::current();

        return self::all()[$role] ?? 'Guest';
    }

    public static function icon(?string $role = null): string
    {
        $role ??= self::current();

        return config('navigation.role_icons.'.$role, 'bi-person');
    }

    /**
     * @param  list<string>  $roles
     */
    public static function allows(array $roles): bool
    {
        $role = self::current();

        return $role !== '' && in_array($role, $roles, true);
    }
}
