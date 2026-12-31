#!/usr/bin/env bash
# Arma los videos cortos de Convite en salida/ a partir de index.html / index-corto.html y assets/.
#   ./build.sh          -> las dos versiones (larga y corta)
#   ./build.sh largo    -> solo convite-short*.mp4
#   ./build.sh corto    -> solo convite-short-corto*.mp4
#   ./build.sh chat     -> video 1 de las publicaciones, "El chat imposible" (chat-imposible*.mp4)
#                          Los videos del documento "Publicaciones para ganar alcance" llevan su número al principio (01 - …)
#   ./build.sh dentro   -> video 8, "Lo que hay dentro de una invitación" con boda-floral (dentro-invitacion*.mp4);
#                          antes: node capture-secciones.mjs boda-floral (con el libro de deseos habilitado en la demo local)
#   ./build.sh estilos  -> video 2, "Una invitación, diez estilos" (diez-estilos.mp4), con assets/funky-groovy.mp3
#   ./build.sh adviento [N...] -> video 5, "Adviento de invitaciones": un video por día del 1 al 20 de diciembre
#                          (salida/adviento/05 - adviento-dia-NN.mp4), todos o solo los días dados, con assets/dear-santa-christmas.mp3
#   ./build.sh pasos    -> video 7, "De la idea al enlace en 4 pasos" con boda-floral, con assets/swing-jazz-midnight-club.mp3
#   ./build.sh scroll   -> video 3, "Scroll satisfactorio" con xv-disco (scroll-xv*.mp4); antes: node capture-scroll.mjs xv-disco
#   ./build.sh confirmaciones -> video 4, "Mira cómo suben las confirmaciones" (04 - confirmaciones.mp4)
#   ./build.sh playlist -> video 6, "Elige tu XV por tu playlist" (06 - playlist-xv.mp4)
#   ./build.sh tipos    -> video 9, "Tipos de invitado en una posada" (09 - tipos-posada.mp4), con assets/happy-christmas.mp3
#   ./build.sh anfitrion -> video 10, "¿Qué tipo de anfitrión eres?" (10 - anfitrion.mp4), con assets/kids-music.mp3
#   ./build.sh galeria  -> video 11, "La galería en vivo explicada" (11 - galeria-en-vivo.mp4), con assets/dance-upbeat-pop.mp3
#   ./build.sh cuenta   -> video 12, "Tu boda de 2027 empieza hoy" (12 - cuenta-2027.mp4), con assets/dance-upbeat-pop.mp3
#   ./build.sh comprometidos -> guion 7 del documento "Guiones de video para redes", "¿Te comprometiste en Navidad?"
#                          (guion 07 - comprometidos.mp4), con la música de la demo boda-moderna
#   ./build.sh oaxaca   -> como el video 3, con boda-oaxaquena y su propia música (03 - scroll-oaxaca.mp4);
#                          antes: node capture-scroll.mjs boda-oaxaquena
#   ./build.sh osito    -> como el video 3, con baby-shower-osito y su propia música (03 - scroll-osito.mp4);
#                          antes: node capture-scroll.mjs baby-shower-osito
#   ./build.sh estrellas -> como el video 3, con revelacion-estrellas y su propia música (03 - scroll-estrellas.mp4);
#                          antes: node capture-scroll.mjs revelacion-estrellas
#   ./build.sh dino     -> como el video 3, con infantil-dino y su propia música (03 - scroll-dino.mp4);
#                          antes: node capture-scroll.mjs infantil-dino
#   ./build.sh luz      -> como el video 3, con bautizo-luz y su propia música (03 - scroll-luz.mp4);
#                          antes: node capture-scroll.mjs bautizo-luz
#   ./build.sh jardin   -> como el video 3, con xv-jardin y su propia música (03 - scroll-jardin.mp4);
#                          antes: node capture-scroll.mjs xv-jardin
#   ./build.sh deco     -> como el video 3, con boda-deco y su propia música (03 - scroll-deco.mp4);
#                          antes: node capture-scroll.mjs boda-deco
#   ./build.sh floral   -> como el video 3, con cumpleanos-floral y su propia música (03 - scroll-floral.mp4);
#                          antes: node capture-scroll.mjs cumpleanos-floral
#   ./build.sh atardecer -> como el video 3, con boda-atardecer y su propia música (03 - scroll-atardecer.mp4);
#                          antes: node capture-scroll.mjs boda-atardecer
#   ./build.sh carreras  -> como el video 3, con infantil-carreras y su propia música (03 - scroll-carreras.mp4);
#                          antes: node capture-scroll.mjs infantil-carreras
#   ./build.sh lunares   -> como el video 3, con infantil-lunares y su propia música (03 - scroll-lunares.mp4);
#                          antes: node capture-scroll.mjs infantil-lunares
#   ./build.sh aurora    -> como el video 3, con xv-aurora en su plan Estándar y su propia música (03 - scroll-aurora.mp4);
#                          antes: PLAN=estandar node capture-scroll.mjs xv-aurora
#   ./build.sh cristal   -> como el video 3, con xv-cristal y su propia música (03 - scroll-cristal.mp4)
#   ./build.sh playa     -> como el video 3, con boda-playa y su propia música (03 - scroll-playa.mp4)
#   ./build.sh clasica   -> como el video 3, con boda-clasica y su propia música (03 - scroll-clasica.mp4)
#   ./build.sh safari    -> como el video 3, con baby-shower-safari y su propia música (03 - scroll-safari.mp4)
#   ./build.sh lluvia    -> como el video 3, con baby-shower-lluvia y su propia música (03 - scroll-lluvia.mp4)
# Requiere ffmpeg y Chrome. Las capturas de shots/ se generan antes con capture.mjs (sitio local en el puerto 8123).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p salida
QUIERO="${1:-todos}"

# Mezcla la voz con music2.mp3 bajando la música mientras se habla.
#   $1 video sin música, $2 voz, $3 filtro de la voz, $4 duración de la música, $5 curva de volumen de la música,
#   $6 inicio del fade final, $7 duración del fade, $8 salida
mezclar() {
  ffmpeg -v error -y -i "$1" -i "$2" -ss 0.52 -i assets/music2.mp3 -filter_complex "
[1:a]$3,asplit=2[voz][key];
[2:a]atrim=0:$4,asetpts=PTS-STARTPTS,volume=-5.5dB,
 volume='$5':eval=frame,
 afade=t=in:d=0.3,afade=t=out:st=$6:d=$7[mus];
[mus][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350[duck];
[voz][duck]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$8"
}

if [[ "$QUIERO" == todos || "$QUIERO" == largo ]]; then
  node render.mjs
  ffmpeg -v error -y -framerate 30 -i frames/f%05d.jpg -i assets/voz.mp3 -c:v libx264 -preset slow -crf 17 \
    -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest salida/convite-short.mp4
  rm -rf frames stills
  mezclar salida/convite-short.mp4 assets/voz.mp3 'volume=2dB' 76.05 \
    'if(lt(t,16.8),0.8, if(between(t,66.2,71.15),0.25, if(gte(t,71.15),1.35,1)))' 74.9 1.14 salida/convite-short-musica.mp4
fi

if [[ "$QUIERO" == todos || "$QUIERO" == corto ]]; then
  PAGE=index-corto.html FRAMES=frames-corto node render.mjs
  ffmpeg -v error -y -framerate 30 -i frames-corto/f%05d.jpg -i assets/voz2.mp3 -filter_complex "[1:a]apad[v]" \
    -map 0:v -map "[v]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart \
    -t 43 salida/convite-short-corto.mp4
  rm -rf frames-corto stills
  mezclar salida/convite-short-corto.mp4 assets/voz2.mp3 'volume=2dB,apad,atrim=0:43' 43 \
    'if(lt(t,12.0),0.8, if(gte(t,37.85),1.35,1))' 41.3 1.7 salida/convite-short-corto-musica.mp4
fi

if [[ "$QUIERO" == chat ]]; then
  PAGE=chat-imposible.html FRAMES=frames-chat node render.mjs
  PAGE=chat-imposible.html node sfx.mjs salida/sfx-chat.wav
  ffmpeg -v error -y -framerate 30 -i frames-chat/f%05d.jpg -i salida/sfx-chat.wav -c:v libx264 -preset slow -crf 17 \
    -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "salida/01 - chat-imposible.mp4"
  # Con música de fondo: music2.mp3 debajo de los efectos, con fade al final
  ffmpeg -v error -y -i "salida/01 - chat-imposible.mp4" -ss 0.52 -i assets/music2.mp3 -filter_complex "
[1:a]atrim=0:12,asetpts=PTS-STARTPTS,volume=-9dB,afade=t=in:d=0.2,afade=t=out:st=11:d=1[mus];
[0:a][mus]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "salida/01 - chat-imposible-musica.mp4"
  rm -rf frames-chat stills salida/sfx-chat.wav
fi

if [[ "$QUIERO" == scroll ]]; then
  PAGE=scroll-xv.html FRAMES=frames-scroll node render.mjs
  PAGE=scroll-xv.html node sfx.mjs salida/sfx-scroll.wav
  ffmpeg -v error -y -framerate 30 -i frames-scroll/f%05d.jpg -i salida/sfx-scroll.wav -c:v libx264 -preset slow -crf 17 \
    -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "salida/03 - scroll-xv.mp4"
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "salida/03 - scroll-xv.mp4")
  ffmpeg -v error -y -i "salida/03 - scroll-xv.mp4" -ss 0.52 -i assets/music2.mp3 -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-7dB,afade=t=in:d=0.2,afade=t=out:st=$(echo "$DUR - 1.2" | bc):d=1.2[mus];
[0:a][mus]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "salida/03 - scroll-xv-musica.mp4"
  rm -rf frames-scroll stills salida/sfx-scroll.wav
fi

if [[ "$QUIERO" == dentro ]]; then
  PAGE=dentro-invitacion.html FRAMES=frames-dentro node render.mjs
  PAGE=dentro-invitacion.html node sfx.mjs salida/sfx-dentro.wav
  ffmpeg -v error -y -framerate 30 -i frames-dentro/f%05d.jpg -i salida/sfx-dentro.wav -c:v libx264 -preset slow -crf 17 \
    -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "salida/08 - dentro-invitacion.mp4"
  ffmpeg -v error -y -i "salida/08 - dentro-invitacion.mp4" -ss 0.52 -i assets/music2.mp3 -filter_complex "
[1:a]atrim=0:18,asetpts=PTS-STARTPTS,volume=-8dB,afade=t=in:d=0.2,afade=t=out:st=16.8:d=1.2[mus];
[0:a][mus]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "salida/08 - dentro-invitacion-musica.mp4"
  rm -rf frames-dentro stills salida/sfx-dentro.wav
fi

if [[ "$QUIERO" == estilos ]]; then
  # Video 2, "Una invitación, diez estilos": portadas dibujadas con código y cortes al ritmo de funky-groovy.mp3.
  # La música se recorta 0.648 s para que su primer pulso fuerte caiga en el segundo 0 (ver timeline-diez-estilos.js).
  PAGE=diez-estilos.html FRAMES=frames-estilos node render.mjs
  PAGE=diez-estilos.html node sfx.mjs salida/sfx-estilos.wav
  DUR=$(node -e "console.log((120/142*(2+15+3.5)).toFixed(3))")
  ffmpeg -v error -y -framerate 30 -i frames-estilos/f%05d.jpg -ss 0.648 -i assets/funky-groovy.mp3 -i salida/sfx-estilos.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-2dB,afade=t=in:d=0.05,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t $DUR "salida/02 - diez-estilos.mp4"
  rm -rf frames-estilos stills salida/sfx-estilos.wav
fi

if [[ "$QUIERO" == adviento ]]; then
  # Cada día toma un tramo distinto de la canción (8 tiempos más adelante por día, cada 10 días se repite),
  # siempre empezando en el bombo: 0.464 s + k × 8 × 60/95 s.
  mkdir -p salida/adviento
  DIAS=("${@:2}")
  [[ ${#DIAS[@]} -eq 0 ]] && DIAS=($(seq 1 20))
  DUR=$(node -e "console.log((60/95*11).toFixed(3))")
  for D in "${DIAS[@]}"; do
    NN=$(printf '%02d' "$D")
    PAGE=adviento.html QUERY="?dia=$D" FRAMES=frames-adviento node render.mjs > /dev/null
    PAGE=adviento.html QUERY="?dia=$D" node sfx.mjs salida/sfx-adviento.wav > /dev/null
    SS=$(node -e "console.log((0.464 + (($D - 1) % 10) * 8 * 60 / 95).toFixed(3))")
    ffmpeg -v error -y -framerate 30 -i frames-adviento/f%05d.jpg -ss "$SS" -i assets/dear-santa-christmas.mp3 -i salida/sfx-adviento.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=4dB,afade=t=in:d=0.05,afade=t=out:st=$(echo "$DUR - 0.9" | bc):d=0.9[mus];
[2:a]volume=0dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
      -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/adviento/05 - adviento-dia-$NN.mp4"
    rm -rf frames-adviento salida/sfx-adviento.wav
    echo "día $D listo"
  done
  rm -rf stills
fi

if [[ "$QUIERO" == pasos ]]; then
  # La música se recorta 0.032 s para que su primer tiempo caiga en el segundo 0 (ver timeline-cuatro-pasos.js).
  PAGE=cuatro-pasos.html FRAMES=frames-pasos node render.mjs
  PAGE=cuatro-pasos.html node sfx.mjs salida/sfx-pasos.wav
  DUR=$(node -e "console.log((60/108.2*28).toFixed(3))")
  ffmpeg -v error -y -framerate 30 -i frames-pasos/f%05d.jpg -ss 0.032 -i assets/swing-jazz-midnight-club.mp3 -i salida/sfx-pasos.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-1dB,afade=t=in:d=0.05,afade=t=out:st=$(echo "$DUR - 1.2" | bc):d=1.2[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t $DUR "salida/07 - cuatro-pasos.mp4"
  rm -rf frames-pasos stills salida/sfx-pasos.wav
fi

# Videos con efectos y música de fondo: $1 página, $2 salida sin extensión, $3 música, $4 segundo de la música
# en que empieza, $5 volumen de la música
efectos_y_musica() {
  local frames="frames-$(basename "$1" .html)"
  PAGE="$1" FRAMES="$frames" node render.mjs
  PAGE="$1" node sfx.mjs salida/sfx-tmp.wav
  local dur
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 salida/sfx-tmp.wav)
  ffmpeg -v error -y -framerate 30 -i "$frames/f%05d.jpg" -i salida/sfx-tmp.wav -ss "$4" -i "$3" -filter_complex "
[2:a]atrim=0:$dur,asetpts=PTS-STARTPTS,volume=$5,afade=t=in:d=0.05,afade=t=out:st=$(echo "$dur - 1.2" | bc):d=1.2[mus];
[1:a]volume=-3dB[fx];
[fx][mus]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$dur" "salida/$2.mp4"
  rm -rf "$frames" stills salida/sfx-tmp.wav
}

if [[ "$QUIERO" == confirmaciones ]]; then
  # Video 4, "Mira cómo suben las confirmaciones": el panel del cliente dibujado con datos de demostración.
  # happy-rock.mp3 entra en 11.73 s, para que la banda completa (13.28 s) llegue con el panel (segundo 1.55 del video).
  efectos_y_musica confirmaciones.html "04 - confirmaciones" assets/happy-rock.mp3 11.73 -7dB
fi

if [[ "$QUIERO" == playlist ]]; then
  # Video 6, "Elige tu XV por tu playlist": las 8 plantillas de XV años (capturas de shots/).
  # pop-rock-commercial.mp3 entra en 1.03 s, para que su primer golpe caiga en el segundo 0, con los audífonos.
  efectos_y_musica playlist-xv.html "06 - playlist-xv" assets/pop-rock-commercial.mp3 1.03 -2dB
fi

if [[ "$QUIERO" == tipos ]]; then
  # Video 9, "Tipos de invitado en una posada": la versión animada de la publicación 5.
  # happy-christmas.mp3 (100.75 BPM) va desde su primer golpe, en 0.02 s: cada tipo entra en un golpe.
  efectos_y_musica tipos-posada.html "09 - tipos-posada" assets/happy-christmas.mp3 0.02 -4dB
fi

if [[ "$QUIERO" == galeria ]]; then
  # Video 11, "La galería en vivo explicada": QR, foto y muro.
  # dance-upbeat-pop.mp3 (120 BPM) entra en 14.03 s, en un tiempo: dos segundos de subida bajo el gancho y la banda
  # completa en el segundo 2 del video, cuando aparece el QR.
  efectos_y_musica galeria.html "11 - galeria-en-vivo" assets/dance-upbeat-pop.mp3 14.03 -5dB
fi

if [[ "$QUIERO" == cuenta ]]; then
  # Video 12, "Tu boda de 2027 empieza hoy": la cuenta regresiva a medianoche y la invitación.
  # dance-upbeat-pop.mp3 (120 BPM) entra en 59.53 s, en su segunda pausa, para que la banda completa regrese en
  # 64.03 s, justo a medianoche (segundo 4.5 del video).
  efectos_y_musica cuenta-2027.html "12 - cuenta-2027" assets/dance-upbeat-pop.mp3 59.53 -5dB
fi

if [[ "$QUIERO" == comprometidos ]]; then
  # Guion 7, "¿Te comprometiste en Navidad?": el anillo, la libreta y la invitación con su cuenta regresiva.
  # La canción de boda-moderna (125 BPM) entra en 9.86 s, para que el bajo (15.62 s) entre en 5.76 s del video, cuando
  # se abre la invitación.
  efectos_y_musica comprometidos.html "guion 07 - comprometidos" ../../public/invitations/boda-moderna/music.mp3 9.86 -3dB
fi

if [[ "$QUIERO" == anfitrion ]]; then
  # Video 10, "¿Qué tipo de anfitrión eres?": tres preguntas con cuenta de 3 segundos y el resultado.
  # kids-music.mp3 (100 BPM) entra en 17.0 s, donde arranca la parte con toda la banda, en un tiempo fuerte.
  efectos_y_musica anfitrion.html "10 - anfitrion" assets/kids-music.mp3 17.0 -3dB
fi

if [[ "$QUIERO" == oaxaca ]]; then
  # La canción de la demo (public/invitations/boda-oaxaquena/music.mp3, ~100 BPM) entra en 7.9 s, para que su golpe
  # fuerte de 8.85 s caiga en el toque a "¡Que empiece la calenda!" (segundo 0.95 del video).
  PAGE=scroll-oaxaca.html FRAMES=frames-oaxaca node render.mjs
  PAGE=scroll-oaxaca.html node sfx.mjs salida/sfx-oaxaca.wav
  DUR=$(PAGE=scroll-oaxaca.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-oaxaca/f%05d.jpg -ss 7.9 -i ../../public/invitations/boda-oaxaquena/music.mp3 -i salida/sfx-oaxaca.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-1dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-oaxaca.mp4"
  rm -rf frames-oaxaca stills salida/sfx-oaxaca.wav
fi

if [[ "$QUIERO" == osito ]]; then
  # La demo usa la canción de revelacion-osito (public/invitations/revelacion-osito/music.mp3); entra en 7.35 s, para que
  # el golpe de 8.3 s, tras un compás tranquilo, caiga en el toque a "Despertar al osito" (segundo 0.95 del video).
  # Es una canción suave: sube 6 dB para quedar al nivel de los otros videos.
  PAGE=scroll-osito.html FRAMES=frames-osito node render.mjs
  PAGE=scroll-osito.html node sfx.mjs salida/sfx-osito.wav
  DUR=$(PAGE=scroll-osito.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-osito/f%05d.jpg -ss 7.35 -i ../../public/invitations/revelacion-osito/music.mp3 -i salida/sfx-osito.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=6dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-osito.mp4"
  rm -rf frames-osito stills salida/sfx-osito.wav
fi

if [[ "$QUIERO" == estrellas ]]; then
  # La canción de la demo (public/invitations/revelacion-estrellas/music.mp3) va desde el principio: su entrada, en 0.85 s,
  # coincide con el toque a "Abrir el mensaje" (segundo 0.95 del video). Sube 2 dB para quedar al nivel de los otros videos.
  PAGE=scroll-estrellas.html FRAMES=frames-estrellas node render.mjs
  PAGE=scroll-estrellas.html node sfx.mjs salida/sfx-estrellas.wav
  DUR=$(PAGE=scroll-estrellas.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-estrellas/f%05d.jpg -ss 0 -i ../../public/invitations/revelacion-estrellas/music.mp3 -i salida/sfx-estrellas.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=2dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-estrellas.mp4"
  rm -rf frames-estrellas stills salida/sfx-estrellas.wav
fi

if [[ "$QUIERO" == dino ]]; then
  # La canción de la demo (public/invitations/infantil-dino/music.mp3) marca un golpe cada 4 s; entra en 7.15 s para que
  # el de 8.1 s caiga en el toque al huevo (segundo 0.95 del video). Es algo suave: sube 2 dB.
  PAGE=scroll-dino.html FRAMES=frames-dino node render.mjs
  PAGE=scroll-dino.html node sfx.mjs salida/sfx-dino.wav
  DUR=$(PAGE=scroll-dino.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-dino/f%05d.jpg -ss 7.15 -i ../../public/invitations/infantil-dino/music.mp3 -i salida/sfx-dino.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=2dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-dino.mp4"
  rm -rf frames-dino stills salida/sfx-dino.wav
fi

if [[ "$QUIERO" == luz ]]; then
  # La canción de la demo (public/invitations/bautizo-luz/music.mp3) entra en 19.35 s, para que el golpe de 20.3 s, tras
  # una pausa, caiga en el toque a "Encender la vela" (segundo 0.95 del video). Es fuerte: baja 2 dB.
  PAGE=scroll-luz.html FRAMES=frames-luz node render.mjs
  PAGE=scroll-luz.html node sfx.mjs salida/sfx-luz.wav
  DUR=$(PAGE=scroll-luz.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-luz/f%05d.jpg -ss 19.35 -i ../../public/invitations/bautizo-luz/music.mp3 -i salida/sfx-luz.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-2dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-luz.mp4"
  rm -rf frames-luz stills salida/sfx-luz.wav
fi

if [[ "$QUIERO" == jardin ]]; then
  # La canción de la demo (public/invitations/xv-jardin/music.mp3) es una pieza suave que crece hacia el final: entra en
  # 377.35 s, para que el golpe de 378.3 s caiga en el toque a la portada (segundo 0.95 del video), y sube 9 dB.
  PAGE=scroll-jardin.html FRAMES=frames-jardin node render.mjs
  PAGE=scroll-jardin.html node sfx.mjs salida/sfx-jardin.wav
  DUR=$(PAGE=scroll-jardin.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-jardin/f%05d.jpg -ss 377.35 -i ../../public/invitations/xv-jardin/music.mp3 -i salida/sfx-jardin.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=9dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-jardin.mp4"
  rm -rf frames-jardin stills salida/sfx-jardin.wav
fi

if [[ "$QUIERO" == deco ]]; then
  # La canción de la demo (public/invitations/boda-deco/music.mp3) entra en 12.65 s, para que el golpe de 13.6 s, tras un
  # corte, caiga en el toque a "Abrir las puertas" (segundo 0.95 del video). Es fuerte: baja 3 dB.
  PAGE=scroll-deco.html FRAMES=frames-deco node render.mjs
  PAGE=scroll-deco.html node sfx.mjs salida/sfx-deco.wav
  DUR=$(PAGE=scroll-deco.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-deco/f%05d.jpg -ss 12.65 -i ../../public/invitations/boda-deco/music.mp3 -i salida/sfx-deco.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-3dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-deco.mp4"
  rm -rf frames-deco stills salida/sfx-deco.wav
fi

if [[ "$QUIERO" == floral ]]; then
  # La canción de la demo (public/invitations/cumpleanos-floral/music.mp3) entra en 40.35 s, para que el golpe de 41.3 s,
  # tras un breve descanso, caiga en el toque al sobre (segundo 0.95 del video). Sube 1 dB.
  PAGE=scroll-floral.html FRAMES=frames-floral node render.mjs
  PAGE=scroll-floral.html node sfx.mjs salida/sfx-floral.wav
  DUR=$(PAGE=scroll-floral.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-floral/f%05d.jpg -ss 40.35 -i ../../public/invitations/cumpleanos-floral/music.mp3 -i salida/sfx-floral.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=1dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-floral.mp4"
  rm -rf frames-floral stills salida/sfx-floral.wav
fi

if [[ "$QUIERO" == atardecer ]]; then
  # La canción de la demo (public/invitations/boda-atardecer/music.mp3) entra en 121.15 s, en su pausa, para que vuelva
  # con todo en 122.1 s, justo en el toque a "Ver la invitación" (segundo 0.95 del video). Es fuerte: baja 5 dB.
  PAGE=scroll-atardecer.html FRAMES=frames-atardecer node render.mjs
  PAGE=scroll-atardecer.html node sfx.mjs salida/sfx-atardecer.wav
  DUR=$(PAGE=scroll-atardecer.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-atardecer/f%05d.jpg -ss 121.15 -i ../../public/invitations/boda-atardecer/music.mp3 -i salida/sfx-atardecer.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-5dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-atardecer.mp4"
  rm -rf frames-atardecer stills salida/sfx-atardecer.wav
fi

if [[ "$QUIERO" == carreras ]]; then
  # La demo usa la canción de infantil-espacial (public/invitations/infantil-espacial/music.mp3): entra desde 1.95 s,
  # mientras crece, para que arranque con todo en 2.9 s, justo en el toque al sobre (segundo 0.95). Es fuerte: baja 6 dB.
  PAGE=scroll-carreras.html FRAMES=frames-carreras node render.mjs
  PAGE=scroll-carreras.html node sfx.mjs salida/sfx-carreras.wav
  DUR=$(PAGE=scroll-carreras.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-carreras/f%05d.jpg -ss 1.95 -i ../../public/invitations/infantil-espacial/music.mp3 -i salida/sfx-carreras.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-6dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-carreras.mp4"
  rm -rf frames-carreras stills salida/sfx-carreras.wav
fi

if [[ "$QUIERO" == lunares ]]; then
  # La demo usa la canción de infantil-unicornio (public/invitations/infantil-unicornio/music.mp3): entra en 3.85 s,
  # en la introducción, para que el ritmo completo llegue en 4.8 s, justo en el toque al sobre (segundo 0.95). Baja 2 dB.
  PAGE=scroll-lunares.html FRAMES=frames-lunares node render.mjs
  PAGE=scroll-lunares.html node sfx.mjs salida/sfx-lunares.wav
  DUR=$(PAGE=scroll-lunares.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-lunares/f%05d.jpg -ss 3.85 -i ../../public/invitations/infantil-unicornio/music.mp3 -i salida/sfx-lunares.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-2dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-lunares.mp4"
  rm -rf frames-lunares stills salida/sfx-lunares.wav
fi

if [[ "$QUIERO" == aurora ]]; then
  # La canción de la demo (public/invitations/xv-aurora/music.mp3) entra en 70.15 s, en su pausa, para que vuelva
  # en 71.1 s, justo en el toque a "Abrir mi invitación" (segundo 0.95 del video). Es suave: sube 7 dB.
  PAGE=scroll-aurora.html FRAMES=frames-aurora node render.mjs
  PAGE=scroll-aurora.html node sfx.mjs salida/sfx-aurora.wav
  DUR=$(PAGE=scroll-aurora.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-aurora/f%05d.jpg -ss 70.15 -i ../../public/invitations/xv-aurora/music.mp3 -i salida/sfx-aurora.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=7dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-aurora.mp4"
  rm -rf frames-aurora stills salida/sfx-aurora.wav
fi

if [[ "$QUIERO" == cristal ]]; then
  # La canción de la demo (public/invitations/xv-cristal/music.mp3) entra en 43.53 s para que su parte fuerte empiece
  # en 44.48 s, justo en el toque a "Abrir la invitación" (segundo 0.95 del video). Sube 3 dB.
  PAGE=scroll-cristal.html FRAMES=frames-cristal node render.mjs
  PAGE=scroll-cristal.html node sfx.mjs salida/sfx-cristal.wav
  DUR=$(PAGE=scroll-cristal.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-cristal/f%05d.jpg -ss 43.53 -i ../../public/invitations/xv-cristal/music.mp3 -i salida/sfx-cristal.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=3dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-cristal.mp4"
  rm -rf frames-cristal stills salida/sfx-cristal.wav
fi

if [[ "$QUIERO" == playa ]]; then
  # La canción de la demo (public/invitations/boda-playa/music.mp3) entra en 75.29 s, al final de su pausa, para que
  # vuelva en 76.24 s, justo en el toque a "Abrir el mensaje" (segundo 0.95 del video). Es fuerte: baja 3 dB.
  PAGE=scroll-playa.html FRAMES=frames-playa node render.mjs
  PAGE=scroll-playa.html node sfx.mjs salida/sfx-playa.wav
  DUR=$(PAGE=scroll-playa.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-playa/f%05d.jpg -ss 75.29 -i ../../public/invitations/boda-playa/music.mp3 -i salida/sfx-playa.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-3dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-playa.mp4"
  rm -rf frames-playa stills salida/sfx-playa.wav
fi

if [[ "$QUIERO" == clasica ]]; then
  # La canción de la demo (public/invitations/boda-clasica/music.mp3) entra en 76.57 s para que el piano crezca en
  # 77.52 s, justo en el toque al sobre (segundo 0.95 del video), y siga en su parte más llena. Sube 1 dB.
  PAGE=scroll-clasica.html FRAMES=frames-clasica node render.mjs
  PAGE=scroll-clasica.html node sfx.mjs salida/sfx-clasica.wav
  DUR=$(PAGE=scroll-clasica.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-clasica/f%05d.jpg -ss 76.57 -i ../../public/invitations/boda-clasica/music.mp3 -i salida/sfx-clasica.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=1dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-clasica.mp4"
  rm -rf frames-clasica stills salida/sfx-clasica.wav
fi

if [[ "$QUIERO" == safari ]]; then
  # La canción de la demo (public/invitations/baby-shower-safari/music.mp3) entra en 8.95 s para que su compás
  # fuerte caiga en 9.9 s, justo en el toque a "Entrar a la aventura" (segundo 0.95 del video).
  PAGE=scroll-safari.html FRAMES=frames-safari node render.mjs
  PAGE=scroll-safari.html node sfx.mjs salida/sfx-safari.wav
  DUR=$(PAGE=scroll-safari.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-safari/f%05d.jpg -ss 8.95 -i ../../public/invitations/baby-shower-safari/music.mp3 -i salida/sfx-safari.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=0dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-safari.mp4"
  rm -rf frames-safari stills salida/sfx-safari.wav
fi

if [[ "$QUIERO" == lluvia ]]; then
  # La canción de la demo (public/invitations/baby-shower-lluvia/music.mp3) entra en 0.87 s, en su silencio inicial,
  # para que empiece en 1.82 s, justo en el toque a "Abrir el paraguas" (segundo 0.95 del video).
  PAGE=scroll-lluvia.html FRAMES=frames-lluvia node render.mjs
  PAGE=scroll-lluvia.html node sfx.mjs salida/sfx-lluvia.wav
  DUR=$(PAGE=scroll-lluvia.html node -e "
    const { chromium } = require('playwright-core');
    (async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
      await p.goto(require('url').pathToFileURL(process.env.PAGE).href); await p.evaluate(() => window.ready);
      console.log(await p.evaluate(() => window.DURATION)); await b.close(); })();")
  ffmpeg -v error -y -framerate 30 -i frames-lluvia/f%05d.jpg -ss 0.87 -i ../../public/invitations/baby-shower-lluvia/music.mp3 -i salida/sfx-lluvia.wav -filter_complex "
[1:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=0dB,afade=t=in:d=0.1,afade=t=out:st=$(echo "$DUR - 1.3" | bc):d=1.3[mus];
[2:a]volume=-7dB[fx];
[mus][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" \
    -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "salida/03 - scroll-lluvia.mp4"
  rm -rf frames-lluvia stills salida/sfx-lluvia.wav
fi

ls -la salida
