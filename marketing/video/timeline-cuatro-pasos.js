// Línea de tiempo del video "De la idea al enlace en 4 pasos" (≈15.5 s) con la demo boda-floral.
// Los cortes caen en los tiempos de assets/swing-jazz-midnight-club.mp3 (≈108 BPM), que build.sh recorta para
// que el primer tiempo caiga en el segundo 0. Gancho de 4 tiempos, 5 por paso y 4 de cierre.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const B = 60 / 108.2;
const STEP0 = 4 * B, EACH = 5 * B;
const OUT = STEP0 + 4 * EACH;
const DURATION = +(OUT + 4 * B).toFixed(3);
const DOMAIN = 'convite.smsoluciones.online';
const PHOTOS = '../../public/invitations/boda-clasica/images/';
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const emo = (s) => s.replace(/(\p{Extended_Pictographic}(‍\p{Extended_Pictographic}|️)*)/gu, '<span class="emo">$1</span>');
let seed = 17;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };

const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3, rotation: o.rot ?? 0 },
  { autoAlpha: 1, scale: 1, rotation: 0, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
const out = (el, t) => tl.to(el, { autoAlpha: 0, y: -40, duration: 0.2, ease: 'power2.in' }, t);
// Toque en la pantalla (coordenadas dentro del teléfono)
const tap = (t, x, y) => {
  tl.fromTo('#rip', { left: x, top: y, scale: 0.3, opacity: 1 }, { scale: 2.2, opacity: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, t);
  SFX.push([t, 'tap']);
};

// ---------- Iconos de los pasos (SVG dibujado aquí) ----------
const STROKE = 'fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = [
  // Diseño: tres tarjetas que se abren en abanico
  `<g ${STROKE}><rect class="c1" x="18" y="10" width="28" height="44" rx="5"/><rect class="c2" x="18" y="10" width="28" height="44" rx="5"/><rect class="c3" x="18" y="10" width="28" height="44" rx="5" fill="currentColor" fill-opacity=".18"/></g>`,
  // Datos: globo de chat con puntos que escriben
  `<g ${STROKE}><path d="M10 14 h44 a6 6 0 0 1 6 6 v22 a6 6 0 0 1 -6 6 h-26 l-12 10 v-10 h-6 a6 6 0 0 1 -6 -6 v-22 a6 6 0 0 1 6 -6z"/></g>
   <g fill="currentColor"><circle class="d" cx="22" cy="31" r="4"/><circle class="d" cx="32" cy="31" r="4"/><circle class="d" cx="42" cy="31" r="4"/></g>`,
  // Revisión: ojo con palomita
  `<g ${STROKE}><path class="eye" d="M4 32 C16 12 48 12 60 32 C48 52 16 52 4 32z"/><circle class="iris" cx="32" cy="32" r="9"/></g>
   <path class="tick" pathLength="1" d="M40 46 l7 7 l14 -16" fill="none" stroke="#1f9d6b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  // Enlace: avión de papel
  `<g class="plane" ${STROKE}><path d="M6 30 L58 8 L44 56 L30 38 Z"/><path d="M58 8 L30 38 L30 52 L38 43"/></g>`,
];
const LABELS = ['Diseño', 'Datos', 'Revisión', 'Enlace'];
const steps = $('#steps');
const nodes = LABELS.map((label, i) => {
  const n = document.createElement('div');
  n.className = 'node';
  n.style.left = `${75 + i * (730 / 3)}px`;
  n.style.color = '#fffdf9';
  n.innerHTML = `<svg viewBox="0 0 64 64">${ICONS[i]}</svg><em>${i + 1}</em><label>${label}</label>`;
  steps.append(n);
  return n;
});

// ---------- Gancho (0 – 4 tiempos) ----------
tl.set('#steps', { visibility: 'visible' }, 0);
tl.fromTo('#k1', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(2)' }, 0);
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, B);
pop('#k3', 2 * B, { from: 0.5 });
SFX.push([0, 'pop'], [B, 'pop'], [2 * B, 'pop2']);
// Los cuatro pasos aparecen grandes en el centro y bajan a su lugar
tl.fromTo('#steps', { y: -620, scale: 1.12 }, { y: -620, scale: 1.12, duration: 0.01 }, 0);
nodes.forEach((n, i) => {
  const t = 2 * B + 0.2 + i * (B / 2);
  tl.fromTo(n, { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, t);
  SFX.push([t, 'pop2']);
});
tl.fromTo('#steps label', { color: '#fffdf9' }, { color: '#fffdf9', duration: 0.01 }, 0);
tl.to(['#k1', '#k2', '#k3'], { autoAlpha: 0, y: -80, duration: 0.25, ease: 'power2.in', stagger: 0.04 }, STEP0 - 0.3);
tl.to('#steps', { y: 0, scale: 1, duration: 0.5, ease: 'power3.inOut' }, STEP0 - 0.3);
tl.to('#steps label', { color: '#2a1a2b', duration: 0.3 }, STEP0 - 0.1);
tl.set('#sc1', { autoAlpha: 1 }, STEP0 - 0.3);
tl.fromTo('#sc1', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.5, ease: 'power3.inOut' }, STEP0 - 0.3);
tl.fromTo('#ph', { y: 700, rotation: 8 }, { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.2)' }, STEP0 - 0.2);
tl.set('#sc0', { autoAlpha: 0 }, STEP0 + 0.3);
SFX.push([STEP0 - 0.3, 'whoosh']);

// ---------- Los pasos ----------
const HEADS = [
  ['Eliges tu diseño', '36 diseños para cada tipo de fiesta'],
  ['Nos mandas tus datos', 'Nombres, fecha, lugares, fotos y su canción'],
  ['Revisas tu invitación', 'La ves completa antes de compartirla'],
  ['Compartes el enlace', 'Por WhatsApp, a todos tus invitados'],
];
const hd = $('#hd');
const heads = HEADS.map(([title, sub], i) => {
  const h = document.createElement('div');
  h.className = 'h';
  h.innerHTML = `<small>PASO ${i + 1} DE 4</small><b>${title}</b><span class="sub">${sub}</span>`;
  hd.append(h);
  return h;
});
const screens = $$('.scr');
const at = (i) => STEP0 + i * EACH;
heads.forEach((h, i) => {
  const t = at(i);
  if (i) {
    out(heads[i - 1], t - 0.25);
    tl.set(screens[i], { visibility: 'visible', zIndex: i + 1 }, t - 0.25);
    tl.fromTo(screens[i], { xPercent: 100 }, { xPercent: 0, duration: 0.35, ease: 'power3.inOut', immediateRender: false }, t - 0.25);
    tl.to(screens[i - 1], { xPercent: -35, duration: 0.35, ease: 'power3.inOut' }, t - 0.25);
    tl.set(screens[i - 1], { visibility: 'hidden' }, t + 0.15);
    SFX.push([t - 0.25, 'whoosh']);
  } else {
    tl.set(screens[0], { visibility: 'visible' }, t - 0.3);
  }
  tl.fromTo(h, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, t - 0.05);
  tl.fromTo($('b', h), { scale: 0.85 }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)' }, t - 0.05);
  // Paso activo en la barra de abajo
  tl.to(nodes[i], { scale: 1.28, backgroundColor: '#dfa33f', color: '#2a1a2b', duration: 0.3, ease: 'back.out(2.5)' }, t);
  if (i) tl.to(nodes[i - 1], { scale: 1, backgroundColor: '#2a1a2b', color: '#dfa33f', duration: 0.25 }, t);
  tl.to('#fill', { scaleX: i / 3, duration: 0.4, ease: 'power2.out' }, t);
  tl.fromTo('#ph', { scale: 1.025 }, { scale: 1, duration: 0.35, ease: 'power2.out', immediateRender: false }, t);
  SFX.push([t, 'pop']);
});
tl.to(nodes[3], { scale: 1, backgroundColor: '#2a1a2b', color: '#dfa33f', duration: 0.25 }, OUT - 0.3);

// Animación de cada icono mientras su paso está activo
const ic = nodes.map((n) => n.querySelector('svg'));
tl.fromTo($('.c1', ic[0]), { rotation: 0, svgOrigin: '32 56' }, { rotation: -22, duration: 0.35, ease: 'back.out(2)', yoyo: true, repeat: 3, repeatDelay: B - 0.35 }, at(0) + 0.1);
tl.fromTo($('.c3', ic[0]), { rotation: 0, svgOrigin: '32 56' }, { rotation: 22, duration: 0.35, ease: 'back.out(2)', yoyo: true, repeat: 3, repeatDelay: B - 0.35 }, at(0) + 0.1);
$$('.d', ic[1]).forEach((d, k) => tl.fromTo(d, { y: 0 }, { y: -7, duration: B / 4, ease: 'sine.inOut', yoyo: true, repeat: 9 }, at(1) + k * (B / 6)));
tl.fromTo($('.tick', ic[2]), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, at(2) + 3 * B);
tl.fromTo($('.eye', ic[2]), { scaleY: 1, svgOrigin: '32 32' }, { scaleY: 0.1, duration: 0.08, yoyo: true, repeat: 1 }, at(2) + 1.5 * B);
tl.fromTo($('.iris', ic[2]), { x: -6 }, { x: 6, duration: B, ease: 'sine.inOut', yoyo: true, repeat: 1 }, at(2) + 0.2);
tl.fromTo($('.plane', ic[3]), { x: 0, y: 0, rotation: 0, svgOrigin: '32 32' }, { keyframes: [
  { x: 34, y: -26, rotation: 12, opacity: 0, duration: 0.35, ease: 'power2.in' },
  { x: -30, y: 24, rotation: 0, opacity: 0, duration: 0.01 },
  { x: 0, y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }] }, at(3) + 2 * B);

// ---------- Paso 1: el catálogo ----------
const TILES = [['boda-clasica-01', 'Clásica'], ['boda-floral-01', 'Floral'], ['boda-mediterranea-01', 'Mediterránea'], ['boda-deco-01', 'Art déco'],
  ['boda-atardecer-01', 'Al atardecer'], ['boda-botanica-01', 'Botánica']];
const grid = $('#grid');
TILES.forEach(([s, name]) => grid.insertAdjacentHTML('beforeend', `<div class="tile"><img src="shots/${s}.png"><em>${name}</em><div class="sel"></div><div class="ok">✓</div></div>`));
const floral = grid.children[1];
tl.fromTo(grid, { y: 120 }, { y: -60, duration: 2 * B, ease: 'power2.out' }, at(0));
tl.fromTo(grid.children, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.06 }, at(0));
tap(at(0) + 2 * B, 395, 560);
tl.to($('.sel', floral), { opacity: 1, duration: 0.15 }, at(0) + 2 * B + 0.05);
tl.fromTo($('.ok', floral), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, at(0) + 2 * B + 0.1);
tl.to(floral, { scale: 1.06, duration: 0.15, yoyo: true, repeat: 1 }, at(0) + 2 * B);
SFX.push([at(0) + 2 * B + 0.1, 'ding']);
// La portada elegida crece hasta llenar la pantalla
tl.set('#zoom', { visibility: 'visible' }, at(0) + 3.2 * B);
tl.fromTo('#zoom', { clipPath: 'inset(28% 6% 33% 52% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.5, ease: 'power3.inOut' }, at(0) + 3.2 * B);

// ---------- Paso 2: el chat con Convite ----------
const m2 = $('#m2');
const CHAT = [
  [0.15, 'out', '¡Hola! Quiero la <b>Boda floral</b> 🌸'],
  [0.7, 'out', 'Somos Daniela y Sebastián 💍<br>29 de enero de 2027 · 4:00 pm'],
  [1.3, 'out', '📍 Parroquia de San Rafael<br>🥂 Jardín Los Olivos'],
  [1.85, 'out', `<div class="pics">${['02', '01', '05', '03'].map((n) => `<div><img src="${PHOTOS}${n}.jpeg"></div>`).join('')}</div>Nuestras fotos 📸`],
  [2.3, 'out', `<div class="audio"><span class="pl">▶</span><span class="wf">${Array.from({ length: 22 }, () => `<i style="height:${rnd(14, 50).toFixed(0)}px"></i>`).join('')}</span></div>Nuestra canción 🎵`],
  [2.75, 'in', '¡Qué bonito! ✨ Te la mandamos lista para que la revises'],
];
const chat2 = CHAT.map(([dt, side, html]) => {
  const el = document.createElement('div');
  el.className = `m ${side === 'out' ? 'out' : ''}`;
  el.innerHTML = `${emo(html)}<span class="t">10:2${Math.round(dt)} ${side === 'out' ? '<s class="blue">✓✓</s>' : ''}</span>`;
  m2.append(el);
  return { t: at(1) + dt, el, out: side === 'out' };
});
tl.set('#s2sub', { textContent: 'escribiendo…' }, at(1) + 2.4);
tl.set('#s2sub', { textContent: 'en línea' }, at(1) + 2.75);

// ---------- Paso 3: la revisión ----------
const chk = $('#chk');
const ITEMS = ['Nombres y fecha', 'Lugares y mapas', 'Fotos y canción'];
ITEMS.forEach((s) => chk.insertAdjacentHTML('beforeend', `<div class="row2"><span class="bx"><b>✓</b></span>${s}</div>`));
tl.fromTo('#i1', { y: 0 }, { y: -40, duration: 1.6 * B, ease: 'sine.inOut' }, at(2));
tl.fromTo('#i2', { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.45, ease: 'power3.inOut' }, at(2) + 1.6 * B);
tl.fromTo(chk, { y: 300, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.4)' }, at(2) + 0.3);
$$('.row2', chk).forEach((r, k) => {
  const t = at(2) + B + k * B * 0.75;
  tl.fromTo($('b', r), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(3)' }, t);
  tl.to($('.bx', r), { backgroundColor: '#dfa33f', duration: 0.15 }, t);
  SFX.push([t, 'pop2']);
});
pop('#stamp', at(2) + 3.6 * B, { from: 2.2, d: 0.3 });
SFX.push([at(2) + 3.6 * B, 'ding']);

// ---------- Paso 4: el enlace en el grupo ----------
const m4 = $('#m4');
const link = document.createElement('div');
link.className = 'm out link';
link.style.position = 'relative';
link.innerHTML = `<div class="lprev"><div class="img"><img src="shots/boda-floral-01.png"></div>
  <div class="tx"><b>Daniela &amp; Sebastián</b><p>Nuestra boda · fecha, mapa y confirmación</p><u>${DOMAIN}</u></div></div>
  <span class="url">${DOMAIN}<wbr>/i/daniela-sebastian</span><span class="t">12:00 <s id="ticks">✓✓</s></span>
  <div class="react h" id="react">${emo('❤️😍🙌')} 18</div>`;
m4.append(link);
const REPLIES = [['Tía Lupita', '#b84c74', '¡Qué hermosa! Ahí estaremos 🙌'], ['Primo Toño', '#4b93a4', 'Ya confirmé ✅']];
const chat4 = [{ t: at(3) + 0.2, el: link, out: true }];
REPLIES.forEach(([who, c, text], k) => {
  const el = document.createElement('div');
  el.className = 'm';
  el.style.setProperty('--c', c);
  if (!k) el.style.marginTop = '30px';
  el.innerHTML = `<i>${who}</i>${emo(text)}`;
  m4.append(el);
  chat4.push({ t: at(3) + 1.6 + k * 0.55, el });
});
tl.set('#ticks', { className: 'blue' }, at(3) + 0.9);
pop('#react', at(3) + 1.1, { from: 0.2 });
SFX.push([at(3) + 1.1, 'pop2']);

// ---------- Cierre ----------
tl.set('#sc2', { autoAlpha: 1 }, OUT - 0.3);
tl.fromTo('#sc2', { clipPath: 'circle(0% at 50% 92%)' }, { clipPath: 'circle(130% at 50% 92%)', duration: 0.55, ease: 'power3.inOut' }, OUT - 0.3);
tl.set(['#sc1', '#steps'], { autoAlpha: 0 }, OUT + 0.3);
SFX.push([OUT - 0.3, 'whoosh']);
tl.fromTo('#o1', { autoAlpha: 0, scale: 0.6, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, OUT);
rise('#o2', OUT + 0.25);
pop('#o3', OUT + B, { from: 0.4, d: 0.5 });
rise('#o4', OUT + B + 0.15);
pop('#o5', OUT + 2 * B, { from: 0.4 });
rise('#o6', OUT + 2 * B + 0.15);
tl.fromTo('#o5', { scale: 1 }, { scale: 1.07, duration: 0.15, yoyo: true, repeat: 1 }, OUT + 3 * B);
SFX.push([OUT, 'pop'], [OUT + 2 * B, 'ding']);

// Los chats suben cuando el mensaje nuevo ya no cabe (se mide una vez cargadas fuentes e imágenes)
const VIEW_H = 1181 - 170 - 100;
function layout(box, items) {
  for (const { t, el, out: isOut } of items) {
    const bottom = el.offsetTop + el.offsetHeight + 40;
    tl.to(box, { y: Math.min(0, VIEW_H - bottom), duration: 0.22, ease: 'power2.out' }, t);
    tl.fromTo(el, { autoAlpha: 0, scale: 0.5, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.28, ease: 'back.out(2)' }, t);
    SFX.push([t, isOut ? 'send' : 'pop2']);
  }
}

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.ready
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { layout(m2, chat2); layout(m4, chat4); SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre cuatro-pasos.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
