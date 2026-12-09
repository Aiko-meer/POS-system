<?php

namespace App\Http\Controllers;

use App\Support\DashboardData;
use App\Support\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class DashboardController extends Controller
{
    /**
     * Dashboard shell. Values load asynchronously so skeletons paint first.
     */
    public function index(): View
    {
        $role = Role::current();
        $capabilities = DashboardData::capabilities($role);

        return view('dashboard', [
            'role' => $role,
            'roleLabel' => Role::label($role),
            'capabilities' => $capabilities,
            'kpiDefinitions' => DashboardData::kpiDefinitions($role),
        ]);
    }

    /**
     * Role-aware metrics for the dashboard widgets.
     */
    public function data(): JsonResponse
    {
        return response()
            ->json(DashboardData::for(Auth::user()))
            ->header('Cache-Control', 'no-store');
    }
}
