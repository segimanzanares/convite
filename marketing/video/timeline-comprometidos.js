// Línea de tiempo del guion 7, "¿Te comprometiste en Navidad?" (15 s): el anillo, la libreta con los pendientes,
// la invitación con su cuenta regresiva y el cierre.
// La música es la de boda-moderna (125 BPM: un tiempo cada 0.48 s, un compás cada 1.92 s). build.sh la hace entrar
// en 9.86 s, para que el bajo (15.62 s de la canción) entre en OPEN, justo cuando se abre la invitación.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const B = 0.48;
const LIST = 4 * B, INV = 10.5 * B, OPEN = 12 * B, SCROLL = 16 * B, END = 24 * B;
const DURATION = 15;
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3 }, { autoAlpha: 1, scale: 1, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 9301 + 49297) % 233280; return a + (b - a) * (seed / 233280); };

/** Descubre la escena `next` con un círculo que crece desde (50%, y) y esconde la anterior. */
function reveal(prev, next, y, t) {
  tl.set(next, { autoAlpha: 1 }, t);
  tl.fromTo(next, { clipPath: `circle(0% at 50% ${y}%)` }, { clipPath: `circle(130% at 50% ${y}%)`, duration: 0.5, ease: 'power3.inOut' }, t);
  tl.set(prev, { autoAlpha: 0 }, t + 0.6);
  SFX.push([t, 'whoosh']);
}

// ---------- Gancho: luces de Navidad y el anillo ----------
const COLORS = ['#f7d08a', '#dd93ac', '#dfa33f', '#8fc2cd', '#f7e9cc'];
for (let i = 0; i < 26; i++) {
  const b = document.createElement('div'), size = rnd(50, 190), c = COLORS[i % 5];
  b.className = 'bokeh';
  Object.assign(b.style, { width: `${size}px`, height: `${size}px`, left: `${rnd(-60, 1040)}px`, top: `${rnd(560, 1880)}px`, background: `radial-gradient(circle, ${c}55 0%, ${c}33 62%, transparent 72%)` });
  $('#bokeh').append(b);
  tl.fromTo(b, { opacity: rnd(0.25, 0.6), y: 0 }, { opacity: rnd(0.6, 1), y: rnd(-60, -20), duration: 2.6, ease: 'sine.inOut' }, 0);
}
const svg = $('#lights svg');
const NS = 'http://www.w3.org/2000/svg';
const add = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); parent.append(e); return e; };
add(svg, 'path', { d: 'M-20 60Q270 230 540 110T1100 60', fill: 'none', stroke: '#1d3b2c', 'stroke-width': 7 });
const wire = svg.querySelector('path'), len = wire.getTotalLength();
for (let i = 0; i < 13; i++) {
  const p = wire.getPointAtLength(len * (0.04 + (i * 0.92) / 12)), c = COLORS[i % 5];
  const halo = add(svg, 'circle', { cx: p.x, cy: p.y + 32, r: 44, fill: c, opacity: 0.2 });
  add(svg, 'rect', { x: p.x - 8, y: p.y - 4, width: 16, height: 18, rx: 4, fill: '#1d3b2c' });
  const bulb = add(svg, 'ellipse', { cx: p.x, cy: p.y + 32, rx: 15, ry: 22, fill: c });
  for (let k = 0; k < 5; k++) {
    const on = (k + i) % 2;
    tl.to(bulb, { opacity: on ? 1 : 0.45, duration: 0.18 }, k * B);
    tl.to(halo, { opacity: on ? 0.34 : 0.08, duration: 0.18 }, k * B);
  }
}
// Visible desde el primer fotograma, que es la miniatura en algunas redes
gsap.set(['#h1', '#h2'], { autoAlpha: 1 });
tl.fromTo('#h1', { scale: 0.94 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0);
tl.fromTo('#h2', { scale: 0.9, rotation: -3 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)' }, 0);
tl.fromTo('#box', { scale: 0.94, y: 30 }, { scale: 1.05, y: 0, duration: LIST + 0.3, ease: 'sine.out' }, 0);
tl.fromTo('#ring', { y: 46 }, { y: 0, duration: 0.6, ease: 'back.out(1.8)' }, 0.1);
tl.fromTo('#glow', { scale: 0.8, opacity: 0.6 }, { scale: 1.12, opacity: 1, duration: LIST, ease: 'sine.out' }, 0);
[[352, 214, 74, 0.55], [512, 226, 50, 1.0], [430, 268, 60, 1.4]].forEach(([x, y, r, t]) => {
  const g = add($('#glints'), 'path', { d: `M${x} ${y - r}Q${x + r * 0.08} ${y - r * 0.08} ${x + r} ${y}Q${x + r * 0.08} ${y + r * 0.08} ${x} ${y + r}Q${x - r * 0.08} ${y + r * 0.08} ${x - r} ${y}Q${x - r * 0.08} ${y - r * 0.08} ${x} ${y - r}Z` });
  tl.fromTo(g, { scale: 0, rotation: -30, svgOrigin: `${x} ${y}` }, { scale: 1, rotation: 10, duration: 0.2, ease: 'power2.out' }, t);
  tl.to(g, { scale: 0, rotation: 45, duration: 0.3, ease: 'power2.in' }, t + 0.2);
});
SFX.push([0.55, 'chime']);

// ---------- Lo primero: la libreta ----------
reveal('#sc0', '#sc1', 60, LIST - 0.3);
rise('#n1', LIST - 0.05, { y: 40, d: 0.3 });
tl.fromTo('#n2', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, LIST + 0.12);
tl.fromTo('#book', { autoAlpha: 0, y: 700, rotation: 5 }, { autoAlpha: 1, y: 0, rotation: -2, duration: 0.5, ease: 'back.out(1.1)' }, LIST - 0.1);
// La punta del lápiz es la esquina inferior izquierda de su caja: sigue el trazo de cada palomita
const TIP = [[96, 340], [116, 362], [166, 298]];
const at = ([x, y], row) => ({ x, y: y + row * 196 - 330 });
tl.set('.ck', { strokeDasharray: 100, strokeDashoffset: 100, autoAlpha: 0 }, 0);
tl.set('#pencil', { x: 640, y: 300 }, 0);
$$('.ck').forEach((ck, i) => {
  const t = LIST + (1.5 + i * 1.75) * B;
  tl.to('#pencil', { ...at(TIP[0], i), duration: 0.3, ease: 'power2.inOut' }, t - 0.3);
  tl.set(ck, { autoAlpha: 1 }, t);
  tl.to(ck, { strokeDashoffset: 72, duration: 0.09, ease: 'none' }, t);
  tl.to('#pencil', { ...at(TIP[1], i), duration: 0.09, ease: 'none' }, t);
  tl.to(ck, { strokeDashoffset: 0, duration: 0.17, ease: 'power1.out' }, t + 0.09);
  tl.to('#pencil', { ...at(TIP[2], i), duration: 0.17, ease: 'power1.out' }, t + 0.09);
  tl.fromTo($$('.it b')[i], { scale: 1, transformOrigin: '0 50%' }, { scale: 1.07, duration: 0.12, yoyo: true, repeat: 1 }, t + 0.2);
  SFX.push([t, 'pencil']);
});
tl.to('#pencil', { x: 560, y: 480, duration: 0.35, ease: 'power2.inOut' }, LIST + 5 * B + 0.42);

// ---------- Lo segundo: la invitación, que se abre cuando entra el bajo ----------
reveal('#sc1', '#sc2', 62, INV - 0.3);
rise('#c1', INV - 0.05, { y: 40, d: 0.3 });
rise('#c2', INV + 0.15, { y: 30, d: 0.35 });
tl.fromTo('#ph', { autoAlpha: 0, y: 800, rotation: 5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.5, ease: 'back.out(1.1)' }, INV - 0.1);
tl.fromTo('#tap', { opacity: 1, scale: 0.4 }, { opacity: 0, scale: 1.5, duration: 0.45, ease: 'power2.out', immediateRender: false }, OPEN - 0.06);
tl.to('#dlg .go', { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1 }, OPEN - 0.08);
tl.to('#dlg > div', { scale: 0.92, duration: 0.3, ease: 'power2.in' }, OPEN + 0.04);
tl.to('#dlg', { autoAlpha: 0, duration: 0.35 }, OPEN + 0.04);
tl.fromTo('#ph', { scale: 1 }, { scale: 1.04, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, OPEN);
tl.fromTo('.cover .pic img', { scale: 1.14 }, { scale: 1, duration: 1.8, ease: 'power1.out' }, OPEN);
SFX.push([OPEN - 0.06, 'tap'], [OPEN, 'chime']);
// Recorre la página hasta la cuenta regresiva, que sigue corriendo segundo a segundo
tl.to('#page', { y: -(850 + 340), duration: 1.25, ease: 'power2.inOut' }, SCROLL);
const LAND = SCROLL + 1.25;
const days = { n: 365 };
tl.to(days, { n: 260, duration: 0.6, ease: 'power2.out', onUpdate: () => { $('#cd').textContent = String(Math.round(days.n)); } }, LAND - 0.45);
for (let i = 0; i < 9; i++) tl.set('#cs', { textContent: String(18 - i) }, OPEN + i);
SFX.push([LAND, 'ding']);
['#r1', '#r2', '#r3'].forEach((r, i) => {
  const t = SCROLL + (3 + i) * B + 0.1;
  tl.fromTo(r, { autoAlpha: 0, scale: 0.4, transformOrigin: i === 1 ? '100% 100%' : '0% 100%' }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, t);
  SFX.push([t, i === 1 ? 'pop2' : 'pop']);
});

// ---------- Cierre ----------
reveal('#sc2', '#sc3', 45, END - 0.3);
rise('#o1', END - 0.05, { y: 40, d: 0.35 });
tl.fromTo('#o2', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, END + 0.15);
pop('#o4', END + B, { from: 0.4, d: 0.5 });
rise('#o5', END + B + 0.15);
pop('#o6', END + 2 * B, { from: 0.6 });
tl.to('#o6', { scale: 1.05, duration: 0.24, yoyo: true, repeat: 1, ease: 'sine.inOut' }, END + 4.5 * B);
SFX.push([END + B, 'chime'], [END + 2 * B, 'pop']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = Promise.all(["500 54px 'Geist Mono'", "italic 400 46px 'Instrument Serif'"].map((f) => document.fonts.load(f)))
  .then(() => document.fonts.ready)
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre comprometidos.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
