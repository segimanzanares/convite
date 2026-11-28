<?php

/*
| Content of the xv-rosas demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The portraits come from the xv-jardin demo and the venue photos from the wedding
| demo.
*/

$image = fn (string $file): string => "/invitations/xv-rosas/images/{$file}";

return [
    'event_date' => '2027-02-13',
    'event_time' => '19:00',
    'rsvp_deadline' => '2027-01-28',
    'content' => [
        'name' => 'Mariana Isabel',
        'first_name' => 'Mariana',
        'age' => 15,
        'hosts' => 'Con cariño, Mariana',
        'monogram' => 'MI',
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/xv-rosas/music.mp3',
        'hero_photo' => '/invitations/xv-jardin/images/portada.jpg',
        'closing_message' => 'Quince años florecen una sola vez, y quiero vivirlos rodeada de las personas que más quiero. Gracias por estar.',
        'tagline' => 'Gracias por florecer conmigo',
        'story' => [
            'eyebrow' => 'Mi historia',
            'title' => 'Quince rosas',
            'opening' => 'Queridos todos:',
            'paragraphs' => [
                'Mi abuela dice que las rosas más bonitas son las que se cuidan con paciencia. Creo que eso hicieron conmigo durante quince años.',
                'Cada uno de ustedes es una rosa en mi ramo: los que me enseñaron, los que me hicieron reír y los que nunca me soltaron.',
                'Quiero que esa noche estemos todos juntos para celebrar lo que hemos sembrado.',
            ],
            'signature' => 'Mariana',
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
                'name' => 'Templo de Santa Rosa',
                'address_lines' => ['Calle Rosales 75', 'Centro, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => '/invitations/boda-clasica/images/catedral.jpg',
            ],
            [
                'icon' => '🌹',
                'tag' => 'La fiesta',
                'name' => 'Hacienda La Rosaleda',
                'address_lines' => ['Carretera Antigua km 6', 'Villa del Mar'],
                'time' => '20:30 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => '/invitations/boda-clasica/images/salon.jpeg',
            ],
        ],
        'program' => [
            ['time' => '20:30 hrs', 'icon' => '🥂', 'title' => 'Bienvenida', 'description' => 'Un brindis en el jardín de rosas.'],
            ['time' => '21:00 hrs', 'icon' => '🌹', 'title' => 'Mi entrada', 'description' => 'Entre pétalos y música.'],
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
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => 'Lista para florecer'],
        ],
        'dress_code' => [
            'type' => 'Formal',
            'description' => 'Una noche elegante: tu mejor atuendo y zapatos cómodos para bailar.',
            'men' => 'Traje oscuro',
            'women' => 'Vestido largo o de cóctel',
            'reserved_color' => [
                'name' => 'Rojo',
                'hex' => '#B3263E',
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
