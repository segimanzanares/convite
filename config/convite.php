<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Guest Data Retention
    |--------------------------------------------------------------------------
    |
    | Guests and RSVPs of an invitation are deleted this many days after its
    | event date by the guests:purge command, which runs daily.
    |
    */

    'guest_retention_days' => (int) env('CONVITE_GUEST_RETENTION_DAYS', 30),

    /*
    |--------------------------------------------------------------------------
    | Uploads Retention
    |--------------------------------------------------------------------------
    |
    | The photos, music and live gallery of an archived invitation are deleted
    | this many days after its event date by the invitations:purge-uploads
    | command, which runs daily.
    |
    */

    'uploads_retention_days' => (int) env('CONVITE_UPLOADS_RETENTION_DAYS', 7),

    /*
    |--------------------------------------------------------------------------
    | Open RSVP Form
    |--------------------------------------------------------------------------
    |
    | The most people (the person answering plus their companions) a single
    | answer through the open, tokenless RSVP form may confirm.
    |
    */

    'open_rsvp_max_seats' => (int) env('CONVITE_OPEN_RSVP_MAX_SEATS', 5),

    /*
    |--------------------------------------------------------------------------
    | Default Phone Country Code
    |--------------------------------------------------------------------------
    |
    | Guests' phone numbers with ten digits are taken as local and get this
    | country code when the panel opens WhatsApp to send their invitation.
    |
    */

    'default_phone_country_code' => env('CONVITE_DEFAULT_PHONE_COUNTRY_CODE', '52'),

    /*
    |--------------------------------------------------------------------------
    | Live Gallery
    |--------------------------------------------------------------------------
    |
    | The most photos the guests of one event may share in its live gallery,
    | so a link that leaks cannot fill the disk.
    |
    */

    'live_gallery_max_photos' => (int) env('CONVITE_LIVE_GALLERY_MAX_PHOTOS', 1000),

    /*
    |--------------------------------------------------------------------------
    | Seating Chart
    |--------------------------------------------------------------------------
    |
    | A guest's personalized link names their table from the start of this
    | many days before the event, once the chart is unlikely to change.
    |
    */

    'guest_table_days_before' => (int) env('CONVITE_GUEST_TABLE_DAYS_BEFORE', 7),

    /*
    |--------------------------------------------------------------------------
    | Wishes Book
    |--------------------------------------------------------------------------
    |
    | The wishes book keeps taking messages until the end of this many days
    | after the event, and takes at most this many per invitation, so a link
    | that leaks cannot flood it.
    |
    */

    'wishes_days_after_event' => (int) env('CONVITE_WISHES_DAYS_AFTER_EVENT', 7),

    'wishes_max_messages' => (int) env('CONVITE_WISHES_MAX_MESSAGES', 1000),

    /*
    |--------------------------------------------------------------------------
    | Referral Program
    |--------------------------------------------------------------------------
    |
    | Every client has a referral code to share. Whoever opens the landing
    | page with it (?ref=CODE) is offered this discount, and the code is
    | remembered in a cookie for this many days so it reaches WhatsApp even
    | if they come back later. The admin applies the discount on the order.
    |
    | Turning the program off hides it from the landing page, the invitations
    | and the panel, and new orders can no longer be referrals. The codes and
    | the referrers of past orders are kept, so turning it back on restores it.
    |
    */

    'referrals_enabled' => (bool) env('CONVITE_REFERRALS_ENABLED', true),

    'referral_discount_percent' => (int) env('CONVITE_REFERRAL_DISCOUNT_PERCENT', 10),

    'referral_cookie_days' => (int) env('CONVITE_REFERRAL_COOKIE_DAYS', 60),

    /*
    |--------------------------------------------------------------------------
    | Partners ("Aliados")
    |--------------------------------------------------------------------------
    |
    | Wedding planners, influencers and other partners share a link with
    | their code. Whoever opens it is offered the partner's discount, and the
    | code is remembered in a cookie for this many days so it reaches
    | WhatsApp even if they come back later. Only the latest link counts:
    | a partner's link replaces a client's referral code, and vice versa.
    |
    */

    'partner_cookie_days' => (int) env('CONVITE_PARTNER_COOKIE_DAYS', 60),

    /*
    |--------------------------------------------------------------------------
    | Partner Sites
    |--------------------------------------------------------------------------
    |
    | Each active reselling partner has their own site on a subdomain of this
    | domain, named after their code in lower case (e.g. anaplanner.convite.mx):
    | the landing page at their prices and the invitations they sold. Codes
    | that would take one of the reserved subdomains are refused to them.
    |
    */

    'domain' => env('CONVITE_DOMAIN', parse_url((string) env('APP_URL', 'http://localhost'), PHP_URL_HOST)),

    'reserved_subdomains' => ['www', 'admin', 'api', 'app', 'mail', 'smtp', 'ftp', 'static', 'cdn', 'assets', 'blog', 'ayuda', 'soporte', 'convite'],

    /*
    |--------------------------------------------------------------------------
    | Extras
    |--------------------------------------------------------------------------
    |
    | Features sold on top of a web invitation's plan (see
    | PlanFeature::isExtra), e.g. the wishes book for a Básico invitation.
    | These are the prices the order form suggests for each one, in MXN;
    | the admin may change them on each order. The live gallery is not here:
    | it is also sold on its own, and its plan's price is the one suggested.
    |
    */

    'extra_prices' => [
        'wishes' => (float) env('CONVITE_EXTRA_PRICE_WISHES', 300),
        'check_in' => (float) env('CONVITE_EXTRA_PRICE_CHECK_IN', 600),
        'seating' => (float) env('CONVITE_EXTRA_PRICE_SEATING', 400),
    ],

    /*
    |--------------------------------------------------------------------------
    | Video Invitations
    |--------------------------------------------------------------------------
    |
    | The videos are drawn by videos/invitation/render.py (Python with pycairo
    | and Pillow, plus ffmpeg) in the "videos" queue connection, whose worker
    | must run apart: php artisan queue:work videos --queue=videos. "python"
    | is the interpreter that has those packages, "workers" how many frames
    | it draws at once (null: one per CPU but one) and "timeout" the seconds
    | a render may take before it is marked as failed.
    |
    */

    // The largest file the admin may deliver with an order (a tribute video in MP4, printables in PDF...), in MB.
    // PHP's upload_max_filesize and post_max_size must allow it too.
    'order_file_max_mb' => (int) env('CONVITE_ORDER_FILE_MAX_MB', 500),

    'video' => [
        'python' => env('CONVITE_VIDEO_PYTHON', 'python3'),
        'workers' => env('CONVITE_VIDEO_WORKERS') ? (int) env('CONVITE_VIDEO_WORKERS') : null,
        'timeout' => (int) env('CONVITE_VIDEO_TIMEOUT', 1800),
    ],

    /*
    |--------------------------------------------------------------------------
    | Legal Pages
    |--------------------------------------------------------------------------
    |
    | Who is responsible for the service, as the terms and conditions and the
    | privacy notice name them: the name of the person or company behind
    | Convite, the email that takes privacy requests (access, correction,
    | deletion...), its address and the city whose courts settle disputes.
    | The pages leave out the address and city when they are not set.
    |
    */

    'legal' => [
        'name' => env('CONVITE_LEGAL_NAME', 'Convite'),
        'email' => env('CONVITE_LEGAL_EMAIL', env('MAIL_FROM_ADDRESS')),
        'address' => env('CONVITE_LEGAL_ADDRESS'),
        'city' => env('CONVITE_LEGAL_CITY'),
    ],

];
