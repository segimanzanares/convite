<?php

/*
| Content of the botanical wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-05-15',
    'event_time' => '17:00',
    'rsvp_deadline' => '2027-04-24',
    'content' => [
        'names' => ['Renata', 'Emiliano'],
        'families' => 'Familia Garza Robles & Familia Treviño Ortiz',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Mónica Robles de Garza', 'Héctor Garza Leal']],
            ['role' => 'Padres del novio', 'names' => ['Leticia Ortiz de Treviño', 'Arturo Treviño Salas']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Claudia y Javier Benavides']],
            ['role' => 'Padrinos de anillos', 'names' => ['Fernanda y Luis Elizondo']],
            ['role' => 'Padrinos de lazo', 'names' => ['Paty y Gerardo Cantú']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-botanica/music.mp3',
        'cover' => $image('02.jpeg'),
        'message' => 'Nos conocimos en un vivero buscando la misma planta, y desde entonces no hemos dejado de cuidar lo que sembramos juntos. Este año florece lo más bonito: queremos casarnos rodeados de verde y de la gente que más queremos.',
        'closing_message' => 'Gracias por ser parte del jardín que nos vio crecer. Te esperamos para celebrar entre flores.',
        'tagline' => 'Con cariño, Renata y Emiliano',
        'venues' => [
            [
                'icon' => '🌿',
                'tag' => 'Ceremonia religiosa',
                'name' => 'Capilla del Jardín Botánico',
                'address_lines' => ['Av. de los Fresnos 210', 'Col. Arboledas, Villa del Mar'],
                'time' => '17:00 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '🌸',
                'tag' => 'Recepción',
                'name' => 'Invernadero La Magnolia',
                'address_lines' => ['Camino Real 88', 'Col. El Vergel, Villa del Mar'],
                'time' => '19:00 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '17:00', 'icon' => '💍', 'title' => 'Ceremonia', 'description' => 'Entre árboles y flores, nos damos el «sí».'],
            ['time' => '18:15', 'icon' => '🥂', 'title' => 'Cóctel en el jardín', 'description' => 'Limonada de lavanda y botanas entre los rosales.'],
            ['time' => '19:30', 'icon' => '🍽️', 'title' => 'Cena', 'description' => 'Una mesa larga bajo las luces del invernadero.'],
            ['time' => '21:00', 'icon' => '💃', 'title' => 'Primer baile', 'description' => 'Y después, la pista es de todos.'],
            ['time' => '00:00', 'icon' => '🌙', 'title' => 'Tornaboda', 'description' => 'Tacos y café para cerrar con fuerza.'],
        ],
        'gallery' => [
            ['image' => $image('01.jpeg'), 'alt' => 'Renata y Emiliano, foto 1', 'caption' => 'Donde todo germinó'],
            ['image' => $image('03.jpeg'), 'alt' => 'Renata y Emiliano, foto 2', 'caption' => 'Nuestro primer jardín'],
            ['image' => $image('04.jpeg'), 'alt' => 'Renata y Emiliano, foto 3', 'caption' => 'Domingos de vivero'],
            ['image' => $image('06.jpeg'), 'alt' => 'Renata y Emiliano, foto 4', 'caption' => 'El día del anillo'],
            ['image' => $image('07.jpeg'), 'alt' => 'Renata y Emiliano, foto 5', 'caption' => 'Raíces compartidas'],
            ['image' => $image('08.jpeg'), 'alt' => 'Renata y Emiliano, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Formal de jardín',
            'description' => 'Celebraremos al aire libre, sobre el pasto: elige telas frescas y zapatos de tacón ancho o cómodos.',
            'men' => 'Traje claro, sin corbata obligatoria',
            'women' => 'Vestido midi o largo, estampados bienvenidos',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'y sus variantes (marfil, crema) quedan para la novia.',
            ],
        ],
        'swatches' => [
            ['hex' => '#7C9A7E', 'label' => 'Salvia'],
            ['hex' => '#B5603C', 'label' => 'Terracota'],
            ['hex' => '#E8C9A9', 'label' => 'Durazno'],
            ['hex' => '#C9B37E', 'label' => 'Mostaza suave'],
            ['hex' => '#5E6E58', 'label' => 'Olivo'],
            ['hex' => '#D9C4D0', 'label' => 'Lila'],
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
                    ['label' => 'Titular', 'value' => 'Renata Garza Robles'],
                    ['label' => 'CLABE', 'value' => '012 180 001234567891'],
                ],
                'copy_value' => '012180001234567891',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Elegimos algunas cosas para nuestra nueva casa.',
                'details' => [['label' => 'Número de evento', 'value' => '51234571']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
