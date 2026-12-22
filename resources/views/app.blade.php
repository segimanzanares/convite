@php
    // The main app also serves pages outside the panel: the landing page and
    // the door of the event (the PublicLayout pages in resources/js/app/app.tsx).
    // On the first visit they get the public meta tags, and start in light mode.
    $isOutsidePanel = str_starts_with($page['component'], 'landing/') || str_starts_with($page['component'], 'check-in/');
    // Convite, or on a partner's site the partner (read by app.tsx for the pages' titles)
    $siteName = data_get($page, 'props.site.name') ?? config('app.name');
@endphp
<!DOCTYPE html>
<html lang="{{ $isOutsidePanel ? 'es-MX' : str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ! $isOutsidePanel && ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="application-name" content="{{ $siteName }}">

        @if ($isOutsidePanel)
            @include('partials.meta')

            <meta name="theme-color" content="#2a1a2b">

            @isset ($structuredData)
                <script type="application/ld+json">{!! json_encode($structuredData, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>
            @endisset
        @else
            <meta name="robots" content="noindex, nofollow">

            {{-- Inline script to detect system dark mode preference and apply it immediately --}}
            <script>
                (function() {
                    const appearance = '{{ $appearance ?? "system" }}';

                    if (appearance === 'system') {
                        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                        if (prefersDark) {
                            document.documentElement.classList.add('dark');
                        }
                    }
                })();
            </script>
        @endif

        {{-- Inline style to set the HTML background color based on the theme in resources/js/app/app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
        <link rel="apple-touch-icon" href="{{ asset('app-icon.png') }}">

        @fonts

        @viteReactRefresh
        @vite(['resources/js/app/app.tsx', "resources/js/app/pages/{$page['component']}.tsx"])

        @unless ($isOutsidePanel)
            <x-inertia::head>
                <title>{{ $siteName }}</title>
            </x-inertia::head>
        @endunless
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
