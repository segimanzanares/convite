<?php

/*
| Content of the polka-dot and bows kids' party demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource).
*/

$image = fn (string $file): string => "/invitations/infantil-lunares/images/{$file}";

return [
    'event_date' => '2027-04-17',
    'event_time' => '16:00',
    'rsvp_deadline' => '2027-04-07',
    'content' => [
        'name' => 'Valentina Ruiz',
        'first_name' => 'Valentina',
        'age' => 3,
        'hosts' => 'Con mucho cariño, sus papás Fernanda y Rodrigo',
        'parents' => [
            'role' => 'Sus papás',
            'names' => ['Fernanda Ortiz', 'Rodrigo Ruiz'],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/infantil-unicornio/music.mp3',
        'message' => 'Valentina cumple 3 años y lo vamos a celebrar con una tarde llena de lunares, moños y risas. Ponte tu moño más bonito (o tu corbatín más elegante) y ven a jugar, bailar y comer pastel con nosotros. ¡La fiesta no es fiesta sin ti!',
        'tagline' => '3 años de lunares y risas · ¡Gracias por venir!',
        'venues' => [
            [
                'icon' => '🎀',
                'tag' => 'Fiesta',
                'name' => 'Salón Lunares',
                'address_lines' => ['Av. de los Globos 214', 'Col. Jardines del Moral, León, Gto.'],
                'time' => '16:00 hrs',
                'latitude' => 21.149563,
                'longitude' => -101.693405,
            ],
        ],
        'program' => [
            ['time' => '16:00 hrs', 'icon' => '🎀', 'title' => 'Bienvenida con moño', 'description' => 'Cada invitado elige su moño o corbatín de lunares.'],
            ['time' => '16:30 hrs', 'icon' => '🎈', 'title' => 'Juegos y globos', 'description' => 'Carreras de globos, burbujas y la estación de pintacaritas.'],
            ['time' => '17:30 hrs', 'icon' => '💃', 'title' => 'Hora de bailar', 'description' => 'Las canciones favoritas de Valentina en la pista.'],
            ['time' => '18:00 hrs', 'icon' => '🎂', 'title' => 'Pastel y piñata', 'description' => 'Las mañanitas, el pastel de lunares y la piñata.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => 'Recién llegada'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Su primer moño'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Primer cumpleaños'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'Sus primeros pasitos'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Bailando en casa'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => '¡Ya casi 3!'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá una caja de regalo con moño a la entrada para tu sobre.',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Sus juguetes, cuentos y disfraces favoritos.',
                'details' => [['label' => 'Número de evento', 'value' => '51298344']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver mesa de regalos',
            ],
        ],
    ],
];
