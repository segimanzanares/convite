<?php

namespace App\Http\Middleware;

use App\Services\SiteService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Tells which site the request is on from its host: a subdomain of convite.domain is an active reseller's site, and
 * any other subdomain (e.g. www, or a partner who no longer has a site) is sent to the same address on Convite's.
 * Passkeys are only accepted from the site's own origin.
 */
class ResolveSite
{
    public function __construct(private readonly SiteService $sites) {}

    public function handle(Request $request, Closure $next): Response
    {
        $this->sites->setCurrent(null);
        config(['passkeys.allowed_origins' => [$this->sites->url(null, '')]]);
        $subdomain = $this->sites->subdomainOf($request->getHost());

        if ($subdomain === null) {
            return $next($request);
        }

        $partner = $this->sites->partnerForSubdomain($subdomain);

        if ($partner === null) {
            return redirect()->away($this->sites->onMainSite($request));
        }

        $this->sites->setCurrent($partner);
        config(['passkeys.allowed_origins' => [$this->sites->url($partner, '')]]);

        return $next($request);
    }
}
