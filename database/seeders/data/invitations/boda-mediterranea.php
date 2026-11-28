<?php

/*
| Content of the Mediterranean wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-06-12',
    'event_time' => '18:30',
    'rsvp_deadline' => '2027-05-22',
    'content' => [
        'names' => ['Paula', 'Diego'],
        'families' => 'Familia Marín Olvera & Familia Ibáñez Quiroga',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Rocío Olvera de Marín', 'Enrique Marín Duarte']],
            ['role' => 'Padres del novio', 'names' => ['Carolina Quiroga de Ibáñez', 'Fernando Ibáñez Real']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Lorena y Ricardo Sáenz']],
            ['role' => 'Padrinos de arras', 'names' => ['Ana y Mauricio Peralta']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-mediterranea/music.mp3',
        'cover' => $image('09.jpeg'),
        'message' => 'Nos conocimos un verano en la playa y prometimos volver al mar cada año. Ahora queremos zarpar hacia la aventura más grande de todas, y no imaginamos ese día sin ti en el muelle.',
        'closing_message' => 'Gracias por acompañarnos en este viaje. Nos vemos en la orilla para brindar hasta que salga la luna.',
        'tagline' => 'Con amor, Paula y Diego',
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Ceremonia',
                'name' => 'Parroquia de Nuestra Señora del Mar',
                'address_lines' => ['Malecón 12', 'Centro, Villa del Mar'],
                'time' => '18:30 hrs',
                'latitude' => 15.861208,
                'longitude' => -97.065710,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '⛵',
                'tag' => 'Recepción',
                'name' => 'Club de Playa Azul Limón',
                'address_lines' => ['Carretera Costera km 4', 'Playa Dorada, Villa del Mar'],
                'time' => '20:00 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '18:30', 'icon' => '💍', 'title' => 'Ceremonia', 'description' => 'Nos casamos con el sonido de las olas de fondo.'],
            ['time' => '19:30', 'icon' => '🍋', 'title' => 'Cóctel al atardecer', 'description' => 'Limonadas, sangría y botanas frente al mar.'],
            ['time' => '20:30', 'icon' => '🐟', 'title' => 'Cena mediterránea', 'description' => 'Pescado, pan recién horneado y aceite de oliva.'],
            ['time' => '22:00', 'icon' => '🎶', 'title' => '¡A bailar!', 'description' => 'La pista se abre con los pies en la arena.'],
            ['time' => '01:00', 'icon' => '🌙', 'title' => 'Fogata', 'description' => 'Malvaviscos y canciones bajo las estrellas.'],
        ],
        'gallery' => [
            ['image' => $image('03.jpeg'), 'alt' => 'Paula y Diego, foto 1', 'caption' => 'El primer verano'],
            ['image' => $image('05.jpeg'), 'alt' => 'Paula y Diego, foto 2', 'caption' => 'Rumbo a la isla'],
            ['image' => $image('06.jpeg'), 'alt' => 'Paula y Diego, foto 3', 'caption' => 'Atardeceres compartidos'],
            ['image' => $image('08.jpeg'), 'alt' => 'Paula y Diego, foto 4', 'caption' => 'El sí en la playa'],
            ['image' => $image('10.jpeg'), 'alt' => 'Paula y Diego, foto 5', 'caption' => 'Brisa y risas'],
            ['image' => $image('04.jpeg'), 'alt' => 'Paula y Diego, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Formal de playa',
            'description' => 'Será al aire libre, junto al mar: telas ligeras y algo cómodo para bailar con brisa.',
            'men' => 'Guayabera o traje de lino',
            'women' => 'Vestido ligero, largo o midi',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'queda para la novia; los tonos arena son bienvenidos.',
            ],
        ],
        'swatches' => [
            ['hex' => '#2A55A6', 'label' => 'Azul cobalto'],
            ['hex' => '#7FB3D5', 'label' => 'Azul cielo'],
            ['hex' => '#F2D16B', 'label' => 'Limón'],
            ['hex' => '#E7DCC8', 'label' => 'Arena'],
            ['hex' => '#5F7D4F', 'label' => 'Olivo'],
            ['hex' => '#F4F1EA', 'label' => 'Hueso'],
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
                    ['label' => 'Titular', 'value' => 'Paula Marín Olvera'],
                    ['label' => 'CLABE', 'value' => '012 180 001234567891'],
                ],
                'copy_value' => '012180001234567891',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Elegimos algunas cosas para nuestra nueva casa.',
                'details' => [['label' => 'Número de evento', 'value' => '51234572']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
