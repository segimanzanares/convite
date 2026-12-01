<?php

/*
| Content of the Oaxacan wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo, and the music with the
| sunset one.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-05-22',
    'event_time' => '17:00',
    'rsvp_deadline' => '2027-04-24',
    'content' => [
        'names' => ['Itzel', 'Mateo'],
        'families' => 'Familia Santiago Ruiz & Familia Cruz Matus',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Guadalupe Ruiz de Santiago', 'Ernesto Santiago López']],
            ['role' => 'Padres del novio', 'names' => ['Rosario Matus de Cruz', 'Joaquín Cruz Martínez']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Lucía y Fernando Hernández']],
            ['role' => 'Padrinos de anillos', 'names' => ['Citlali y Andrés Jiménez']],
            ['role' => 'Padrinos de calenda', 'names' => ['Marisol y Pedro Vásquez']],
            ['role' => 'Padrinos de mezcal', 'names' => ['Elvia y Ramiro Mendoza']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-atardecer/music.mp3',
        'cover' => $image('06.jpeg'),
        'message' => 'Nos conocimos entre mezcal y música de banda, y desde entonces no hemos dejado de bailar juntos. Ahora queremos celebrarlo como se hace en Oaxaca: con calenda, marmotas, cohetes y toda la gente que queremos.',
        'closing_message' => 'Gracias por bailar con nosotros por las calles. Que truenen los cohetes, que suene la banda y que vivan los novios.',
        'tagline' => 'Con todo nuestro cariño, Itzel y Mateo',
        'venues' => [
            [
                'icon' => '⛪',
                'tag' => 'Ceremonia religiosa',
                'name' => 'Templo de Santo Domingo de Guzmán',
                'address_lines' => ['Calle Macedonio Alcalá s/n, Centro', 'Oaxaca de Juárez, Oaxaca'],
                'time' => '17:00 hrs',
                'latitude' => 17.065427,
                'longitude' => -96.723612,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '🎉',
                'tag' => 'Calenda y fiesta',
                'name' => 'Jardín Los Huajes',
                'address_lines' => ['Camino a San Felipe del Agua 210', 'Oaxaca de Juárez, Oaxaca'],
                'time' => '19:00 hrs',
                'latitude' => 17.086120,
                'longitude' => -96.712340,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '17:00', 'icon' => '💍', 'title' => 'Misa de bodas', 'description' => 'Nos damos el «sí» en Santo Domingo.'],
            ['time' => '18:00', 'icon' => '🎺', 'title' => 'Calenda', 'description' => 'Banda, marmotas, monos y chinas oaxaqueñas: ¡a bailar por las calles!'],
            ['time' => '19:00', 'icon' => '🥃', 'title' => 'Brindis con mezcal', 'description' => 'Una copita con naranja y sal de gusano.'],
            ['time' => '20:00', 'icon' => '🍲', 'title' => 'Cena oaxaqueña', 'description' => 'Mole negro, tlayudas y chocolate de agua.'],
            ['time' => '21:30', 'icon' => '💃', 'title' => 'Baile del guajolote y fiesta', 'description' => 'Tradición, banda y pista hasta que el cuerpo aguante.'],
        ],
        'gallery' => [
            ['image' => $image('08.jpeg'), 'alt' => 'Itzel y Mateo, foto 1', 'caption' => 'El primer mezcal'],
            ['image' => $image('03.jpeg'), 'alt' => 'Itzel y Mateo, foto 2', 'caption' => 'Guelaguetza 2023'],
            ['image' => $image('07.jpeg'), 'alt' => 'Itzel y Mateo, foto 3', 'caption' => 'Domingos en el zócalo'],
            ['image' => $image('04.jpeg'), 'alt' => 'Itzel y Mateo, foto 4', 'caption' => '¡Dijo que sí!'],
            ['image' => $image('01.jpeg'), 'alt' => 'Itzel y Mateo, foto 5', 'caption' => 'Risas de siempre'],
            ['image' => $image('10.jpeg'), 'alt' => 'Itzel y Mateo, foto 6', 'caption' => 'Lo que viene'],
        ],
        'dress_code' => [
            'type' => 'Formal',
            'description' => 'Ven guapo, ven guapa, y con zapatos cómodos: en la calenda se baila por las calles.',
            'men' => 'Traje o guayabera de manga larga',
            'women' => 'Vestido largo o de cóctel; un rebozo nunca sobra',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'y sus variantes quedan para la novia.',
            ],
        ],
        'swatches' => [
            ['hex' => '#C4246A', 'label' => 'Rosa mexicano'],
            ['hex' => '#E8A92E', 'label' => 'Cempasúchil'],
            ['hex' => '#2E9C9A', 'label' => 'Turquesa'],
            ['hex' => '#3F8F5A', 'label' => 'Verde'],
            ['hex' => '#7A2E8C', 'label' => 'Morado'],
            ['hex' => '#A3243B', 'label' => 'Grana'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá una canasta en la fiesta para tus buenos deseos.',
            ],
            [
                'kind' => 'bank',
                'title' => 'Transferencia',
                'description' => 'Para empezar nuestra vida juntos, si prefieres hacerlo desde casa.',
                'details' => [
                    ['label' => 'Banco', 'value' => 'Banco Ejemplo'],
                    ['label' => 'Titular', 'value' => 'Itzel Santiago Ruiz'],
                    ['label' => 'CLABE', 'value' => '012 180 001234567893'],
                ],
                'copy_value' => '012180001234567893',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Elegimos algunas cosas para nuestra nueva casa.',
                'details' => [['label' => 'Número de evento', 'value' => '51234575']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
