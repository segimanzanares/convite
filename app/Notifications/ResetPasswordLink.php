<?php

namespace App\Notifications;

use App\Models\User;
use App\Notifications\Concerns\SpeaksForSite;
use App\Services\SiteService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Laravel's password reset email, speaking for the user's site (SiteService::siteOf()), whose panel its link opens.
 */
class ResetPasswordLink extends ResetPassword
{
    use SpeaksForSite;

    /**
     * Get the mail representation of the notification.
     *
     * @param  User  $notifiable
     */
    public function toMail($notifiable): MailMessage
    {
        return $this->speakingFor(parent::toMail($notifiable), app(SiteService::class)->siteOf($notifiable));
    }
}
