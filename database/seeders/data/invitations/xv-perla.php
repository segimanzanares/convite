<?php

/*
| Content of the xv-perla demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The portraits come from the xv-jardin demo, the venue photos from the wedding
| demo and the music from the xv-rosas demo.
*/

$image = fn (string $file): string => "/invitations/xv-perla/images/{$file}";

return [
    'event_date' => '2027-02-13',
    'event_time' => '19:00',
    'rsvp_deadline' => '2027-01-28',
    'content' => [
        'name' => 'Renata Sofía',
        'first_name' => 'Renata',
        'age' => 15,
        'hosts' => 'Con cariño, Renata',
        'monogram' => 'RS',
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/xv-rosas/music.mp3',
        'hero_photo' => '/invitations/xv-jardin/images/portada.jpg',
        'closing_message' => 'Quince años brillan una sola vez, y quiero vivirlos rodeada de las personas que más quiero. Gracias por estar.',
        'tagline' => 'Gracias por brillar conmigo',
        'story' => [
            'eyebrow' => 'Mi historia',
            'title' => 'Quince perlas',
            'opening' => 'Queridos todos:',
            'paragraphs' => [
                'Mi abuela dice que una perla tarda años en formarse, capa tras capa. Creo que así me fueron formando ustedes durante quince años.',
                'Cada uno de ustedes es una perla en mi collar: los que me enseñaron, los que me hicieron reír y los que nunca me soltaron.',
                'Quiero que esa noche estemos todos juntos para celebrar lo que hemos construido.',
            ],
            'signature' => 'Renata',
            'photo' => '/invitations/xv-jardin/images/historia.jpg',
        ],
        'parents' => [
            'role' => 'Mis papás',
            'names' => ['Lucía Escobar Rangel', 'Jorge Medina Ponce'],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Teresa Rangel', 'Arturo Rangel']],
            ['role' => 'Padrinos de ramo', 'names' => ['Paola Ponce', 'Luis Salas']],
        ],
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Misa de acción de gracias',
                'name' => 'Parroquia de Nuestra Señora de la Paz',
                'address_lines' => ['Calle Perla 75', 'Centro, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => '/invitations/boda-clasica/images/catedral.jpg',
            ],
            [
                'icon' => '🦋',
                'tag' => 'La fiesta',
                'name' => 'Jardín Los Tulipanes',
                'address_lines' => ['Carretera Antigua km 6', 'Villa del Mar'],
                'time' => '20:30 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => '/invitations/boda-clasica/images/salon.jpeg',
            ],
        ],
        'program' => [
            ['time' => '20:30 hrs', 'icon' => '🥂', 'title' => 'Bienvenida', 'description' => 'Un brindis entre tulipanes.'],
            ['time' => '21:00 hrs', 'icon' => '🦋', 'title' => 'Mi entrada', 'description' => 'Entre mariposas y música.'],
            ['time' => '21:20 hrs', 'icon' => '💃', 'title' => 'Vals', 'description' => 'Con mi papá y mis chambelanes.'],
            ['time' => '22:00 hrs', 'icon' => '🍽️', 'title' => 'Cena', 'description' => 'Para compartir la mesa.'],
            ['time' => '23:00 hrs', 'icon' => '🎂', 'title' => 'Pastel', 'description' => 'Velas, deseos y fotos.'],
            ['time' => '23:15 hrs', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'La pista es nuestra.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => 'Mi primer jardín'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Con mi abuela'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Mis amigas'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'Clases de danza'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Verano en familia'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => 'Lista para brillar'],
        ],
        'dress_code' => [
            'type' => 'Formal',
            'description' => 'Una noche elegante: tu mejor atuendo y zapatos cómodos para bailar.',
            'men' => 'Traje oscuro',
            'women' => 'Vestido largo o de cóctel',
            'reserved_color' => [
                'name' => 'Rosa palo',
                'hex' => '#D9A0A8',
                'description' => 'es el color de la quinceañera; te pedimos evitarlo.',
            ],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'A la entrada habrá un buzón para tu sobre.',
            ],
            [
                'kind' => 'bank',
                'title' => 'Transferencia',
                'details' => [
                    ['label' => 'Banco', 'value' => 'BBVA'],
                    ['label' => 'Titular', 'value' => 'Lucía Escobar Rangel'],
                    ['label' => 'Cuenta', 'value' => '4152 3139 3456 7788'],
                ],
                'copy_value' => '4152313934567788',
            ],
        ],
    ],
];
