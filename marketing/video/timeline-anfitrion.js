// Línea de tiempo del video 10, "¿Qué tipo de anfitrión eres?" (21.6 s): tres preguntas, cada una con una cuenta
// de 3 segundos para contestar; luego el resultado según la letra que más salió y el cierre. Todo cae en los
// tiempos de kids-music.mp3 (100 BPM), que entra en su segundo 17.0, donde arranca la parte con toda la banda.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const BEAT = 0.6;
const HOOK = 4 * BEAT, QLEN = 7 * BEAT, RES = HOOK + 3 * QLEN, CLOSE = RES + 7 * BEAT;
const DURATION = +(CLOSE + 4 * BEAT).toFixed(2);
const SFX = [];
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.3, rotation: o.rot ?? 0 },
  { autoAlpha: 1, scale: 1, rotation: 0, duration: o.d ?? 0.35, ease: 'back.out(2)' }, t);
const rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 50 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: 'power3.out' }, t);

// Pregunta, fondo y sus tres respuestas (emoji y texto); la letra de cada una es la del resultado
const QUESTIONS = [
  ['Vas a hacer la posada en tu casa. ¿Qué haces primero?', 'dark', [
    ['📋', 'Hago la lista de invitados'], ['💬', 'Aviso en el grupo: “los espero”'], ['🛒', 'Compro los tamales… el mismo día']]],
  ['¿Cuántos invitados llegan?', 'rose', [
    ['✅', 'Los que confirmaron'], ['🤷', 'Los que se enteraron'], ['😱', 'Ni idea: abro la puerta y veo']]],
  ['Faltan dos horas para la posada. Tú estás…', 'teal', [
    ['🕯️', 'Repartiendo las velitas'], ['🛋️', 'Tranquilo: ya llegarán'], ['🏃', 'Corriendo por el hielo']]],
];
const RESULTS = [
  ['📋', 'El planeador', 'Lista, fecha y confirmaciones. Tu posada sale perfecta.'],
  ['😎', 'El relajado', '“Donde comen 10, comen 30.” Siempre hay fiesta… y a veces faltan sillas.'],
  ['🏃', 'El de último minuto', 'Todo sale… de milagro. Tip: manda la invitación con tiempo 😉'],
];
const LETTERS = ['A', 'B', 'C'];

// ---------- Escenas de las preguntas ----------
const R = 110, C = 2 * Math.PI * R;
const scenes = QUESTIONS.map(([ask, bg, opts], i) => {
  const sc = document.createElement('section');
  sc.className = `sc q ${bg}`;
  sc.innerHTML = `
    <div class="eyebrow h">PREGUNTA ${i + 1} DE 3</div>
    <div class="ask h">${ask}</div>
    <div class="opts">${opts.map(([e, t], k) => `<div class="op h"><span class="l">${LETTERS[k]}</span><span class="e">${e}</span><span class="t">${t}</span></div>`).join('')}</div>
    <div class="timer h"><svg viewBox="0 0 250 250"><circle cx="125" cy="125" r="${R}" fill="#0003" stroke="#ffffff33" stroke-width="16"/>
      <circle class="arc" cx="125" cy="125" r="${R}" fill="none" stroke="var(--gold)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>
      <div class="d"><span>3</span><span>2</span><span>1</span></div></div>
    <div class="hint h">Elige y recuerda tu letra <span class="emo">🤫</span></div>`;
  $('#questions').append(sc);
  return sc;
});

// ---------- Gancho ----------
pop('#k0', 0, { from: 0.2, rot: -20, d: 0.45 });
tl.fromTo('#k0', { y: 0 }, { y: -18, duration: BEAT / 2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0.45);
rise('#k1', BEAT * 0.5, { y: 60 });
tl.fromTo('#k2', { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, BEAT * 1.5);
pop('#k3', BEAT * 2.5, { from: 0.5 });
SFX.push([0, 'pop'], [BEAT * 0.5, 'pop2'], [BEAT * 1.5, 'pop'], [BEAT * 2.5, 'pop2']);

// ---------- Preguntas ----------
scenes.forEach((sc, i) => {
  const t = HOOK + i * QLEN;
  const prev = i ? scenes[i - 1] : '#sc0';
  tl.set(sc, { autoAlpha: 1, zIndex: 5 + i }, t - 0.3);
  tl.fromTo(sc, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.45, ease: 'power3.inOut' }, t - 0.3);
  tl.set(prev, { autoAlpha: 0 }, t + 0.2);
  SFX.push([t - 0.3, 'whoosh']);
  rise($('.eyebrow', sc), t - 0.05, { y: 30, d: 0.3 });
  rise($('.ask', sc), t, { y: 40 });
  $$('.op', sc).forEach((op, k) => {
    tl.fromTo(op, { autoAlpha: 0, x: k % 2 ? 300 : -300, rotation: k % 2 ? 3 : -3 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.4, ease: 'back.out(1.6)' }, t + BEAT * (0.5 + k * 0.5));
    SFX.push([t + BEAT * (0.5 + k * 0.5), 'pop2']);
  });
  // La cuenta: 3, 2, 1, un segundo cada número, mientras el aro se vacía
  const t0 = t + 2 * BEAT;
  pop($('.timer', sc), t0 - 0.2, { from: 0.4 });
  rise($('.hint', sc), t0, { y: 20, d: 0.3 });
  tl.fromTo($('.arc', sc), { strokeDashoffset: 0 }, { strokeDashoffset: C, duration: 3, ease: 'none' }, t0);
  $$('.d span', sc).forEach((d, k) => {
    tl.fromTo(d, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(2)' }, t0 + k);
    if (k < 2) tl.to(d, { opacity: 0, duration: 0.1 }, t0 + k + 0.9);
    SFX.push([t0 + k, 'tap']);
  });
  tl.to($('.timer', sc), { scale: 1.15, duration: 0.12, yoyo: true, repeat: 1 }, t0 + 2.75);
});

// ---------- Resultados ----------
RESULTS.forEach(([e, name, text], k) => $('#results').insertAdjacentHTML('beforeend',
  `<div class="res h" id="r${'abc'[k]}"><span class="l">${LETTERS[k]}</span><span class="e">${e}</span>
    <div><small>MAYORÍA ${LETTERS[k]}</small><b>${name}</b><p>${text}</p></div></div>`));
tl.set('#sc4', { autoAlpha: 1, zIndex: 20 }, RES - 0.3);
tl.fromTo('#sc4', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.45, ease: 'power3.inOut' }, RES - 0.3);
tl.set(scenes[2], { autoAlpha: 0 }, RES + 0.2);
SFX.push([RES - 0.3, 'whoosh'], [RES, 'ding']);
rise('#r0', RES - 0.05, { y: 30, d: 0.3 });
tl.fromTo('#r1', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)' }, RES);
['#ra', '#rb', '#rc'].forEach((r, k) => {
  tl.fromTo(r, { autoAlpha: 0, y: 80, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.8)' }, RES + BEAT * (1 + k));
  SFX.push([RES + BEAT * (1 + k), 'pop']);
});

// ---------- Cierre ----------
tl.set('#sc5', { autoAlpha: 1, zIndex: 30 }, CLOSE - 0.3);
tl.fromTo('#sc5', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.5, ease: 'power3.inOut' }, CLOSE - 0.3);
tl.set('#sc4', { autoAlpha: 0 }, CLOSE + 0.3);
SFX.push([CLOSE - 0.3, 'whoosh']);
tl.fromTo('#o1', { autoAlpha: 0, scale: 0.6, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.5)' }, CLOSE);
rise('#o2', CLOSE + BEAT * 0.5);
rise('#o3', CLOSE + BEAT);
pop('#o4', CLOSE + BEAT * 2, { from: 0.4 });
rise('#o5', CLOSE + BEAT * 2 + 0.1);
SFX.push([CLOSE, 'pop'], [CLOSE + BEAT * 2, 'chime']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
window.ready = document.fonts.ready
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre anfitrion.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
