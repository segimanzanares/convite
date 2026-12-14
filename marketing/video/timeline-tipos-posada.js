// Línea de tiempo del video 9, "Tipos de invitado en una posada" (15.5 s): los nueve tipos de la publicación 5,
// en el mismo orden. Cada uno entra grande con un sticker en un golpe de happy-christmas.mp3 (100.75 BPM) y
// dos tiempos después cae en su lugar; al final la cuadrícula completa es la imagen de la publicación.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const BEAT = 60 / 100.75;
const HOOK = 3 * BEAT, EACH = 2 * BEAT, END = HOOK + 9 * EACH;
const DURATION = +(END + 5 * BEAT).toFixed(2);
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3, rotation: o.rot ?? 0 },
  { autoAlpha: 1, scale: 1, rotation: 0, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);

// Emoji, tipo, texto y el sticker que lo acompaña (los mismos de la publicación 5)
const GUESTS = [
  ['🕘', 'El que llega tarde', 'Llega cuando ya rompieron la piñata.', '🙄'],
  ['👨‍👩‍👧‍👦', 'El que trae a 3 más', '“Traje a mis primos, no te molesta, ¿verdad?”', '😳'],
  ['🙋', 'El que no confirmó y sí llegó', 'Y llegó con hambre.', '🤦'],
  ['👻', 'El que confirmó y no llegó', '“Se me complicó”, a las 10 de la noche.', '💀'],
  ['🥡', 'El de los tóperes', 'Se lleva tamales para toda la semana.', '🫔'],
  ['🔊', 'El DJ que nadie pidió', 'Conecta su celular a la bocina y no lo suelta.', '🙉'],
  ['🕯️', 'El que no se sabe la letanía', 'Canta el principio y lo demás lo tararea.', '🎶'],
  ['🪅', 'El que no suelta la piñata', 'Tiene 30 años y sigue formado con los niños.', '😂'],
  ['🍹', 'El del ponche “con piquete”', '“Nomás uno”, dijo hace cuatro.', '🥴'],
];

// ---------- Tarjetas: su lugar en la cuadrícula y el centro, donde entran grandes ----------
const CW = 300, CH = 330, GAP = 24, LEFT = (1080 - 3 * CW - 2 * GAP) / 2, TOP = 400;
const BIG = 2.75, CX = 540, CY = 960;
const cards = GUESTS.map(([emo, title, text, sticker], i) => {
  const left = LEFT + (i % 3) * (CW + GAP), top = TOP + Math.floor(i / 3) * (CH + GAP);
  const card = document.createElement('div');
  card.className = 'gc h';
  card.style.cssText = `left:${left}px;top:${top}px;z-index:${10 + i}`;
  card.innerHTML = `<span class="n">${i + 1}</span><div class="e">${emo}</div><div class="t">${title}</div><div class="d">${text}</div>`;
  $('#grid').append(card);
  const st = document.createElement('div');
  st.className = 'st';
  st.textContent = sticker;
  st.style.cssText = `left:${i % 2 ? 90 : 820}px;top:${i % 2 ? 330 : 1420}px`;
  $('#grid').append(st);
  return { card, st, dx: CX - (left + CW / 2), dy: CY - (top + CH / 2) };
});

// ---------- Gancho ----------
pop('#k0', 0, { from: 0.2, rot: -20, d: 0.45 });
tl.fromTo('#k0', { rotation: 0 }, { rotation: 8, duration: BEAT / 2, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.45);
rise('#k1', BEAT * 0.5, { y: 60 });
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, BEAT);
pop('#k3', BEAT * 2, { from: 0.5 });
SFX.push([0, 'pop'], [BEAT * 0.5, 'pop2'], [BEAT, 'pop'], [BEAT * 2, 'pop2']);

// ---------- Cuadrícula ----------
tl.set('#sc1', { autoAlpha: 1, zIndex: 5 }, HOOK - 0.3);
tl.fromTo('#sc1', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.45, ease: 'power3.inOut' }, HOOK - 0.3);
tl.set('#sc0', { autoAlpha: 0 }, HOOK + 0.2);
SFX.push([HOOK - 0.3, 'whoosh']);
rise('#t0', HOOK - 0.1, { y: 30, d: 0.3 });
rise('#t1', HOOK, { y: 40 });

cards.forEach(({ card, st, dx, dy }, i) => {
  const t = HOOK + i * EACH;
  // Entra grande en el centro, con el golpe
  tl.fromTo(card, { autoAlpha: 0, x: dx, y: dy, scale: 0.4, rotation: i % 2 ? 8 : -8 },
    { autoAlpha: 1, scale: BIG, rotation: 0, duration: 0.4, ease: 'back.out(1.8)' }, t);
  SFX.push([t, 'pop']);
  // El sticker
  tl.fromTo(st, { opacity: 0, scale: 0.2, rotation: -30 }, { opacity: 1, scale: 1, rotation: i % 2 ? -12 : 12, duration: 0.35, ease: 'back.out(3)' }, t + BEAT * 0.5);
  SFX.push([t + BEAT * 0.5, 'pop2']);
  tl.to(st, { opacity: 0, scale: 0.6, duration: 0.2 }, t + EACH - 0.3);
  // Cae en su lugar mientras entra el siguiente
  tl.to(card, { x: 0, y: 0, scale: 1, duration: 0.4, ease: 'power3.inOut' }, t + EACH - 0.3);
  SFX.push([t + EACH - 0.3, 'whoosh']);
});

// ---------- Cierre ----------
tl.fromTo('#c1', { autoAlpha: 0, scale: 0.5, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(2.2)' }, END + 0.1);
tl.fromTo('#c1', { rotation: 0 }, { rotation: -2, duration: BEAT / 2, yoyo: true, repeat: 3, ease: 'sine.inOut' }, END + 0.6);
SFX.push([END + 0.1, 'ding']);
pop('#c2', END + 2 * BEAT, { from: 0.4 });
rise('#c3', END + 2 * BEAT + 0.1, { y: 30 });
SFX.push([END + 2 * BEAT, 'chime']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.ready
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre tipos-posada.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
