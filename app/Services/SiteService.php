<?php

namespace App\Services;

use App\Enums\CommissionType;
use App\Enums\UserRole;
use App\Models\Invitation;
use App\Models\Partner;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

/**
 * The site a request is on: Convite's own, or the site of an active reselling partner on a subdomain of
 * convite.domain (see Partner::hasSite()), with the landing page at their prices, the invitations they sold and the
 * panel of their users and clients. The ResolveSite middleware sets it from the host; outside a request (queued mail,
 * the console) it is Convite's. Links a guest or a client opens (personal links, the door, the gallery, the brief, the
 * panel's emails) point to the site of their invitation or account.
 */
class SiteService
{
    private ?Partner $current = null;

    /** @var array<int, Partner|null> The site of each user asked about, by id. */
    private array $userSites = [];

    /**
     * The partner whose site the request is on, or null on Convite's.
     */
    public function current(): ?Partner
    {
        return $this->current;
    }

    public function setCurrent(?Partner $partner): void
    {
        $this->current = $partner;
    }

    /**
     * The subdomain of convite.domain the host names, or null for the domain itself and for other hosts (e.g.
     * 127.0.0.1), which are Convite's site.
     */
    public function subdomainOf(string $host): ?string
    {
        $domain = config('convite.domain');

        return Str::endsWith($host, ".{$domain}") ? Str::beforeLast($host, ".{$domain}") : null;
    }

    /**
     * The partner whose site a subdomain is, or null when it is not an active reseller's.
     */
    public function partnerForSubdomain(string $subdomain): ?Partner
    {
        $partner = Partner::findActiveByCode($subdomain);

        return $partner?->hasSite() ? $partner : null;
    }

    /**
     * The partner whose site serves the invitation: the reseller of its order while they have a site. Null for
     * Convite's invitations and the demos, which every site serves.
     */
    public function partnerOf(Invitation $invitation): ?Partner
    {
        $order = $invitation->order;

        return $order?->isResale() && $order->partner?->hasSite() ? $order->partner : null;
    }

    /**
     * The partner whose site a user's panel is on, or null for Convite's: admins and partners without a site sign in on
     * Convite's, a reseller's users on their site, and a client on the site of the reseller of their latest resold
     * order (e.g. Convite's when no reseller sold them anything, or theirs no longer has a site).
     */
    public function siteOf(User $user): ?Partner
    {
        if (! array_key_exists($user->id, $this->userSites)) {
            $partner = match ($user->role) {
                UserRole::Partner => $user->partner,
                UserRole::Client => $user->client?->orders()
                    ->whereNotNull('partner_id')
                    ->where('commission_type', CommissionType::Resale)
                    ->latest('id')
                    ->first()
                    ?->partner,
                default => null,
            };

            $this->userSites[$user->id] = $partner?->hasSite() ? $partner : null;
        }

        return $this->userSites[$user->id];
    }

    /**
     * Whether the user's panel is on the site the request is on.
     */
    public function isSiteOf(User $user): bool
    {
        return $this->siteOf($user)?->id === $this->current?->id;
    }

    /**
     * Builds URLs as if the request were on the partner's site (Convite's for null), so signed routes carry a signature
     * valid there, e.g. an email verification link.
     *
     * @template T
     *
     * @param  Closure(): T  $build
     * @return T
     */
    public function onSite(?Partner $partner, Closure $build): mixed
    {
        URL::forceRootUrl($this->url($partner, ''));

        try {
            return $build();
        } finally {
            URL::forceRootUrl(null);
        }
    }

    /**
     * The partner an invitation's footer credits ("Hecho con cariño por ..."), linking to their site: its reseller,
     * or for the demos and Convite's invitations the partner whose site shows them. Null credits Convite.
     */
    public function creditedPartnerOf(Invitation $invitation): ?Partner
    {
        return $this->partnerOf($invitation) ?? ($invitation->order_id === null ? $this->current : null);
    }

    /**
     * How a partner's brand shows in place of Convite's: their name and, if they uploaded one, their logo. Null for
     * Convite's.
     *
     * @return array{name: string, logo_url: string|null}|null
     */
    public function brandOf(?Partner $partner): ?array
    {
        return $partner === null ? null : ['name' => $partner->name, 'logo_url' => $partner->logoUrl()];
    }

    /**
     * What an email speaks for instead of Convite (see the mail templates in resources/views/vendor): the partner's
     * brand plus their site's landing page, which the header links to. Null for Convite's.
     *
     * @return array{name: string, logo_url: string|null, url: string}|null
     */
    public function mailBrandOf(?Partner $partner): ?array
    {
        return $partner === null ? null : [...$this->brandOf($partner), 'url' => $this->route($partner, 'landing')];
    }

    /**
     * The address of a path on the partner's site, or on Convite's for null, keeping the scheme and port of app.url.
     */
    public function url(?Partner $partner, string $path = '/'): string
    {
        $root = rtrim(config('app.url'), '/');

        if ($partner !== null) {
            $root = preg_replace('#^(\w+://)[^/:]+#', '${1}'.$partner->siteHost(), $root);
        }

        // As Laravel builds them: the root has no trailing slash, even before a query string
        $path = ltrim($path, '/');

        return $root.($path === '' || str_starts_with($path, '?') ? $path : '/'.$path);
    }

    /**
     * A named route on the partner's site, or on Convite's for null.
     *
     * @param  array<array-key, mixed>|mixed  $parameters
     */
    public function route(?Partner $partner, string $name, mixed $parameters = []): string
    {
        return $this->url($partner, route($name, $parameters, false));
    }

    /**
     * A named route of an invitation's pages on the site that serves it.
     *
     * @param  array<array-key, mixed>|mixed  $parameters
     */
    public function invitationRoute(Invitation $invitation, string $name, mixed $parameters = []): string
    {
        return $this->route($this->partnerOf($invitation), $name, $parameters);
    }

    /**
     * What the pages of a partner's site show of them instead of Convite: their name, their logo and the WhatsApp
     * their visitors write to. Null on Convite's site.
     *
     * @return array{name: string, logo_url: string|null, code: string, whatsapp: string|null}|null
     */
    public function props(): ?array
    {
        $partner = $this->current;

        return $partner === null ? null : [
            ...$this->brandOf($partner),
            'code' => $partner->code,
            'whatsapp' => app(GuestDeliveryService::class)->whatsappPhone($partner->phone),
        ];
    }

    /**
     * The same address on Convite's site, e.g. for a subdomain that is no partner's site.
     */
    public function onMainSite(Request $request): string
    {
        return $this->url(null, $request->getRequestUri());
    }
}
