// Línea de tiempo del video 11, "La galería en vivo explicada" (15 s): el QR en la mesa, la foto que sube un invitado
// y el muro del salón donde aparece. La música (120 BPM) entra con un tiempo en 0, así que cada cambio cae en
// un múltiplo de medio segundo; la parte con toda la banda empieza en 2.0, cuando aparece el QR.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const S1 = 2.0, S2 = 5.0, S3 = 8.5, S4 = 12.5;
const DURATION = 15;
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3 }, { autoAlpha: 1, scale: 1, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
const out = (el, t, d = 0.2) => tl.to(el, { autoAlpha: 0, y: -30, duration: d, ease: 'power2.in' }, t);

/** Un QR de adorno (no lleva a ninguna parte), igual en todas sus apariciones. */
function qr(seed) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const N = 25, finder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  let cells = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > 0.5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const eye = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" fill="#1b1220" shape-rendering="crispEdges" style="width:100%;height:auto;display:block;background:#fff">${cells}${eye(0, 0)}${eye(N - 7, 0)}${eye(0, N - 7)}</svg>`;
}
document.querySelectorAll('[data-qr]').forEach((el) => { el.innerHTML = qr(Number(el.dataset.qr)); });

// Luces del salón, desenfocadas, detrás del muro
const lights = $('#lights');
let seed = 5;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const bulbs = Array.from({ length: 22 }, () => {
  const b = document.createElement('div');
  const size = 30 + rnd() * 90;
  b.className = 'bokeh';
  Object.assign(b.style, { width: `${size}px`, height: `${size}px`, left: `${rnd() * 1080 - size / 2}px`, top: `${rnd() * 1920 - size / 2}px`,
    background: rnd() > 0.35 ? '#dfa33f' : '#dd93ac', opacity: (0.12 + rnd() * 0.3).toFixed(2) });
  lights.append(b);
  return b;
});

// ---------- Gancho (la música sube hacia el golpe de 2.0) ----------
rise('#k1', 0, { y: 40 });
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, 0.5);
rise('#k3', 1.0, { y: 50 });
pop('#k4', 1.5, { from: 0.2 });
SFX.push([0, 'pop2'], [0.5, 'pop'], [1.0, 'pop2'], [1.5, 'shutter']);
tl.set('#sc1', { autoAlpha: 1 }, S1 - 0.3);
tl.fromTo('#sc1', { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(120% at 50% 55%)', duration: 0.45, ease: 'power3.inOut' }, S1 - 0.3);
tl.set('#sc0', { autoAlpha: 0 }, S1 + 0.2);
SFX.push([S1 - 0.3, 'whoosh']);

// ---------- 1 · Escanean el QR ----------
pop('#st1', S1, { from: 0.5 });
tl.fromTo('#tent', { autoAlpha: 0, y: -120, rotation: -12 }, { autoAlpha: 1, y: 0, rotation: -3, duration: 0.5, ease: 'back.out(1.6)' }, S1);
tl.fromTo('#ph', { y: 900, rotation: 8 }, { y: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.1)' }, S1 + 0.5);
SFX.push([S1, 'pop'], [S1 + 0.5, 'whoosh']);
// Las esquinas del visor se cierran sobre el QR y la línea lo recorre
tl.fromTo('#cam .corner', { scale: 1.25 }, { scale: 1, duration: 0.4, ease: 'power2.out', stagger: 0.03 }, S1 + 1.0);
tl.fromTo('#scanline', { y: 0, autoAlpha: 1 }, { y: 470, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, S1 + 1.0);
tl.to('#scanline', { autoAlpha: 0, duration: 0.1 }, S1 + 2.0);
tl.to('#cam .corner', { borderColor: '#dfa33f', duration: 0.1 }, S1 + 2.0);
tl.fromTo('#cam .corner', { scale: 1 }, { scale: 0.92, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, S1 + 2.0);
tl.fromTo('#link', { autoAlpha: 0, y: -80 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'back.out(1.8)' }, S1 + 2.0);
SFX.push([S1 + 2.0, 'beep']);
tl.to('#link', { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1 }, S1 + 2.6);
SFX.push([S1 + 2.6, 'tap']);

// ---------- 2 · Suben sus fotos ----------
out('#st1', S2 - 0.25);
tl.to('#tent', { autoAlpha: 0, y: -200, duration: 0.3, ease: 'power2.in' }, S2 - 0.3);
tl.to('#ph', { y: -400, scale: 1.14, transformOrigin: '50% 0%', duration: 0.5, ease: 'power3.inOut' }, S2 - 0.3);
tl.fromTo('#page', { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, S2 - 0.15);
tl.to('#cam', { autoAlpha: 0, duration: 0.2 }, S2);
pop('#st2', S2, { from: 0.5 });
SFX.push([S2 - 0.3, 'whoosh'], [S2, 'pop']);
/** Escribe un texto en un campo, letra por letra, con su cursor. */
function type(field, text, t, d) {
  tl.set(`#c-${field}`, { autoAlpha: 1 }, t);
  tl.set(`#f-${field}`, { className: 'field focus' }, t);
  const o = { n: 0 };
  tl.to(o, { n: text.length, duration: d, ease: 'none', onUpdate: () => { $(`#t-${field}`).textContent = text.slice(0, Math.round(o.n)); } }, t);
  for (let k = 0; k < 4; k++) SFX.push([t + (k * d) / 4, 'tap']);
  tl.set(`#c-${field}`, { autoAlpha: 0 }, t + d + 0.15);
  tl.set(`#f-${field}`, { className: 'field' }, t + d + 0.15);
}
type('name', 'Tía Rosa', S2 + 0.3, 0.5);
type('msg', '¡Qué noche tan bonita!', S2 + 1.0, 0.75);
// Toma la foto: el botón se hunde, el flash, y la foto empieza a subir
tl.to('#b-cam', { scale: 0.94, background: '#f0ece6', duration: 0.08, yoyo: true, repeat: 1 }, S2 + 2.0);
SFX.push([S2 + 2.0, 'tap']);
tl.fromTo('#flash', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, S2 + 2.25);
tl.to('#flash', { autoAlpha: 0, duration: 0.35, ease: 'power2.out' }, S2 + 2.3);
SFX.push([S2 + 2.25, 'shutter']);
tl.fromTo('#upbox', { autoAlpha: 0, height: 0 }, { autoAlpha: 1, height: 160, duration: 0.3, ease: 'power2.out' }, S2 + 2.35);
tl.fromTo('#upbar', { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power1.inOut' }, S2 + 2.45);
tl.set('#upst', { textContent: 'Tu foto ya está en la galería.' }, S2 + 3.0);
tl.to('#upbar', { autoAlpha: 0, duration: 0.1 }, S2 + 3.0);
pop('#upok', S2 + 3.0, { from: 0.2 });
tl.fromTo('#toast', { autoAlpha: 0, y: 60, scale: 0.8 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(2)' }, S2 + 3.0);
SFX.push([S2 + 3.0, 'ding']);

// ---------- 3 · Salen en la pantalla ----------
tl.set('#sc2', { autoAlpha: 1 }, S3 - 0.3);
tl.fromTo('#sc2', { clipPath: 'circle(0% at 50% 30%)' }, { clipPath: 'circle(130% at 50% 30%)', duration: 0.5, ease: 'power3.inOut' }, S3 - 0.3);
tl.set('#sc1', { autoAlpha: 0 }, S3 + 0.3);
SFX.push([S3 - 0.3, 'whoosh']);
pop('#st3', S3, { from: 0.5 });
tl.fromTo('#screen', { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, S3 - 0.1);
tl.fromTo('#legs', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, S3);
tl.fromTo(bulbs, { scale: 0.6 }, { scale: 1, duration: 4, ease: 'sine.inOut', stagger: { each: 0.05, yoyo: true, repeat: 1 } }, S3 - 0.3);
// La foto de Tía Rosa sube desde abajo hasta el muro
tl.fromTo('#fly', { autoAlpha: 0, y: 300, rotation: -10, scale: 0.8 }, { autoAlpha: 1, y: 0, rotation: -4, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, S3 + 0.5);
tl.to('#fly', { y: -820, scale: 0.6, rotation: 0, duration: 0.45, ease: 'power3.in' }, S3 + 1.05);
tl.to('#fly', { autoAlpha: 0, duration: 0.1 }, S3 + 1.45);
SFX.push([S3 + 0.5, 'pop'], [S3 + 1.05, 'whoosh']);
tl.fromTo('#w2', { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, S3 + 1.5);
tl.fromTo('#screen', { boxShadow: '0 0 0 4px #3b2a3a, 0 60px 140px #000c, 0 0 160px #dfa33f22' },
  { boxShadow: '0 0 0 4px #dfa33f, 0 60px 140px #000c, 0 0 220px #dfa33f88', duration: 0.2, yoyo: true, repeat: 1, immediateRender: false }, S3 + 1.5);
SFX.push([S3 + 1.5, 'chime']);
rise('#wallnote', S3 + 2.0, { y: 40 });
rise('#wallnote2', S3 + 2.5, { y: 30 });
// Reacciones del salón
const REACTS = [['😍', 140], ['🥳', 360], ['👏', 720], ['😍', 900], ['🙌', 540]];
REACTS.forEach(([e, x], i) => {
  const r = document.createElement('div');
  r.className = 'react h emo';
  r.textContent = e;
  r.style.left = `${x - 60}px`;
  r.style.marginInline = '0';
  $('#sc2').append(r);
  const t = S3 + 2.0 + i * 0.25;
  tl.fromTo(r, { autoAlpha: 0, y: 80, scale: 0.4 }, { autoAlpha: 1, y: -60, scale: 1, duration: 0.4, ease: 'back.out(2)' }, t);
  tl.to(r, { y: -260, autoAlpha: 0, duration: 0.9, ease: 'power1.in' }, t + 0.6);
  SFX.push([t, i % 2 ? 'pop2' : 'pop']);
});

// ---------- Cierre ----------
tl.set('#sc3', { autoAlpha: 1 }, S4 - 0.3);
tl.fromTo('#sc3', { clipPath: 'circle(0% at 50% 20%)' }, { clipPath: 'circle(130% at 50% 20%)', duration: 0.5, ease: 'power3.inOut' }, S4 - 0.3);
tl.set('#sc2', { autoAlpha: 0 }, S4 + 0.3);
SFX.push([S4 - 0.3, 'whoosh']);
rise('#o1', S4, { y: 30 });
tl.fromTo('#o2', { autoAlpha: 0, scale: 0.6, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, S4 + 0.15);
document.querySelectorAll('#o3 > div').forEach((el, i) => pop(el, S4 + 0.5 + i * 0.25, { from: 0.5 }));
pop('#o4', S4 + 1.5, { from: 0.4, d: 0.5 });
rise('#o5', S4 + 1.65);
rise('#o6', S4 + 1.8);
SFX.push([S4 + 0.15, 'pop'], [S4 + 0.5, 'pop2'], [S4 + 0.75, 'pop2'], [S4 + 1.0, 'pop2'], [S4 + 1.5, 'chime']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.ready
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre galeria.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
