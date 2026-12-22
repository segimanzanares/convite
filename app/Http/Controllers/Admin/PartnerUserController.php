<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\RendersPartnerPage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Partner\GrantPartnerAccessRequest;
use App\Models\Partner;
use App\Models\User;
use App\Services\PartnerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Panel users of a partner, who see the sales they bring and, as resellers, set their prices.
 */
class PartnerUserController extends Controller
{
    use RendersPartnerPage;

    public function __construct(private readonly PartnerService $partners) {}

    /**
     * Display the partner page with the form to give access open in a modal.
     */
    public function create(Partner $partner): Response
    {
        Gate::authorize('update', $partner);

        return $this->renderPartnerPage($partner, 'access');
    }

    /**
     * Create a panel user for the partner, who gets an email to choose their password.
     */
    public function store(GrantPartnerAccessRequest $request, Partner $partner): RedirectResponse
    {
        $user = $this->partners->grantAccess($partner, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Access granted. We sent an email to :email to choose a password.', ['email' => $user->email])]);

        return to_route('admin.partners.show', $partner);
    }

    /**
     * Email a panel user of the partner a new link to choose their password.
     */
    public function sendPasswordReset(Partner $partner, User $user): RedirectResponse
    {
        Gate::authorize('update', $partner);
        abort_unless($user->partnerId() === $partner->id, 404);

        $status = $this->partners->sendPasswordReset($user);

        Inertia::flash('toast', $status === Password::ResetLinkSent
            ? ['type' => 'success', 'message' => __('We sent an email to :email to choose a new password.', ['email' => $user->email])]
            : ['type' => 'error', 'message' => __($status)]);

        return to_route('admin.partners.show', $partner);
    }

    /**
     * Remove a panel user of the partner.
     */
    public function destroy(Partner $partner, User $user): RedirectResponse
    {
        Gate::authorize('update', $partner);
        abort_unless($user->partnerId() === $partner->id, 404);

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Access removed.')]);

        return to_route('admin.partners.show', $partner);
    }
}
