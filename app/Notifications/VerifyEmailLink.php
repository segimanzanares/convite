<?php

namespace App\Notifications;

use App\Models\User;
use App\Notifications\Concerns\SpeaksForSite;
use App\Services\SiteService;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Laravel's email verification email, speaking for the user's site (SiteService::siteOf()), where its link works.
 */
class VerifyEmailLink extends VerifyEmail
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
