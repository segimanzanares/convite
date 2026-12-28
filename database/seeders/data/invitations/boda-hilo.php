<?php

/*
| Content of the red thread wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo; the music is its own.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-05-22',
    'event_time' => '17:00',
    'rsvp_deadline' => '2027-04-24',
    'content' => [
        'names' => ['Emilia', 'Bruno'],
        'families' => 'Familia Solís Arce & Familia Montes Rey',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Beatriz Arce de Solís', 'Tomás Solís Prado']],
            ['role' => 'Padres del novio', 'names' => ['Julia Rey de Montes', 'Ignacio Montes Lara']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Aurora y Joel Cisneros']],
            ['role' => 'Padrinos de anillos', 'names' => ['Marcela y Iván Robledo']],
            ['role' => 'Padrinos de lazo', 'names' => ['Pilar y Saúl Andrade']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-hilo/music.mp3',
        'cover' => $image('04.jpeg'),
        'message' => 'Dicen que un hilo rojo une a quienes están destinados a encontrarse. El nuestro se enredó, dio mil vueltas y hasta se nos perdió un rato, pero nunca se rompió. Ahora queremos hacerle el nudo más bonito, y que tú estés ahí para verlo.',
        'closing_message' => 'Gracias por ser parte de este tejido. Con gente como tú, no hay hilo que se rompa.',
        'tagline' => 'Con cariño y sin cabos sueltos, Emilia y Bruno',
        'venues' => [
            [
                'icon' => '💍',
                'tag' => 'Ceremonia',
                'name' => 'Capilla del Rosario',
                'address_lines' => ['Calle de los Tejedores 14', 'Barrio de Jalatlaco, Oaxaca'],
                'time' => '17:00 hrs',
                'latitude' => 17.066408,
                'longitude' => -96.71571,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '🥂',
                'tag' => 'Recepción',
                'name' => 'Casa Telar',
                'address_lines' => ['Privada del Algodón 8', 'San Felipe del Agua, Oaxaca'],
                'time' => '19:00 hrs',
                'latitude' => 17.105436,
                'longitude' => -96.711639,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '17:00', 'icon' => '💍', 'title' => 'La primera puntada', 'description' => 'Nos decimos que sí en la Capilla del Rosario.'],
            ['time' => '18:30', 'icon' => '🥂', 'title' => 'Brindis de bienvenida', 'description' => 'Burbujas y bocadillos en el jardín.'],
            ['time' => '19:30', 'icon' => '🍽️', 'title' => 'La cena', 'description' => 'Una sola mesa larga, para que nadie quede suelto.'],
            ['time' => '21:00', 'icon' => '🎂', 'title' => 'El pastel', 'description' => 'Dos pisos y ninguna intención de guardar rebanadas.'],
            ['time' => '21:30', 'icon' => '💃', 'title' => 'El baile', 'description' => 'Aquí sí se vale enredarse.'],
        ],
        'gallery' => [
            ['image' => $image('08.jpeg'), 'alt' => 'Emilia y Bruno, foto 1', 'caption' => 'La primera hebra'],
            ['image' => $image('02.jpeg'), 'alt' => 'Emilia y Bruno, foto 2', 'caption' => 'Un domingo'],
            ['image' => $image('03.jpeg'), 'alt' => 'Emilia y Bruno, foto 3', 'caption' => 'Risas'],
            ['image' => $image('06.jpeg'), 'alt' => 'Emilia y Bruno, foto 4', 'caption' => 'Dijo que sí'],
            ['image' => $image('01.jpeg'), 'alt' => 'Emilia y Bruno, foto 5', 'caption' => 'Miradas'],
            ['image' => $image('10.jpeg'), 'alt' => 'Emilia y Bruno, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Formal en tonos claros',
            'description' => 'Telas ligeras y colores suaves: ponte eso que te queda como mandado a hacer.',
            'men' => 'Traje claro, corbata opcional',
            'women' => 'Vestido midi o largo, fresco',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'lo lleva la novia, y solo ella.',
            ],
        ],
        'swatches' => [
            ['hex' => '#7DD3FC', 'label' => 'Cielo'],
            ['hex' => '#C4B5FD', 'label' => 'Lila'],
            ['hex' => '#FCD34D', 'label' => 'Mantequilla'],
            ['hex' => '#6EE7B7', 'label' => 'Menta'],
            ['hex' => '#FDA4AF', 'label' => 'Rosa'],
            ['hex' => '#94A3B8', 'label' => 'Gris perla'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá un costurero en la entrada para guardar tus buenos deseos.',
            ],
            [
                'kind' => 'bank',
                'title' => 'Transferencia',
                'description' => 'Una puntada para nuestra luna de miel, desde donde estés.',
                'details' => [
                    ['label' => 'Banco', 'value' => 'Banco Ejemplo'],
                    ['label' => 'Titular', 'value' => 'Emilia Solís Arce'],
                    ['label' => 'CLABE', 'value' => '012 180 004567891234'],
                ],
                'copy_value' => '012180004567891234',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Elegimos algunas cosas para vestir la casa nueva.',
                'details' => [['label' => 'Número de evento', 'value' => '51234581']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
