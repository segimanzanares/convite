<?php

/*
| Content of the racetrack kids' party demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource).
*/

$image = fn (string $file): string => "/invitations/infantil-carreras/images/{$file}";

return [
    'event_date' => '2027-05-22',
    'event_time' => '15:00',
    'rsvp_deadline' => '2027-05-12',
    'content' => [
        'name' => 'Santiago Herrera',
        'first_name' => 'Santiago',
        'age' => 5,
        'hosts' => 'Con cariño, sus papás Daniela y Emilio',
        'parents' => [
            'role' => 'Sus papás',
            'names' => ['Daniela Campos', 'Emilio Herrera'],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/infantil-espacial/music.mp3',
        'message' => 'Santiago cumple 5 años y lo vamos a celebrar a toda velocidad: carreras de carritos, juegos, pastel y una gran premiación. Ponte tu gorra de piloto, no te quedes en los pits y ven a festejar con nosotros. ¡La carrera no empieza sin ti!',
        'tagline' => '5 años a toda velocidad · ¡Gracias por venir!',
        'venues' => [
            [
                'icon' => '🏁',
                'tag' => 'Fiesta',
                'name' => 'Salón Gran Premio',
                'address_lines' => ['Av. del Autódromo 340', 'Col. Las Pistas, Monterrey, N.L.'],
                'time' => '15:00 hrs',
                'latitude' => 25.686614,
                'longitude' => -100.316113,
            ],
        ],
        'program' => [
            ['time' => '15:00 hrs', 'icon' => '🚦', 'title' => 'Llegada a los pits', 'description' => 'Cada piloto recibe su gafete y su número de carrera.'],
            ['time' => '15:30 hrs', 'icon' => '🏎️', 'title' => 'Gran carrera', 'description' => 'Carreras de carritos, arrancones y circuito de obstáculos.'],
            ['time' => '16:30 hrs', 'icon' => '🏆', 'title' => 'Premiación', 'description' => 'Medallas y trofeos para todos los pilotos.'],
            ['time' => '17:00 hrs', 'icon' => '🎂', 'title' => 'Pastel y piñata', 'description' => 'Las mañanitas, el pastel de pista y la piñata.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => 'Su primera vuelta'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Primer cumpleaños'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Su primer carrito'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'De paseo con papá'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Piloto en el kínder'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => '¡Ya casi 5!'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá un buzón en los pits, a la entrada, para tu sobre.',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Sus carritos, pistas y juegos favoritos.',
                'details' => [['label' => 'Número de evento', 'value' => '51307715']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver mesa de regalos',
            ],
        ],
    ],
];
