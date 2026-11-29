// Línea de tiempo del "Adviento de invitaciones" (≈7 s por día): se abre la puerta del día y detrás está la portada
// de una demo (shots/<slug>-00.png); un toque la abre (-01.png) y sale su frase. El día viene de ?dia=N.
// Los tiempos siguen los pulsos fuertes de assets/funky-groovy.mp3 (cada 0.845 s), como en el video 2.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const DAYS = [
  ['boda-clasica', 'Boda', 'Clásica', 'Dorada, elegante y para siempre&nbsp;<span class="emo">💍</span>'],
  ['infantil-dino', 'Fiesta infantil', 'Dinosaurios', 'Para la fiesta más rugidora del año&nbsp;<span class="emo">🦖</span>'],
  ['xv-celestial', 'XV años', 'Noche celestial', 'Sus XV bajo un cielo de estrellas&nbsp;<span class="emo">✨</span>'],
  ['bautizo-nube', 'Bautizo', 'Nube', 'Un regalo del cielo para su bautizo&nbsp;<span class="emo">☁️</span>'],
  ['boda-floral', 'Boda', 'Floral', 'Flores, romance y su canción favorita&nbsp;<span class="emo">🌸</span>'],
  ['revelacion-estrellas', 'Revelación de género', 'Estrellas', '¿Niño o niña? Lo trae la cigüeña&nbsp;<span class="emo">🌙</span>'],
  ['xv-disco', 'XV años', 'Noche disco', 'Una quinceañera que brilla en la pista&nbsp;<span class="emo">🪩</span>'],
  ['cumpleanos-confeti', 'Cumpleaños', 'Confeti', 'Para cumplir años entre confeti&nbsp;<span class="emo">🎉</span>'],
  ['boda-deco', 'Boda', 'Art déco', 'Una noche de gala al estilo de los años 20&nbsp;<span class="emo">🥂</span>'],
  ['baby-shower-safari', 'Baby shower', 'Safari', 'Un baby shower lleno de aventuras&nbsp;<span class="emo">🐘</span>'],
  ['xv-jardin', 'XV años', 'Jardín encantado', 'Sus XV en un jardín de cuento&nbsp;<span class="emo">🌷</span>'],
  ['boda-mediterranea', 'Boda', 'Mediterránea', 'Para quienes se casan frente al mar&nbsp;<span class="emo">🌊</span>'],
  ['infantil-unicornio', 'Fiesta infantil', 'Unicornio', 'Arcoíris, brillos y un unicornio&nbsp;<span class="emo">🦄</span>'],
  ['xv-paris', 'XV años', 'París', 'Sus XV con un toque de París&nbsp;<span class="emo">🗼</span>'],
  ['bautizo-olivo', 'Bautizo', 'Olivo', 'Sencilla, natural y llena de paz&nbsp;<span class="emo">🌿</span>'],
  ['boda-atardecer', 'Boda', 'Al atardecer', 'Para decir «sí» al caer el sol&nbsp;<span class="emo">🌅</span>'],
  ['cumpleanos-grafito', 'Cumpleaños', 'Grafito', 'Elegante, para festejar a cualquier edad&nbsp;<span class="emo">🖤</span>'],
  ['xv-mariposas', 'XV años', 'Mariposas', 'Para una quinceañera que echa a volar&nbsp;<span class="emo">🦋</span>'],
  ['baby-shower-lluvia', 'Baby shower', 'Lluvia de amor', 'Una lluvia de amor para quien viene en camino&nbsp;<span class="emo">☂️</span>'],
  ['boda-serena', 'Boda', 'Serena', 'Con su foto favorita desde la portada&nbsp;<span class="emo">💙</span>'],
];
const DOORS = ['#b23a4e', '#2e6a58', '#3a4c8c', '#8a4f9e'];
const DAY = Math.min(20, Math.max(1, Number(new URLSearchParams(location.search).get('dia')) || 1));
const [SLUG, KIND, LABEL, PHRASE] = DAYS[DAY - 1];

const P = 120 / 142;
const DURATION = +(8.5 * P).toFixed(3);
const SFX = [];
const tl = gsap.timeline({ paused: true });
let seed = 7 + DAY * 13;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const $ = (s) => document.querySelector(s);
const star = (size, fill) => `<svg width="${size}" height="${size}" viewBox="-10 -10 20 20"><path d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10Z" fill="${fill}"/></svg>`;

// ---------- Contenido del día ----------
document.documentElement.style.setProperty('--door', DOORS[(DAY - 1) % DOORS.length]);
$('#num').textContent = DAY;
$('#screen').innerHTML = `<img src="shots/${SLUG}-00.png"><img src="shots/${SLUG}-01.png">`;
$('#kind').textContent = KIND.toUpperCase();
$('#label').textContent = LABEL;
$('#phrase').innerHTML = PHRASE;
$('#nextTxt').innerHTML = DAY < 20 ? `Mañana, puerta ${DAY + 1}` : '¡Fin del adviento!';
$('#cta').innerHTML = DAY < 20
  ? 'Síguenos para abrir la que sigue&nbsp;<span class="emo">🎁</span>'
  : '¿Cuál fue tu favorita? Cuéntanos&nbsp;<span class="emo">👇</span>';
if (DAY === 20) $('#next small').textContent = 'GRACIAS POR ABRIRLAS';
const prog = $('#prog');
for (let d = 1; d <= 20; d++) {
  const i = document.createElement('i');
  if (d < DAY) i.className = 'past';
  if (d === DAY) i.className = 'today';
  prog.append(i);
}
const today = prog.children[DAY - 1];
const dstars = $('#dstars');
for (let k = 0; k < 9; k++) {
  const s = document.createElement('div');
  s.innerHTML = star(rnd(18, 40), '#fffdf9');
  s.firstChild.style.cssText = `left:${rnd(50, 420)}px;top:${rnd(320, 990)}px;opacity:${rnd(0.25, 0.6)}`;
  dstars.append(s.firstChild);
}

// ---------- Fondo: nieve y luces ----------
const snow = $('#snow');
for (let k = 0; k < 60; k++) {
  const f = document.createElement('i');
  const r = rnd(4, 14);
  f.style.cssText = `width:${r}px;height:${r}px;left:${rnd(0, 1080)}px;top:0;opacity:${rnd(0.25, 0.8)};filter:blur(${r > 10 ? 2 : 0}px)`;
  snow.append(f);
  const y0 = rnd(-1300, 1900), v = 60 + r * 12;
  tl.fromTo(f, { y: y0, x: 0 }, { y: y0 + v * DURATION, x: rnd(-60, 60), duration: DURATION, ease: 'none' }, 0);
}
const BULBS = ['#ffd36b', '#ff6b8a', '#7ad3c7', '#fffdf9'];
let lights = '<svg viewBox="0 0 1080 240"><defs>';
BULBS.forEach((c, i) => { lights += `<radialGradient id="lg${i}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`; });
lights += '</defs><path d="M-20 34 Q270 178 540 70 Q810 178 1100 34" fill="none" stroke="#120a12" stroke-width="4"/>';
const quad = ([x0, y0], [cx, cy], [x1, y1], t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
let b = 0;
for (const [a, c, e] of [[[-20, 34], [270, 178], [540, 70]], [[540, 70], [810, 178], [1100, 34]]]) {
  for (let k = 1; k <= 7; k++) {
    const [x, y] = quad(a, c, e, k / 8);
    const ci = b % 4;
    lights += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="lgl g${b % 2}" cy="26" r="46" fill="url(#lg${ci})"/><rect x="-6" y="0" width="12" height="12" rx="3" fill="#2a1a2b"/><ellipse class="lb" cy="26" rx="11" ry="16" fill="${BULBS[ci]}"/></g>`;
    b++;
  }
}
$('#lights').innerHTML = lights + '</svg>';
// Las luces alternan en cada tiempo (dos por pulso fuerte)
for (let k = 0; k < 17; k++) {
  const on = k % 2 ? '.g1' : '.g0', off = k % 2 ? '.g0' : '.g1';
  tl.set(on, { opacity: 1 }, k * P / 2);
  tl.set(off, { opacity: 0.35 }, k * P / 2);
}

// ---------- 0 – 2P: la puerta cerrada ----------
const rise = (el, t, d = 0.4) => tl.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: d, ease: 'back.out(2)' }, t);
tl.fromTo('#hook', { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0);
tl.fromTo('#box', { y: 600, rotation: -6 }, { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.3)' }, 0);
tl.fromTo('#num', { scale: 0.3 }, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }, 0.25);
tl.fromTo(today, { scale: 1 }, { scale: 1.35, duration: P / 2, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0);
SFX.push([0, 'whoosh'], [0.3, 'pop']);
// Toc, toc
tl.to('#door', { keyframes: { rotation: [0, -2.5, 2.5, -1.5, 0], ease: 'none' }, duration: 0.35, transformOrigin: '50% 100%' }, P);
SFX.push([P, 'tap'], [P + 0.17, 'tap']);
tl.fromTo('#rip', { left: 400, top: 540, scale: 0.3, opacity: 1 }, { scale: 2.2, opacity: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, 1.6 * P);
SFX.push([1.6 * P, 'tap']);

// ---------- 2P: se abre ----------
const OPEN = 2 * P;
tl.to('#door', { rotationY: -108, duration: 0.55, ease: 'power2.in' }, OPEN - 0.25);
tl.to('#door', { autoAlpha: 0, duration: 0.15 }, OPEN + 0.25);
tl.fromTo('#glow', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' }, OPEN - 0.1);
tl.to('#glow', { opacity: 0.35, duration: 1.2, ease: 'power1.out' }, OPEN + 0.4);
tl.fromTo('#ph', { scale: 0.94 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, OPEN);
tl.to('#hook', { autoAlpha: 0, y: -40, duration: 0.2, ease: 'power2.in' }, OPEN - 0.2);
rise('#name', OPEN + 0.05);
tl.set(today, { backgroundColor: '#dfa33f', borderColor: '#dfa33f' }, OPEN);
SFX.push([OPEN - 0.25, 'whoosh'], [OPEN, 'chime']);
const burst = $('#burst');
for (let k = 0; k < 16; k++) {
  const s = document.createElement('div');
  s.innerHTML = star(rnd(26, 60), k % 3 ? '#f3cd7a' : '#fffdf9');
  const el = s.firstChild;
  el.style.cssText = 'left:510px;top:990px';
  burst.append(el);
  const a = (k / 16) * Math.PI * 2 + rnd(-0.2, 0.2), d = rnd(330, 560);
  tl.fromTo(el, { opacity: 0, x: 0, y: 0, scale: 0.3, rotation: 0 },
    { opacity: 1, x: Math.cos(a) * d, y: Math.sin(a) * d * 1.3, scale: rnd(0.8, 1.4), rotation: rnd(-180, 180), duration: 0.8, ease: 'power3.out' }, OPEN + 0.05);
  tl.to(el, { opacity: 0, duration: 0.35 }, OPEN + 0.6 + rnd(0, 0.2));
}

// ---------- 3P: la frase; 4P: un toque abre la invitación ----------
rise('#phrase', 3 * P);
SFX.push([3 * P, 'pop']);
tl.fromTo('#rip', { left: 240, top: 640, scale: 0.3, opacity: 1 }, { scale: 2.2, opacity: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, 4 * P - 0.1);
SFX.push([4 * P - 0.1, 'tap']);
const second = $('#screen img + img');
tl.fromTo(second, { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out' }, 4 * P);
tl.fromTo('#ph', { scale: 1.03 }, { scale: 1, duration: 0.35, ease: 'power2.out', immediateRender: false }, 4 * P);
tl.to('#ph', { y: -10, duration: P, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 2 * P);

// ---------- 6P: lo que sigue ----------
const END = 6 * P;
tl.to('#name', { autoAlpha: 0, y: -40, duration: 0.2, ease: 'power2.in' }, END - 0.2);
rise('#next', END);
tl.to('#phrase', { autoAlpha: 0, y: -30, duration: 0.2, ease: 'power2.in' }, END - 0.2);
rise('#cta', END + 0.1);
if (DAY < 20) {
  const nxt = prog.children[DAY];
  tl.fromTo(nxt, { scale: 1 }, { scale: 1.4, borderColor: '#fffdf9', duration: P / 2, ease: 'sine.inOut', yoyo: true, repeat: 3 }, END);
}
SFX.push([END, 'pop'], [END + 0.1, 'pop2']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.load("600 100px Cormorant", 'Adviento 0123456789')
  .then(() => document.fonts.ready)
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre adviento.html?dia=3#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
