<?php

/*
| Content of the baby-shower-osito demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The venue photo comes from the wedding demo and the song from the revelacion-osito demo.
*/

$image = fn (string $file): string => "/invitations/baby-shower-osito/images/{$file}";

return [
    'event_date' => '2027-05-22',
    'event_time' => '16:00',
    'rsvp_deadline' => '2027-05-10',
    'content' => [
        'names' => ['Lucía', 'Tomás'],
        'families' => 'Familia Herrera Salinas',
        'baby_name' => 'Mateo',
        'due_label' => 'Llega a finales de junio de 2027',
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/revelacion-osito/music.mp3',
        'message' => 'Lo esperamos con los brazos abiertos. Acompáñanos a celebrar la llegada de Mateo con juegos, antojitos y muchos abrazos de oso.',
        'closing_message' => 'Gracias por acompañarnos en este viaje tan dulce. ¡Muy pronto nuestro osito estará en casa y queremos que lo conozcas!',
        'tagline' => 'Con un abrazo de oso, Lucía y Tomás',
        'hosts' => [
            ['role' => 'Organizan con cariño', 'names' => ['Mariana Herrera', 'Paola Salinas']],
            ['role' => 'Futuros abuelos', 'names' => ['Rosa y Ernesto Herrera', 'Leticia y Jorge Salinas']],
        ],
        'diapers' => [
            'note' => 'Si quieres traer un paquete de pañales, aquí va la talla según el mes en que cumples años.',
            'sizes' => [
                ['label' => 'Recién nacido', 'note' => 'De enero a abril'],
                ['label' => 'Etapa 1', 'note' => 'De mayo a agosto'],
                ['label' => 'Etapa 2', 'note' => 'De septiembre a diciembre'],
            ],
        ],
        'venues' => [
            [
                'icon' => '🧸',
                'tag' => 'Baby shower',
                'name' => 'Jardín Los Encinos',
                'address_lines' => ['Calle de los Robles 218', 'Col. Bosques del Valle'],
                'time' => '16:00 hrs',
                'latitude' => 15.862436,
                'longitude' => -97.071639,
                'image' => '/invitations/boda-clasica/images/salon.jpeg',
            ],
        ],
        'program' => [
            ['time' => '16:00 hrs', 'icon' => '🎈', 'title' => 'Bienvenida', 'description' => 'Limonada, galletas de osito y el libro de firmas.'],
            ['time' => '16:45 hrs', 'icon' => '🧸', 'title' => 'Juegos', 'description' => '¿Quién conoce mejor a los papás? y el reto del biberón.'],
            ['time' => '17:30 hrs', 'icon' => '🍯', 'title' => 'Merienda', 'description' => 'Sándwiches, fruta y una mesa de dulces con miel.'],
            ['time' => '18:30 hrs', 'icon' => '🎂', 'title' => 'Pastel y regalos', 'description' => 'Abrimos los regalos y nos tomamos la foto con el globo.'],
        ],
        'gallery' => [
            ['image' => $image('01.svg'), 'alt' => 'Foto 1', 'caption' => '¡Vamos a ser papás!'],
            ['image' => $image('02.svg'), 'alt' => 'Foto 2', 'caption' => 'Su primer latido'],
            ['image' => $image('03.svg'), 'alt' => 'Foto 3', 'caption' => 'Pancita de 24 semanas'],
            ['image' => $image('04.svg'), 'alt' => 'Foto 4', 'caption' => 'Su primer osito'],
            ['image' => $image('05.svg'), 'alt' => 'Foto 5', 'caption' => 'Su cuarto, casi listo'],
            ['image' => $image('06.svg'), 'alt' => 'Foto 6', 'caption' => 'Contando los días'],
        ],
        'dress_code' => ['type' => 'Casual', 'description' => 'Ropa cómoda en tonos crema, miel o azul cielo.'],
        'gifts' => [
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Algunas cositas que Mateo va a necesitar en sus primeros meses.',
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la lista',
            ],
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Si lo prefieres, el día del baby shower habrá un osito alcancía para sobres.',
            ],
        ],
    ],
];
