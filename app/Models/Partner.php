<?php

namespace App\Models;

use App\Enums\CommissionType;
use App\Enums\PartnerKind;
use App\Services\SiteService;
use Database\Factories\PartnerFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * An "aliado": a wedding planner, influencer, venue... who sends clients to Convite through their link. They earn a
 * commission on each order they bring (see Order::commissionStatus()), or resell Convite at their own price and keep
 * the difference (see CommissionType).
 *
 * @property int $id
 * @property string $name
 * @property PartnerKind $kind
 * @property string|null $phone
 * @property string|null $email
 * @property string $code
 * @property CommissionType $commission_type
 * @property string|null $commission_percent
 * @property int $discount_percent
 * @property bool $is_active
 * @property string|null $notes
 * @property string|null $logo_path The logo their site shows instead of Convite's, on the public disk.
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'kind', 'phone', 'email', 'code', 'commission_type', 'commission_percent', 'discount_percent', 'is_active', 'notes'])]
class Partner extends Model
{
    /** @use HasFactory<PartnerFactory> */
    use HasFactory;

    /** The longest code a partner may have, so their link stays easy to dictate. */
    public const int CODE_MAX_LENGTH = 20;

    /** The query string key of the landing page that carries a partner's code. */
    public const string QUERY_KEY = 'aliado';

    /**
     * Give a partner created without a code one made from their name, and take their users (which point to the
     * partner polymorphically, with no foreign key to cascade) and their logo along when they are deleted.
     */
    protected static function booted(): void
    {
        static::creating(function (Partner $partner): void {
            $partner->code ??= self::generateCode($partner->name);
        });

        static::deleting(function (Partner $partner): void {
            $partner->users()->delete();
        });

        static::deleted(function (Partner $partner): void {
            if ($partner->logo_path !== null) {
                Storage::disk('public')->delete($partner->logo_path);
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => PartnerKind::class,
            'commission_type' => CommissionType::class,
            'commission_percent' => 'decimal:2',
            'discount_percent' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Whether the partner sells at their own price and charges their clients, instead of earning a commission.
     */
    public function isReseller(): bool
    {
        return $this->commission_type === CommissionType::Resale;
    }

    /**
     * Whether the partner has their own site: only active resellers do, since it offers Convite at their prices.
     */
    public function hasSite(): bool
    {
        return $this->is_active && $this->isReseller();
    }

    /**
     * The address of the partner's logo, or null without one.
     */
    public function logoUrl(): ?string
    {
        return $this->logo_path === null ? null : Storage::disk('public')->url($this->logo_path);
    }

    /**
     * The host of the partner's site, their code in lower case on Convite's domain (e.g. anaplanner.convite.mx).
     */
    public function siteHost(): string
    {
        return Str::lower($this->code).'.'.config('convite.domain');
    }

    /**
     * Codes are kept in upper case, as typed by people in any case.
     */
    protected function code(): Attribute
    {
        return Attribute::make(set: fn (?string $value): ?string => $value === null ? null : self::normalizeCode($value));
    }

    public static function normalizeCode(?string $code): string
    {
        return Str::upper(trim((string) $code));
    }

    /**
     * A unique code made from the partner's name, e.g. "ANAPLANNER", with a number added when it is taken.
     */
    public static function generateCode(string $name): string
    {
        $base = Str::substr(Str::upper(preg_replace('/[^a-z0-9]/', '', Str::slug($name))), 0, self::CODE_MAX_LENGTH - 2) ?: 'ALIADO';
        $code = $base;

        for ($suffix = 2; self::query()->where('code', $code)->exists(); $suffix++) {
            $code = $base.$suffix;
        }

        return $code;
    }

    /**
     * The active partner a code belongs to, ignoring case and surrounding spaces. Links of inactive partners no
     * longer count.
     */
    public static function findActiveByCode(?string $code): ?self
    {
        $code = self::normalizeCode($code);

        return $code === '' ? null : self::query()->where('code', $code)->where('is_active', true)->first();
    }

    /**
     * The link the partner shares: a reseller's own site (e.g. anaplanner.convite.mx), or else their short link on
     * Convite's site (e.g. convite.mx/a/ANAPLANNER), which redirects to landingUrl(). Built for Convite's host, not
     * the request's, so a partner's panel on their site shows the same link.
     */
    public function link(): string
    {
        $sites = app(SiteService::class);

        return $this->hasSite()
            ? $sites->url($this, '')
            : $sites->route(null, 'partners.link', ['code' => $this->code]);
    }

    /**
     * A reseller's own site, or else the landing page with the partner's code, plus UTM parameters so Google
     * Analytics counts their visits as the "aliado" medium, with the partner's code as the source and their kind as
     * the campaign.
     */
    public function landingUrl(): string
    {
        if ($this->hasSite()) {
            return app(SiteService::class)->route($this, 'landing', [
                'utm_source' => Str::lower($this->code),
                'utm_medium' => 'aliado',
                'utm_campaign' => $this->kind->value,
            ]);
        }

        return route('landing', [
            self::QUERY_KEY => $this->code,
            'utm_source' => Str::lower($this->code),
            'utm_medium' => 'aliado',
            'utm_campaign' => $this->kind->value,
        ]);
    }

    /**
     * The partner's panel users, who see their sales and, as resellers, set their prices.
     *
     * @return MorphMany<User, $this>
     */
    public function users(): MorphMany
    {
        return $this->morphMany(User::class, 'authenticatable');
    }

    /**
     * The prices a reseller sells Convite's plans and extras at.
     *
     * @return HasMany<PartnerPrice, $this>
     */
    public function prices(): HasMany
    {
        return $this->hasMany(PartnerPrice::class);
    }

    /**
     * The orders of the clients the partner brought.
     *
     * @return HasMany<Order, $this>
     */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
