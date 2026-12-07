<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PlanType;
use App\Http\Controllers\Admin\Concerns\KeepsListQuery;
use App\Http\Controllers\Controller;
use App\Http\Requests\Plan\StorePlanRequest;
use App\Http\Requests\Plan\UpdatePlanRequest;
use App\Http\Resources\PlanResource;
use App\Models\Plan;
use App\Services\PlanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    use KeepsListQuery;

    /** The query string keys of the list: its type filter. */
    private const LIST_QUERY = ['type'];

    public function __construct(private readonly PlanService $plans) {}

    /**
     * Display every plan, optionally only those of one type.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Plan::class);

        return $this->render($request);
    }

    /**
     * Display the plan list with the create form open in a modal.
     */
    public function create(Request $request): Response
    {
        Gate::authorize('create', Plan::class);

        return $this->render($request, 'create');
    }

    public function store(StorePlanRequest $request): RedirectResponse
    {
        $this->plans->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Plan created.')]);

        return to_route('admin.plans.index', $this->listQuery($request, self::LIST_QUERY));
    }

    /**
     * Display the plan list with the edit form open in a modal.
     */
    public function edit(Request $request, Plan $plan): Response
    {
        Gate::authorize('update', $plan);

        return $this->render($request, 'edit', $plan);
    }

    public function update(UpdatePlanRequest $request, Plan $plan): RedirectResponse
    {
        $this->plans->update($plan, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Plan updated.')]);

        return to_route('admin.plans.index', $this->listQuery($request, self::LIST_QUERY));
    }

    /**
     * Delete a plan that was never sold. Sold plans are deactivated instead.
     */
    public function destroy(Request $request, Plan $plan): RedirectResponse
    {
        Gate::authorize('delete', $plan);

        Inertia::flash('toast', $this->plans->delete($plan)
            ? ['type' => 'success', 'message' => __('Plan deleted.')]
            : ['type' => 'error', 'message' => __('The plan has orders, so it cannot be deleted. Deactivate it instead.')]);

        return to_route('admin.plans.index', $this->listQuery($request, self::LIST_QUERY));
    }

    /**
     * Render the plan list, optionally with the form modal open for a new or existing plan.
     */
    private function render(Request $request, ?string $modal = null, ?Plan $plan = null): Response
    {
        $filters = $this->filters($request);

        return Inertia::render('plans/index', [
            'plans' => PlanResource::collection($this->plans->all($filters)),
            'filters' => ['type' => $filters['type']?->value],
            'modal' => $modal,
            'plan' => $plan ? PlanResource::make($plan) : null,
            'features' => $this->plans->features(),
        ]);
    }

    /**
     * The list filters in the query string, ignoring unknown values.
     *
     * @return array{type: ?PlanType}
     */
    private function filters(Request $request): array
    {
        $type = $request->query('type');

        return [
            'type' => is_string($type) ? PlanType::tryFrom($type) : null,
        ];
    }
}
