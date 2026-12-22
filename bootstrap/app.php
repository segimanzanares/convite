<?php

use App\Http\Middleware\EnsureDoorAccess;
use App\Http\Middleware\EnsureGalleryAccess;
use App\Http\Middleware\EnsureInvitationHasFeature;
use App\Http\Middleware\EnsureInvitationIsVisible;
use App\Http\Middleware\EnsureInvitationSite;
use App\Http\Middleware\EnsurePanelSite;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ResolveSite;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->alias([
            'invitation.door' => EnsureDoorAccess::class,
            'invitation.feature' => EnsureInvitationHasFeature::class,
            'invitation.gallery' => EnsureGalleryAccess::class,
            'invitation.site' => EnsureInvitationSite::class,
            'invitation.visible' => EnsureInvitationIsVisible::class,
        ]);

        // Partner sites are subdomains of convite.domain (see App\Services\SiteService); any other host is refused, so
        // the links built from the request's host cannot point elsewhere
        $middleware->trustHosts(at: fn (): array => [
            '^(.+\.)?'.preg_quote((string) config('convite.domain')).'$',
        ], subdomains: false);

        // The site must be known before "auth" sends a guest to the login of the wrong site. The priority list anchors
        // on the interface: on the Authenticate class it would do nothing
        $middleware->prependToPriorityList(before: AuthenticatesRequests::class, prepend: ResolveSite::class);

        $middleware->web(prepend: [ResolveSite::class], append: [
            EnsurePanelSite::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Unknown pages and invitations render the invitations app's React 404
        // page, and archived invitations its 410 page, keeping the status,
        // instead of Laravel's default error view, also on the main app's
        // pages outside the panel (e.g. a wrong door link). The admin panel
        // keeps the default one, since its URLs are always the main app's.
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            if (! in_array($status, [404, 410], true) || $request->expectsJson() || $request->is('admin', 'admin/*')) {
                return $response;
            }

            [$component, $title] = $status === 410
                ? ['pages/unavailable/UnavailablePage', 'Invitación no disponible']
                : ['pages/not-found/NotFoundPage', 'Página no encontrada'];

            HandleInertiaRequests::servePages($request, HandleInertiaRequests::INVITATION_PAGES);

            return Inertia::render($component, [
                'meta' => [
                    'title' => $title,
                    'robots' => 'noindex, nofollow',
                ],
            ])->toResponse($request)->setStatusCode($status);
        });
    })->create();
