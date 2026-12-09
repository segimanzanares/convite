<?php

namespace App\Notifications;

use App\Models\Invitation;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Tells the admins that a client sent (or corrected) the information of their invitation from the brief's form.
 */
class InvitationBriefSubmitted extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Invitation $invitation) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__(':name sent the information of :title', [
                'name' => $this->invitation->brief['contact_name'] ?? '',
                'title' => $this->invitation->title,
            ]))
            ->greeting(__('Hello :name!', ['name' => $notifiable->name]))
            ->line(__('The client sent the information of their invitation from the form you shared with them.'))
            ->action(__('See the information'), route('admin.invitations.brief.index', $this->invitation));
    }
}
