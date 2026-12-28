// Línea de tiempo del video 12, "Tu boda de 2027 empieza hoy" (11 s): los últimos cinco segundos del 31 de diciembre,
// la hoja del calendario que se arranca a medianoche y la invitación de una boda de 2027.
// La música (120 BPM) entra con un tiempo en 0, así que cada cambio cae en un múltiplo de medio segundo; la banda
// completa regresa en MID, a medianoche. window.SFX lista los efectos que build.sh mezcla con sfx.mjs.
const COUNT = 2.0, MID = 4.5, INV = 6.0, END = 8.5;
const DURATION = 11;
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3 }, { autoAlpha: 1, scale: 1, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
let seed = 11;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

// Estrellas de la noche, que parpadean despacio
const stars = Array.from({ length: 70 }, () => {
  const s = document.createElement('div'), size = 3 + rnd() * 6;
  s.className = 'star';
  Object.assign(s.style, { width: `${size}px`, height: `${size}px`, left: `${rnd() * 1080}px`, top: `${rnd() * 1920}px` });
  $('#stars').append(s);
  return s;
});
stars.forEach((s) => tl.fromTo(s, { opacity: 0.15 + rnd() * 0.3 }, { opacity: 0.6 + rnd() * 0.4, duration: 0.8 + rnd(), yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0));

/** Un fuego artificial: los rayos salen del centro, se estiran y se apagan cayendo un poco. */
function fire(x, y, r, color, t) {
  const f = document.createElement('div');
  f.className = 'fw';
  Object.assign(f.style, { left: `${x}px`, top: `${y}px` });
  const N = 20;
  for (let i = 0; i < N; i++) {
    const ray = document.createElement('i'), far = i % 2 ? r : r * 0.68;
    ray.style.width = `${r * 0.3}px`;
    ray.style.background = `linear-gradient(90deg, transparent, ${color})`;
    f.append(ray);
    tl.fromTo(ray, { autoAlpha: 0, rotation: (i * 360) / N, x: 0, y: 0, scaleX: 0.2 }, { autoAlpha: 1, x: Math.cos((i * 2 * Math.PI) / N) * far, y: Math.sin((i * 2 * Math.PI) / N) * far, scaleX: 1, duration: 0.45, ease: 'power3.out' }, t);
    tl.to(ray, { autoAlpha: 0, y: `+=${40 + r * 0.12}`, scaleX: 0.3, duration: 0.6, ease: 'power1.in' }, t + 0.45);
  }
  $('#fires').append(f);
}

// ---------- Gancho ----------
// Visible desde el primer fotograma, que es la miniatura en algunas redes
tl.fromTo('#k1', { autoAlpha: 1, scale: 1.12 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, 0);
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.5)' }, 0.5);
tl.fromTo('#cal', { autoAlpha: 0, y: 500, rotation: 8 }, { autoAlpha: 1, y: 0, rotation: -2, duration: 0.5, ease: 'back.out(1.4)' }, 1.0);
SFX.push([0, 'pop2'], [0.5, 'pop'], [1.0, 'whoosh']);

// ---------- Los últimos cinco segundos ----------
tl.to(['#k1', '#k2'], { autoAlpha: 0, y: -120, duration: 0.25, ease: 'power2.in' }, COUNT - 0.25);
tl.to('#cal', { y: -680, rotation: 0, duration: 0.45, ease: 'power3.inOut' }, COUNT - 0.25);
rise('#clock', COUNT, { y: 30, d: 0.25 });
pop('#ring', COUNT, { from: 0.6, d: 0.3 });
[5, 4, 3, 2, 1].forEach((n, i) => {
  const t = COUNT + i * 0.5;
  tl.set('#num', { textContent: String(n) }, t);
  tl.set('#clock', { textContent: `11:59:${60 - n} p. m.` }, t);
  tl.fromTo('#num', { scale: 1.45, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.28, ease: 'power3.out', immediateRender: false }, t);
  tl.fromTo('#arc', { strokeDashoffset: 0 }, { strokeDashoffset: 100, duration: 0.48, ease: 'none', immediateRender: false }, t);
  // La hoja del 31 tiembla cada vez más, a punto de soltarse
  tl.fromTo('#old', { rotation: 0 }, { rotation: (i % 2 ? -1 : 1) * (0.6 + i * 0.5), duration: 0.08, yoyo: true, repeat: 3, immediateRender: false }, t);
  SFX.push([t, 'tick']);
});

// ---------- Medianoche ----------
tl.set(['#clock', '#ring'], { autoAlpha: 0 }, MID);
tl.fromTo('#flash', { autoAlpha: 0.85 }, { autoAlpha: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, MID);
tl.fromTo('#old', { rotation: 0, transformOrigin: '10% 0%' }, { x: 1600, y: -400, rotation: 50, duration: 0.65, ease: 'power2.in', immediateRender: false }, MID);
tl.fromTo('#cal', { scale: 1.12 }, { scale: 1, duration: 0.5, ease: 'back.out(2)', immediateRender: false }, MID);
rise('#hny', MID + 0.1, { y: 60, d: 0.35 });
tl.fromTo('#y27', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, MID);
[[200, 260, 300, '#dfa33f', 0], [890, 330, 280, '#dd93ac', 0.12], [150, 1000, 240, '#f7e9cc', 0.4], [930, 1010, 260, '#dfa33f', 0.5], [300, 1680, 280, '#dd93ac', 0.75], [830, 1650, 260, '#8fc2cd', 0.95]]
  .forEach(([x, y, r, c, dt]) => { fire(x, y, r, c, MID + dt); });
SFX.push([MID, 'boom'], [MID, 'chime'], [MID + 0.5, 'boom'], [MID + 0.95, 'boom']);

// ---------- La invitación ----------
tl.set('#sc1', { autoAlpha: 1 }, INV - 0.3);
tl.fromTo('#sc1', { clipPath: 'circle(0% at 50% 65%)' }, { clipPath: 'circle(130% at 50% 65%)', duration: 0.5, ease: 'power3.inOut' }, INV - 0.3);
tl.set('#sc0', { autoAlpha: 0 }, INV + 0.3);
rise('#c1', INV - 0.05, { y: 40, d: 0.3 });
tl.fromTo('#c2', { autoAlpha: 0, scale: 0.6, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.5)' }, INV + 0.2);
tl.fromTo('#ph', { autoAlpha: 0, y: 900, rotation: 6 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.1)' }, INV - 0.05);
tl.fromTo('.cover .a', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', stagger: 0.07 }, INV + 0.2);
// Empieza otra cuenta regresiva: del 1 de enero al 18 de septiembre de 2027 hay 260 días
pop('#days', INV + 0.75, { from: 0.5 });
const days = { n: 365 };
tl.to(days, { n: 260, duration: 0.75, ease: 'power2.out', onUpdate: () => { $('#dn').textContent = String(Math.round(days.n)); } }, INV + 0.75);
tl.fromTo('#dn', { scale: 1.25 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', immediateRender: false }, INV + 1.5);
SFX.push([INV - 0.3, 'whoosh'], [INV + 0.2, 'pop'], [INV + 0.75, 'pop2'], [INV + 1.0, 'tap'], [INV + 1.15, 'tap'], [INV + 1.3, 'tap'], [INV + 1.5, 'ding']);

// ---------- Cierre ----------
tl.set('#sc2', { autoAlpha: 1 }, END - 0.3);
tl.fromTo('#sc2', { clipPath: 'circle(0% at 50% 40%)' }, { clipPath: 'circle(130% at 50% 40%)', duration: 0.5, ease: 'power3.inOut' }, END - 0.3);
tl.set('#sc1', { autoAlpha: 0 }, END + 0.3);
rise('#o1', END, { y: 50 });
rise('#o2', END + 0.3, { y: 30 });
pop('#o4', END + 0.5, { from: 0.4, d: 0.5 });
rise('#o5', END + 0.65);
rise('#o6', END + 0.8);
SFX.push([END - 0.3, 'whoosh'], [END, 'pop'], [END + 0.5, 'chime']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = Promise.all(["500 74px 'Geist Mono'", "italic 400 46px 'Instrument Serif'"].map((f) => document.fonts.load(f)))
  .then(() => document.fonts.ready)
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre cuenta-2027.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
