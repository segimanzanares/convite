<?php

namespace App\Notifications\Concerns;

use App\Models\Partner;
use App\Services\SiteService;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Lets an email to a partner's user, client or guest speak for the partner instead of Convite: their name as the
 * sender (from Convite's address), and their logo or name in the header, the signature and the footer (the brand
 * the mail templates in resources/views/vendor read). Convite's emails (a null partner) stay as they are.
 */
trait SpeaksForSite
{
    protected function speakingFor(MailMessage $message, ?Partner $partner): MailMessage
    {
        if ($partner === null) {
            return $message;
        }

        $message->viewData['brand'] = app(SiteService::class)->mailBrandOf($partner);

        return $message->from(config('mail.from.address'), $partner->name);
    }
}
