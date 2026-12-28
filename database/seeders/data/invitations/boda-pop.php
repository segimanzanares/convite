<?php

/*
| Content of the pop wedding demo. It has no order, so its date always shows 60 days ahead (see
| InvitationContentResource). The photos are shared with the classic wedding demo; the music is its own.
*/

$image = fn (string $file): string => "/invitations/boda-clasica/images/{$file}";

return [
    'event_date' => '2027-06-12',
    'event_time' => '18:00',
    'rsvp_deadline' => '2027-05-15',
    'content' => [
        'names' => ['Frida', 'Julián'],
        'families' => 'Familia Peralta Luna & Familia Ocampo Vidal',
        'parents' => [
            ['role' => 'Padres de la novia', 'names' => ['Norma Luna de Peralta', 'Arnulfo Peralta Gil']],
            ['role' => 'Padres del novio', 'names' => ['Estela Vidal de Ocampo', 'Rubén Ocampo Sáenz']],
        ],
        'godparents' => [
            ['role' => 'Padrinos de velación', 'names' => ['Tania y Ulises Barrera']],
            ['role' => 'Padrinos de anillos', 'names' => ['Mónica y Alan Figueroa']],
            ['role' => 'Padrinos de brindis', 'names' => ['Dalia y César Quintero']],
        ],
        'rsvp_whatsapp' => '521234567890',
        'music' => '/invitations/boda-pop/music.mp3',
        'cover' => $image('05.jpeg'),
        'message' => 'Frida es de las que llegan temprano y Julián llega cuando ya empezó la fiesta. No combinamos en casi nada, y justo por eso combinamos tanto. Nos preguntamos si íbamos en serio, y la respuesta es esta invitación.',
        'closing_message' => 'Trae zapatos cómodos y la voz descansada: esa noche la pista es de todos.',
        'tagline' => 'Con amor y a todo volumen, Frida y Julián',
        'venues' => [
            [
                'icon' => '💍',
                'tag' => 'Ceremonia',
                'name' => 'Foro La Fábrica',
                'address_lines' => ['Calle Imprenta 45', 'Col. Obrera, Ciudad de México'],
                'time' => '18:00 hrs',
                'latitude' => 19.413208,
                'longitude' => -99.14571,
                'image' => $image('catedral.jpg'),
            ],
            [
                'icon' => '🪩',
                'tag' => 'La fiesta',
                'name' => 'Salón Colorama',
                'address_lines' => ['Av. del Taller 210', 'Col. Tránsito, Ciudad de México'],
                'time' => '20:00 hrs',
                'latitude' => 19.417436,
                'longitude' => -99.131639,
                'image' => $image('salon.jpeg'),
            ],
        ],
        'program' => [
            ['time' => '18:00', 'icon' => '💍', 'title' => 'El gran sí', 'description' => 'Corto, bonito y con porra al final.'],
            ['time' => '19:00', 'icon' => '🍹', 'title' => 'Coctel con colores', 'description' => 'Aguas frescas, mezcal y botana.'],
            ['time' => '20:30', 'icon' => '🌮', 'title' => 'Taquiza', 'description' => 'Al pastor, de suadero y vegetarianos. Sin límite.'],
            ['time' => '22:00', 'icon' => '🎤', 'title' => 'Karaoke de los novios', 'description' => 'Ellos empiezan; luego le toca a tu mesa.'],
            ['time' => '23:00', 'icon' => '🪩', 'title' => 'Pista abierta', 'description' => 'Hasta que el cuerpo aguante.'],
        ],
        'gallery' => [
            ['image' => $image('06.jpeg'), 'alt' => 'Frida y Julián, foto 1', 'caption' => 'El primer reto'],
            ['image' => $image('03.jpeg'), 'alt' => 'Frida y Julián, foto 2', 'caption' => 'Sin ensayar'],
            ['image' => $image('07.jpeg'), 'alt' => 'Frida y Julián, foto 3', 'caption' => 'Equipo invencible'],
            ['image' => $image('01.jpeg'), 'alt' => 'Frida y Julián, foto 4', 'caption' => 'Cero serios'],
            ['image' => $image('09.jpeg'), 'alt' => 'Frida y Julián, foto 5', 'caption' => 'Otra, otra'],
            ['image' => $image('10.jpeg'), 'alt' => 'Frida y Julián, foto 6', 'caption' => 'Y lo que falta'],
        ],
        'dress_code' => [
            'type' => 'Colorido sin miedo',
            'description' => 'Es el día de sacar ese color que nunca te atreves a usar. Entre más se vea en las fotos, mejor.',
            'men' => 'Traje de color o camisa estampada',
            'women' => 'Vestido o pantalón, bien vibrante',
            'reserved_color' => [
                'name' => 'Blanco',
                'hex' => '#FFFFFF',
                'description' => 'ya lo apartó la novia.',
            ],
        ],
        'swatches' => [
            ['hex' => '#E12AFB', 'label' => 'Fucsia'],
            ['hex' => '#FF6900', 'label' => 'Naranja'],
            ['hex' => '#FFDF20', 'label' => 'Amarillo'],
            ['hex' => '#9AE600', 'label' => 'Lima'],
            ['hex' => '#7008E7', 'label' => 'Violeta'],
            ['hex' => '#00B8DB', 'label' => 'Turquesa'],
        ],
        'gifts' => [
            [
                'kind' => 'envelope',
                'title' => 'Lluvia de sobres',
                'description' => 'Habrá un buzón de colores en la entrada. También acepta recados.',
            ],
            [
                'kind' => 'bank',
                'title' => 'Transferencia',
                'description' => 'Para el fondo oficial de luna de miel.',
                'details' => [
                    ['label' => 'Banco', 'value' => 'Banco Ejemplo'],
                    ['label' => 'Titular', 'value' => 'Frida Peralta Luna'],
                    ['label' => 'CLABE', 'value' => '012 180 007891234567'],
                ],
                'copy_value' => '012180007891234567',
            ],
            [
                'kind' => 'registry',
                'title' => 'Mesa de regalos',
                'description' => 'Cosas para la casa. Prometemos usarlas todas.',
                'details' => [['label' => 'Número de evento', 'value' => '51234582']],
                'link_url' => 'https://mesaderegalos.liverpool.com.mx/',
                'link_label' => 'Ver la mesa de regalos',
            ],
        ],
    ],
];
