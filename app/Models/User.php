<?php

namespace App\Models;

use App\Enums\UserRole;
use App\Notifications\ResetPasswordLink;
use App\Notifications\VerifyEmailLink;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property UserRole $role
 * @property string|null $authenticatable_type
 * @property int|null $authenticatable_id
 * @property-read Client|Partner|null $authenticatable
 * @property-read Client|null $client
 * @property-read Partner|null $partner
 * @property bool $receives_rsvp_digest
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'role', 'receives_rsvp_digest'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token', 'authenticatable'])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * The model's default values for attributes. Matches the column default, so accounts created without a role (e.g.
     * by admin:create) are admins.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'role' => 'admin',
        'receives_rsvp_digest' => true,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'receives_rsvp_digest' => 'boolean',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * The account a panel user who is not an admin belongs to: a client or a partner. Admins belong to none.
     *
     * @return MorphTo<Client|Partner, $this>
     */
    public function authenticatable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * The client the user belongs to, or null for users of other accounts and admins.
     *
     * @return Attribute<Client|null, never>
     */
    protected function client(): Attribute
    {
        return Attribute::get(fn (): ?Client => $this->authenticatable instanceof Client ? $this->authenticatable : null);
    }

    /**
     * The partner the user belongs to, or null for users of other accounts and admins.
     *
     * @return Attribute<Partner|null, never>
     */
    protected function partner(): Attribute
    {
        return Attribute::get(fn (): ?Partner => $this->authenticatable instanceof Partner ? $this->authenticatable : null);
    }

    /**
     * The id of the client the user belongs to, without loading it.
     */
    public function clientId(): ?int
    {
        return $this->authenticatableIdOf(new Client);
    }

    /**
     * The id of the partner the user belongs to, without loading it.
     */
    public function partnerId(): ?int
    {
        return $this->authenticatableIdOf(new Partner);
    }

    private function authenticatableIdOf(Model $account): ?int
    {
        return $this->authenticatable_type === $account->getMorphClass() ? $this->authenticatable_id : null;
    }

    /**
     * Limit the query to the client users who get the daily summary of their invitations' RSVPs.
     *
     * @param  Builder<User>  $query
     */
    #[Scope]
    protected function receivingRsvpDigest(Builder $query): void
    {
        $query->where('role', UserRole::Client)
            ->where('receives_rsvp_digest', true)
            ->whereNotNull('email_verified_at');
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::Admin;
    }

    /**
     * Send the password reset link, speaking for the user's site.
     *
     * @param  string  $token
     */
    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        $this->notify(new ResetPasswordLink($token));
    }

    /**
     * Send the email verification link, speaking for the user's site.
     */
    public function sendEmailVerificationNotification(): void
    {
        $this->notify(new VerifyEmailLink);
    }
}
