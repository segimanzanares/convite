<?php

/*
| Content of the xv-paris demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The portraits come from the xv-jardin demo and the venue photos from the wedding
| demo.
*/

$image = fn (string $file): string => "/invitations/xv-paris/images/{$file}";

return [
    'event_date' => '2027-08-14',
    'event_time' => '19:00',
    'rsvp_deadline' => '2027-07-30',
    'content' => [
        'name' => 'Camila Renata',
        'first_name' => 'Camila',
        'age' => 15,
        'hosts' => 'Con cariño, Camila',
        'monogram' => 'CR',
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/xv-paris/music.mp3',
        'hero_photo' => '/invitations/xv-jardin/images/portada.jpg',
        'closing_message' => 'Quince años se celebran una sola vez, y quiero que esta noche sea tan mágica como París. Gracias por acompañarme.',
        'tagline' => 'Merci por celebrar conmigo',
        'story' => [
            'eyebrow' => 'Ma petite histoire',
            'title' => 'Mi sueño en París',
            'opening' => 'Bonjour!',
            'paragraphs' => [
                'Desde niña soñé con París: las luces de la torre, los cafés con toldos de rayas y los macarons de todos los colores.',
                'Para mis quince quise traer un poquito de esa magia y compartirla con las personas que más quiero.',
                'Prepara tu mejor outfit, porque esta noche nos vamos de viaje sin salir de casa.',
            ],
            'signature' => 'Camila',
            'photo' => '/invitations/xv-jardin/images/historia.jpg',
        ],
        'parents' => [
            'role' => 'Mis papás',
            'names' => ['Daniela Torres Aguilar', 'Sergio Navarro Ibarra'],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Silvia Aguilar', 'Roberto Aguilar']],
            ['role' => 'Padrinos de pastel', 'names' => ['Ana Ibarra', 'Héctor Paz']],
        ],
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Misa de acción de gracias',
                'name' => 'Parroquia de Nuestra Señora',
                'address_lines' => ['Av. Central 210', 'Centro, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => '/invitations/boda-clasica/images/catedral.jpg',
            ],
            [
                'icon' => '🗼',
                'tag' => 'La fiesta',
                'name' => 'Salón Le Petit Paris',
                'address_lines' => ['Bulevar Monmartre 15', 'Col. Francesa, Villa del Mar'],
                'time' => '20:30 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => '/invitations/boda-clasica/images/salon.jpeg',
            ],
        ],
        'program' => [
            ['time' => '20:30 hrs', 'icon' => '🥂', 'title' => 'Bienvenue', 'description' => 'Un brindis en el café de la fiesta.'],
            ['time' => '21:00 hrs', 'icon' => '✨', 'title' => 'Mi entrada', 'description' => 'Las luces de la torre se encienden.'],
            ['time' => '21:20 hrs', 'icon' => '💃', 'title' => 'Vals', 'description' => 'Con mi papá y mis chambelanes.'],
            ['time' => '22:00 hrs', 'icon' => '🥐', 'title' => 'Cena', 'description' => 'Un menú con sabor francés.'],
            ['time' => '23:00 hrs', 'icon' => '🎂', 'title' => 'Pastel y macarons', 'description' => 'Velas, deseos y la mesa de postres.'],
            ['time' => '23:15 hrs', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'La pista es de todos.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => 'Mi primer viaje'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Con mis papás'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Mis amigas'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'Clases de francés'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Tarde de macarons'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => 'Lista para París'],
        ],
        'dress_code' => [
            'type' => 'Formal',
            'description' => 'Elegante como una noche en París, y con zapatos cómodos para bailar.',
            'men' => 'Traje oscuro',
            'women' => 'Vestido de cóctel o largo',
            'reserved_color' => [
                'name' => 'Rosa',
                'hex' => '#E58FB0',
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
                    ['label' => 'Titular', 'value' => 'Daniela Torres Aguilar'],
                    ['label' => 'Cuenta', 'value' => '4152 3139 4567 8899'],
                ],
                'copy_value' => '4152313945678899',
            ],
        ],
    ],
];
