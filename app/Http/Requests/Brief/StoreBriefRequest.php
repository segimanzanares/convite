<?php

namespace App\Http\Requests\Brief;

use App\Enums\InvitationKind;
use App\Models\Invitation;
use App\Services\InvitationBriefService;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The brief a client sends from its link: free text for each question the invitation's form asks (see
 * InvitationBriefService::fields), where only who fills it in and the names are required.
 */
class StoreBriefRequest extends FormRequest
{
    private const int MAX_TEXT = 3000;

    /**
     * The link's token already identified the invitation.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request. Only the questions the form asks are kept.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $brief = app(InvitationBriefService::class);
        $invitation = $this->invitation();
        $text = ['nullable', 'string', 'max:'.self::MAX_TEXT];

        $rules = [
            'contact_name' => ['required', 'string', 'max:100'],
            'contact_phone' => ['nullable', 'string', 'max:20', 'regex:/^\+?[\d\s()-]+$/'],
            'names' => ['required', 'array', 'min:1', 'max:2'],
            'names.0' => ['required', 'string', 'max:100'],
            // A couple names both; the parents-to-be of a gender reveal or a baby shower, one or two
            'names.1' => [$invitation->kind() === InvitationKind::Wedding ? 'required' : 'nullable', 'string', 'max:100'],
            'celebrant' => ['required', 'string', 'max:255'],
            'age' => ['nullable', 'integer', 'between:1,150'],
            'event_date' => ['nullable', 'date'],
            'event_time' => ['nullable', 'date_format:H:i'],
            'due_label' => ['nullable', 'string', 'max:100'],
            'baby_name' => ['nullable', 'string', 'max:255'],
            'rsvp_whatsapp' => ['nullable', 'string', 'max:20', 'regex:/^\+?[\d\s()-]+$/'],
            'music' => ['nullable', 'string', 'max:500'],
            'photos' => ['nullable', 'array', 'max:'.InvitationBriefService::MAX_PHOTOS],
            'photos.*' => ['required', 'string', 'max:255', $this->photoPathRule($brief->photoDirectory($invitation))],
        ];

        foreach (['parents', 'godparents', 'grandparents', 'hosts', 'venues', 'program', 'dress_code', 'gifts', 'story', 'message', 'notes'] as $field) {
            $rules[$field] = $text;
        }

        $fields = $brief->fields($invitation);

        return array_filter(
            $rules,
            fn (string $key) => in_array(explode('.', $key)[0], $fields, true),
            ARRAY_FILTER_USE_KEY,
        );
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'contact_name' => 'tu nombre',
            'contact_phone' => 'tu teléfono',
            'names.0' => 'el primer nombre',
            'names.1' => 'el segundo nombre',
            'celebrant' => 'el nombre',
            'age' => 'la edad',
            'event_date' => 'la fecha',
            'event_time' => 'la hora',
            'rsvp_whatsapp' => 'el número para confirmaciones',
        ];
    }

    public function invitation(): Invitation
    {
        return $this->route('invitation');
    }

    /**
     * A photo must be one uploaded from this brief's form.
     */
    private function photoPathRule(string $directory): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($directory): void {
            if (! is_string($value) || ! str_starts_with($value, $directory.'/') || str_contains($value, '..')) {
                $fail(__('The file does not belong to this invitation.'));
            }
        };
    }
}
