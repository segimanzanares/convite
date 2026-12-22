<?php

namespace App\Http\Middleware;

use App\Services\SiteService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps each user's panel on their site (SiteService::siteOf()). Signing in already checks it, so a user only gets here
 * signed in on another site when theirs changed since, e.g. their client's first resold order: they are signed out and
 * sent to the same page on their site, where they sign in again.
 */
class EnsurePanelSite
{
    public function __construct(private readonly SiteService $sites) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null || ! $request->is('admin', 'admin/*') || $this->sites->isSiteOf($user)) {
            return $next($request);
        }

        $url = $this->sites->url($this->sites->siteOf($user), $request->getRequestUri());

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $request->header('X-Inertia') ? Inertia::location($url) : redirect()->away($url);
    }
}
