<?php

namespace App\Services;

use App\Models\Partner;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\PngEncoder;
use Intervention\Image\Exceptions\ImageException;
use Intervention\Image\ImageManager;

/**
 * The logo a reseller's site shows instead of Convite's (the panel, the landing page, the invitations' credit, the
 * emails). It is re-encoded as a PNG, which keeps its transparency and drops its metadata, scaled down to fit
 * MAX_WIDTH x MAX_HEIGHT, under partners/{id}/ on the public disk. Each upload gets a new name, so no one sees the
 * old one cached.
 */
class PartnerLogoService
{
    public const int MAX_WIDTH = 800;

    public const int MAX_HEIGHT = 400;

    /**
     * Replace the partner's logo with the uploaded image.
     *
     * @throws ValidationException when the file is not an image the server can read.
     */
    public function store(Partner $partner, UploadedFile $file): void
    {
        try {
            $image = (new ImageManager(Driver::class))->decodePath($file->getRealPath());
        } catch (ImageException) {
            throw ValidationException::withMessages(['logo' => __('The image could not be read. Try another file.')]);
        }

        $path = "partners/{$partner->id}/logo-".Str::lower(Str::random(8)).'.png';
        $logo = $image->scaleDown(self::MAX_WIDTH, self::MAX_HEIGHT)->encode(new PngEncoder);

        Storage::disk('public')->put($path, $logo->toString());

        $this->delete($partner);
        $partner->forceFill(['logo_path' => $path])->save();
    }

    /**
     * Remove the partner's logo, if they have one: their site then shows their name.
     */
    public function delete(Partner $partner): void
    {
        if ($partner->logo_path === null) {
            return;
        }

        Storage::disk('public')->delete($partner->logo_path);
        $partner->forceFill(['logo_path' => null])->save();
    }
}
