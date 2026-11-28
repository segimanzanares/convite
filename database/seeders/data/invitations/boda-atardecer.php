<?php

/*
| Content of the sunset wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-10-09',
    'event_time' => '17:30',
    'rsvp_deadline' => '2027-09-18',
    'content' => [
        'names' => ['Sofía', 'Martín'],
        'families' => 'Familia Duarte Leal & Familia Rosas Beltrán',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Gabriela Leal de Duarte', 'Ramón Duarte Vega']],
            ['role' => 'Padres del novio', 'names' => ['Adriana Beltrán de Rosas', 'Óscar Rosas Medina']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Elena y Tomás Arriaga']],
            ['role' => 'Padrinos de anillos', 'names' => ['Ivonne y Raúl Montoya']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-atardecer/music.mp3',
        'cover' => $image('10.jpeg'),
        'message' => 'Nos enamoramos viendo atardeceres desde la azotea, con un café en la mano y planes que no cabían en el cielo. Ahora queremos ver el más bonito de todos a tu lado, el día en que nos digamos que sí.',
        'closing_message' => 'Y cuando se ponga el sol, que empiece la fiesta. Gracias por acompañarnos hasta que salgan las estrellas.',
        'tagline' => 'Con cariño, Sofía y Martín',
        'venues' => [
            [
                'icon' => '🌅',
                'tag' => 'Ceremonia al aire libre',
                'name' => 'Mirador de la Hacienda Las Dunas',
                'address_lines' => ['Camino a Las Dunas s/n', 'San Gabriel, Villa del Mar'],
                'time' => '17:30 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '🌙',
                'tag' => 'Cena y fiesta',
                'name' => 'Terraza El Ocaso',
                'address_lines' => ['Blvd. del Lago 300', 'Col. La Ribera, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '17:30', 'icon' => '💍', 'title' => 'Ceremonia en la hora dorada', 'description' => 'Nos damos el «sí» mientras el sol baja.'],
            ['time' => '18:30', 'icon' => '📸', 'title' => 'Fotos al atardecer', 'description' => 'Aprovechamos la mejor luz del día.'],
            ['time' => '19:00', 'icon' => '🥂', 'title' => 'Brindis', 'description' => 'Mezcal, vino y un brindis por el amor.'],
            ['time' => '20:00', 'icon' => '🍷', 'title' => 'Cena bajo las estrellas', 'description' => 'Una mesa larga, velas y buena compañía.'],
            ['time' => '21:30', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'La noche es joven y la pista, nuestra.'],
        ],
        'gallery' => [
            ['image' => $image('08.jpeg'), 'alt' => 'Sofía y Martín, foto 1', 'caption' => 'El primer atardecer'],
            ['image' => $image('03.jpeg'), 'alt' => 'Sofía y Martín, foto 2', 'caption' => 'Viaje al desierto'],
            ['image' => $image('07.jpeg'), 'alt' => 'Sofía y Martín, foto 3', 'caption' => 'Domingos de azotea'],
            ['image' => $image('06.jpeg'), 'alt' => 'Sofía y Martín, foto 4', 'caption' => 'El día que dijo que sí'],
            ['image' => $image('04.jpeg'), 'alt' => 'Sofía y Martín, foto 5', 'caption' => 'Risas de siempre'],
            ['image' => $image('01.jpeg'), 'alt' => 'Sofía y Martín, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Cóctel',
            'description' => 'Al aire libre y con brisa de tarde: telas que se muevan y tonos cálidos.',
            'men' => 'Traje en tonos tierra o claros',
            'women' => 'Vestido de cóctel o largo y fluido',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'y sus variantes quedan para la novia.',
            ],
        ],
        'swatches' => [
            ['hex' => '#C9714F', 'label' => 'Terracota'],
            ['hex' => '#E3A587', 'label' => 'Durazno'],
            ['hex' => '#D7A6A1', 'label' => 'Rosa palo'],
            ['hex' => '#E8C275', 'label' => 'Mostaza'],
            ['hex' => '#8A6A5A', 'label' => 'Cacao'],
            ['hex' => '#5B3A4A', 'label' => 'Ciruela'],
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
                    ['label' => 'Titular', 'value' => 'Sofía Duarte Leal'],
                    ['label' => 'CLABE', 'value' => '012 180 001234567891'],
                ],
                'copy_value' => '012180001234567891',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Elegimos algunas cosas para nuestra nueva casa.',
                'details' => [['label' => 'Número de evento', 'value' => '51234573']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
