// Línea de tiempo del video 4, "Mira cómo suben las confirmaciones" (12 s): una semana de respuestas en el panel
// del cliente, un día por segundo, con el contador de personas confirmadas encima. Datos de demostración.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const START = 1.9, DAY = 1.0, OUT = START + 7 * DAY + 0.5;
const DURATION = 12;
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const emo = (s) => s.replace(/(\p{Extended_Pictographic}(‍\p{Extended_Pictographic}|️)*)/gu, '<span class="emo">$1</span>');
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3 }, { autoAlpha: 1, scale: 1, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);

// Una semana de respuestas: [día, asistirán, no asistirán, personas, abiertas (acumuladas), respuesta destacada]
const TOTAL = 60;
const WEEK = [
  ['Lunes', 9, 1, 26, 31, ['Familia Pérez', 4]],
  ['Martes', 12, 2, 33, 45, ['Tía Lupita', 2]],
  ['Miércoles', 7, 1, 19, 51, ['Los Ramírez', 5]],
  ['Jueves', 5, 0, 14, 54, ['Padrinos Torres', 2]],
  ['Viernes', 4, 1, 11, 56, ['Primo Toño', 0]],
  ['Sábado', 8, 1, 22, 59, ['Familia López', 3]],
  ['Domingo', 6, 0, 17, 60, ['Abuela Rosa', 1]],
];

// ---------- Gancho ----------
rise('#k1', 0, { y: 40 });
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, 0.5);
rise('#k3', 0.8, { y: 50 });
pop('#k4', 1.1, { from: 0.2 });
tl.fromTo('#k4', { y: 0 }, { y: -40, duration: 0.3, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1.45);
SFX.push([0, 'pop2'], [0.5, 'pop'], [0.8, 'pop2'], [1.1, 'ding']);
tl.set('#sc1', { autoAlpha: 1 }, START - 0.35);
tl.fromTo('#sc1', { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(120% at 50% 60%)', duration: 0.5, ease: 'power3.inOut' }, START - 0.35);
tl.fromTo('#ph', { y: 800, rotation: 6 }, { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.1)' }, START - 0.3);
tl.set('#sc0', { autoAlpha: 0 }, START + 0.2);
SFX.push([START - 0.35, 'whoosh']);
pop('#day', START, { from: 0.5 });
rise('#big', START + 0.05, { y: 30, d: 0.3 });
rise('#bigl', START + 0.1, { y: 20, d: 0.3 });

// ---------- La semana ----------
const chart = $('#chart'), days = $('#days'), ans = $('#ans'), toasts = $('#toasts');
const MAX = 14, H = 148;
const cols = WEEK.map(([day, att, dec]) => {
  const col = document.createElement('div');
  col.className = 'col';
  col.innerHTML = `<i class="n" style="height:${(dec / MAX) * H}px"></i><i class="y" style="height:${(att / MAX) * H}px"></i>`;
  chart.append(col);
  days.insertAdjacentHTML('beforeend', `<span>${day.slice(0, 3)}</span>`);
  return col;
});

// Números que cuentan de un valor al siguiente
const counter = (sel, from, to, t, d, fmt = (v) => v) => {
  const o = { v: from };
  tl.to(o, { v: to, duration: d, ease: 'power1.out', onUpdate: () => { $(sel).textContent = fmt(Math.round(o.v)); } }, t);
};

let att = 0, dec = 0, ppl = 0, opn = 0;
const rows = [];
WEEK.forEach(([day, a, d, p, opened, [who, seats]], i) => {
  const t = START + i * DAY;
  const res0 = att + dec, ppl0 = ppl, att0 = att, dec0 = dec, opn0 = opn;
  att += a; dec += d; ppl += p; opn = opened;
  const res = att + dec;
  // Día
  if (i) {
    tl.to('#dayname', { y: -30, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, t - 0.12);
    tl.set('#dayname', { textContent: day }, t);
    tl.set('#dayn', { textContent: `DÍA ${i + 1}` }, t);
    tl.fromTo('#dayname', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.2, ease: 'power2.out', immediateRender: false }, t);
    tl.to('#day', { scale: 1.08, duration: 0.1, yoyo: true, repeat: 1 }, t);
  }
  // Contador grande y tarjetas
  counter('#big', ppl0, ppl, t + 0.1, 0.75);
  tl.fromTo('#big', { scale: 1 }, { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, t + 0.8);
  counter('#v-att', att0, att, t + 0.1, 0.6);
  counter('#v-dec', dec0, dec, t + 0.1, 0.6);
  counter('#v-pen', TOTAL - res0, TOTAL - res, t + 0.1, 0.6);
  counter('#v-ppl', ppl0, ppl, t + 0.1, 0.75);
  counter('#v-opn', opn0, opn, t + 0.05, 0.5, (v) => `${v} de ${TOTAL}`);
  counter('#v-res', res0, res, t + 0.1, 0.6, (v) => `${v} de ${TOTAL}`);
  tl.to('#f-opn', { scaleX: opn / TOTAL, duration: 0.5, ease: 'power2.out' }, t + 0.05);
  tl.to('#f-res', { scaleX: res / TOTAL, duration: 0.6, ease: 'power2.out' }, t + 0.1);
  // Barra del día
  tl.to(cols[i].children, { scaleY: 1, duration: 0.45, ease: 'back.out(1.8)', stagger: 0.05 }, t + 0.1);
  // Respuesta nueva arriba de la lista
  const row = document.createElement('div');
  row.className = 'row3';
  row.innerHTML = `<div><b>${who}</b><small>${day} · XV de Ximena</small></div>${seats
    ? `<span class="badge">Asistirá${seats > 1 ? ` · ${seats}` : ''}</span>` : '<span class="badge no">No asistirá</span>'}`;
  ans.prepend(row);
  rows.unshift({ row, t: t + 0.2 });
  // Aviso abajo
  const toast = document.createElement('div');
  toast.className = 'toast h';
  toast.style.position = 'absolute';
  toast.innerHTML = seats
    ? `<i>✓</i>${who} <span>confirmó ${seats > 1 ? `${seats} lugares` : '1 lugar'}</span>`
    : `<i class="no">✕</i>${who} <span>no podrá ir</span>`;
  toasts.append(toast);
  tl.fromTo(toast, { autoAlpha: 0, y: 60, scale: 0.8 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(2)' }, t + 0.15);
  tl.to(toast, { autoAlpha: 0, y: -30, duration: 0.18, ease: 'power2.in' }, t + DAY - 0.15);
  SFX.push([t + 0.15, seats ? 'ding' : 'pop2'], [t, 'tap']);
});

// La lista de respuestas: la nueva entra arriba y empuja a las demás
const ROW = 88;
rows.reverse().forEach(({ row, t }, k) => {
  const idx = rows.length - 1 - k; // posición final en la lista (0 = la más nueva)
  tl.fromTo(row, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power3.out' }, t);
  tl.fromTo('#ans', { y: -(idx + 1) * ROW }, { y: -idx * ROW, duration: 0.3, ease: 'power3.out', immediateRender: k === 0 }, t);
});

// ---------- Cierre ----------
tl.set('#sc2', { autoAlpha: 1 }, OUT - 0.3);
tl.fromTo('#sc2', { clipPath: 'circle(0% at 50% 20%)' }, { clipPath: 'circle(130% at 50% 20%)', duration: 0.55, ease: 'power3.inOut' }, OUT - 0.3);
tl.set('#sc1', { autoAlpha: 0 }, OUT + 0.3);
SFX.push([OUT - 0.3, 'whoosh']);
rise('#o1', OUT, { y: 40 });
tl.fromTo('#o2', { autoAlpha: 0, scale: 0.6, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, OUT + 0.35);
pop('#o3', OUT + 0.8, { from: 0.4 });
pop('#o4', OUT + 1.4, { from: 0.4, d: 0.5 });
rise('#o5', OUT + 1.55);
rise('#o6', OUT + 1.7);
SFX.push([OUT + 0.35, 'pop'], [OUT + 0.8, 'ding'], [OUT + 1.4, 'chime']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.ready
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre confirmaciones.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
