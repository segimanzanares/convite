// Línea de tiempo del video "Una invitación, ocho estilos" (≈15 s): la misma boda en las 8 plantillas de boda.
// Las portadas se dibujan aquí con SVG y CSS. Los cortes caen en los pulsos fuertes de assets/funky-groovy.mp3
// (142 BPM, acento cada 2 tiempos = 0.845 s), que build.sh recorta para que el primero caiga en el segundo 0.
// window.SFX lista los efectos de sonido que build.sh mezcla con sfx.mjs.
const P = 120 / 142;
const HOOK = 2 * P, EACH = 1.5 * P;
const OUT = HOOK + 8 * EACH;
const DURATION = +(OUT + 4 * P).toFixed(3);
const SFX = [];
const tl = gsap.timeline({ paused: true });

let seed = 11;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';

// ---------- Piezas de dibujo ----------
// Punto y ángulo (grados) de una curva cuadrática
const quad = ([x0, y0], [cx, cy], [x1, y1], t) => {
  const u = 1 - t;
  const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
  const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy);
  return [x, y, (Math.atan2(dy, dx) * 180) / Math.PI];
};
// Rama con hojas alternadas a lo largo de una curva
const branch = (a, c, b, { n = 9, colors, rx = 7, ry = 12, stem = '#6f8f74', w = 2, cls = 'leaf', fruit } = {}) => {
  let s = `<path class="stem" pathLength="1" d="M${a} Q${c} ${b}" fill="none" stroke="${stem}" stroke-width="${w}" stroke-linecap="round"/>`;
  for (let i = 0; i < n; i++) {
    const t = 0.12 + (0.88 * i) / (n - 1);
    const [x, y, ang] = quad(a, c, b, t);
    const side = i % 2 ? 1 : -1;
    const k = 1 - t * 0.35;
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang + 90 + side * 55).toFixed(1)})">` +
      `<ellipse class="${cls}" cx="0" cy="${(-ry * k).toFixed(1)}" rx="${(rx * k).toFixed(1)}" ry="${(ry * k).toFixed(1)}" fill="${colors[i % colors.length]}"/></g>`;
    if (fruit && i % 3 === 1) {
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse class="fruit" cx="${side * 4}" cy="16" rx="10" ry="13" fill="${fruit[0]}" stroke="${fruit[1]}" stroke-width="1.2"/></g>`;
    }
  }
  return s;
};
// Flor de cinco pétalos
const flower = (x, y, r, petal, center = '#f6d7a8', cls = 'flw') => {
  let s = `<g transform="translate(${x} ${y})"><g class="${cls}">`;
  for (let i = 0; i < 5; i++) s += `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.42}" ry="${r * 0.6}" fill="${petal}" transform="rotate(${i * 72})"/>`;
  s += `<circle r="${r * 0.42}" fill="${petal}" opacity=".7"/><circle r="${r * 0.26}" fill="${center}"/></g></g>`;
  return s;
};
const leafAt = (x, y, ang, rx, ry, fill) =>
  `<g transform="translate(${x} ${y}) rotate(${ang})"><ellipse class="lf" cx="0" cy="${-ry}" rx="${rx}" ry="${ry}" fill="${fill}"/></g>`;
// Olas del mar de ancho 2 periodos de más, para desplazarlas un periodo en bucle
const wave = (y, amp, per, fill) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 390 + 2 * per; x += per) d += ` q${per / 4} ${-amp} ${per / 2} 0 t${per / 2} 0`;
  return `<path class="wv" data-per="${per}" d="${d} V844 H0Z" fill="${fill}"/>`;
};

// ---------- Las ocho portadas (390 × 844 px) ----------
const STYLES = [
  {
    id: 'atardecer', label: 'Al atardecer', font: "italic 400 128px 'Playfair Display'", bg: '#f8d5c3', ink: '#9c4026', primary: '#BE5B3B', tint: '#fbd58f',
    html: () => `
      <svg class="art" viewBox="0 0 390 844">
        <defs>
          <linearGradient id="at-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3a6a0"/><stop offset=".55" stop-color="#f8c39c"/><stop offset="1" stop-color="#fcd78f"/></linearGradient>
          <radialGradient id="at-sun"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".7" stop-color="#ffc85f"/><stop offset="1" stop-color="#f7a947"/></radialGradient>
        </defs>
        <rect width="390" height="844" fill="url(#at-sky)"/>
        <circle class="halo" cx="195" cy="640" r="150" fill="#fff3c4" opacity=".35"/>
        <circle class="sun" cx="195" cy="640" r="98" fill="url(#at-sun)"/>
        <g class="birds" stroke="#8f412d" stroke-width="1.6" fill="none" stroke-linecap="round">
          <path d="M70 420 q6 -6 12 0 q6 -6 12 0"/><path d="M100 400 q5 -5 10 0 q5 -5 10 0"/><path d="M300 440 q5 -5 10 0 q5 -5 10 0"/>
        </g>
        <path d="M0 648 L62 598 L140 632 L222 566 L300 620 L390 580 V844 H0Z" fill="#e2987a"/>
        <path d="M0 706 Q100 646 190 692 T390 672 V844 H0Z" fill="#c4694a"/>
        <path d="M0 768 Q120 724 230 772 T390 752 V844 H0Z" fill="#8f412d"/>
        ${[[34, 844, -8], [58, 844, 6], [16, 844, -16], [352, 844, 8], [330, 844, -6], [372, 844, 16]].map(([x, y, r]) => `
          <g transform="translate(${x} ${y})"><g class="grass" style="transform:rotate(${r}deg)">
            <path d="M0 0 Q2 -60 0 -120" stroke="#e9cfa9" stroke-width="2" fill="none"/>
            ${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${i % 2 ? 4 : -4}" cy="${-118 + i * 12}" rx="5" ry="15" fill="#f8ead2" transform="rotate(${i % 2 ? 18 : -18} ${i % 2 ? 4 : -4} ${-118 + i * 12})"/>`).join('')}
          </g></g>`).join('')}
      </svg>
      <div class="t kick">NOS CASAMOS AL CAER EL SOL</div>
      <div class="t names">Elena <i>&amp;</i> Tomás</div>
      <div class="t date">Sábado 20 de marzo de 2027</div>
      <div class="btn">↓&nbsp; Ver la invitación</div>`,
    anim(r, t) {
      tl.fromTo($('.sun', r), { y: 190 }, { y: 0, duration: 1.3, ease: 'power2.out' }, t);
      tl.fromTo($('.halo', r), { y: 190, scale: 0.6, transformOrigin: '50% 50%' }, { y: 0, scale: 1, duration: 1.4, ease: 'power2.out' }, t);
      tl.fromTo($('.birds', r), { x: -40 }, { x: 40, duration: EACH, ease: 'none' }, t);
      $$('.grass', r).forEach((g, i) => tl.fromTo(g, { rotation: '-=5', transformOrigin: '50% 100%' }, { rotation: '+=10', duration: P / 2, ease: 'sine.inOut', yoyo: true, repeat: 3 }, t + i * 0.04));
      rise(r, ['.kick', '.names', '.date', '.btn'], t + 0.1);
    },
  },
  {
    id: 'artdeco', label: 'Art déco', font: "400 132px 'Poiret One'", bg: '#cddbd3', ink: '#0F2A24', primary: '#0F2A24', tint: '#D2B26F',
    html: () => `
      <svg class="art" viewBox="0 0 390 844">
        <defs><pattern id="dc-pat" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M14 0 L28 14 L14 28 L0 14Z" fill="none" stroke="#D2B26F" stroke-opacity=".16" stroke-width=".9"/></pattern></defs>
        <rect width="390" height="844" fill="#0F2A24"/>
        <rect width="390" height="844" fill="url(#dc-pat)"/>
        <rect class="vline" x="194" y="0" width="2" height="844" fill="#D2B26F" opacity=".85"/>
        <rect x="40" y="222" width="310" height="408" fill="#0c221d"/>
        <g class="rays" stroke="#D2B26F" stroke-opacity=".28" stroke-width="1.2">
          ${Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return `<line class="ray" x1="195" y1="628" x2="${(195 - Math.cos(a) * 140).toFixed(1)}" y2="${(628 - Math.sin(a) * 140).toFixed(1)}"/>`; }).join('')}
        </g>
        <g fill="none" stroke="#D2B26F">
          <rect class="draw" pathLength="1" x="40" y="222" width="310" height="408" stroke-width="1.6"/>
          <rect class="draw" pathLength="1" x="50" y="232" width="290" height="388" stroke-width=".7" stroke-opacity=".7"/>
          ${[[40, 222, 1, 1], [350, 222, -1, 1], [40, 630, 1, -1], [350, 630, -1, -1]].map(([x, y, sx, sy]) =>
            `<path class="draw" pathLength="1" stroke-width="1.6" d="M${x - sx * 10} ${y + sy * 24} V${y - sy * 10} H${x + sx * 24} M${x - sx * 18} ${y + sy * 10} V${y - sy * 18} H${x + sx * 10}"/>`).join('')}
          <path d="M150 458 H186 M204 458 H240" stroke-width="1"/>
        </g>
        <path d="M195 452 L201 458 L195 464 L189 458Z" fill="#D2B26F"/>
      </svg>
      <div class="t kick">UNA NOCHE DE GALA</div>
      <div class="t names">Elena<i>&amp;</i>Tomás</div>
      <div class="t date">20 · MARZO · 2027</div>
      <div class="btn">ABRIR LAS PUERTAS<s></s></div>`,
    anim(r, t) {
      tl.fromTo($('.vline', r), { scaleY: 0, transformOrigin: '50% 50%' }, { scaleY: 1, duration: 0.5, ease: 'power3.out' }, t);
      tl.fromTo($$('.draw', r), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut', stagger: 0.04 }, t + 0.05);
      tl.fromTo($$('.ray', r), { scale: 0, svgOrigin: '195 628' }, { scale: 1, duration: 0.5, ease: 'power3.out', stagger: 0.025 }, t + 0.3);
      rise(r, ['.kick', '.names', '.date', '.btn'], t + 0.25);
      tl.fromTo($('.btn s', r), { x: 0 }, { x: 320, duration: 0.6, ease: 'power2.inOut' }, t + P + 0.1);
    },
  },
  {
    id: 'botanica', label: 'Botánica', font: "400 136px 'Gilda Display'", bg: '#e3ead9', ink: '#3f5a43', primary: '#56735A', tint: '#9bb59e',
    html: () => {
      const wreath = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2, x = 195 + Math.cos(a) * 64, y = 245 + Math.sin(a) * 64;
        return leafAt(x.toFixed(1), y.toFixed(1), ((a * 180) / Math.PI + (i % 2 ? 140 : 40)).toFixed(1), 6, 11, ['#7a9a7f', '#a3bca6', '#5f7f64'][i % 3]);
      }).join('');
      const berries = [0.3, 1.4, 2.6, 3.5, 4.6, 5.7].map((a) => `<circle class="berry" cx="${(195 + Math.cos(a) * 66).toFixed(1)}" cy="${(245 + Math.sin(a) * 66).toFixed(1)}" r="4" fill="#c2704e"/>`).join('');
      return `
      <svg class="art" viewBox="0 0 390 844">
        <defs><radialGradient id="bt-bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#fdfbf5"/><stop offset="1" stop-color="#f1ecdc"/></radialGradient></defs>
        <rect width="390" height="844" fill="url(#bt-bg)"/>
        <g class="br1">${branch([392, -6], [330, 90], [300, 210], { n: 11, colors: ['#9bb59e', '#7a9a7f', '#b7cbb6'], stem: '#7a8f6f' })}</g>
        <g class="br2">${branch([-4, 850], [60, 720], [96, 600], { n: 11, colors: ['#7a9a7f', '#9bb59e', '#5f7f64'], stem: '#7a8f6f' })}</g>
        <g class="br3">${branch([400, 860], [350, 790], [330, 700], { n: 7, colors: ['#a3bca6', '#7a9a7f'], stem: '#7a8f6f', rx: 6, ry: 10 })}</g>
        <g class="wr">${wreath}${berries}</g>
      </svg>
      <div class="t mono">E<i>&amp;</i>T</div>
      <div class="t kick">NOS CASAMOS</div>
      <div class="t names">Elena <i>&amp;</i> Tomás</div>
      <div class="t date">Sábado 20 de marzo de 2027</div>
      <div class="btn">❦&nbsp; Abrir la invitación</div>`;
    },
    anim(r, t) {
      tl.fromTo($$('.stem', r), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out' }, t);
      tl.fromTo($$('.leaf', r), { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)', stagger: 0.025 }, t + 0.1);
      tl.fromTo($$('.lf', r), { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.3, ease: 'back.out(2.5)', stagger: 0.022 }, t + 0.05);
      tl.fromTo($$('.berry', r), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(3)', stagger: 0.05 }, t + 0.55);
      tl.fromTo($('.wr', r), { rotation: -40, svgOrigin: '195 245' }, { rotation: 0, duration: 0.9, ease: 'power3.out' }, t);
      rise(r, ['.mono', '.kick', '.names', '.date', '.btn'], t + 0.2);
    },
  },
  {
    id: 'clasica', label: 'Clásica', font: "400 150px GreatVibes", bg: '#eadbb8', ink: '#7a5a17', primary: '#2b1d12', tint: '#C9A84C',
    html: () => {
      const bulbs = [];
      for (const [a, c, b] of [[[-10, 64], [92, 150], [195, 92]], [[195, 92], [298, 150], [400, 64]]]) {
        for (let i = 1; i <= 5; i++) { const [x, y] = quad(a, c, b, i / 6); bulbs.push([x, y]); }
      }
      return `
      <svg class="art" viewBox="0 0 390 844">
        <defs>
          <linearGradient id="cl-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d1e12"/><stop offset="1" stop-color="#0e0906"/></linearGradient>
          <radialGradient id="cl-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="390" height="844" fill="url(#cl-bg)"/>
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 48 + 10}" y1="0" x2="${i * 48 + 10}" y2="844" stroke="#4a3522" stroke-opacity=".45"/>`).join('')}
        <path d="M-10 64 Q92 150 195 92 Q298 150 400 64" fill="none" stroke="#1a120b" stroke-width="2"/>
        ${bulbs.map(([x, y]) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><line y2="10" stroke="#1a120b" stroke-width="1.5"/><circle class="glow" cy="16" r="26" fill="url(#cl-glow)"/><circle class="bulb" cy="16" r="5.5" fill="#ffe3a3"/></g>`).join('')}
        <g fill="none" stroke="#C9A84C" stroke-width="1.2">
          ${[[18, 18, 1, 1], [372, 18, -1, 1], [18, 826, 1, -1], [372, 826, -1, -1]].map(([x, y, sx, sy]) => `<path class="corner" pathLength="1" d="M${x} ${y + sy * 44} V${y} H${x + sx * 44} M${x + sx * 8} ${y + sy * 30} V${y + sy * 8} H${x + sx * 30}"/>`).join('')}
          <g class="rings"><circle class="ring" pathLength="1" cx="183" cy="510" r="17" stroke-width="2.4"/><circle class="ring" pathLength="1" cx="207" cy="510" r="17" stroke-width="2.4"/></g>
          <path d="M150 760 H240" stroke-opacity=".6"/>
        </g>
      </svg>
      <div class="t kick">CON GRAN ALEGRÍA ANUNCIAMOS</div>
      <div class="t names">Elena<i>&amp;</i>Tomás</div>
      <div class="t date">SÁBADO · 20 · MARZO · 2027</div>
      <div class="t more">DESCUBRIR</div>`;
    },
    anim(r, t) {
      const glows = $$('.glow', r), bulbs = $$('.bulb', r);
      const order = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9];
      order.forEach((i, k) => {
        tl.fromTo(glows[i], { opacity: 0 }, { opacity: 1, duration: 0.15 }, t + 0.08 + k * 0.06);
        tl.fromTo(bulbs[i], { fill: '#5a4630' }, { fill: '#ffe3a3', duration: 0.12 }, t + 0.08 + k * 0.06);
      });
      tl.to(glows, { opacity: 0.6, duration: P / 2, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: 0.07 }, t + P);
      tl.fromTo($$('.corner', r), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, t);
      tl.fromTo($$('.ring', r), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut', stagger: 0.12 }, t + 0.45);
      tl.fromTo($('.names', r), { autoAlpha: 0, scale: 0.85, filter: 'blur(6px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out' }, t + 0.2);
      rise(r, ['.kick', '.date', '.more'], t + 0.15, 0.14);
    },
  },
  {
    id: 'floral', label: 'Floral', font: "400 150px GreatVibes", bg: '#f6dbe0', ink: '#a85a65', primary: '#C27C84', tint: '#f2c3cb',
    html: () => {
      const cl1 = [[46, 52, 32, '#eaa2b0'], [104, 26, 22, '#f4c6ce'], [18, 124, 22, '#d9879a'], [128, 74, 14, '#f4c6ce']];
      const cl2 = [[344, 790, 32, '#eaa2b0'], [288, 822, 22, '#f4c6ce'], [372, 716, 22, '#d9879a'], [262, 776, 14, '#f4c6ce']];
      const leaves1 = [[80, 110, 150, 7, 16], [150, 40, 70, 6, 14], [20, 70, -150, 6, 15], [64, 150, 200, 5, 13]];
      const leaves2 = [[310, 734, -30, 7, 16], [240, 806, -110, 6, 14], [372, 776, 30, 6, 15], [326, 700, 20, 5, 13]];
      const garland = [[195, 510, 12, '#eaa2b0'], [163, 514, 9, '#f4c6ce'], [227, 514, 9, '#f4c6ce'], [136, 518, 6, '#d9879a'], [254, 518, 6, '#d9879a']];
      return `
      <svg class="art" viewBox="0 0 390 844">
        <defs><linearGradient id="fl-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8f7"/><stop offset="1" stop-color="#f5dde2"/></linearGradient></defs>
        <rect width="390" height="844" fill="url(#fl-bg)"/>
        ${[...leaves1, ...leaves2].map(([x, y, a, rx, ry]) => leafAt(x, y, a, rx, ry, '#a9bfa1')).join('')}
        ${[[150, 518, -100, 3, 9], [240, 518, 100, 3, 9], [118, 520, -100, 3, 8], [272, 520, 100, 3, 8]].map(([x, y, a, rx, ry]) => leafAt(x, y, a, rx, ry, '#a9bfa1')).join('')}
        ${[...cl1, ...cl2, ...garland].map(([x, y, rr, c]) => flower(x, y, rr, c)).join('')}
        ${Array.from({ length: 12 }, () => `<ellipse class="petal" cx="${rnd(20, 370).toFixed(0)}" cy="${rnd(-120, 380).toFixed(0)}" rx="4" ry="7" fill="${rnd() > 0.5 ? '#eab3bd' : '#f4c6ce'}"/>`).join('')}
      </svg>
      <div class="t kick">CON GRAN ALEGRÍA ANUNCIAMOS</div>
      <div class="t names">Elena<i>&amp;</i>Tomás</div>
      <div class="t date">SÁBADO · 20 · MARZO · 2027</div>
      <div class="t more">DESCUBRIR</div>`;
    },
    anim(r, t) {
      tl.fromTo($$('.flw', r), { scale: 0, rotation: -90, transformOrigin: '50% 50%' }, { scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(2)', stagger: 0.04 }, t);
      tl.fromTo($$('.lf', r), { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.4, ease: 'back.out(2)', stagger: 0.02 }, t + 0.05);
      $$('.petal', r).forEach((p) => tl.fromTo(p, { y: 0, rotation: 0, transformOrigin: '50% 50%' }, { y: rnd(380, 520), x: rnd(-40, 40), rotation: rnd(-260, 260), duration: EACH + 0.3, ease: 'none' }, t));
      rise(r, ['.kick', '.names', '.date', '.more'], t + 0.15);
    },
  },
  {
    id: 'mediterranea', label: 'Mediterránea', font: "400 120px Italiana", bg: '#d6e4f7', ink: '#1d3f87', primary: '#2A55A6', tint: '#f3d34a',
    html: () => `
      <svg class="art" viewBox="0 0 390 844">
        <defs><linearGradient id="md-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7e9fa"/><stop offset=".6" stop-color="#f6fbff"/><stop offset="1" stop-color="#eaf3fc"/></linearGradient></defs>
        <rect width="390" height="844" fill="url(#md-bg)"/>
        <g transform="translate(58 74)"><g class="rays8">${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="-30" x2="0" y2="-40" stroke="#f6c945" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('')}</g>
          <circle class="msun" r="22" fill="#f6c945"/></g>
        <g class="lemons">${branch([400, -10], [330, 40], [262, 132], { n: 9, colors: ['#7f9a3c', '#97b04e'], stem: '#6b7d3a', w: 2.5, rx: 7, ry: 13, fruit: ['#f3d34a', '#d9b52c'] })}</g>
        <g class="boat" transform="translate(92 742)"><g class="bob">
          <path d="M-26 0 H26 L18 12 H-18Z" fill="#1d3f87"/><path d="M0 -2 V-50 L24 -6Z" fill="#fff" stroke="#c9d8f0"/><path d="M-3 -6 V-40 L-22 -6Z" fill="#e2574c"/>
        </g></g>
        ${wave(758, 7, 130, '#7aa3e0')}${wave(782, 8, 150, '#3d6fc2')}${wave(808, 7, 120, '#2A55A6')}
      </svg>
      <div class="t kick">NOS CASAMOS FRENTE AL MAR</div>
      <div class="t names">Elena<br>&amp; Tomás</div>
      <div class="t chips"><span>Sábado 20 de marzo de 2027 · 18:00</span><span>Hacienda Los Olivos</span></div>
      <div class="btn">Confirmar asistencia</div>`,
    anim(r, t) {
      $$('.wv', r).forEach((w, i) => tl.fromTo(w, { x: 0 }, { x: -w.dataset.per * (i % 2 ? 1 : 2), duration: EACH + 0.4, ease: 'none' }, t));
      tl.fromTo($('.bob', r), { rotation: -6, y: 2, transformOrigin: '50% 100%' }, { rotation: 6, y: -3, duration: P / 2, ease: 'sine.inOut', yoyo: true, repeat: 3 }, t);
      tl.fromTo($('.rays8', r), { rotation: 0, svgOrigin: '0 0' }, { rotation: 60, duration: EACH, ease: 'none' }, t);
      tl.fromTo($('.msun', r), { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }, t + 0.1);
      tl.fromTo($$('.lemons .leaf, .lemons .fruit', r), { scale: 0, transformOrigin: '50% 0%' }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)', stagger: 0.03 }, t + 0.1);
      tl.fromTo($('.lemons .stem', r), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5 }, t);
      rise(r, ['.kick', '.names', '.chips', '.btn'], t + 0.15);
    },
  },
  {
    id: 'moderna', label: 'Moderna', font: "600 136px Geist", bg: '#e9e9ec', ink: '#18181B', primary: '#18181B', tint: '#fb923c',
    html: () => `
      <svg class="art" viewBox="0 0 390 844">
        <defs><pattern id="mo-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0 V26 H0" fill="none" stroke="#efeff1" stroke-width="1"/></pattern></defs>
        <rect width="390" height="844" fill="#fff"/>
        <rect class="gridbg" width="390" height="844" fill="url(#mo-grid)"/>
      </svg>
      <div class="t chip">● &nbsp;Nos casamos · 2027</div>
      <div class="t names"><span class="ln"><span>Elena</span></span><span class="ln"><span><i>&amp;</i> Tomás</span></span></div>
      <div class="t meta">SÁB · 20.03.2027 · 18:00<br>HACIENDA LOS OLIVOS</div>
      <div class="t b1">Confirmar asistencia</div>
      <div class="t b2">Ver detalles ↓</div>
      <div class="photo">
        <svg viewBox="0 0 342 400" preserveAspectRatio="xMidYMid slice">
          <defs><linearGradient id="mo-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd7a6"/><stop offset=".6" stop-color="#f59e6b"/><stop offset="1" stop-color="#e0645a"/></linearGradient></defs>
          <rect width="342" height="400" fill="url(#mo-sky)"/>
          <circle class="msun2" cx="171" cy="250" r="56" fill="#fff1d6"/>
          <path d="M0 270 L80 220 L150 262 L240 200 L342 258 V400 H0Z" fill="#52525b"/>
          <path d="M0 310 Q110 270 200 312 T342 300 V400 H0Z" fill="#27272a"/>
          <g fill="#18181b"><circle cx="160" cy="292" r="6"/><path d="M154 300 h12 l3 30 h-18z"/><circle cx="180" cy="290" r="6"/><path d="M174 298 h12 l2 32 h-16z"/></g>
        </svg>
        <div class="save">GUARDA LA FECHA<b>20 · 03 · 27</b></div>
      </div>`,
    anim(r, t) {
      tl.fromTo($('.gridbg', r), { opacity: 0 }, { opacity: 1, duration: 0.4 }, t);
      tl.fromTo($('.chip', r), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power3.out' }, t + 0.05);
      tl.fromTo($$('.names .ln > span', r), { yPercent: 105 }, { yPercent: 0, duration: 0.5, ease: 'power4.out', stagger: 0.1 }, t + 0.1);
      rise(r, ['.meta', '.b1', '.b2'], t + 0.3, 0.07);
      tl.fromTo($('.photo', r), { y: 140, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, t + 0.35);
      tl.fromTo($('.msun2', r), { y: -60 }, { y: 10, duration: EACH, ease: 'sine.inOut' }, t + 0.2);
      tl.fromTo($('.save', r), { scale: 0, transformOrigin: '0% 100%' }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, t + P);
    },
  },
  {
    id: 'serena', label: 'Serena', font: "italic 500 132px Fraunces", bg: '#d4e0fb', ink: '#1D4ED8', primary: '#102358', tint: '#60a5fa',
    html: () => {
      const icon = (d) => `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#ffffff1a"/><path d="${d}" fill="none" stroke="#bcd0ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      return `
      <svg class="art" viewBox="0 0 390 844">
        <defs>
          <radialGradient id="se-bg" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#2d52bd"/><stop offset=".55" stop-color="#11245c"/><stop offset="1" stop-color="#060d26"/></radialGradient>
          <filter id="se-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
        </defs>
        <rect width="390" height="844" fill="url(#se-bg)"/>
        <g filter="url(#se-blur)">${Array.from({ length: 10 }, () => `<circle class="orb" cx="${rnd(0, 390).toFixed(0)}" cy="${rnd(60, 820).toFixed(0)}" r="${rnd(24, 70).toFixed(0)}" fill="${rnd() > 0.5 ? '#60a5fa' : '#c7d8ff'}" opacity="${rnd(0.1, 0.28).toFixed(2)}"/>`).join('')}</g>
        ${Array.from({ length: 26 }, () => `<circle class="star" cx="${rnd(0, 390).toFixed(0)}" cy="${rnd(10, 840).toFixed(0)}" r="${rnd(0.6, 1.6).toFixed(1)}" fill="#fff"/>`).join('')}
      </svg>
      <div class="t kick">NOS CASAMOS Y QUEREMOS<br>CELEBRARLO CONTIGO</div>
      <div class="t names">Elena<br><i>&amp;</i> Tomás</div>
      <div class="glass">
        <div class="srow">${icon('M9 11h12v10H9zM9 14h12M12 9v3M18 9v3')}<div><small>FECHA</small><b>Sábado 20 de marzo, 2027</b></div></div>
        <div class="srow">${icon('M15 9v6l4 2M15 22a7 7 0 1 0 0-14 7 7 0 0 0 0 14z')}<div><small>HORA</small><b>18:00 hrs</b></div></div>
        <div class="srow">${icon('M15 22s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10zM15 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z')}<div><small>LUGAR</small><b>Hacienda Los Olivos</b></div></div>
      </div>
      <div class="btn">Quiero confirmar</div>`;
    },
    anim(r, t) {
      $$('.orb', r).forEach((o) => tl.fromTo(o, { x: rnd(-30, 30), y: rnd(-20, 20) }, { x: rnd(-40, 40), y: rnd(-60, -10), duration: EACH, ease: 'sine.inOut' }, t));
      $$('.star', r).forEach((s) => tl.fromTo(s, { opacity: 0.15 }, { opacity: 1, duration: rnd(0.2, 0.5), yoyo: true, repeat: 3, ease: 'sine.inOut' }, t + rnd(0, 0.4)));
      rise(r, ['.kick', '.names'], t + 0.1);
      tl.fromTo($('.glass', r), { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' }, t + 0.3);
      tl.fromTo($$('.srow', r), { x: -24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: 'power3.out', stagger: 0.08 }, t + 0.45);
      tl.fromTo($('.btn', r), { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(2.5)' }, t + P);
    },
  },
];

// Entrada escalonada de textos de abajo hacia arriba
function rise(root, sels, t, gap = 0.09) {
  sels.forEach((s, i) => {
    const el = $(s, root);
    if (el) tl.fromTo(el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, t + i * gap);
  });
}
const makeCover = (s) => {
  const el = document.createElement('div');
  el.className = `cv ${s.id}`;
  el.innerHTML = `<div class="in">${s.html()}</div>`;
  return el;
};

// ---------- Gancho (0 – 2 pulsos) ----------
const sws = $('#sws');
STYLES.forEach((s, i) => {
  const d = document.createElement('div');
  d.className = 'sw';
  const col = i % 4, row = Math.floor(i / 4);
  d.style.cssText = `left:${col * 236}px;top:${row * 310}px;background:${s.primary};color:${s.tint}`;
  d.innerHTML = `<b style="font:${s.font.replace(/\d+px/, '84px')}">${s.id === 'moderna' ? 'Aa' : 'Aa'}</b><i style="background:${s.tint}"></i>`;
  sws.append(d);
});
tl.fromTo('#k1', { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, 0);
tl.fromTo('#k2', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(2)' }, P / 3);
tl.fromTo('#k2 .script', { scale: 0.6, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(3)' }, P / 3);
tl.fromTo('#k3', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, P * 0.7);
SFX.push([0, 'pop'], [P / 3, 'pop'], [P * 0.7, 'pop2']);
[...sws.children].forEach((d, i) => {
  const t = P * 0.6 + i * (P / 14);
  tl.fromTo(d, { autoAlpha: 0, y: 120, rotation: rnd(-14, 14), scale: 0.5 }, { autoAlpha: 1, y: 0, rotation: rnd(-5, 5), scale: 1, duration: 0.4, ease: 'back.out(2)' }, t);
  SFX.push([t, 'pop2']);
});
// Las muestras se juntan en el centro justo antes del primer corte
tl.to([...sws.children], { x: (i) => 450 - 95 - (i % 4) * 236, y: (i) => -60 - Math.floor(i / 4) * 310, rotation: 0, scale: 0.3, autoAlpha: 0, duration: 0.3, ease: 'power3.in', stagger: 0.015 }, HOOK - 0.35);
tl.to(['#k1', '#k2', '#k3'], { autoAlpha: 0, y: -60, duration: 0.25, ease: 'power2.in' }, HOOK - 0.3);

// ---------- Ocho estilos (un corte cada 3 tiempos) ----------
const screen = $('#screen'), lab = $('#lab'), dots = $('#dots');
STYLES.forEach((s, i) => {
  s.el = makeCover(s);
  screen.append(s.el);
  s.lb = document.createElement('div');
  s.lb.className = 'h';
  s.lb.style.color = s.ink;
  s.lb.innerHTML = `<small>ESTILO ${i + 1} / 8</small><b style="font:${s.font}">${s.label}</b>`;
  lab.append(s.lb);
  dots.append(document.createElement('i'));
});

tl.set('#sc1', { autoAlpha: 1 }, HOOK - 0.2);
tl.fromTo('#sc1', { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(120% at 50% 60%)', duration: 0.45, ease: 'power3.inOut' }, HOOK - 0.2);
tl.fromTo('#pulse', { y: 500, rotation: 8 }, { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.2)' }, HOOK - 0.2);
tl.set('#sc0', { autoAlpha: 0 }, HOOK + 0.3);
SFX.push([HOOK - 0.2, 'whoosh']);

const MOVES = ['slide', 'zoom', 'up', 'wipe', 'slide', 'zoom', 'up'];
let prev = null;
STYLES.forEach((s, i) => {
  const t = HOOK + i * EACH;
  // Transición de la pantalla: termina justo en el pulso
  tl.set(s.el, { visibility: 'visible', zIndex: i + 1 }, t - 0.2);
  if (prev) {
    const m = MOVES[i - 1];
    if (m === 'slide') {
      tl.fromTo(s.el, { xPercent: 100 }, { xPercent: 0, duration: 0.3, ease: 'power3.inOut', immediateRender: false }, t - 0.2);
      tl.to(prev.el, { xPercent: -35, duration: 0.3, ease: 'power3.inOut' }, t - 0.2);
    } else if (m === 'up') {
      tl.fromTo(s.el, { yPercent: 100 }, { yPercent: 0, duration: 0.3, ease: 'power3.inOut', immediateRender: false }, t - 0.2);
      tl.to(prev.el, { yPercent: -30, duration: 0.3, ease: 'power3.inOut' }, t - 0.2);
    } else if (m === 'zoom') {
      tl.fromTo(s.el, { scale: 1.35, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'power3.out', immediateRender: false }, t - 0.2);
    } else {
      tl.fromTo(s.el, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)', duration: 0.3, ease: 'power3.in', immediateRender: false }, t - 0.2);
    }
    tl.set(prev.el, { visibility: 'hidden' }, t + 0.15);
    SFX.push([t - 0.2, 'whoosh']);
    tl.to(prev.lb, { autoAlpha: 0, y: -40, duration: 0.18, ease: 'power2.in' }, t - 0.2);
  }
  // Etiqueta con el nombre del estilo en su propia tipografía
  tl.fromTo(s.lb, { autoAlpha: 0, y: 50, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(2)', immediateRender: false }, t - 0.05);
  tl.to('#sc1', { backgroundColor: s.bg, duration: 0.3, ease: 'power1.out' }, t - 0.2);
  tl.set(dots.children, { backgroundColor: '#2a1a2b33', scale: 1 }, t);
  tl.set(dots.children[i], { backgroundColor: s.ink, scale: 1.35 }, t);
  // Golpe del teléfono en cada pulso
  tl.fromTo('#ph', { scale: 1.035 }, { scale: 1, duration: 0.35, ease: 'power2.out', immediateRender: false }, t);
  tl.fromTo('#ph', { scale: 1.015 }, { scale: 1, duration: 0.3, ease: 'power2.out', immediateRender: false }, t + P);
  s.anim(s.el, t - 0.2);
  prev = s;
});

// ---------- Cierre: las ocho juntas ----------
tl.set('#sc2', { autoAlpha: 1 }, OUT - 0.2);
tl.fromTo('#sc2', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 0.45, ease: 'power3.inOut' }, OUT - 0.2);
tl.set('#sc1', { autoAlpha: 0 }, OUT + 0.3);
SFX.push([OUT - 0.2, 'whoosh']);
tl.fromTo('#o1', { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, OUT);
const grid = $('#grid');
STYLES.forEach((s, i) => {
  const m = document.createElement('div');
  m.className = 'mini';
  m.style.cssText = `left:${(i % 4) * 227}px;top:${Math.floor(i / 4) * 470}px`;
  m.append(makeCover(s));
  m.insertAdjacentHTML('beforeend', `<em>${i + 1}</em>`);
  grid.append(m);
  const t = OUT + 0.15 + i * (P / 6);
  tl.fromTo(m, { autoAlpha: 0, scale: 0.4, y: 80, rotation: rnd(-12, 12) }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.4, ease: 'back.out(1.8)' }, t);
  SFX.push([t, 'pop2']);
});
tl.fromTo('#o2', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, OUT + 1.5 * P);
tl.fromTo('#o3', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, OUT + 2 * P);
tl.fromTo('#o4', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, OUT + 2 * P + 0.15);
tl.fromTo('#grid', { scale: 1 }, { scale: 1.02, duration: 0.3, ease: 'power2.out', yoyo: true, repeat: 1 }, OUT + 2 * P);
SFX.push([OUT + 2 * P, 'ding']);

tl.set({}, {}, DURATION);
window.DURATION = DURATION;
window.seek = (t) => { tl.seek(Math.min(t, DURATION), false); };
const FONTS = ["italic 500 40px 'Playfair Display'", '600 12px Urbanist', "400 40px 'Poiret One'", "700 12px 'Josefin Sans'", "400 12px 'Josefin Sans'",
  "400 40px 'Gilda Display'", "600 12px 'Hanken Grotesk'", "500 12px 'Hanken Grotesk'", '400 12px Cinzel', '400 40px Italiana',
  "600 12px 'Plus Jakarta Sans'", "700 12px 'Plus Jakarta Sans'", "500 12px 'Geist Mono'", "italic 400 40px 'Instrument Serif'",
  '600 40px Fraunces', 'italic 500 40px Fraunces', '600 12px Inter', '500 12px Inter', '400 40px GreatVibes', '600 40px Geist', '500 40px Geist'];
window.ready = Promise.all(FONTS.map((f) => document.fonts.load(f, 'Elena & Tomás áéí'))).then(() => document.fonts.ready)
  .then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  .then(() => { SFX.sort((a, b) => a[0] - b[0]); window.SFX = SFX; window.seek(0); return true; });
// Vista previa manual: abre ocho-estilos.html#play
if (location.hash === '#play') window.ready.then(() => tl.play(0));
