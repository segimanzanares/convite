<?php

namespace App\Http\Requests\Brief;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

/**
 * A photo the client picks in the brief's form. The page scales photos down before sending them, so the size limit
 * only matters when the browser could not (the original is sent then).
 */
class StoreBriefPhotoRequest extends FormRequest
{
    private const int MAX_KILOBYTES = 20 * 1024;

    /**
     * The link's token already identified the invitation.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'photo' => ['required', File::types(['jpg', 'jpeg', 'png', 'webp'])->max(self::MAX_KILOBYTES)],
        ];
    }
}
