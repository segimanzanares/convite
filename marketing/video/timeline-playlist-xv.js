// Línea de tiempo del video 6, "Elige tu XV por tu playlist" (24 s): ocho géneros en dos pantallas de cuatro;
// cada género abre una de las 8 plantillas de XV años, que se recorre dentro de un celular (capturas de shots/).
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const HOOK = 2.0, PICK = 1.8, EACH = 2.0;
const P1 = HOOK, R1 = P1 + PICK, P2 = R1 + 4 * EACH, R2 = P2 + PICK, END = R2 + 4 * EACH;
const DURATION = 24;
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const emo = (s) => s.replace(/(\p{Extended_Pictographic}(‍\p{Extended_Pictographic}|️)*|\p{Regional_Indicator}{2})/gu, '<span class="emo">$1</span>');
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3, rotation: o.rot ?? 0 },
  { autoAlpha: 1, scale: 1, rotation: 0, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);

// Género, emoji, colores de la tarjeta, plantilla y su fondo (del color principal de cada plantilla)
const GENRES = [
  ['Pop', '🎤', '#ff7eb3', '#a8509e', 'xv-mariposas', 'Mariposas', '#7a3473', '#3b1838'],
  ['Romántica', '💘', '#ff8a8a', '#a8304a', 'xv-rosas', 'Rosas', '#8a2238', '#3d0d18'],
  ['Disco', '🪩', '#ff4cc8', '#5b21b6', 'xv-disco', 'Noche disco', '#4a0f5c', '#0d0816'],
  ['Clásica', '🎻', '#9d95d6', '#2e2a6b', 'xv-celestial', 'Noche celestial', '#3b3675', '#120f33'],
  ['Acústica', '🎸', '#d9b86a', '#6f8a4f', 'xv-jardin', 'Jardín encantado', '#6d5a2c', '#2b2410'],
  ['Electrónica', '🎧', '#a77bff', '#2563eb', 'xv-aurora', 'Aurora', '#5a26b8', '#1e0b47'],
  ['Francesa', '🇫🇷', '#f49ac1', '#bc3f74', 'xv-paris', 'París', '#94305b', '#3a1022'],
  ['Soundtrack de película', '🎬', '#6fb6ea', '#1f4f86', 'xv-cristal', 'Cristal', '#2a6496', '#0d2340'],
];

// ---------- Tarjetas de las dos pantallas ----------
const picks = [$('#p1'), $('#p2')];
picks.forEach((p, s) => {
  const cards = $('.cards', p);
  GENRES.slice(s * 4, s * 4 + 4).forEach(([name, icon, a, b], k) => {
    cards.insertAdjacentHTML('beforeend', `<div class="gc" style="--a:${a};--b:${b}"><div class="cover"></div>
      <span class="num">${s * 4 + k + 1}</span><span class="icon">${icon}</span>
      <div class="name">${name}</div><div class="eq">${'<i></i>'.repeat(5)}</div><div class="ring"></div></div>`);
  });
});

// ---------- Escenas de resultado ----------
const W = 488, SCALE = W / 780, STEP = 1520 * SCALE;
const reveals = GENRES.map(([name, icon, , , shot, tpl, c1, c2], i) => {
  const s = Math.floor(i / 4);
  const sc = document.createElement('section');
  sc.className = 'sc rv';
  sc.style.background = `radial-gradient(120% 80% at 50% 30%, ${c1} 0%, ${c2} 75%)`;
  sc.innerHTML = `
    <div class="chips">${GENRES.slice(s * 4, s * 4 + 4).map((g, k) => `<i class="${s * 4 + k === i ? 'on' : ''}">${emo(g[1])} ${g[0].replace('Soundtrack de película', 'Soundtrack')}</i>`).join('')}</div>
    <div class="if h">${emo(`Si escuchas ${name.toLowerCase()} ${icon}`)}</div>
    <div class="is h">TU XV ES</div>
    <div class="tpl h">${tpl}</div>
    <div class="phone"><div class="screen"><div class="strip">${[1, 2, 3, 4].map((n, k) =>
      `<img src="shots/${shot}-${String(n).padStart(2, '0')}.png" style="top:${(k * STEP).toFixed(1)}px">`).join('')}</div></div></div>
    <div class="of">${i + 1} / 8</div>`;
  $('#reveals').append(sc);
  return sc;
});

// ---------- Gancho ----------
pop('#k0', 0, { from: 0.2, rot: -20, d: 0.45 });
tl.fromTo('#k0', { y: 0 }, { y: -18, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.5);
rise('#k1', 0.3, { y: 60 });
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, 0.65);
pop('#k3', 1.15, { from: 0.5 });
SFX.push([0, 'pop'], [0.3, 'pop2'], [0.65, 'pop'], [1.15, 'pop2']);

// ---------- Pantallas y resultados ----------
function pickScreen(p, t, prev) {
  tl.set(p, { autoAlpha: 1, zIndex: 5 }, t - 0.3);
  tl.fromTo(p, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.45, ease: 'power3.inOut' }, t - 0.3);
  tl.set(prev, { autoAlpha: 0 }, t + 0.2);
  SFX.push([t - 0.3, 'whoosh']);
  rise($('.eyebrow', p), t - 0.05, { y: 30, d: 0.3 });
  rise($('.q', p), t, { y: 40 });
  const cards = $$('.gc', p);
  cards.forEach((c, k) => {
    tl.fromTo(c, { autoAlpha: 0, scale: 0.6, rotation: k % 2 ? 4 : -4 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(2)' }, t + 0.15 + k * 0.1);
    SFX.push([t + 0.15 + k * 0.1, 'pop2']);
    // Ecualizador de cada tarjeta
    $$('.eq i', c).forEach((bar, j) => tl.fromTo(bar, { scaleY: 0.25 }, { scaleY: 1, duration: 0.18 + j * 0.03, ease: 'sine.inOut', yoyo: true, repeat: 7 }, t + 0.2 + j * 0.05));
  });
  rise($('.hint', p), t + 0.7, { y: 30 });
  tl.fromTo($('.hint', p), { y: 0 }, { y: 10, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, t + 1.15);
  return cards;
}

function reveal(i, t, card, prev) {
  const sc = reveals[i];
  // Toque en la tarjeta del género y el resultado se abre desde ahí
  tl.to($('.ring', card), { opacity: 1, duration: 0.1 }, t - 0.45);
  tl.to(card, { scale: 1.05, duration: 0.12, yoyo: true, repeat: 1 }, t - 0.45);
  SFX.push([t - 0.45, 'tap']);
  const r = card.getBoundingClientRect();
  const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  tl.set(sc, { autoAlpha: 1, zIndex: 10 + i }, t - 0.3);
  tl.fromTo(sc, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 0.45, ease: 'power3.inOut' }, t - 0.3);
  if (prev) tl.set(prev, { autoAlpha: 0 }, t + 0.2);
  SFX.push([t - 0.3, 'whoosh']);
  tl.fromTo($('.chips', sc), { autoAlpha: 0, y: -30 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, t - 0.1);
  rise($('.if', sc), t, { y: 30, d: 0.3 });
  rise($('.is', sc), t + 0.2, { y: 20, d: 0.3 });
  tl.fromTo($('.tpl', sc), { autoAlpha: 0, scale: 0.4, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.2)' }, t + 0.3);
  SFX.push([t + 0.3, 'ding']);
  tl.fromTo($('.phone', sc), { y: 500, rotation: 6 }, { y: 0, rotation: 0, duration: 0.5, ease: 'back.out(1.1)' }, t - 0.2);
  tl.fromTo($('.strip', sc), { y: 0 }, { y: -STEP * 1.55, duration: EACH - 0.25, ease: 'power1.inOut' }, t + 0.25);
}

const cards1 = pickScreen(picks[0], P1, '#sc0');
cards1.forEach((c, k) => reveal(k, R1 + k * EACH, c, k ? reveals[k - 1] : picks[0]));
tl.set(picks[0], { autoAlpha: 0 }, R1 + 0.3);
const cards2 = pickScreen(picks[1], P2, reveals[3]);
tl.set(picks[1], { zIndex: 20 }, P2 - 0.3);
cards2.forEach((c, k) => reveal(4 + k, R2 + k * EACH, c, k ? reveals[3 + k] : picks[1]));
tl.set(picks[1], { autoAlpha: 0 }, R2 + 0.3);
reveals.slice(4).forEach((sc) => tl.set(sc, { zIndex: 30 + reveals.indexOf(sc) }, 0));

// ---------- Cierre ----------
const minis = $('#minis');
GENRES.forEach(([name, icon, , , shot, tpl]) => minis.insertAdjacentHTML('beforeend',
  `<div><img src="shots/${shot}-01.png" style="object-position:${shot === 'xv-aurora' ? 'center 8%' : 'top'}"><span><em>${icon}</em> ${tpl}</span></div>`));
tl.set('#sc9', { autoAlpha: 1, zIndex: 50 }, END - 0.3);
tl.fromTo('#sc9', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.5, ease: 'power3.inOut' }, END - 0.3);
tl.set(reveals[7], { autoAlpha: 0 }, END + 0.3);
SFX.push([END - 0.3, 'whoosh']);
tl.fromTo('#o1', { autoAlpha: 0, scale: 0.6, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, END);
rise('#o2', END + 0.2);
rise('#o3', END + 0.35);
tl.fromTo('#minis > div', { autoAlpha: 0, y: 60, scale: 0.8 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2)', stagger: 0.06 }, END + 0.3);
pop('#o4', END + 1.0, { from: 0.4 });
rise('#o5', END + 1.1);
SFX.push([END, 'pop'], [END + 1.0, 'chime']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.ready
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre playlist-xv.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
