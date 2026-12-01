<?php

/*
| Content of the beach wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The couple's photos are shared with the classic wedding demo; the venues'
| are its own.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-04-17',
    'event_time' => '16:30',
    'rsvp_deadline' => '2027-03-20',
    'content' => [
        'names' => ['Ximena', 'Rodrigo'],
        'families' => 'Familia Arellano Cruz & Familia Bravo Esquivel',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Lourdes Cruz de Arellano', 'Mario Arellano Pineda']],
            ['role' => 'Padres del novio', 'names' => ['Patricia Esquivel de Bravo', 'Gerardo Bravo Lima']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Karla y Esteban Murillo']],
            ['role' => 'Padrinos de anillos', 'names' => ['Andrea y Samuel Ochoa']],
            ['role' => 'Padrinos de lazo', 'names' => ['Valeria y Hugo Carranza']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-playa/music.mp3',
        'cover' => $image('04.jpeg'),
        'message' => 'Nos conocimos con arena en los pies y sal en el pelo, y desde entonces cada ola nos ha traído de vuelta al mismo lugar: el uno al otro. Queremos decirnos que sí frente al mar, con la gente que más queremos como testigo.',
        'closing_message' => 'Gracias por venir hasta la orilla del mar a celebrar con nosotros. Que la fiesta dure hasta que salga la luna.',
        'tagline' => 'Con amor y arena en los pies, Ximena y Rodrigo',
        'venues' => [
            [
                'icon' => '🌊',
                'tag' => 'Ceremonia en la arena',
                'name' => 'Playa Las Palmas',
                'address_lines' => ['Club de playa Las Palmas, acceso 3', 'Puerto Escondido, Oaxaca'],
                'time' => '16:30 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => '/invitations/boda-playa/images/zicatela.jpg',
            ],
            [
                'icon' => '🌴',
                'tag' => 'Recepción',
                'name' => 'Terraza Brisa Marina',
                'address_lines' => ['Blvd. Zicatela 120', 'Puerto Escondido, Oaxaca'],
                'time' => '18:30 hrs',
                'latitude' => 15.852436,
                'longitude' => -97.061639,
                'image' => '/invitations/boda-playa/images/fiesta-playa.jpg',
            ],
        ],
        'program' => [
            ['time' => '16:30', 'icon' => '💍', 'title' => 'Ceremonia en la arena', 'description' => 'Descalzos o en sandalias, frente al mar.'],
            ['time' => '17:30', 'icon' => '🥥', 'title' => 'Coctel de bienvenida', 'description' => 'Agua de coco, mezcal y algo fresquito.'],
            ['time' => '18:15', 'icon' => '🌅', 'title' => 'Fotos al atardecer', 'description' => 'La luz dorada sobre el Pacífico.'],
            ['time' => '19:00', 'icon' => '🍤', 'title' => 'Cena frente al mar', 'description' => 'Mesas largas, velas y pescado a la talla.'],
            ['time' => '21:00', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'La pista es de arena y la noche, nuestra.'],
        ],
        'gallery' => [
            ['image' => $image('08.jpeg'), 'alt' => 'Ximena y Rodrigo, foto 1', 'caption' => 'Nuestro primer viaje'],
            ['image' => $image('03.jpeg'), 'alt' => 'Ximena y Rodrigo, foto 2', 'caption' => 'Domingos de playa'],
            ['image' => $image('07.jpeg'), 'alt' => 'Ximena y Rodrigo, foto 3', 'caption' => 'Atardeceres juntos'],
            ['image' => $image('06.jpeg'), 'alt' => 'Ximena y Rodrigo, foto 4', 'caption' => '¡Dijo que sí!'],
            ['image' => $image('01.jpeg'), 'alt' => 'Ximena y Rodrigo, foto 5', 'caption' => 'Risas de siempre'],
            ['image' => $image('10.jpeg'), 'alt' => 'Ximena y Rodrigo, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Formal de playa',
            'description' => 'Telas ligeras que se muevan con la brisa y colores frescos, como el mar a mediodía.',
            'men' => 'Guayabera o camisa de lino, pantalón claro',
            'women' => 'Vestido fresco, largo o midi',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'y sus variantes quedan para la novia.',
            ],
        ],
        'swatches' => [
            ['hex' => '#7CC6C4', 'label' => 'Aqua'],
            ['hex' => '#2F7F8C', 'label' => 'Turquesa'],
            ['hex' => '#E9967A', 'label' => 'Coral'],
            ['hex' => '#F2D8B6', 'label' => 'Arena'],
            ['hex' => '#9DB89A', 'label' => 'Palma'],
            ['hex' => '#E8C26B', 'label' => 'Sol'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá un cofre del tesoro en la recepción para tus buenos deseos.',
            ],
            [
                'kind' => 'bank',
                'title' => 'Transferencia',
                'description' => 'Para nuestra luna de miel, si prefieres hacerlo desde casa.',
                'details' => [
                    ['label' => 'Banco', 'value' => 'Banco Ejemplo'],
                    ['label' => 'Titular', 'value' => 'Ximena Arellano Cruz'],
                    ['label' => 'CLABE', 'value' => '012 180 001234567892'],
                ],
                'copy_value' => '012180001234567892',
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
