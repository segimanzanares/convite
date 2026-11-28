<?php

/*
| Content of the art deco wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-12-04',
    'event_time' => '19:00',
    'rsvp_deadline' => '2027-11-13',
    'content' => [
        'names' => ['Isabel', 'Gonzalo'],
        'families' => 'Familia Villaseñor Paz & Familia Herrán Lozano',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Mercedes Paz de Villaseñor', 'Alberto Villaseñor Ruiz']],
            ['role' => 'Padres del novio', 'names' => ['Victoria Lozano de Herrán', 'Joaquín Herrán Arce']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Daniela y Andrés Ugarte']],
            ['role' => 'Padrinos de anillos', 'names' => ['Mía y Gael Santibáñez']],
            ['role' => 'Padrinos de lazo', 'names' => ['Regina y Bruno Castañeda']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-deco/music.mp3',
        'cover' => $image('05.jpeg'),
        'message' => 'Nuestra historia empezó con un baile que ninguno quería terminar. Hoy queremos celebrar que lo seguiremos bailando toda la vida, en una noche de gala con la gente que más queremos.',
        'closing_message' => 'Gracias por ser parte de nuestra historia. Guarda energía: esta noche se baila hasta que se apaguen las luces.',
        'tagline' => 'Con amor, Isabel y Gonzalo',
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Ceremonia religiosa',
                'name' => 'Templo de San Felipe',
                'address_lines' => ['Calle Hidalgo 45', 'Centro Histórico, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '🥂',
                'tag' => 'Recepción',
                'name' => 'Gran Salón Imperial',
                'address_lines' => ['Av. Reforma 1020', 'Col. Juárez, Villa del Mar'],
                'time' => '20:30 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '19:00', 'icon' => '💍', 'title' => 'Ceremonia', 'description' => 'Nos damos el «sí» ante Dios y ante ustedes.'],
            ['time' => '20:30', 'icon' => '🥂', 'title' => 'Cóctel de bienvenida', 'description' => 'Champaña y jazz en vivo en el vestíbulo.'],
            ['time' => '21:30', 'icon' => '🍽️', 'title' => 'Cena de gala', 'description' => 'Tres tiempos y un brindis por el amor.'],
            ['time' => '22:30', 'icon' => '💃', 'title' => 'Vals y primer baile', 'description' => 'Y después, que la orquesta no pare.'],
            ['time' => '01:00', 'icon' => '✨', 'title' => 'Último brindis', 'description' => 'Chilaquiles y café para cerrar la noche.'],
        ],
        'gallery' => [
            ['image' => $image('09.jpeg'), 'alt' => 'Isabel y Gonzalo, foto 1', 'caption' => 'El primer baile'],
            ['image' => $image('03.jpeg'), 'alt' => 'Isabel y Gonzalo, foto 2', 'caption' => 'Noche en la ciudad'],
            ['image' => $image('06.jpeg'), 'alt' => 'Isabel y Gonzalo, foto 3', 'caption' => 'Brindis de aniversario'],
            ['image' => $image('08.jpeg'), 'alt' => 'Isabel y Gonzalo, foto 4', 'caption' => 'La pregunta'],
            ['image' => $image('04.jpeg'), 'alt' => 'Isabel y Gonzalo, foto 5', 'caption' => 'Siempre juntos'],
            ['image' => $image('10.jpeg'), 'alt' => 'Isabel y Gonzalo, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Etiqueta rigurosa',
            'description' => 'Una noche de gala para lucir tu mejor atuendo: brillos, terciopelo y zapatos listos para bailar.',
            'men' => 'Smoking negro',
            'women' => 'Vestido largo de noche',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'y sus variantes (marfil, champaña) quedan para la novia.',
            ],
        ],
        'swatches' => [
            ['hex' => '#0F3B33', 'label' => 'Esmeralda'],
            ['hex' => '#1B1B1B', 'label' => 'Negro'],
            ['hex' => '#7A1F2B', 'label' => 'Borgoña'],
            ['hex' => '#1F2A4D', 'label' => 'Azul medianoche'],
            ['hex' => '#C9A55C', 'label' => 'Oro viejo'],
            ['hex' => '#8C8C8C', 'label' => 'Plata'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá una caja a la entrada de la recepción para tus buenos deseos.',
            ],
            [
                'kind' => 'bank',
                'title' => 'Transferencia',
                'description' => 'Para nuestra luna de miel, si prefieres hacerlo desde casa.',
                'details' => [
                    ['label' => 'Banco', 'value' => 'Banco Ejemplo'],
                    ['label' => 'Titular', 'value' => 'Isabel Villaseñor Paz'],
                    ['label' => 'CLABE', 'value' => '012 180 001234567891'],
                ],
                'copy_value' => '012180001234567891',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Elegimos algunas cosas para nuestra nueva casa.',
                'details' => [['label' => 'Número de evento', 'value' => '51234574']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
