<?php

namespace App\Providers;

use App\Models\Client;
use App\Models\Partner;
use App\Models\User;
use App\Services\InvitationFontService;
use App\Services\SiteService;
use Carbon\CarbonImmutable;
use Google\Client as GoogleClient;
use Google\Service\Drive as GoogleDrive;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Illuminate\View\View as RenderedView;
use League\Flysystem\Filesystem;
use Masbug\Flysystem\GoogleDriveAdapter;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // The site of the request being handled (see ResolveSite), reset between requests
        $this->app->scoped(SiteService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureMorphMap();
        $this->configureAuthorization();
        $this->configureRateLimiting();
        $this->configureInvitationFonts();
        $this->configureGoogleDriveDisk();
    }

    /**
     * The `google` disk stores a copy of the backups on Google Drive (see config/backup.php).
     */
    protected function configureGoogleDriveDisk(): void
    {
        Storage::extend('google', function (Application $app, array $config): FilesystemAdapter {
            $client = new GoogleClient;
            $client->setClientId($config['clientId']);
            $client->setClientSecret($config['clientSecret']);
            $client->refreshToken($config['refreshToken']);

            $adapter = new GoogleDriveAdapter(new GoogleDrive($client), $config['folder'] ?? '/');
            $filesystem = new Filesystem($adapter, $config);

            // The adapter throws when listing a missing folder, which makes pruning the backups
            // fail, so make sure the backup folder exists.
            $filesystem->createDirectory(config('backup.folder'));

            return new FilesystemAdapter($filesystem, $adapter, $config);
        });
    }

    /**
     * The invitations app's root view loads only the fonts of the page's template (see template.json).
     */
    protected function configureInvitationFonts(): void
    {
        View::composer('invitations', function (RenderedView $view): void {
            $component = $view->getData()['page']['component'] ?? '';

            $view->with('fontsUrl', app(InvitationFontService::class)->stylesheetUrl($component));
        });
    }

    /**
     * Answers from the public invitation pages need no account, so they are limited per visitor.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('rsvp', fn (Request $request): Limit => Limit::perMinute(10)->by($request->ip()));
        // Guests at the venue often share one public IP (its Wi-Fi, or the carrier's NAT), so this only stops a flood
        RateLimiter::for('gallery', fn (Request $request): Limit => Limit::perMinute(30)->by($request->ip()));
        RateLimiter::for('wishes', fn (Request $request): Limit => Limit::perMinute(10)->by($request->ip()));
        // The client's brief: its photos upload one after the other
        RateLimiter::for('brief', fn (Request $request): Limit => Limit::perMinute(40)->by($request->ip()));
    }

    /**
     * Polymorphic columns store these short names instead of class names, and any other model fails loudly. The
     * names of the accounts users belong to (users.authenticatable_type) must equal their users' role, as the
     * users_role_matches_authenticatable check requires.
     */
    protected function configureMorphMap(): void
    {
        Relation::enforceMorphMap([
            'client' => Client::class,
            'partner' => Partner::class,
        ]);
    }

    /**
     * Admins may do everything. Policies only describe what client users may do.
     */
    protected function configureAuthorization(): void
    {
        Gate::before(fn (User $user): ?bool => $user->isAdmin() ? true : null);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        JsonResource::withoutWrapping();

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
