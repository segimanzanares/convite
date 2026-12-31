<?php

namespace App\Services;

use Illuminate\Support\HtmlString;
use ZipArchive;

/**
 * Turns the emojis of a text into images, for the PDFs: dompdf draws each text with a single font and supports no
 * color ones, so an emoji would come out as an empty box. The images are Google's Noto Emoji (Apache License 2.0),
 * 64 px PNGs in resources/emoji/noto-emoji.zip, named by their code points without the variation selector (FE0F).
 */
class EmojiImageService
{
    /** A symbol that may be an emoji, with its variation selector, skin tone or the tags of a regional flag. */
    private const string SYMBOL = '[\x{203C}\x{2049}\x{2139}\x{2190}-\x{2BFF}\x{3030}\x{303D}\x{3297}\x{3299}\x{1F000}-\x{1FAFF}]\x{FE0F}?[\x{1F3FB}-\x{1F3FF}]?[\x{E0020}-\x{E007F}]*';

    /** A flag, a keycap or a symbol, alone or joined to others (a family, a profession...). */
    private const string PATTERN = '/[\x{1F1E6}-\x{1F1FF}]{2}|[0-9#*]\x{FE0F}?\x{20E3}|'.self::SYMBOL.'(?:\x{200D}'.self::SYMBOL.')*/u';

    private ?ZipArchive $images = null;

    /** @var array<string, string|null> */
    private array $tags = [];

    /**
     * The text escaped as HTML, with an `<img class="emoji">` in the place of each emoji.
     */
    public function html(string $text): HtmlString
    {
        $html = preg_replace_callback(
            self::PATTERN,
            fn (array $match): string => $this->tag($match[0]) ?? $this->separateTags($match[0]),
            e($text),
        );

        // The selectors left ask for the emoji or the text look of a character the font draws
        return new HtmlString(preg_replace('/[\x{FE0E}\x{FE0F}]/u', '', $html));
    }

    /**
     * The images of the emojis joined in a sequence that has none of its own. A symbol without an image (♡)
     * stays as text, marked so the page can give it a font that draws it.
     */
    private function separateTags(string $sequence): string
    {
        return collect(mb_str_split($sequence))
            ->reject(fn (string $character): bool => $character === "\u{200D}")
            ->map(fn (string $character): string => $this->tag($character) ?? "<span class=\"symbol\">{$character}</span>")
            ->implode('');
    }

    private function tag(string $emoji): ?string
    {
        $name = collect(mb_str_split($emoji))
            ->reject(fn (string $character): bool => $character === "\u{FE0F}")
            ->map(fn (string $character): string => dechex(mb_ord($character)))
            ->implode('-');

        if (! array_key_exists($name, $this->tags)) {
            $image = $this->images()->getFromName("{$name}.png");
            $this->tags[$name] = $image === false
                ? null
                : '<img class="emoji" src="data:image/png;base64,'.base64_encode($image).'">';
        }

        return $this->tags[$name];
    }

    private function images(): ZipArchive
    {
        if ($this->images === null) {
            $this->images = new ZipArchive;
            $this->images->open(resource_path('emoji/noto-emoji.zip'), ZipArchive::RDONLY);
        }

        return $this->images;
    }
}
