<?php

/*
| Content of the xv-cristal demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The portraits come from the xv-jardin demo and the venue photos from the wedding
| demo.
*/

$image = fn (string $file): string => "/invitations/xv-cristal/images/{$file}";

return [
    'event_date' => '2027-12-11',
    'event_time' => '19:30',
    'rsvp_deadline' => '2027-11-25',
    'content' => [
        'name' => 'Ana Paula',
        'first_name' => 'Ana Paula',
        'age' => 15,
        'hosts' => 'Con cariño, Ana Paula',
        'monogram' => 'AP',
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/xv-cristal/music.mp3',
        'hero_photo' => '/invitations/xv-jardin/images/portada.jpg',
        'closing_message' => 'Quince años brillan una sola vez, y quiero que brillen contigo. Gracias por acompañarme en esta noche tan especial.',
        'tagline' => 'Gracias por brillar conmigo',
        'story' => [
            'eyebrow' => 'Mi historia',
            'title' => 'Una noche para brillar',
            'opening' => 'Hola, qué gusto que estés aquí.',
            'paragraphs' => [
                'Siempre me han encantado las noches de invierno: las luces, el frío que se quita con un abrazo y las cenas largas con la familia.',
                'Por eso quise que mis quince se parecieran a eso: una noche brillante, elegante y llena de las personas que más quiero.',
                'Ven a brindar conmigo; sin ti no brillaría igual.',
            ],
            'signature' => 'Ana Paula',
            'photo' => '/invitations/xv-jardin/images/historia.jpg',
        ],
        'parents' => [
            'role' => 'Mis papás',
            'names' => ['Gabriela Treviño Garza', 'Ricardo Cantú Leal'],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Lorena Garza', 'Mauricio Garza']],
            ['role' => 'Padrinos de corona', 'names' => ['Elena Leal', 'Hugo Salinas']],
            ['role' => 'Padrinos de última muñeca', 'names' => ['Karla Cantú', 'Pablo Ortiz']],
        ],
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Misa de acción de gracias',
                'name' => 'Catedral de la Asunción',
                'address_lines' => ['Plaza Principal s/n', 'Centro, Villa del Mar'],
                'time' => '19:30 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => '/invitations/boda-clasica/images/catedral.jpg',
            ],
            [
                'icon' => '❄️',
                'tag' => 'La recepción',
                'name' => 'Salón Cristal',
                'address_lines' => ['Av. Las Nieves 800', 'Col. Alpina, Villa del Mar'],
                'time' => '21:00 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => '/invitations/boda-clasica/images/salon.jpeg',
            ],
        ],
        'program' => [
            ['time' => '21:00 hrs', 'icon' => '🥂', 'title' => 'Bienvenida', 'description' => 'Un brindis bajo el candelabro.'],
            ['time' => '21:30 hrs', 'icon' => '✨', 'title' => 'Mi entrada', 'description' => 'Se apagan las luces y empieza la magia.'],
            ['time' => '21:45 hrs', 'icon' => '💃', 'title' => 'Vals', 'description' => 'Con mi papá y mis chambelanes.'],
            ['time' => '22:15 hrs', 'icon' => '🍽️', 'title' => 'Cena de gala', 'description' => 'Tres tiempos y un brindis.'],
            ['time' => '23:15 hrs', 'icon' => '🎂', 'title' => 'Pastel', 'description' => 'Velas, deseos y fotos.'],
            ['time' => '23:30 hrs', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'Hasta que se apague el candelabro.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => 'Mi primera Navidad'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Con mi hermana'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Viaje a la nieve'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'Recital de piano'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Mis mejores amigas'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => 'Lista para brillar'],
        ],
        'dress_code' => [
            'type' => 'Etiqueta',
            'description' => 'Tonos fríos, plateados y brillos discretos; y zapatos cómodos para bailar.',
            'men' => 'Traje oscuro o smoking',
            'women' => 'Vestido largo',
            'reserved_color' => [
                'name' => 'Azul hielo',
                'hex' => '#9CC7E8',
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
                    ['label' => 'Titular', 'value' => 'Gabriela Treviño Garza'],
                    ['label' => 'Cuenta', 'value' => '4152 3139 2345 6677'],
                ],
                'copy_value' => '4152313923456677',
            ],
        ],
    ],
];
