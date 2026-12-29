<?php

namespace App\Services;

use App\Enums\InvitationKind;
use App\Enums\InvitationStatus;
use App\Enums\PlanFeature;
use App\Enums\UserRole;
use App\Models\Invitation;
use App\Models\User;
use App\Notifications\InvitationBriefSubmitted;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * The client's brief: a simple public form, opened from a private link the admin sends, where the client writes the
 * information of their invitation (names, date, family, venues, photos...) in free text. The admin reads it in the
 * panel and captures the content from it; the brief never changes the content by itself.
 */
class InvitationBriefService
{
    /** Length of the token in the brief link. */
    public const int TOKEN_LENGTH = 32;

    /** The most photos a brief may send. */
    public const int MAX_PHOTOS = 20;

    /** The most files the brief's folder may hold, counting photos picked and then removed before sending. */
    private const int MAX_STORED_PHOTOS = self::MAX_PHOTOS * 2;

    /**
     * Whether the invitation takes a brief: its template has a kind (so there is content to capture) and it is not a
     * live gallery sold on its own, which has none.
     */
    public function offersBrief(Invitation $invitation): bool
    {
        return $invitation->kind() !== null && ! $invitation->isGalleryOnly();
    }

    /**
     * Whether the brief link still opens the form: the invitation takes a brief and is not archived.
     */
    public function acceptsBrief(Invitation $invitation): bool
    {
        return $this->offersBrief($invitation) && $invitation->status !== InvitationStatus::Archived;
    }

    /**
     * Give the invitation a new brief link, which replaces the previous one.
     */
    public function regenerateToken(Invitation $invitation): string
    {
        $invitation->forceFill(['brief_token' => Str::random(self::TOKEN_LENGTH)])->save();

        return $invitation->brief_token;
    }

    /**
     * The link the admin sends the client, or null while the invitation has none.
     */
    public function url(Invitation $invitation): ?string
    {
        return $invitation->brief_token === null
            ? null
            : app(SiteService::class)->invitationRoute($invitation, 'brief.show', $invitation->brief_token);
    }

    /**
     * The questions the form asks, in order: the ones every invitation has plus those of its kind and of the sections
     * its template shows (only the video's, when it was sold with only a video). Only the Exclusivo plan
     * (custom_design) gets the free "anything else" notes.
     *
     * @return list<string>
     */
    public function fields(Invitation $invitation): array
    {
        $kind = $invitation->kind();
        $webPage = $invitation->offersWebInvitation();
        $sections = Invitation::templates()[$invitation->template]['sections'] ?? [];

        if (! $webPage) {
            $sections = array_intersect($sections, Invitation::VIDEO_SECTIONS);
        }

        $has = fn (string $section): bool => in_array($section, $sections, true);
        $family = $has('family');

        $fields = [
            'contact_name',
            'contact_phone',
            ...($kind->hasCelebrant() ? ['celebrant'] : ['names']),
            $kind === InvitationKind::Birthday ? 'age' : null,
            'event_date',
            'event_time',
            $kind->hasParentsToBe() ? 'due_label' : null,
            $kind->hasParentsToBe() ? 'baby_name' : null,
            $family && ($kind === InvitationKind::Wedding || $kind->hasCelebrant()) ? 'parents' : null,
            $family && ($kind === InvitationKind::Wedding || $kind->hasChapters()) ? 'godparents' : null,
            $family && $kind === InvitationKind::GenderReveal ? 'grandparents' : null,
            $family && $kind === InvitationKind::BabyShower ? 'hosts' : null,
            $has('venues') ? 'venues' : null,
            $has('program') ? 'program' : null,
            $has('dress_code') || $has('swatches') ? 'dress_code' : null,
            $has('gifts') ? 'gifts' : null,
            $webPage && $kind->hasChapters() ? 'story' : null,
            $webPage ? 'message' : null,
            'music',
            $webPage ? 'rsvp_whatsapp' : null,
            'photos',
            // Free notes only for the Exclusivo plan, the one with a design of its own
            $invitation->hasFeature(PlanFeature::CustomDesign) ? 'notes' : null,
        ];

        return array_values(array_filter($fields));
    }

    /**
     * The folder of the public disk the brief's photos go to, inside the invitation's media folder so the uploads
     * backup and purge cover it (saving the content only cleans the files directly in that folder).
     */
    public function photoDirectory(Invitation $invitation): string
    {
        return $invitation->mediaDirectory().'/brief';
    }

    /**
     * Store a photo the client picked and return its path on the public disk. It stays only if the brief sent uses it.
     *
     * @throws ValidationException when the brief's folder is full.
     */
    public function storePhoto(Invitation $invitation, UploadedFile $file): string
    {
        $directory = $this->photoDirectory($invitation);

        if (count(Storage::disk('public')->files($directory)) >= self::MAX_STORED_PHOTOS) {
            throw ValidationException::withMessages(['photo' => __('You cannot add more photos.')]);
        }

        return $file->store($directory, 'public');
    }

    /**
     * Save what the client sent, replacing what they sent before, delete the photos it no longer uses and let the
     * admins know. Photos the admin deleted while the client had the form open are left out.
     *
     * @param  array<string, mixed>  $answers
     */
    public function submit(Invitation $invitation, array $answers): void
    {
        $answers = array_filter(
            array_map(fn (mixed $value) => is_array($value) ? array_values(array_filter($value, filled(...))) : $value, $answers),
            filled(...),
        );

        if (isset($answers['photos'])) {
            $answers['photos'] = array_values(array_filter($answers['photos'], Storage::disk('public')->exists(...)));
        }

        $invitation->forceFill(['brief' => $answers, 'brief_submitted_at' => now()])->save();

        $this->deleteUnusedPhotos($invitation);

        Notification::send(
            User::query()->where('role', UserRole::Admin)->get(),
            new InvitationBriefSubmitted($invitation),
        );
    }

    /**
     * Delete the photos the client sent, once the admin no longer needs them. The other answers stay, and so do the
     * photos the client is picking in the form but has not sent yet.
     */
    public function deletePhotos(Invitation $invitation): void
    {
        $photos = $invitation->brief['photos'] ?? [];

        if ($photos === []) {
            return;
        }

        $invitation->forceFill(['brief' => Arr::except($invitation->brief, 'photos')])->save();

        Storage::disk('public')->delete($photos);
    }

    /**
     * The props of the public form: its questions, the answers sent before (or the date the admin already set) and
     * where it posts.
     *
     * @return array<string, mixed>
     */
    public function formProps(Invitation $invitation): array
    {
        return [
            'brief' => [
                'title' => $invitation->title,
                'kind' => $invitation->kind(),
                'fields' => $this->fields($invitation),
                'answers' => $this->answers($invitation) ?? array_filter([
                    'event_date' => $invitation->event_date?->toDateString(),
                    'event_time' => $invitation->event_time ? substr($invitation->event_time, 0, 5) : null,
                ]),
                'submitted_at' => $invitation->brief_submitted_at,
                'store_url' => route('brief.store', $invitation->brief_token),
                'photo_url' => route('brief.photos.store', $invitation->brief_token),
                'max_photos' => self::MAX_PHOTOS,
            ],
            'meta' => ['title' => "Datos de tu invitación — {$invitation->title}", 'robots' => 'noindex, nofollow'],
        ];
    }

    /**
     * The props of the panel page: the link to send the client and what they sent.
     *
     * @return array<string, mixed>
     */
    public function panelProps(Invitation $invitation): array
    {
        return [
            'url' => $this->url($invitation),
            'fields' => $this->fields($invitation),
            'answers' => $this->answers($invitation),
            'submitted_at' => $invitation->brief_submitted_at,
        ];
    }

    /**
     * What the client sent, with each photo's URL, or null when they have not sent anything yet.
     *
     * @return array<string, mixed>|null
     */
    private function answers(Invitation $invitation): ?array
    {
        if ($invitation->brief === null) {
            return null;
        }

        $answers = $invitation->brief;
        $answers['photos'] = array_map(
            fn (string $path) => ['path' => $path, 'url' => Invitation::mediaUrl($path)],
            $answers['photos'] ?? [],
        );

        return $answers;
    }

    private function deleteUnusedPhotos(Invitation $invitation): void
    {
        $disk = Storage::disk('public');
        $used = Arr::wrap($invitation->brief['photos'] ?? []);
        $unused = array_diff($disk->files($this->photoDirectory($invitation)), $used);

        if ($unused !== []) {
            $disk->delete($unused);
        }
    }
}
