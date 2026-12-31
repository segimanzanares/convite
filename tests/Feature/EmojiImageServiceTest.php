<?php

use App\Services\EmojiImageService;

/**
 * The text as the service leaves it, with [img] in the place of each image.
 */
function textWithEmojiImages(string $text): string
{
    $html = app(EmojiImageService::class)->html($text)->toHtml();

    return preg_replace('/<img class="emoji" src="data:image\/png;base64,[^"]+">/', '[img]', $html);
}

it('replaces the emojis with their images', function (string $text, string $expected) {
    expect(textWithEmojiImages($text))->toBe($expected);
})->with([
    'heart with a variation selector' => ["toda la vida. \u{2764}\u{FE0F}", 'toda la vida. [img]'],
    'heart without it' => ["\u{2764}", '[img]'],
    'emojis in a row' => ["\u{1F389}\u{2764}\u{FE0F}\u{1F389}", '[img][img][img]'],
    'skin tone' => ["\u{1F64F}\u{1F3FD}", '[img]'],
    'joined family' => ["\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}", '[img]'],
    'flag' => ["\u{1F1F2}\u{1F1FD}", '[img]'],
    'keycap' => ["1\u{FE0F}\u{20E3}", '[img]'],
    'joined emojis without an image of their own' => ["\u{1F389}\u{200D}\u{1F382}", '[img][img]'],
    'symbol without an image' => ["\u{2661}", '<span class="symbol">♡</span>'],
]);

it('leaves the rest of the text as it is, escaped', function () {
    expect(textWithEmojiImages("<b>¡Año 2027!</b> #1 & \"él\" © \u{1F389}"))
        ->toBe('&lt;b&gt;¡Año 2027!&lt;/b&gt; #1 &amp; &quot;él&quot; © [img]');
});
