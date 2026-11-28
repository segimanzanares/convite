<?php

/*
| Content of the xv-mariposas demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The portraits come from the xv-jardin demo and the venue photos from the wedding
| demo.
*/

$image = fn (string $file): string => "/invitations/xv-mariposas/images/{$file}";

return [
    'event_date' => '2027-05-22',
    'event_time' => '19:00',
    'rsvp_deadline' => '2027-05-05',
    'content' => [
        'name' => 'Valeria Sofía',
        'first_name' => 'Valeria',
        'age' => 15,
        'hosts' => 'Con cariño, Valeria',
        'monogram' => 'VS',
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/xv-mariposas/music.mp3',
        'hero_photo' => '/invitations/xv-jardin/images/portada.jpg',
        'closing_message' => 'Quince años se viven una sola vez y quiero volar alto rodeada de las personas que más quiero. Gracias por estar.',
        'tagline' => 'Gracias por volar conmigo',
        'story' => [
            'eyebrow' => 'Mi historia',
            'title' => 'Como una mariposa',
            'opening' => 'Querida familia, queridos amigos:',
            'paragraphs' => [
                'Dicen que las mariposas necesitan tiempo, paciencia y mucho cariño antes de estrenar sus alas. Yo tuve todo eso gracias a ustedes.',
                'Cumplir quince es mi primer vuelo de verdad: un poco de nervios, muchas ganas y la certeza de que no vuelo sola.',
                'Me encantaría que estuvieras conmigo esa noche para celebrar todo lo que soy y todo lo que viene.',
            ],
            'signature' => 'Valeria',
            'photo' => '/invitations/xv-jardin/images/historia.jpg',
        ],
        'parents' => [
            'role' => 'Mis papás',
            'names' => ['Fernanda Ruiz Montes', 'Alejandro Vega Soto'],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Mónica Ruiz', 'Javier Ruiz']],
            ['role' => 'Padrinos de anillo', 'names' => ['Patricia Soto', 'Andrés Lara']],
        ],
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Misa de acción de gracias',
                'name' => 'Parroquia de San José',
                'address_lines' => ['Calle Jardín 120', 'Centro, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => '/invitations/boda-clasica/images/catedral.jpg',
            ],
            [
                'icon' => '🦋',
                'tag' => 'La fiesta',
                'name' => 'Jardín Las Mariposas',
                'address_lines' => ['Camino Real 450', 'Col. Primavera, Villa del Mar'],
                'time' => '20:30 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => '/invitations/boda-clasica/images/salon.jpeg',
            ],
        ],
        'program' => [
            ['time' => '20:30 hrs', 'icon' => '🥂', 'title' => 'Bienvenida', 'description' => 'Un brindis entre flores y luces.'],
            ['time' => '21:00 hrs', 'icon' => '🦋', 'title' => 'Mi entrada', 'description' => 'El momento en que estreno mis alas.'],
            ['time' => '21:20 hrs', 'icon' => '💃', 'title' => 'Vals', 'description' => 'Con mi papá, mis chambelanes y mi familia.'],
            ['time' => '22:00 hrs', 'icon' => '🍽️', 'title' => 'Cena', 'description' => 'Para recargar energía.'],
            ['time' => '23:00 hrs', 'icon' => '🎂', 'title' => 'Pastel', 'description' => 'Velas, deseos y fotos con todos.'],
            ['time' => '23:15 hrs', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'La pista es de todos hasta el final.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => 'Mi primer cumpleaños'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Con mis papás'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Mis amigas de siempre'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'Clases de ballet'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Vacaciones en la playa'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => 'Lista para volar'],
        ],
        'dress_code' => [
            'type' => 'Formal',
            'description' => 'Ven tan bonito como una tarde de primavera, y con zapatos cómodos para bailar.',
            'men' => 'Traje o guayabera formal',
            'women' => 'Vestido largo o de cóctel',
            'reserved_color' => [
                'name' => 'Lila',
                'hex' => '#B48AD6',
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
                    ['label' => 'Titular', 'value' => 'Fernanda Ruiz Montes'],
                    ['label' => 'Cuenta', 'value' => '4152 3139 1234 5566'],
                ],
                'copy_value' => '4152313912345566',
            ],
        ],
    ],
];
