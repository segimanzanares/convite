// Genera las imágenes de las publicaciones 1, 2, 3, 5, 6, 7, 9, 10, 12, 13, 14, 15, 16, 19 y 20 de "Publicaciones para ganar alcance",
// y la del servicio de video semblanza.
//   node publicaciones/build.mjs            -> todas
//   node publicaciones/build.mjs 16 20      -> solo esas (la 12 usa la portada de la 9: genera la 9 antes)
//   node publicaciones/build.mjs 7-historia -> la 7 en formato de historia o estado (1080 × 1920)
//   node publicaciones/build.mjs semblanza  -> la del video semblanza
//   node publicaciones/build.mjs comentario -> la de comentarios en grupos de Facebook
// Usa las capturas de video/shots y las fuentes y logos de video/assets.
import { chromium } from '../video/node_modules/playwright-core/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const VIDEO = join(HERE, '..', 'video');
const shot = (name) => pathToFileURL(join(VIDEO, 'shots', `${name}.png`)).href;
const asset = (name) => pathToFileURL(join(VIDEO, 'assets', name)).href;
const demoPhoto = (path) => pathToFileURL(join(HERE, '..', '..', 'public', 'invitations', path)).href;

const CSS = `
@font-face { font-family: Geist; font-weight: 400; src: url(${asset('fonts/geist-400-normal.woff2')}); }
@font-face { font-family: Geist; font-weight: 500; src: url(${asset('fonts/geist-500-normal.woff2')}); }
@font-face { font-family: Geist; font-weight: 600; src: url(${asset('fonts/geist-600-normal.woff2')}); }
@font-face { font-family: Cormorant; font-weight: 600; src: url(${asset('fonts/cormorant-garamond-600-normal.woff2')}); }
@font-face { font-family: GreatVibes; src: url(${asset('fonts/great-vibes-400-normal.woff2')}); }
:root { --ink:#2a1a2b; --plum:#4a2c4c; --ivory:#fffdf9; --cream:#f8f1e6; --gold:#dfa33f; --gold-pale:#f7e9cc; --gold-deep:#b97a1f; --rose:#b84c74; --muted:#6d5a6e; }
* { box-sizing:border-box; margin:0; padding:0; }
html, body { width:var(--w); height:var(--h); overflow:hidden; }
body { font-family:Geist,'Noto Color Emoji',sans-serif; color:var(--ink); background:var(--ivory); -webkit-font-smoothing:antialiased; }
.emo { font-family:'Noto Color Emoji'; }
.slide { position:relative; width:var(--w); height:var(--h); overflow:hidden; }
.light { background: radial-gradient(90% 60% at 80% 10%, #fff 0%, var(--ivory) 45%, var(--cream) 100%); }
.dark { background: radial-gradient(110% 70% at 50% 25%, #5a3a5c 0%, var(--plum) 35%, var(--ink) 100%); color:var(--ivory); }
.frame { position:absolute; inset:34px; border:2px solid rgba(223,163,63,.55); border-radius:28px; pointer-events:none; }
.frame::after { content:''; position:absolute; inset:10px; border:1px solid rgba(223,163,63,.28); border-radius:20px; }
.serif { font-family:Cormorant,serif; font-weight:600; letter-spacing:-.01em; }
.script { font-family:GreatVibes,cursive; font-weight:400; }
.eyebrow { font-size:26px; font-weight:600; letter-spacing:.22em; text-transform:uppercase; color:var(--gold-deep); }
.dark .eyebrow { color:var(--gold); }
.logo { position:absolute; height:74px; }
.count { position:absolute; top:78px; right:84px; font-size:24px; font-weight:500; letter-spacing:.12em; color:var(--muted); }
.dark .count { color:rgba(255,253,249,.6); }

/* Celular */
.phone { position:absolute; width:var(--pw); aspect-ratio:390/844; border-radius:calc(var(--pw) * .14); background:#1b1119; padding:calc(var(--pw) * .035);
  box-shadow: 0 40px 80px -20px rgba(42,26,43,.45), 0 12px 30px rgba(42,26,43,.2), inset 0 0 0 2px #3b2a3a; }
.phone img.scr { width:100%; height:100%; object-fit:cover; object-position:top; border-radius:calc(var(--pw) * .11); display:block; }
.phone::before { content:''; position:absolute; top:calc(var(--pw) * .055); left:50%; transform:translateX(-50%); width:28%; height:calc(var(--pw) * .06); background:#1b1119; border-radius:99px; z-index:2; }

.badge { display:inline-flex; align-items:center; justify-content:center; width:96px; height:96px; border-radius:50%; background:var(--ink); color:var(--gold); font-family:Geist,sans-serif; font-weight:600; font-size:48px; }
.pill { display:inline-flex; align-items:center; gap:14px; padding:20px 34px; border-radius:99px; font-size:30px; font-weight:600; }
.card { background:#fff; border-radius:26px; box-shadow:0 24px 50px -16px rgba(42,26,43,.35); }
.crop { background-repeat:no-repeat; }
`;

/** Recorte de una captura: x0..x1, y0..y1 en fracción de la imagen (390 × 844 pt). */
function crop(name, [x0, x1], [y0, y1], style = '') {
  const w = x1 - x0, h = y1 - y0;
  const ratio = (w * 390) / (h * 844);
  return `<div class="crop" style="aspect-ratio:${ratio};background-image:url(${shot(name)});background-size:${100 / w}% ${100 / h}%;background-position:${(x0 / (1 - w || 1)) * 100}% ${(y0 / (1 - h || 1)) * 100}%;${style}"></div>`;
}

const phone = (name, style, pw = 420, pos = 'top') =>
  `<div class="phone" style="--pw:${pw}px;${style}"><img class="scr" src="${shot(name)}" style="object-position:${pos}"></div>`;

function qr(seed = 7) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const N = 25, finder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  let cells = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > 0.5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const eye = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" fill="#2a1a2b" shape-rendering="crispEdges" style="width:100%;display:block;background:#fff">${cells}${eye(0, 0)}${eye(N - 7, 0)}${eye(0, N - 7)}</svg>`;
}

// El logotipo de la marca (símbolo y "Convite" en Archivo): toda pieza usa LOGO_DARK sobre fondo oscuro y
// LOGO_LIGHT sobre fondo claro.
const LOGO_DARK = asset('logo-negativo.png');
const LOGO_LIGHT = asset('logo-horizontal.png');

// ---------------------------------------------------------------- 16
function feature16(n, title, body, visual, extra = '') {
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${n + 1} / 7</div>
    <div style="position:absolute;left:96px;top:0;bottom:0;width:440px;display:flex;flex-direction:column;justify-content:center;gap:34px">
      <span class="badge">${n}</span>
      <h2 class="serif" style="font-size:78px;line-height:.98">${title}</h2>
      <p style="font-size:32px;line-height:1.38;color:var(--muted);font-weight:500">${body}</p>
    </div>
    ${visual}${extra}
  </div>`;
}

const P16 = [
  // 1 · Portada
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Papel vs. digital</div>
      <h1 class="serif" style="font-size:104px;line-height:.95;margin-top:30px"><span style="color:var(--gold)">5 cosas</span> que una invitación digital hace y una de papel no</h1>
    </div>
    <div class="card" style="position:absolute;left:120px;top:770px;width:360px;height:470px;transform:rotate(-8deg);background:var(--gold-pale);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;border:10px solid #fff;box-shadow:0 30px 60px -10px rgba(0,0,0,.5)">
      <div style="font-size:20px;letter-spacing:.3em;color:var(--gold-deep);font-weight:600">NOS CASAMOS</div>
      <div class="script" style="font-size:74px;color:var(--ink);line-height:1">Ana<br>&amp; Luis</div>
      <div style="width:120px;height:2px;background:var(--gold)"></div>
      <div style="font-size:20px;letter-spacing:.2em;color:var(--muted)">13 · 01 · 2027</div>
    </div>
    ${phone('boda-clasica-01', 'right:150px;top:640px;transform:rotate(5deg)', 250)}
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Desliza →</div>
  </div>`,
  feature16(1, 'Suena su canción', 'La abren y empieza la música que eligieron.',
    phone('boda-floral-01', 'right:90px;top:170px', 400),
    `<div class="card" style="position:absolute;right:400px;top:960px;padding:24px 30px;display:flex;align-items:center;gap:18px;font-size:28px;font-weight:600"><span class="emo" style="font-size:44px">🎵</span>Su canción</div>`),
  feature16(2, 'Te lleva a la fiesta', 'Un toque al mapa y el GPS hace el resto. Nadie vuelve a preguntar “¿dónde queda?”',
    phone('boda-clasica-06', 'right:90px;top:170px', 400),
    `<div class="card" style="position:absolute;right:400px;top:240px;padding:24px 30px;display:flex;align-items:center;gap:18px;font-size:28px;font-weight:600"><span class="emo" style="font-size:44px">📍</span>Cómo llegar</div>`),
  feature16(3, 'Cuenta los días contigo', 'La cuenta regresiva avanza sola hasta el gran día.',
    phone('xv-aurora-08', 'right:90px;top:170px', 400),
    `<div class="card" style="position:absolute;right:400px;top:980px;padding:24px 30px;display:flex;align-items:center;gap:18px;font-size:28px;font-weight:600"><span class="emo" style="font-size:44px">⏳</span>En vivo</div>`),
  feature16(4, 'Confirman con un toque', 'Sin llamadas ni perseguir a nadie: en tu panel ves quién viene.',
    phone('xv-aurora-12', 'right:90px;top:170px', 400),
    `<div class="card" style="position:absolute;right:380px;top:1010px;padding:24px 30px;width:420px;font-size:26px">
       <div style="font-size:20px;letter-spacing:.16em;color:var(--muted);font-weight:600">TU PANEL</div>
       <div style="display:flex;justify-content:space-between;margin-top:12px;font-weight:600"><span>Familia Pérez</span><span style="color:#2f8f5b">✓ 4 lugares</span></div>
       <div style="display:flex;justify-content:space-between;margin-top:8px;font-weight:600"><span>Tía Lupita</span><span style="color:#2f8f5b">✓ 2 lugares</span></div>
     </div>`),
  // 5 · Galería en vivo (ilustración con fotos de las demos)
  feature16(5, 'Junta las fotos de todos', 'Escanean un QR, suben sus fotos y salen en la pantalla del salón.',
    `<div style="position:absolute;right:84px;top:250px;width:470px;padding:18px;background:#1b1119;border-radius:22px;box-shadow:0 40px 80px -20px rgba(42,26,43,.5)">
       <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
         <div style="aspect-ratio:1;border-radius:10px;background:url(${demoPhoto('boda-clasica/images/01.jpeg')}) 50% 75% / cover"></div>
         <div style="aspect-ratio:1;border-radius:10px;background:url(${demoPhoto('boda-clasica/images/09.jpeg')}) 50% 30% / cover"></div>
         ${crop('boda-moderna-01', [0.19, 0.81], [0.6, 0.886], 'border-radius:10px')}
         ${crop('xv-aurora-02', [0.2, 0.82], [0.07, 0.356], 'border-radius:10px')}
       </div>
       <div style="text-align:center;color:var(--gold-pale);font-size:20px;letter-spacing:.2em;margin-top:14px;font-weight:600">PANTALLA DEL SALÓN</div>
     </div>
     <div style="position:absolute;right:360px;top:960px;width:240px;padding:18px;background:#fff;border-radius:22px;box-shadow:0 24px 50px -16px rgba(42,26,43,.4);transform:rotate(-5deg)">
       ${qr(11)}
       <div style="text-align:center;font-size:20px;font-weight:600;margin-top:10px;letter-spacing:.08em">ESCANEA Y SUBE TU FOTO</div>
     </div>
     <div class="emo" style="position:absolute;right:150px;top:1050px;font-size:110px;transform:rotate(10deg)">📸</div>`),
  // 7 · Cierre
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:190px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y el papel…</div>
      <h2 class="serif" style="font-size:96px;line-height:1;margin-top:20px">mejor guárdalo para el recuerdo</h2>
    </div>
    <div style="position:absolute;top:620px;left:150px;right:150px;display:flex;flex-wrap:wrap;justify-content:center;gap:20px">
      ${['🎵 Música', '📍 Mapa', '⏳ Cuenta regresiva', '✅ Confirmación', '📸 Galería'].map((t) =>
        `<span class="pill" style="border:2px solid rgba(223,163,63,.6);color:var(--ivory);padding:16px 28px">${t.replace(/^(\S+)/, '<span class="emo">$1</span>')}</span>`).join('')}
    </div>
    <div style="position:absolute;top:900px;left:96px;right:96px;text-align:center;font-size:40px;line-height:1.35;font-weight:500">
      ¿Cuál te gustó más?<br><span style="color:var(--gold)">Cuéntanos en comentarios</span> <span class="emo">👇</span>
    </div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:110px;height:110px">
  </div>`,
];

// ---------------------------------------------------------------- 19
const GROUPS = [
  { title: 'Bodas', emo: '💍', line: 'Del dorado elegante al minimalismo', items: [['Clásica', 'boda-clasica-01'], ['Floral', 'boda-floral-01'], ['Moderna', 'boda-moderna-01'], ['Serena', 'boda-serena-01'], ['Al atardecer', 'boda-atardecer-01'], ['Art déco', 'boda-deco-01'], ['Botánica', 'boda-botanica-01'], ['Mediterránea', 'boda-mediterranea-01'], ['Oaxaqueña', 'boda-oaxaquena-01'], ['En la playa', 'boda-playa-01']] },
  { title: 'XV años', emo: '👑', line: 'Una para cada estilo de quinceañera', items: [['Aurora', 'xv-aurora-01'], ['Celestial', 'xv-celestial-01'], ['Disco', 'xv-disco-01'], ['Jardín', 'xv-jardin-01'], ['Cristal', 'xv-cristal-01'], ['Mariposas', 'xv-mariposas-01'], ['París', 'xv-paris-01'], ['Rosas', 'xv-rosas-01']] },
  { title: 'Bautizos', emo: '🕊️', line: 'Tiernas, sencillas y llenas de luz', items: [['Celeste', 'bautizo-celeste-01'], ['Luz', 'bautizo-luz-01'], ['Nube', 'bautizo-nube-01'], ['Olivo', 'bautizo-olivo-01']] },
  { title: 'Cumpleaños', emo: '🎂', line: 'Para festejar a cualquier edad', items: [['Confeti', 'cumpleanos-confeti-01'], ['Floral', 'cumpleanos-floral-01'], ['Grafito', 'cumpleanos-grafito-01'], ['Reserva', 'cumpleanos-reserva-01']] },
  { title: 'Fiestas infantiles', emo: '🎈', line: 'Su tema favorito, en una invitación', items: [['Dino', 'infantil-dino-01'], ['Dulce', 'infantil-dulce-01'], ['Espacial', 'infantil-espacial-01'], ['Unicornio', 'infantil-unicornio-01']] },
  { title: 'Revelación de género', emo: '🍼', line: '¿Niño o niña? La respuesta, en la fiesta', items: [['Dulce', 'revelacion-dulce-01'], ['Estrellas', 'revelacion-estrellas-01'], ['Globos', 'revelacion-globos-01'], ['Osito', 'revelacion-osito-01']] },
  { title: 'Baby shower', emo: '👶', line: 'Para consentir a la mamá y al bebé que viene', items: [['Lluvia', 'baby-shower-lluvia-01'], ['Patito', 'baby-shower-patito-01'], ['Safari', 'baby-shower-safari-01'], ['Tendedero', 'baby-shower-tendedero-01']] },
];
const POS = { 'boda-moderna-01': 'top', 'cumpleanos-confeti-01': 'top', 'cumpleanos-grafito-01': 'top', 'infantil-dino-01': 'top', 'xv-aurora-01': 'center 8%', 'bautizo-nube-01': 'center 45%', 'boda-clasica-01': 'center 45%', 'revelacion-dulce-01': 'center 12%', 'baby-shower-safari-01': 'top', 'baby-shower-tendedero-01': 'top' };
const ALL = GROUPS.flatMap((g) => g.items.map((i) => i[1]));
/** Las portadas alternando grupos, para que el collage muestre todos los tipos de evento. */
const MIXED = [0, 1, 2, 3].flatMap((i) => GROUPS.map((g) => g.items[i][1]));
const FAVS = ['boda-clasica-01', 'xv-disco-01', 'bautizo-nube-01', 'cumpleanos-reserva-01', 'infantil-espacial-01', 'revelacion-osito-01', 'baby-shower-patito-01'];
/** Abanico de 7 celulares: posición, giro y capa de cada uno. */
const fan = (left, step, pw, dy = 0) => FAVS.map((s, i) => phone(s, `left:${left + i * step}px;top:${[70, 35, 10, 0, 10, 35, 70][i] + dy}px;transform:rotate(${(i - 3) * 4}deg);z-index:${[1, 2, 3, 4, 3, 2, 1][i]}`, pw)).join('');

const P19 = [
  `<div class="slide dark">
    <div style="position:absolute;left:-180px;top:-160px;width:1440px;display:grid;grid-template-columns:repeat(5,1fr);gap:22px;transform:rotate(-9deg)">
      ${[...MIXED, ...MIXED.slice(0, 7)].map((s) => `<img src="${shot(s)}" style="width:100%;aspect-ratio:390/700;object-fit:cover;object-position:top;border-radius:20px;box-shadow:0 14px 30px rgba(0,0,0,.4)">`).join('')}
    </div>
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(42,26,43,.35) 0%,rgba(42,26,43,.82) 38%,rgba(42,26,43,.82) 66%,rgba(42,26,43,.35) 100%)"></div>
    <div style="position:absolute;top:400px;left:90px;right:90px;text-align:center">
      <div class="eyebrow">Catálogo Convite</div>
      <h1 class="serif" style="font-size:128px;line-height:.95;margin-top:26px">Nuestras <span style="color:var(--gold)">${ALL.length} plantillas</span> en un vistazo</h1>
      <div class="pill" style="margin-top:46px;background:var(--gold);color:var(--ink)">Guárdala y elige con calma <span class="emo">📌</span></div>
    </div>
  </div>`,
  ...GROUPS.map((g, gi) => `<div class="slide light"><div class="frame"></div>
    <div class="count">${gi + 2} / 9</div>
    <div style="position:absolute;top:90px;left:96px;right:96px">
      <h2 class="serif" style="font-size:${g.title.length > 16 ? 76 : 88}px;line-height:1;padding-right:110px">${g.title} <span class="emo" style="font-size:64px">${g.emo}</span></h2>
      <p style="font-size:30px;color:var(--muted);font-weight:500;margin-top:10px">${g.line}</p>
    </div>
    ${g.items.length > 4 ? `<div style="position:absolute;top:320px;left:0;right:0;display:grid;grid-template-columns:repeat(${g.items.length > 8 ? '5,168px' : '4,200px'});justify-content:center;gap:34px ${g.items.length > 8 ? 18 : 26}px">
      ${g.items.map(([name, s]) => `<div>
        <img src="${shot(s)}" style="width:${g.items.length > 8 ? 168 : 200}px;height:370px;object-fit:cover;object-position:${POS[s] ?? 'center 40%'};border-radius:18px;display:block;box-shadow:0 18px 36px -14px rgba(42,26,43,.45);border:5px solid #fff">
        <div class="serif" style="text-align:center;font-size:${g.items.length > 8 ? 27 : 31}px;margin-top:8px;white-space:nowrap">${name}</div></div>`).join('')}`
    : `<div style="position:absolute;top:270px;left:0;right:0;display:grid;grid-template-columns:340px 340px;justify-content:center;gap:24px 60px">
      ${g.items.map(([name, s]) => `<div>
        <img src="${shot(s)}" style="width:340px;height:410px;object-fit:cover;object-position:${POS[s] ?? 'center 40%'};border-radius:24px;display:block;box-shadow:0 22px 44px -16px rgba(42,26,43,.45);border:6px solid #fff">
        <div class="serif" style="text-align:center;font-size:38px;margin-top:6px">${name}</div></div>`).join('')}`}
    </div>
  </div>`),
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:150px;left:96px;right:96px;text-align:center">
      <h2 class="serif" style="font-size:120px;line-height:1">¿Cuál es <span style="color:var(--gold)">la tuya</span>?</h2>
      <p style="font-size:38px;font-weight:500;margin-top:24px">Escríbenos su nombre en comentarios <span class="emo">👇</span></p>
    </div>
    <div style="position:absolute;top:500px;left:0;right:0;height:520px">
      ${fan(70, 128, 170, 0)}
    </div>
    <p style="position:absolute;top:1060px;left:96px;right:96px;text-align:center;font-size:32px;color:var(--gold-pale);font-weight:500">Todas se adaptan con tus fotos, colores y textos</p>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:84px;height:92px">
  </div>`,
];

// ---------------------------------------------------------------- 20
function story(n, q, a, visual = '') {
  return `<div class="slide dark">
    <div style="position:absolute;top:250px;left:90px;right:90px">
      <div class="eyebrow">Preguntas frecuentes · ${n}/8</div>
      <h2 class="serif" style="font-size:110px;line-height:.98;margin-top:28px;color:var(--gold)">${q}</h2>
      <p style="font-size:44px;line-height:1.35;margin-top:36px;font-weight:500">${a}</p>
    </div>
    ${visual}
    <img class="logo" src="${LOGO_DARK}" style="left:90px;bottom:300px;height:64px;opacity:.85">
  </div>`;
}

const feat = (t) => `<div style="display:flex;align-items:center;gap:22px;font-size:36px;font-weight:500;padding:22px 0;border-bottom:1px solid rgba(223,163,63,.25)"><span style="color:var(--gold);font-size:40px">✓</span>${t}</div>`;

const calendar = () => {
  const days = Array.from({ length: 14 }, (_, i) => i + 1);
  const hl = new Set([4, 5, 8]), weekend = new Set([6, 7, 13, 14]);
  return `<div class="card" style="position:absolute;left:90px;right:90px;top:1000px;padding:36px;background:var(--ivory);color:var(--ink)">
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:12px;text-align:center;font-size:24px;font-weight:600;color:var(--muted)">
      ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<div>${d}</div>`).join('')}
      ${days.map((d) => `<div style="padding:18px 0;border-radius:14px;font-size:32px;${d === 1 ? 'background:var(--ink);color:var(--gold)' : hl.has(d) ? 'background:var(--gold-pale);color:var(--ink)' : weekend.has(d) ? 'color:#c9bdc9' : 'color:var(--ink)'}">${d}</div>`).join('')}
    </div>
    <div style="display:flex;gap:30px;margin-top:24px;font-size:24px;font-weight:600"><span><span style="display:inline-block;width:20px;height:20px;border-radius:5px;background:var(--ink);vertical-align:-3px"></span> Recibimos tus datos</span><span><span style="display:inline-block;width:20px;height:20px;border-radius:5px;background:var(--gold-pale);vertical-align:-3px"></span> Lista para revisar</span><span style="color:#b3a6b3">Fin de semana</span></div>
  </div>`;
};

const P20 = [
  `<div class="slide dark">
    <div style="position:absolute;top:360px;left:90px;right:90px;text-align:center">
      <img src="${LOGO_DARK}" style="height:120px">
      <h1 class="serif" style="font-size:150px;line-height:.95;margin-top:120px">¿Tienes <span style="color:var(--gold)">dudas</span>?</h1>
      <p style="font-size:46px;line-height:1.35;margin-top:40px;font-weight:500">Aquí están las que más nos hacen.</p>
      <div class="pill" style="margin-top:80px;background:var(--gold);color:var(--ink);font-size:36px">Toca para avanzar →</div>
    </div>
  </div>`,
  story(2, '¿Cuánto cuesta?', 'Desde <b style="color:var(--gold)">$349 pesos</b> por invitación, con un diseño del catálogo. Pago único, sin mensualidades.',
    `<div style="position:absolute;left:90px;right:90px;top:1060px;text-align:center">
       <div style="font-size:34px;letter-spacing:.2em;color:var(--gold-pale);font-weight:600">DESDE</div>
       <div class="serif" style="font-size:260px;line-height:1.15;margin:10px 0 30px;color:var(--gold)">$349</div>
       <div style="font-size:30px;letter-spacing:.2em;color:var(--gold-pale);font-weight:600">MXN · PAGO ÚNICO</div>
     </div>`),
  story(3, '¿Qué cambia entre planes?', 'Los más completos suman:',
    `<div style="position:absolute;left:90px;right:90px;top:820px">
       ${feat('Lista de invitados con enlaces personalizados')}${feat('Confirmaciones en línea en tu panel')}${feat('Pases de entrada con QR')}${feat('Galería en vivo en la pantalla del salón')}${feat('Un diseño exclusivo para tu evento')}
     </div>`),
  story(4, '¿En cuánto tiempo está lista?', 'De <b style="color:var(--gold)">3 a 5 días hábiles</b> después de recibir tus datos y fotos. ¿Tu fecha está cerca? Escríbenos.', calendar()),
  story(5, '¿Puedo pedir cambios?', 'Sí. Incluye <b style="color:var(--gold)">2 rondas de ajustes</b> antes de compartirla.',
    phone('boda-floral-02', 'left:50%;margin-left:-160px;top:850px', 320) +
    `<div class="card" style="position:absolute;right:110px;top:1000px;padding:22px 28px;color:var(--ink);font-size:28px;font-weight:600;transform:rotate(4deg)"><span class="emo">✏️</span> ¿Cambiamos la hora?</div>
     <div class="card" style="position:absolute;left:110px;top:1240px;padding:22px 28px;color:var(--ink);font-size:28px;font-weight:600;transform:rotate(-4deg)"><span class="emo">✅</span> Listo, ya quedó</div>`),
  story(6, '¿Cómo se la envío a mis invitados?', 'Recibes un enlace propio para mandar por WhatsApp, redes o correo. Ellos no instalan nada.',
    `<div style="position:absolute;left:90px;right:90px;top:1010px;padding:34px;border-radius:30px;background:#efe6da">
       <div style="margin-left:auto;width:560px;background:#d9f4cf;border-radius:22px 22px 6px 22px;padding:14px;box-shadow:0 2px 0 rgba(0,0,0,.08)">
         <div style="display:flex;gap:16px;background:rgba(255,255,255,.7);border-radius:14px;overflow:hidden">
           <img src="${shot('boda-clasica-01')}" style="width:150px;height:170px;object-fit:cover;object-position:center 30%">
           <div style="padding:16px 12px 0 0;color:var(--ink)"><div style="font-size:28px;font-weight:600">Mariana &amp; Alejandro</div><div style="font-size:22px;color:var(--muted);margin-top:6px">Nos casamos · 13 de enero de 2027</div></div>
         </div>
         <div style="font-size:26px;color:#2a6db0;padding:12px 6px 0;color:#1f6f8b">…/i/boda-clasica</div>
         <div style="font-size:22px;color:var(--muted);text-align:right">9:41 ✓✓</div>
       </div>
       <div style="width:420px;background:#fff;border-radius:22px 22px 22px 6px;padding:18px 24px;margin-top:22px;color:var(--ink);font-size:28px;font-weight:500">¡Qué bonita! Ya confirmé <span class="emo">🥹</span></div>
     </div>`),
  story(7, '¿Es solo para bodas?', 'No: también XV años, bautizos, cumpleaños, fiestas infantiles, revelaciones de género y baby showers.',
    `<div style="position:absolute;left:0;right:0;top:930px;height:520px">
      ${fan(40, 130, 185)}
     </div>`),
  story(8, '¿Cómo pido la mía?', 'Escríbenos por WhatsApp, elige tu diseño y cuéntanos tu historia.',
    `<div style="position:absolute;left:90px;right:90px;top:1080px;height:200px;border:3px dashed rgba(223,163,63,.6);border-radius:30px;display:flex;align-items:center;justify-content:center;font-size:30px;color:var(--gold-pale);font-weight:500;text-align:center">Aquí va el sticker de enlace<br>a WhatsApp <span class="emo">👆</span></div>`),
];

// ---------------------------------------------------------------- Video semblanza
const strip = (items) => `<div style="display:flex;gap:30px;justify-content:center">
  ${items.map((item, i) => `<div style="width:156px;padding:10px 10px 28px;background:#fff;border-radius:6px;box-shadow:0 16px 30px -10px rgba(0,0,0,.55);transform:rotate(${[-5, 3, -3, 4][i]}deg)">
    ${item.photo
      ? `<div style="width:100%;aspect-ratio:1;border-radius:3px;background:url(${demoPhoto(item.photo)}) ${item.pos} / ${item.size} no-repeat"></div>`
      : crop(item[0], item[1], item[2], 'width:100%;border-radius:3px')}</div>`).join('')}
</div>`;
const check = (emo, t) => `<div style="display:flex;align-items:center;gap:18px;font-size:27px;font-weight:500"><span class="emo" style="font-size:32px">${emo}</span>${t}</div>`;

const PSEMBLANZA = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:92px;left:90px;right:90px;text-align:center">
      <div class="eyebrow">Nuevo · Video semblanza</div>
      <h1 class="serif" style="font-size:80px;line-height:.98;margin-top:20px">Su historia, <span style="color:var(--gold)">en la pantalla grande</span></h1>
    </div>
    <div style="position:absolute;top:330px;left:120px;right:120px;padding:14px;background:#120b12;border-radius:20px;box-shadow:0 40px 80px -20px rgba(0,0,0,.65),0 0 0 2px #3b2a3a">
      <div style="position:relative;border-radius:10px;overflow:hidden">
        ${crop('boda-moderna-01', [0.077, 0.923], [0.6, 0.82], 'width:100%;filter:saturate(1.05) contrast(1.03)')}
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(18,11,18,.75) 100%)"></div>
        <div class="script" style="position:absolute;left:0;right:0;bottom:70px;text-align:center;font-size:72px;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.6)">Así empezó todo…</div>
        <div style="position:absolute;left:28px;right:28px;bottom:26px;display:flex;align-items:center;gap:18px;color:#fff;font-size:20px;font-weight:600">
          <span style="font-size:22px">▶</span>
          <div style="flex:1;height:6px;border-radius:9px;background:rgba(255,255,255,.3)"><div style="width:38%;height:100%;border-radius:9px;background:var(--gold)"></div></div>
          <span>1:42 / 4:30</span>
        </div>
      </div>
    </div>
    <div class="card" style="position:absolute;right:150px;top:368px;padding:14px 22px;display:flex;align-items:center;gap:12px;font-size:26px;font-weight:600;color:var(--ink);transform:rotate(3deg)"><span class="emo" style="font-size:32px">🎵</span>Su canción</div>
    <div style="position:absolute;top:830px;left:0;right:0">${strip([
      { photo: 'boda-clasica/images/01.jpeg', size: 'cover', pos: '50% 75%' },
      { photo: 'boda-clasica/images/09.jpeg', size: '150%', pos: '75% 28%' },
      { photo: 'boda-clasica/images/08.jpeg', size: 'cover', pos: '50% 62%' },
      { photo: 'boda-clasica/images/02.jpeg', size: 'cover', pos: '50% 70%' },
    ])}</div>
    <div style="position:absolute;top:1018px;left:110px;display:flex;flex-direction:column;gap:10px">
      ${check('📸', 'Sus fotos con su canción favorita')}${check('✍️', 'Frases y fechas especiales')}${check('🎵', 'Premium: fotos al ritmo de la música')}${check('⏱️', 'Listo en 2 a 5 días hábiles')}
    </div>
    <div style="position:absolute;top:1026px;right:110px;text-align:right">
      <div style="font-size:22px;letter-spacing:.2em;color:var(--gold-pale);font-weight:600">DESDE</div>
      <div class="serif" style="font-size:104px;line-height:1;color:var(--gold);font-variant-numeric:lining-nums">$499</div>
      <div style="margin-top:10px;font-size:22px;letter-spacing:.2em;color:var(--gold-pale);font-weight:600">MXN</div>
    </div>
    <div style="position:absolute;bottom:66px;left:100px;right:100px;display:flex;align-items:center;justify-content:space-between;padding-top:20px;border-top:1px solid rgba(223,163,63,.3)">
      <img src="${LOGO_DARK}" style="height:56px">
      <span style="font-size:24px;font-weight:500;color:var(--gold-pale)">Bodas · XV años · Cumpleaños · Bautizos</span>
    </div>
  </div>`,
];

// ---------------------------------------------------------------- Comentario en grupos
// Imagen cuadrada para responder en grupos de Facebook a quien pide recomendaciones.
const PCOMENTARIO = [
  `<div class="slide dark"><div class="frame" style="inset:26px"></div>
    <div style="position:absolute;top:84px;left:84px;width:560px">
      <div class="eyebrow" style="font-size:22px">¿Buscas invitaciones?</div>
      <h1 class="serif" style="font-size:84px;line-height:.96;margin-top:18px">Invitaciones <span style="color:var(--gold)">digitales</span> que enamoran</h1>
      <p style="font-size:26px;line-height:1.4;margin-top:16px;color:var(--gold-pale);font-weight:500">Bodas · XV años · Bautizos · Cumpleaños<br>Fiestas infantiles · Baby shower<br>Revelación de género</p>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:22px">
        ${check('🎵', 'Con su canción y sus fotos')}${check('📍', 'Mapa al salón con un toque')}${check('✅', 'Confirman asistencia en línea')}${check('📲', 'Se comparte por WhatsApp')}
      </div>
    </div>
    <div style="position:absolute;top:120px;right:30px;width:420px;height:640px">
      ${phone('xv-aurora-01', 'right:200px;top:110px;transform:rotate(-8deg);z-index:1', 210, 'center 8%')}
      ${phone('infantil-espacial-01', 'right:40px;top:140px;transform:rotate(8deg);z-index:1', 210)}
      ${phone('boda-clasica-01', 'right:100px;top:40px;z-index:2', 240, 'center 45%')}
    </div>
    <div style="position:absolute;left:84px;right:84px;bottom:150px;display:flex;align-items:flex-end;justify-content:space-between">
      <div>
        <div style="font-size:20px;letter-spacing:.2em;color:var(--gold-pale);font-weight:600">DESDE</div>
        <div class="serif" style="font-size:112px;line-height:.95;color:var(--gold)">$349 <span style="font-size:36px;font-family:Geist;font-weight:600;letter-spacing:.1em;color:var(--gold-pale)">MXN</span></div>
        <div style="font-size:22px;color:var(--gold-pale);font-weight:500;margin-top:14px">Pago único · lista en 3 a 5 días</div>
      </div>
      <div class="pill" style="background:var(--gold);color:var(--ink);font-size:30px;padding:22px 34px">Escríbenos por chat <span class="emo">💬</span></div>
    </div>
    <div style="position:absolute;bottom:62px;left:84px;right:84px;display:flex;align-items:center;justify-content:space-between;padding-top:18px;border-top:1px solid rgba(223,163,63,.3)">
      <img src="${LOGO_DARK}" style="height:50px">
    </div>
  </div>`,
];

// ---------------------------------------------------------------- 1
/** Casilla de lista: palomeada (dorada) o vacía. */
const box = (checked) => `<span style="flex:none;width:46px;height:46px;border-radius:12px;border:3px solid var(--gold);display:inline-flex;align-items:center;justify-content:center;background:${checked ? 'var(--gold)' : '#fff'};color:var(--ink);font-size:30px;font-weight:700">${checked ? '✓' : ''}</span>`;
const listRow = (text, { checked = false, emo = '', right = '' } = {}) => `<div style="display:flex;align-items:center;gap:22px;padding:20px 0;border-bottom:1px solid rgba(223,163,63,.25);font-size:34px;font-weight:500">
  ${box(checked)}${emo ? `<span class="emo" style="font-size:38px">${emo}</span>` : ''}<span style="flex:1">${text}</span>${right ? `<span style="color:var(--muted);font-size:28px">${right}</span>` : ''}</div>`;

/** Piñata de estrella de siete picos, en SVG. */
function pinata(size) {
  const colors = ['#b84c74', '#dfa33f', '#e8795a', '#5aa58f', '#b84c74', '#dfa33f', '#e8795a'];
  const cones = colors.map((c, i) => {
    const a = ((i * 360) / 7 - 90) * (Math.PI / 180), p = a + Math.PI / 2;
    const pt = (r, off = 0) => `${(Math.cos(a) * r + Math.cos(p) * off).toFixed(1)},${(Math.sin(a) * r + Math.sin(p) * off).toFixed(1)}`;
    const tip = [Math.cos(a) * 98, Math.sin(a) * 98];
    return `<polygon points="${pt(30, -17)} ${pt(30, 17)} ${pt(92)}" fill="${c}"/><polygon points="${pt(30, 0)} ${pt(30, 17)} ${pt(92)}" fill="rgba(0,0,0,.12)"/>
      <path d="M${tip[0].toFixed(1)} ${tip[1].toFixed(1)} l-6 22 M${tip[0].toFixed(1)} ${tip[1].toFixed(1)} l6 22 M${tip[0].toFixed(1)} ${tip[1].toFixed(1)} l0 24" stroke="${colors[(i + 2) % 7]}" stroke-width="4" stroke-linecap="round"/>`;
  }).join('');
  return `<svg viewBox="-125 -160 250 290" style="width:${size}px;display:block;overflow:visible">
    <path d="M0 -160 L0 -44" stroke="#f7e9cc" stroke-width="3" stroke-dasharray="6 6"/>${cones}
    <circle r="44" fill="#fffdf9"/><circle r="44" fill="none" stroke="#dfa33f" stroke-width="5"/>
    <path d="M-40 -14 H40 M-44 4 H44 M-38 22 H38" stroke="#b84c74" stroke-width="6" stroke-linecap="round"/></svg>`;
}

/** Lámina de un paso (n) de la lista; sin n es una lámina extra, la `slide` de 8. */
function step1(n, title, body, visual, slide = n + 1) {
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${slide} / 8</div>
    <div style="position:absolute;top:120px;left:96px;right:96px;bottom:110px;display:flex;flex-direction:column">
      <div>
        ${n ? `<span class="badge">${n}</span>` : ''}
        <h2 class="serif" style="font-size:84px;line-height:.98;margin-top:28px">${title}</h2>
        <p style="font-size:34px;line-height:1.38;color:var(--muted);font-weight:500;margin-top:22px">${body}</p>
      </div>
      <div style="flex:1;display:flex;align-items:center;justify-content:center">${visual}</div>
    </div>
  </div>`;
}

/** Diciembre de 2026 (empieza en martes), con las posadas del 16 al 24 marcadas. */
const december = () => {
  const cells = [null, ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return `<div class="card" style="width:840px;padding:36px 40px">
    <div class="serif" style="font-size:46px;text-align:center;margin-bottom:18px">Diciembre 2026</div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;text-align:center;font-size:24px;font-weight:600;color:var(--muted)">
      ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<div>${d}</div>`).join('')}
      ${cells.map((d) => `<div style="padding:13px 0;border-radius:14px;font-size:30px;${d === 19 ? 'background:var(--ink);color:var(--gold)' : d >= 16 && d <= 24 ? 'background:var(--gold-pale);color:var(--ink)' : 'color:var(--ink)'}">${d ?? ''}</div>`).join('')}
    </div>
    <div style="display:flex;gap:30px;margin-top:20px;font-size:24px;font-weight:600;justify-content:center">
      <span><span style="display:inline-block;width:20px;height:20px;border-radius:5px;background:var(--gold-pale);vertical-align:-3px"></span> Posadas</span>
      <span><span style="display:inline-block;width:20px;height:20px;border-radius:5px;background:var(--ink);vertical-align:-3px"></span> El sábado que todos quieren</span>
    </div>
  </div>`;
};

const listCard = (rows, title = '') => `<div class="card" style="width:100%;padding:20px 44px 26px">
  ${title ? `<div style="font-size:22px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600;padding-top:16px">${title}</div>` : ''}${rows.join('')}</div>`;

const P1 = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Temporada de posadas</div>
      <h1 class="serif" style="font-size:112px;line-height:.95;margin-top:30px">Checklist para organizar la <span style="color:var(--gold)">posada familiar</span></h1>
    </div>
    <div class="card" style="position:absolute;left:110px;top:690px;width:470px;padding:16px 34px 22px;transform:rotate(-5deg);color:var(--ink)">
      ${['Fecha', 'Invitados', 'Quién lleva qué', 'Piñata', 'Confirmaciones'].map((t, i) => `<div style="display:flex;align-items:center;gap:18px;padding:14px 0;font-size:30px;font-weight:600;${i < 4 ? 'border-bottom:1px solid rgba(223,163,63,.3)' : ''}">${box(i < 2)}${t}</div>`).join('')}
    </div>
    <div style="position:absolute;right:90px;top:560px;transform:rotate(8deg)">${pinata(390)}</div>
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Guárdala <span class="emo">📌</span></div>
  </div>`,
  step1(1, 'Aparta la fecha', 'Las posadas van del 16 al 24 de diciembre y los sábados se llenan primero: decide con 3 semanas de anticipación.', december()),
  step1(2, 'Haz la lista de invitados', 'Cuenta por familias y anota cuántos niños vienen: de eso dependen la piñata y los aguinaldos.',
    listCard([
      listRow('Familia López', { checked: true, right: '4 · 2 niños' }),
      listRow('Tía Lupita', { checked: true, right: '2' }),
      listRow('Los primos Ramírez', { checked: true, right: '5 · 3 niños' }),
      listRow('Vecinos del 4', { right: '3 · 1 niño' }),
      listRow('Compadres', { right: '¿?' }),
    ], 'Invitados')),
  step1(3, 'Reparte quién lleva qué', 'Un mensaje en el grupo evita llegar con cinco ollas de pozole.',
    listCard([
      listRow('Ponche', { checked: true, emo: '🍹', right: 'Tía Lupita' }),
      listRow('Tamales', { checked: true, emo: '🫔', right: 'Familia López' }),
      listRow('Buñuelos', { emo: '🍩', right: 'La abuela' }),
      listRow('Desechables', { emo: '🥤', right: 'Primo Beto' }),
      listRow('Hielo', { emo: '🧊', right: 'Tío Juan' }),
    ], 'Quién lleva qué')),
  step1(4, 'Lo que no puede faltar', 'Lo que hace que una posada sea posada.',
    listCard([
      listRow('Piñata', { checked: true, emo: '🪅' }),
      listRow('Velitas y letanía', { checked: true, emo: '🕯️' }),
      listRow('Aguinaldos para los niños', { checked: true, emo: '🎁' }),
      listRow('Colación', { checked: true, emo: '🍬' }),
      listRow('Luces', { emo: '✨' }),
    ])),
  step1(5, 'Pide que confirmen', 'Pon una fecha límite y sabrás cuánta comida hacer.',
    `<div style="position:relative;width:888px;height:720px">${phone('xv-aurora-12', 'right:20px;top:0', 330)}
     <div class="card" style="position:absolute;left:10px;top:150px;width:440px;padding:34px 36px;transform:rotate(-4deg)">
       <div style="font-size:22px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600">FECHA LÍMITE</div>
       <div class="serif" style="font-size:72px;line-height:1;margin-top:12px">13 de diciembre</div>
       <div style="font-size:26px;color:var(--muted);font-weight:500;margin-top:16px">Después de eso, ya no hay tamal <span class="emo">🫔</span></div>
     </div>
     <div class="card" style="position:absolute;left:50px;top:500px;padding:22px 30px;font-size:28px;font-weight:600;display:flex;align-items:center;gap:14px"><span class="emo" style="font-size:36px">✅</span>23 confirmados</div></div>`),
  step1(null, 'Un día antes', 'Lo que siempre se olvida hasta que hace falta.',
    listCard([
      listRow('Sillas extra', { emo: '🪑' }),
      listRow('Bocina cargada', { emo: '🔊' }),
      listRow('Bolsas de basura', { emo: '🗑️' }),
      listRow('Hielo', { emo: '🧊' }),
      listRow('Dónde se estacionan', { emo: '🚗' }),
    ]), 7),
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:160px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y en tu posada…</div>
      <h2 class="serif" style="font-size:100px;line-height:1;margin-top:20px">¿qué no puede faltar?</h2>
    </div>
    <div style="position:absolute;top:520px;left:50%;transform:translateX(-50%) rotate(-6deg)">${pinata(300)}</div>
    <div style="position:absolute;top:900px;left:96px;right:96px;text-align:center;font-size:40px;line-height:1.35;font-weight:500">
      Cuéntanos en comentarios <span class="emo">👇</span><br><span style="color:var(--gold)">Síguenos para más listas como esta</span>
    </div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:110px;height:110px">
  </div>`,
];

// ---------------------------------------------------------------- 9
const whenRow = (label, value, note = '') => `<div style="padding:36px 0;border-bottom:1px solid rgba(223,163,63,.3)">
  <div style="font-size:22px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600;text-transform:uppercase">${label}</div>
  <div class="serif" style="font-size:62px;line-height:1.02;margin-top:12px">${value}</div>
  ${note ? `<div style="font-size:28px;color:var(--muted);font-weight:500;margin-top:10px;line-height:1.3">${note}</div>` : ''}</div>`;

function when9(n, title, emo, shotName, pos, rows) {
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${n} / 8</div>
    <div style="position:absolute;top:110px;left:96px;right:96px">
      <h2 class="serif" style="font-size:100px;line-height:1">${title} <span class="emo" style="font-size:72px">${emo}</span></h2>
    </div>
    <div style="position:absolute;top:250px;bottom:110px;left:96px;width:540px;display:flex;flex-direction:column;justify-content:center">${rows.join('')}</div>
    ${phone(shotName, 'right:66px;top:340px;transform:rotate(4deg)', 340, pos)}
  </div>`;
}

const SUMMARY = [
  ['💍', 'Boda', '2 a 3 meses', '4 semanas'],
  ['👑', 'XV años', '6 a 8 semanas', '3 semanas'],
  ['🕊️', 'Bautizo', '3 a 4 semanas', '1 semana'],
  ['🎂', 'Cumpleaños', '2 a 3 semanas', '5 días'],
];

const P9 = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Guía de tiempos</div>
      <h1 class="serif" style="font-size:108px;line-height:.95;margin-top:30px">¿Cuánto tiempo antes se manda <span style="color:var(--gold)">la invitación</span>?</h1>
      <p style="font-size:34px;font-weight:500;margin-top:26px;color:var(--gold-pale)">Boda · XV años · Bautizo · Cumpleaños</p>
    </div>
    <div style="position:absolute;top:720px;left:0;right:0;height:440px">
      ${[['boda-clasica-01', 'center 45%'], ['xv-jardin-01', 'top'], ['bautizo-luz-01', 'top'], ['cumpleanos-confeti-01', 'top']]
        .map(([s, pos], i) => phone(s, `left:${110 + i * 205}px;top:${[30, 0, 0, 30][i]}px;transform:rotate(${[-6, -2, 2, 6][i]}deg);z-index:${[1, 2, 2, 1][i]}`, 200, pos)).join('')}
    </div>
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Guárdala <span class="emo">📌</span></div>
  </div>`,
  when9(2, 'Boda', '💍', 'boda-clasica-01', 'center 45%', [
    whenRow('Save the date', '6 a 8 meses antes', 'Hasta 12 si es fuera de tu ciudad'),
    whenRow('Invitación', '2 a 3 meses antes'),
    whenRow('Confirmar', 'Hasta 4 semanas antes'),
  ]),
  when9(3, 'XV años', '👑', 'xv-jardin-01', 'top', [
    whenRow('Invitación', '6 a 8 semanas antes'),
    whenRow('Confirmar', 'Hasta 3 semanas antes', 'Para cerrar las mesas con el salón'),
  ]),
  when9(4, 'Bautizo', '🕊️', 'bautizo-luz-01', 'top', [
    whenRow('Padrinos', 'Pídeselo en persona', 'Antes de mandar la invitación'),
    whenRow('Invitación', '3 a 4 semanas antes'),
    whenRow('Confirmar', 'Hasta 1 semana antes'),
  ]),
  when9(5, 'Cumpleaños', '🎂', 'cumpleanos-confeti-01', 'top', [
    whenRow('Invitación', '2 a 3 semanas antes', 'Fiesta infantil: 2 semanas bastan'),
    whenRow('Confirmar', 'Hasta 5 días antes'),
  ]),
  `<div class="slide light"><div class="frame"></div>
    <div class="count">6 / 8</div>
    <div style="position:absolute;top:110px;left:96px;right:96px">
      <div class="eyebrow">En resumen</div>
      <h2 class="serif" style="font-size:92px;line-height:1;margin-top:18px">Tómale captura <span class="emo" style="font-size:64px">📸</span></h2>
    </div>
    <div class="card" style="position:absolute;left:96px;right:96px;top:400px;padding:16px 44px 20px">
      <div style="display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:20px;padding:22px 0;font-size:22px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600"><span>EVENTO</span><span>ENVIAR</span><span>CONFIRMAR HASTA</span></div>
      ${SUMMARY.map(([emo, ev, send, rsvp], i) => `<div style="display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:20px;align-items:center;padding:40px 0;border-top:1px solid rgba(223,163,63,.3)">
        <span class="serif" style="font-size:50px;display:flex;align-items:center;gap:16px"><span class="emo" style="font-size:40px">${emo}</span>${ev}</span>
        <span style="font-size:32px;font-weight:600">${send}</span>
        <span style="font-size:32px;font-weight:500;color:var(--muted)">${rsvp}</span></div>`).join('')}
    </div>
    <p style="position:absolute;left:96px;right:96px;bottom:110px;text-align:center;font-size:28px;color:var(--muted);font-weight:500">Todo, antes del evento · Boda: save the date de 6 a 8 meses antes</p>
  </div>`,
  `<div class="slide dark"><div class="frame"></div>
    <div class="count">7 / 8</div>
    <div style="position:absolute;top:200px;left:96px;right:96px;text-align:center">
      <div class="pill" style="background:var(--gold);color:var(--ink)">Tip</div>
      <h2 class="serif" style="font-size:92px;line-height:1;margin-top:40px">Si tu fiesta cae en diciembre, Semana Santa o un puente, <span style="color:var(--gold)">suma 2 semanas</span></h2>
      <p style="font-size:36px;font-weight:500;margin-top:36px;color:var(--gold-pale)">La gente hace sus planes de viaje antes.</p>
    </div>
    <div class="emo" style="position:absolute;left:50%;transform:translateX(-50%) rotate(-12deg);bottom:150px;font-size:170px">✈️</div>
  </div>`,
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:200px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y tú…</div>
      <h2 class="serif" style="font-size:92px;line-height:1;margin-top:24px">¿con cuánto tiempo mandaste (o vas a mandar) la tuya?</h2>
    </div>
    <div style="position:absolute;top:820px;left:96px;right:96px;text-align:center;font-size:40px;font-weight:500">Cuéntanos en comentarios <span class="emo">👇</span></div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:110px;height:110px">
  </div>`,
];

// ---------------------------------------------------------------- 12
/** Lugar del sticker de Instagram: se pone encima al publicar la historia. */
const stickerSpot = (top, label, options = []) => `<div style="position:absolute;left:170px;right:170px;top:${top}px;padding:30px 34px;border:3px dashed rgba(223,163,63,.65);border-radius:34px;text-align:center">
  <div style="font-size:22px;letter-spacing:.2em;color:var(--gold-pale);font-weight:600">${label}</div>
  ${options.length ? `<div style="display:flex;flex-direction:column;gap:14px;margin-top:20px">${options.map((o) => `<div style="background:rgba(255,253,249,.1);border-radius:99px;padding:18px;font-size:34px;font-weight:600">${o.replace(/^([^\p{L}\p{N}\s]\S*)/u, '<span class="emo">$1</span>')}</div>`).join('')}</div>` : ''}
</div>`;

function story12(q, visual) {
  return `<div class="slide dark">
    <div style="position:absolute;top:260px;left:90px;right:90px;text-align:center">
      <div class="eyebrow">Tú decides</div>
      <h2 class="serif" style="font-size:104px;line-height:.98;margin-top:26px">${q}</h2>
    </div>
    ${visual}
  </div>`;
}

const P12 = [
  `<div class="slide dark">
    <div style="position:absolute;top:400px;left:90px;right:90px;text-align:center">
      <img src="${LOGO_DARK}" style="height:110px">
      <h1 class="serif" style="font-size:140px;line-height:.95;margin-top:120px">Ayúdanos a resolver <span style="color:var(--gold)">un debate</span></h1>
      <div class="emo" style="font-size:150px;margin-top:50px">🤔</div>
      <div class="pill" style="margin-top:70px;background:var(--gold);color:var(--ink);font-size:36px">Toca para votar →</div>
    </div>
  </div>`,
  story12('¿Invitación <span style="color:var(--gold)">impresa</span> o <span style="color:var(--gold)">digital</span>?',
    `<div class="card" style="position:absolute;left:130px;top:700px;width:350px;height:460px;transform:rotate(-7deg);background:var(--gold-pale);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;border:10px solid #fff;box-shadow:0 30px 60px -10px rgba(0,0,0,.5)">
       <div style="font-size:20px;letter-spacing:.3em;color:var(--gold-deep);font-weight:600">NOS CASAMOS</div>
       <div class="script" style="font-size:72px;color:var(--ink);line-height:1;text-align:center">Ana<br>&amp; Luis</div>
       <div style="width:120px;height:2px;background:var(--gold)"></div>
       <div style="font-size:20px;letter-spacing:.2em;color:var(--muted)">13 · 01 · 2027</div>
     </div>
     ${phone('boda-clasica-01', 'right:140px;top:640px;transform:rotate(6deg)', 260, 'center 45%')}
     ${stickerSpot(1260, 'Sticker de encuesta', ['📜 Impresa', '📲 Digital'])}`),
  story12('¿Boda de <span style="color:var(--gold)">día</span> o de <span style="color:var(--gold)">noche</span>?',
    `<div class="pill" style="position:absolute;left:150px;top:620px;background:var(--gold-pale);color:var(--ink)"><span class="emo">☀️</span> De día</div>
     <div class="pill" style="position:absolute;right:150px;top:620px;background:var(--ink);color:var(--gold);border:2px solid rgba(223,163,63,.6)"><span class="emo">🌙</span> De noche</div>
     ${phone('boda-botanica-01', 'left:130px;top:740px;transform:rotate(-5deg)', 270)}
     ${phone('boda-deco-01', 'right:130px;top:740px;transform:rotate(5deg)', 270)}
     ${stickerSpot(1400, 'Sticker de encuesta')}`),
  story12('¿Con cuánto tiempo se manda la invitación de <span style="color:var(--gold)">una boda</span>?',
    `<div class="emo" style="position:absolute;left:50%;top:700px;transform:translateX(-50%) rotate(-8deg);font-size:230px">💌</div>
     ${stickerSpot(1030, 'Sticker de quiz', ['1 mes', 'De 2 a 3 meses', '6 meses'])}`),
  story12('¿Quieres los tiempos de <span style="color:var(--gold)">cada fiesta</span>?',
    `<p style="position:absolute;top:620px;left:90px;right:90px;text-align:center;font-size:44px;font-weight:500">Están en nuestro último carrusel <span class="emo">📌</span></p>
     <img src="${pathToFileURL(join(HERE, '09-carrusel-cuando-enviar', '01.png')).href}" style="position:absolute;left:50%;top:760px;width:560px;margin-left:-280px;transform:rotate(-4deg);border-radius:24px;box-shadow:0 40px 80px -20px rgba(0,0,0,.6);border:8px solid #fff">
     ${stickerSpot(1490, 'Sticker de enlace o “compartir publicación”')}`),
  story12('Esto <span style="color:var(--gold)">votaron</span> <span class="emo" style="font-size:90px">🎉</span>',
    `<div style="position:absolute;left:130px;right:130px;top:560px;height:330px;border:3px dashed rgba(223,163,63,.65);border-radius:34px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:30px;color:var(--gold-pale);font-weight:500">Resultados de<br>“¿Impresa o digital?”</div>
     <div style="position:absolute;left:130px;right:130px;top:930px;height:330px;border:3px dashed rgba(223,163,63,.65);border-radius:34px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:30px;color:var(--gold-pale);font-weight:500">Resultados de<br>“¿De día o de noche?”</div>
     <p style="position:absolute;top:1310px;left:90px;right:90px;text-align:center;font-size:44px;font-weight:500">¿Y tú por qué elegiste la tuya?</p>
     ${stickerSpot(1410, 'Caja de preguntas: “Cuéntanos”')}`),
];

// ---------------------------------------------------------------- 3
/** Una tabla para llenar: qué, cuánto (para 20 personas) y una línea vacía para el nombre. */
const fillTable = (rows, filled = [], rowPad = 22) => `<div class="card" style="width:100%;padding:14px 40px 22px;color:var(--ink)">
  <div style="display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:18px;padding:18px 0 14px;font-size:20px;letter-spacing:.18em;color:var(--gold-deep);font-weight:600"><span>QUÉ</span><span>CUÁNTO</span><span>LO LLEVA</span></div>
  ${rows.map(([emo, what, much], i) => `<div style="display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:18px;align-items:end;padding:${rowPad}px 0 ${rowPad - 4}px;border-top:1px solid rgba(223,163,63,.3)">
    <span style="display:flex;align-items:center;gap:16px;font-size:32px;font-weight:600"><span class="emo" style="font-size:36px">${emo}</span>${what}</span>
    <span style="font-size:27px;color:var(--muted);font-weight:500">${much}</span>
    <span style="height:52px;border-bottom:3px dotted rgba(185,122,31,.55);position:relative">${filled[i] ? `<span class="script" style="position:absolute;left:6px;bottom:-2px;font-size:50px;color:var(--rose);white-space:nowrap;transform:rotate(-3deg)">${filled[i]}</span>` : ''}</span>
  </div>`).join('')}
</div>`;

const FOOD = [['🍹', 'Ponche', '10 litros'], ['☕', 'Atole', '5 litros'], ['🫔', 'Tamales', '50 piezas'], ['🥖', 'Bolillos', '20 piezas'], ['🍩', 'Buñuelos', '30 piezas'], ['🍰', 'Postre', '1 o 2']];
const BASICS = [['🥤', 'Refrescos', '10 litros'], ['💧', 'Agua', '10 litros'], ['🧊', 'Hielo', '10 kilos'], ['🍽️', 'Platos y vasos', '40 de cada uno'], ['🥄', 'Cucharas y servilletas', '50 y 100'], ['🗑️', 'Bolsas de basura', '1 rollo']];
const POSADA = [['🪅', 'Piñata', '1 (2 si hay muchos niños)'], ['🍬', 'Colación', '1 bolsita por niño'], ['🎁', 'Aguinaldos', '1 por niño'], ['🕯️', 'Velitas', '1 por persona'], ['📜', 'Letanía', '3 copias'], ['🔊', 'Bocina y luces', '1 de cada una']];

function table3(n, title, emo, rows) {
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${n} / 8</div>
    <div style="position:absolute;top:110px;left:90px;right:90px">
      <div class="eyebrow">Para 20 personas · 6 niños</div>
      <h2 class="serif" style="font-size:92px;line-height:1;margin-top:16px">${title} <span class="emo" style="font-size:66px">${emo}</span></h2>
    </div>
    <div style="position:absolute;top:330px;left:80px;right:80px">${fillTable(rows, [], 38)}</div>
    <p style="position:absolute;left:96px;right:96px;bottom:92px;text-align:center;font-size:26px;color:var(--muted);font-weight:500">Tómale captura, escribe los nombres y mándala al grupo <span class="emo">📲</span></p>
  </div>`;
}

const bubble = (text, { mine = false, who = '', time = '9:41' } = {}) => `<div style="${mine ? 'margin-left:auto;background:#d9f4cf;border-radius:22px 22px 6px 22px' : 'background:#fff;border-radius:22px 22px 22px 6px'};max-width:620px;width:fit-content;padding:14px 22px 10px;margin-top:16px;box-shadow:0 2px 0 rgba(0,0,0,.08);color:var(--ink)">
  ${who ? `<div style="font-size:22px;font-weight:600;color:${who[1]}">${who[0]}</div>` : ''}
  <div style="font-size:29px;font-weight:500;line-height:1.3">${text}</div>
  <div style="font-size:19px;color:var(--muted);text-align:right;margin-top:2px">${time}${mine ? ' ✓✓' : ''}</div></div>`;

const ruleRow = (emo, what, much) => `<div style="display:flex;align-items:center;gap:22px;padding:40px 0;border-bottom:1px solid rgba(223,163,63,.3)">
  <span class="emo" style="font-size:44px">${emo}</span><span style="flex:1;font-size:36px;font-weight:600">${what}</span><span class="serif" style="font-size:46px;color:var(--gold-deep)">${much}</span></div>`;

const P3 = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Temporada de posadas</div>
      <h1 class="serif" style="font-size:118px;line-height:.95;margin-top:30px">¿Quién lleva <span style="color:var(--gold)">qué</span> a la posada?</h1>
      <p style="font-size:36px;font-weight:500;margin-top:28px;color:var(--gold-pale)">Una tabla para llenar y mandar al grupo</p>
    </div>
    <div style="position:absolute;left:110px;top:700px;width:600px;transform:rotate(-4deg)">
      ${fillTable(FOOD.slice(0, 4), ['Tía Lupita', '', 'Fam. López'])}
    </div>
    <div class="emo" style="position:absolute;right:120px;top:760px;font-size:150px;transform:rotate(10deg)">🫔</div>
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Desliza →</div>
  </div>`,
  `<div class="slide light"><div class="frame"></div>
    <div class="count">2 / 8</div>
    <div style="position:absolute;top:130px;left:96px;right:96px">
      <div class="eyebrow">Cómo usarla</div>
      <h2 class="serif" style="font-size:96px;line-height:1;margin-top:18px">Así de fácil <span class="emo" style="font-size:70px">👇</span></h2>
    </div>
    <div style="position:absolute;top:400px;left:96px;right:96px;display:flex;flex-direction:column;gap:96px">
      ${[['📸', 'Tómale captura', 'a las láminas 3, 4 y 5. Las cantidades son para 20 personas.'],
        ['✏️', 'Escribe los nombres', 'con el lápiz de tu galería o del editor de WhatsApp.'],
        ['📲', 'Mándala al grupo', 'y que cada quien se apunte en lo que va a llevar.']]
        .map(([emo, t, d], i) => `<div style="display:flex;gap:34px;align-items:flex-start">
          <span class="badge" style="flex:none">${i + 1}</span>
          <div><div class="serif" style="font-size:68px;line-height:1">${t} <span class="emo" style="font-size:46px">${emo}</span></div>
          <p style="font-size:35px;line-height:1.38;color:var(--muted);font-weight:500;margin-top:14px">${d}</p></div></div>`).join('')}
    </div>
  </div>`,
  table3(3, 'La comida', '🫔', FOOD),
  table3(4, 'Bebidas y básicos', '🧊', BASICS),
  table3(5, 'La posada', '🪅', POSADA),
  `<div class="slide light"><div class="frame"></div>
    <div class="count">6 / 8</div>
    <div style="position:absolute;top:110px;left:96px;right:96px">
      <div class="eyebrow">Así se ve en el grupo</div>
      <h2 class="serif" style="font-size:88px;line-height:1;margin-top:16px">Cada quien se apunta</h2>
    </div>
    <div style="position:absolute;top:330px;left:80px;right:80px;bottom:90px;padding:30px 34px;border-radius:30px;background:#efe6da;overflow:hidden">
      <div style="text-align:center;font-size:22px;font-weight:600;color:var(--muted);background:rgba(255,255,255,.7);width:fit-content;margin:0 auto;padding:8px 20px;border-radius:12px">Posada familia López <span class="emo">🎄</span></div>
      <div style="margin-left:auto;width:430px;margin-top:20px;background:#d9f4cf;border-radius:22px 22px 6px 22px;padding:12px;box-shadow:0 2px 0 rgba(0,0,0,.08)">
        <div style="border-radius:14px;overflow:hidden;height:250px;position:relative;background:var(--ivory)">
          <div style="position:absolute;left:0;top:-4px;width:660px;transform:scale(.6);transform-origin:top left">${fillTable(FOOD.slice(0, 5), ['Tía Lupita', 'Abuela', 'Fam. López'])}</div>
        </div>
        <div style="font-size:27px;font-weight:500;padding:12px 8px 0;color:var(--ink)">Apúntense, que no queremos 5 ollas de pozole <span class="emo">😅</span></div>
        <div style="font-size:19px;color:var(--muted);text-align:right">9:41 ✓✓</div>
      </div>
      ${bubble('Yo llevo los buñuelos <span class="emo">🍩</span>', { who: ['Prima Vero', '#b84c74'], time: '9:43' })}
      ${bubble('Hielo y refrescos, como siempre <span class="emo">🧊</span>', { who: ['Tío Juan', '#2f8f5b'], time: '9:44' })}
      ${bubble('Yo la piñata <span class="emo">🪅</span>', { who: ['Abuela', '#b97a1f'], time: '9:46' })}
    </div>
  </div>`,
  `<div class="slide light"><div class="frame"></div>
    <div class="count">7 / 8</div>
    <div style="position:absolute;top:110px;left:96px;right:96px">
      <div class="eyebrow">¿Son más o menos?</div>
      <h2 class="serif" style="font-size:90px;line-height:1;margin-top:16px">Calcula por persona</h2>
    </div>
    <div class="card" style="position:absolute;top:360px;left:96px;right:96px;padding:10px 48px 20px">
      ${ruleRow('🫔', 'Tamales', '2 a 3')}${ruleRow('🍹', 'Ponche', '½ litro')}${ruleRow('🥤', 'Refresco y agua', '1 litro')}${ruleRow('🧊', 'Hielo', '½ kilo')}${ruleRow('🍩', 'Buñuelos', '1 a 2')}
    </div>
    <p style="position:absolute;left:96px;right:96px;bottom:96px;text-align:center;font-size:28px;color:var(--muted);font-weight:500">Los niños, la mitad · Mejor que sobre a que falte</p>
  </div>`,
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:170px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y en tu familia…</div>
      <h2 class="serif" style="font-size:100px;line-height:1;margin-top:20px">¿quién siempre lleva el hielo?</h2>
    </div>
    <div class="emo" style="position:absolute;left:50%;top:560px;transform:translateX(-50%) rotate(-8deg);font-size:190px">🧊</div>
    <div style="position:absolute;top:880px;left:96px;right:96px;text-align:center;font-size:40px;line-height:1.35;font-weight:500">
      Etiquétalo en comentarios <span class="emo">👇</span><br><span style="color:var(--gold)">Y manda la tabla al grupo</span>
    </div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:110px;height:110px">
  </div>`,
];

// ---------------------------------------------------------------- 10
function phrase10(n, when, title, text, why) {
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${n + 1} / 8</div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div style="display:flex;align-items:center;gap:26px"><span class="badge">${n}</span><div class="eyebrow">${when}</div></div>
      <h2 class="serif" style="font-size:88px;line-height:1;margin-top:34px">${title}</h2>
    </div>
    <div class="card" style="position:absolute;top:520px;left:96px;right:96px;padding:64px 60px 60px;border-left:12px solid var(--gold)">
      <div class="serif" style="position:absolute;top:-40px;left:40px;font-size:200px;line-height:1;color:var(--gold)">“</div>
      <p style="font-size:50px;line-height:1.38;font-weight:500">${text}</p>
    </div>
    <div style="position:absolute;left:96px;right:96px;bottom:110px;display:flex;gap:20px;align-items:flex-start">
      <span class="emo" style="font-size:40px">💡</span>
      <p style="font-size:34px;line-height:1.38;color:var(--muted);font-weight:500"><b style="color:var(--ink)">Por qué funciona:</b> ${why}</p>
    </div>
  </div>`;
}

const doRow = (ok, t) => `<div style="display:flex;align-items:center;gap:22px;padding:28px 0;font-size:33px;font-weight:500;border-bottom:1px solid rgba(223,163,63,.25)">
  <span style="flex:none;width:50px;height:50px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;${ok ? 'background:#2f8f5b;color:#fff' : 'background:#f3dbe4;color:var(--rose)'}">${ok ? '✓' : '✕'}</span>${t}</div>`;

const P10 = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Para copiar y pegar</div>
      <h1 class="serif" style="font-size:108px;line-height:.95;margin-top:30px">Cómo pedir que confirmen <span style="color:var(--gold)">sin sonar grosero</span></h1>
    </div>
    <div style="position:absolute;top:700px;left:110px;right:110px">
      <div style="width:fit-content;background:#fff;color:var(--ink);border-radius:22px 22px 22px 6px;padding:20px 28px;font-size:34px;font-weight:600;position:relative;transform:rotate(-3deg)">
        ¿Vienes o no vienes? Urge.
        <div style="position:absolute;left:14px;right:14px;top:50%;height:5px;background:var(--rose);border-radius:9px;transform:rotate(-4deg)"></div>
      </div>
      <div style="margin-left:auto;margin-top:46px;width:640px;background:#d9f4cf;color:var(--ink);border-radius:22px 22px 6px 22px;padding:20px 28px;font-size:34px;font-weight:600;line-height:1.3;transform:rotate(2deg)">
        ¿Nos confirmas antes del viernes? Nos encantaría verte <span class="emo">💛</span>
        <div style="position:absolute;right:-26px;top:-30px;width:70px;height:70px;border-radius:50%;background:#2f8f5b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:40px">✓</div>
      </div>
    </div>
    <div class="pill" style="position:absolute;left:96px;bottom:96px;border:2px solid rgba(223,163,63,.6);color:var(--ivory)">5 frases</div>
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Desliza →</div>
  </div>`,
  phrase10(1, 'En la invitación', 'Con fecha y con cariño',
    'Tu presencia es muy importante para nosotros. Te pedimos confirmar antes del 15 de enero para preparar todo con cariño.',
    'da una fecha exacta y una razón, sin sonar a trámite.'),
  phrase10(2, 'Cuando los lugares están contados', 'Di cuántos, sin decir “no traigas a nadie”',
    'Hemos reservado 2 lugares en su honor. ¿Nos confirman antes del 15 de enero?',
    'el número queda claro y nadie se siente regañado.'),
  phrase10(3, 'El primer recordatorio', 'La prisa es del salón, no tuya',
    '¡Hola, tía! Estamos cerrando la lista con el salón este viernes. ¿Nos confirmas si vienen? Nos encantaría verlos <span class="emo">💛</span>',
    'la fecha límite tiene un motivo y el mensaje termina en algo bonito.'),
  phrase10(4, 'Al que todavía no contesta', 'Quítale la pena de decir que no',
    'Sé que estos días andan a mil <span class="emo">😅</span> Solo necesito un sí o un no antes del jueves para dar el número final. ¡Cualquier respuesta está bien!',
    'mucha gente no contesta porque no sabe cómo decir que no puede ir.'),
  phrase10(5, 'Para la familia, con humor', 'En confianza, una broma',
    'Confirma antes del domingo o la tía Lupita se queda con tu lugar… y con tu postre <span class="emo">🍰</span>',
    'en confianza, el humor recuerda sin presionar. Con los demás, mejor la 3.'),
  `<div class="slide light"><div class="frame"></div>
    <div class="count">7 / 8</div>
    <div style="position:absolute;top:110px;left:96px;right:96px">
      <div class="eyebrow">Para que sí contesten</div>
      <h2 class="serif" style="font-size:90px;line-height:1;margin-top:16px">Lo que funciona y lo que no</h2>
    </div>
    <div class="card" style="position:absolute;top:390px;left:96px;right:96px;padding:16px 46px 24px">
      ${doRow(true, 'Una fecha exacta, no “lo antes posible”')}
      ${doRow(true, 'Un mensaje a cada quien, no en el grupo')}
      ${doRow(true, 'Decir para qué: el salón, la comida, las mesas')}
      ${doRow(true, 'Un botón para confirmar en un toque')}
      ${doRow(false, '“Urge que me digas”')}
      ${doRow(false, '“Si no confirmas, no entras”')}
      ${doRow(false, 'Preguntar frente a todo el grupo')}
    </div>
  </div>`,
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:200px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y tú…</div>
      <h2 class="serif" style="font-size:110px;line-height:1;margin-top:24px">¿cuál vas a usar?</h2>
    </div>
    <div style="position:absolute;top:620px;left:0;right:0;display:flex;justify-content:center;gap:26px">
      ${[1, 2, 3, 4, 5].map((n) => `<span class="badge" style="background:transparent;border:3px solid var(--gold);width:110px;height:110px;font-size:52px">${n}</span>`).join('')}
    </div>
    <div style="position:absolute;top:840px;left:96px;right:96px;text-align:center;font-size:40px;line-height:1.35;font-weight:500">
      Cuéntanos el número <span class="emo">👇</span><br><span style="color:var(--gold)">Y mándasela a quien anda persiguiendo confirmaciones</span>
    </div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:110px;height:110px">
  </div>`,
];

// ---------------------------------------------------------------- 14
const THEMES = [
  { name: 'Jardín encantado', emo: '🌷', shot: 'xv-jardin-01', idea: 'Un cuento entre flores, arcos y enredaderas.',
    palette: ['#FFFDF8', '#A8894A', '#8FA382', '#E8C4C4'], decor: ['Arco de flores en la entrada', 'Luces colgantes entre los árboles', 'Flores silvestres en cada mesa'], look: 'Rosa palo o verde menta, con flores bordadas' },
  { name: 'Noche celestial', emo: '🌙', shot: 'xv-celestial-01', idea: 'Una fiesta bajo la luna y un cielo lleno de estrellas.',
    palette: ['#1E1A4A', '#7C73B1', '#C9CCD6', '#E5D3A1'], decor: ['Techo de luces que parecen estrellas', 'Una luna gigante para las fotos', 'Centros de mesa con esferas plateadas'], look: 'Azul noche o lila, con brillos' },
  { name: 'Noche disco', emo: '🪩', shot: 'xv-disco-01', idea: 'Bola disco, luces de neón y la pista llena toda la noche.',
    palette: ['#0D0816', '#FF4CC8', '#22D3EE', '#C9C9D1'], decor: ['Bola disco sobre la pista', 'Su nombre en un letrero de neón', 'Pulseras luminosas para los invitados'], look: 'Plateado o fucsia, con lentejuelas' },
  { name: 'Aurora', emo: '👑', shot: 'xv-aurora-01', idea: 'Degradados de lila y rosa, como el cielo al amanecer.',
    palette: ['#FCFBFF', '#7B3DE9', '#C9B8F5', '#F3C4DC'], decor: ['Telas en degradado lila y rosa', 'Globos tornasol', 'Una corona como símbolo de la noche'], look: 'Lila o tornasol, con corona' },
  { name: 'Cristal', emo: '❄️', shot: 'xv-cristal-01', idea: 'Destellos azules, candelabros y un aire de invierno.',
    palette: ['#F7FAFD', '#3477B5', '#D6E8F5', '#B8C2CE'], decor: ['Candelabros de cristal', 'Copos y destellos colgantes', 'Mantelería plateada'], look: 'Azul cielo o plata, de princesa de invierno' },
  { name: 'Mariposas', emo: '🦋', shot: 'xv-mariposas-01', idea: 'Una nueva etapa que despega, en lila y rosa.',
    palette: ['#FBF6FC', '#A8509E', '#E3CDEB', '#F6D5C4'], decor: ['Mariposas colgantes en la entrada', 'Un muro de flores para las fotos', 'Velas en tonos pastel'], look: 'Lila, con mariposas aplicadas' },
  { name: 'París', emo: '🗼', shot: 'xv-paris-01', idea: 'La Torre Eiffel, globos y un toque francés.',
    palette: ['#FDF5F8', '#BC3F74', '#BFE3D7', '#2B2328'], decor: ['Una Torre Eiffel iluminada', 'Mesa de macarons y postres', 'Toldo a rayas en la mesa principal'], look: 'Rosa, con detalles en negro' },
  { name: 'Rosas', emo: '🌹', shot: 'xv-rosas-01', idea: 'Elegante y romántica, como una rosa que abre.',
    palette: ['#FDF6F5', '#A8304A', '#F2D4D4', '#8FA38A'], decor: ['Un pasillo de pétalos', 'Arreglos de rosas rojas', 'Candelabros con velas'], look: 'Rojo o rosa palo' },
];

const label14 = (t) => `<div style="font-size:21px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600;text-transform:uppercase;margin-top:34px">${t}</div>`;

const P14 = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px;text-align:center">
      <div class="eyebrow">XV años</div>
      <h1 class="serif" style="font-size:120px;line-height:.95;margin-top:28px"><span style="color:var(--gold)">8 ideas</span> de temática para XV años</h1>
    </div>
    <div style="position:absolute;top:560px;left:0;right:0;height:560px">
      ${THEMES.map((t, i) => phone(t.shot, `left:${48 + i * 116}px;top:${[90, 50, 20, 0, 0, 20, 50, 90][i]}px;transform:rotate(${(i - 3.5) * 4}deg);z-index:${[1, 2, 3, 4, 4, 3, 2, 1][i]}`, 180, t.shot === 'xv-aurora-01' ? 'center 8%' : 'top')).join('')}
    </div>
    <div class="pill" style="position:absolute;left:50%;transform:translateX(-50%);bottom:96px;background:var(--gold);color:var(--ink)"><span style="white-space:nowrap">Guárdala para elegir con calma <span class="emo">📌</span></span></div>
  </div>`,
  ...THEMES.map((t, i) => `<div class="slide light"><div class="frame"></div>
    <div class="count">${i + 2} / 10</div>
    <div style="position:absolute;top:0;bottom:0;left:96px;width:560px;display:flex;flex-direction:column;justify-content:center">
      <div class="eyebrow">Idea ${i + 1}</div>
      <h2 class="serif" style="font-size:${t.name.length > 12 ? 64 : 92}px;line-height:1;margin-top:16px;white-space:nowrap">${t.name} <span class="emo" style="font-size:60px">${t.emo}</span></h2>
      <p style="font-size:32px;line-height:1.36;color:var(--muted);font-weight:500;margin-top:20px">${t.idea}</p>
      ${label14('Paleta')}
      <div style="display:flex;gap:16px;margin-top:14px">${t.palette.map((c) => `<span style="width:76px;height:76px;border-radius:50%;background:${c};box-shadow:0 0 0 4px #fff,0 8px 18px -6px rgba(42,26,43,.4)"></span>`).join('')}</div>
      ${label14('Decora con')}
      <div style="margin-top:6px">${t.decor.map((d) => `<div style="display:flex;gap:14px;font-size:29px;font-weight:500;line-height:1.3;padding:9px 0"><span style="color:var(--gold-deep)">✦</span>${d}</div>`).join('')}</div>
      ${label14('Vestido')}
      <p style="font-size:29px;font-weight:500;line-height:1.3;margin-top:10px">${t.look}</p>
    </div>
    ${phone(t.shot, 'right:60px;top:210px;transform:rotate(3deg)', 360, t.shot === 'xv-aurora-01' ? 'center 8%' : 'top')}
    <div class="card" style="position:absolute;right:90px;bottom:120px;padding:16px 26px;font-size:24px;font-weight:600;display:flex;align-items:center;gap:12px;transform:rotate(-3deg)"><span class="emo" style="font-size:30px">💌</span>Su invitación</div>
  </div>`),
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:150px;left:96px;right:96px;text-align:center">
      <h2 class="serif" style="font-size:100px;line-height:1;white-space:nowrap">¿Con cuál <span style="color:var(--gold)">te quedas</span>?</h2>
      <p style="font-size:38px;font-weight:500;margin-top:24px">Comenta el nombre de tu favorita <span class="emo">👇</span></p>
    </div>
    <div style="position:absolute;top:470px;left:150px;right:150px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px 20px">
      ${THEMES.map((t) => `<div style="text-align:center"><img src="${shot(t.shot)}" style="width:100%;height:240px;object-fit:cover;object-position:${t.shot === 'xv-aurora-01' ? 'center 8%' : 'top'};border-radius:16px;border:4px solid rgba(255,253,249,.9);display:block">
        <div style="font-size:22px;font-weight:600;margin-top:8px;color:var(--gold-pale)">${t.name}</div></div>`).join('')}
    </div>
    <p style="position:absolute;top:1080px;left:96px;right:96px;text-align:center;font-size:32px;color:var(--gold)">Mándasela a la quinceañera que está eligiendo</p>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:84px;height:88px">
  </div>`,
];

// ---------------------------------------------------------------- 2
/** Burbuja de chat con palomitas azules (leído) o sin ellas, y la etiqueta de reenviado. */
const chat2 = (text, { mine = false, who = '', time = '9:02', forwarded = false, style = '' } = {}) => `<div style="${mine ? 'margin-left:auto;background:#d9f4cf;border-radius:24px 24px 6px 24px' : 'background:#fff;border-radius:24px 24px 24px 6px'};max-width:700px;width:fit-content;padding:14px 24px 10px;margin-top:14px;box-shadow:0 2px 0 rgba(0,0,0,.08);color:var(--ink);${style}">
  ${who ? `<div style="font-size:23px;font-weight:600;color:${who[1]}">${who[0]}</div>` : ''}
  ${forwarded ? `<div style="font-size:21px;color:var(--muted);font-style:italic;margin:2px 0 8px">↪ Reenviado muchas veces</div>` : ''}
  <div style="font-size:29px;font-weight:500;line-height:1.28">${text}</div>
  <div style="font-size:20px;color:var(--muted);text-align:right;margin-top:2px">${time}${mine ? ' <span style="color:#34a7e0;font-weight:600">✓✓</span>' : ''}</div></div>`;
const chip2 = (t) => `<div style="text-align:center;font-size:22px;font-weight:600;color:var(--muted);background:rgba(255,255,255,.75);width:fit-content;margin:22px auto 4px;padding:8px 20px;border-radius:12px">${t}</div>`;

const P2 = [
  `<div class="slide light">
    <div style="position:absolute;top:84px;left:84px;right:84px">
      <h1 class="serif" style="font-size:66px;line-height:1.02">El grupo familiar cuando preguntas quién viene a la <span style="color:var(--rose)">cena de Navidad</span> <span class="emo" style="font-size:52px">🎄</span></h1>
    </div>
    <div style="position:absolute;top:290px;left:70px;right:70px;height:920px;border-radius:30px;overflow:hidden;background:#efe6da;box-shadow:0 24px 50px -16px rgba(42,26,43,.35)">
      <div style="display:flex;align-items:center;gap:20px;padding:22px 30px;background:var(--plum);color:var(--ivory)">
        <span style="font-size:34px">←</span>
        <span style="width:70px;height:70px;border-radius:50%;background:var(--gold-pale);display:flex;align-items:center;justify-content:center"><span class="emo" style="font-size:40px">🎄</span></span>
        <div style="flex:1"><div style="font-size:31px;font-weight:600">Familia González <span class="emo">🎅</span></div>
        <div style="font-size:21px;opacity:.7;margin-top:2px">Abuela, Tía Lupita, Tío Juan, Beto y 37 más</div></div>
      </div>
      <div style="padding:10px 30px 0">
        ${chat2('¿Quiénes vienen a la cena del 24? <span class="emo">🦃</span> Necesito saber cuántos somos para el pavo <span class="emo">🙏</span>', { mine: true })}
        <div style="text-align:right;font-size:22px;font-weight:600;color:#34a7e0;margin-top:8px">Visto por 40 <span class="emo">👀</span></div>
        ${chip2('3 horas después')}
        ${chat2(`<div style="width:400px;height:130px;border-radius:14px;background:linear-gradient(135deg,#f9d3df,#f7e9cc);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div class="script" style="font-size:52px;color:var(--rose);line-height:1"><span class="emo" style="font-size:34px">🌹</span> Feliz domingo <span class="emo" style="font-size:40px">🌹</span></div><div style="font-size:23px;color:var(--plum);margin-top:8px;font-weight:600">Bendiciones para toda mi familia</div></div>`, { who: ['Tía Lupita', '#b84c74'], time: '12:07', forwarded: true })}
        ${chat2('¿Y quién lleva el hielo? <span class="emo">🧊</span>', { who: ['Tío Juan', '#2f8f5b'], time: '12:15' })}
        ${chat2('<span class="emo" style="font-size:44px">😂😂😂</span>', { who: ['Beto', '#b97a1f'], time: '12:16' })}
      </div>
    </div>
    <div style="position:absolute;left:84px;right:84px;bottom:52px;display:flex;align-items:center;justify-content:space-between">
      <div style="font-size:30px;font-weight:600">Confirmaron: <span style="color:var(--rose)">0</span> · El 24 llegaron: <span style="color:var(--rose)">47</span> <span class="emo">🙃</span></div>
      <img src="${LOGO_LIGHT}" style="height:52px">
    </div>
  </div>`,
];

// ---------------------------------------------------------------- 5
const GUESTS5 = [
  ['🕘', 'El que llega tarde', 'Llega cuando ya rompieron la piñata.'],
  ['👨‍👩‍👧‍👦', 'El que trae a 3 más', '“Traje a mis primos, no te molesta, ¿verdad?”'],
  ['🙋', 'El que no confirmó y sí llegó', 'Y llegó con hambre.'],
  ['👻', 'El que confirmó y no llegó', '“Se me complicó”, a las 10 de la noche.'],
  ['🥡', 'El de los tóperes', 'Se lleva tamales para toda la semana.'],
  ['🔊', 'El DJ que nadie pidió', 'Conecta su celular a la bocina y no lo suelta.'],
  ['🕯️', 'El que no se sabe la letanía', 'Canta el principio y lo demás lo tararea.'],
  ['🪅', 'El que no suelta la piñata', 'Tiene 30 años y sigue formado con los niños.'],
  ['🍹', 'El del ponche “con piquete”', '“Nomás uno”, dijo hace cuatro.'],
];

const P5 = [
  `<div class="slide light"><div class="frame"></div>
    <div style="position:absolute;top:96px;left:96px;right:96px;text-align:center">
      <div class="eyebrow">Temporada de posadas</div>
      <h1 class="serif" style="font-size:84px;line-height:1;margin-top:14px">Los tipos de invitados en <span style="color:var(--rose)">toda posada</span> <span class="emo" style="font-size:64px">🎄</span></h1>
    </div>
    <div style="position:absolute;top:340px;left:72px;right:72px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
      ${GUESTS5.map(([emo, t, d], i) => `<div class="card" style="position:relative;height:262px;padding:26px 22px 20px;text-align:center;box-shadow:0 16px 34px -16px rgba(42,26,43,.35)">
        <span style="position:absolute;top:16px;left:16px;width:44px;height:44px;border-radius:50%;background:var(--ink);color:var(--gold);font-weight:600;font-size:24px;display:flex;align-items:center;justify-content:center">${i + 1}</span>
        <div class="emo" style="font-size:62px;line-height:1">${emo}</div>
        <div class="serif" style="font-size:35px;line-height:1.02;margin-top:12px">${t}</div>
        <p style="font-size:20px;line-height:1.3;color:var(--muted);font-weight:500;margin-top:8px">${d}</p>
      </div>`).join('')}
    </div>
    <div style="position:absolute;left:96px;right:96px;bottom:84px;display:flex;align-items:center;justify-content:space-between">
      <div style="font-size:33px;font-weight:600">¿Cuál eres tú? <span style="color:var(--rose)">Comenta el número</span> <span class="emo">👇</span></div>
      <img src="${LOGO_LIGHT}" style="height:50px">
    </div>
  </div>`,
];

// ---------------------------------------------------------------- 13
const MINE13 = ['Mis papás', 'Sus papás', 'Hermanos y sus parejas', 'Abuelitos', 'Padrinos', 'Mejores amigos (8)', 'Amigos del trabajo (6)'];
const MOM13 = ['La comadre Chela y su esposo', 'Los del rancho (todos)', 'Doña Rosa, la de las tortillas', 'La vecina que te cargó de bebé', 'El compadre de tu padrino', 'Tu maestra de kínder', 'El primo de Monterrey + 4', 'Las del grupo de oración', 'Los del trabajo de tu papá', 'La familia de Puebla (completa)', 'El doctor de la familia', 'La señora del Zumba', 'Tus tías abuelas (las 9)', 'Los vecinos de la otra casa', 'El hijo de la comadre (y su novia)', 'Los de la boda de tu prima', '“Los que nos invitaron a la suya”'];

const P13 = [
  `<div class="slide light">
    <div style="position:absolute;top:70px;left:70px;width:450px">
      <div class="eyebrow" style="font-size:24px">Yo</div>
      <h2 class="serif" style="font-size:52px;line-height:1;margin-top:10px">armando la lista de invitados</h2>
    </div>
    <div style="position:absolute;top:70px;left:560px;width:450px">
      <div class="eyebrow" style="font-size:24px;color:var(--rose)">Mi mamá</div>
      <h2 class="serif" style="font-size:52px;line-height:1;margin-top:10px">armando la lista de invitados</h2>
    </div>
    <div style="position:absolute;left:540px;top:60px;bottom:60px;width:2px;background:rgba(223,163,63,.45)"></div>
    <div class="serif" style="position:absolute;left:540px;top:520px;transform:translate(-50%,-50%);width:86px;height:86px;border-radius:50%;background:var(--ink);color:var(--gold);display:flex;align-items:center;justify-content:center;font-size:44px;z-index:3">vs</div>

    <div class="card" style="position:absolute;top:290px;left:70px;width:430px;padding:30px 34px 34px;transform:rotate(-2deg)">
      <div class="script" style="font-size:54px;color:var(--rose);line-height:1">Boda íntima <span class="emo" style="font-size:36px">🤍</span></div>
      ${MINE13.map((t) => `<div style="display:flex;align-items:center;gap:14px;padding:15px 0;border-bottom:1px solid rgba(223,163,63,.3);font-size:26px;font-weight:500"><span style="color:var(--gold-deep);font-weight:700">✓</span>${t}</div>`).join('')}
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:22px">
        <span style="font-size:24px;font-weight:600;letter-spacing:.14em;color:var(--muted)">TOTAL</span>
        <span class="serif" style="font-size:66px;line-height:1;padding:4px 22px;border:3px solid var(--gold);border-radius:50%">40</span>
      </div>
    </div>
    <div class="emo" style="position:absolute;left:330px;top:1020px;font-size:96px;transform:rotate(-8deg)">😌</div>

    <div style="position:absolute;top:270px;left:580px;width:430px;bottom:0;background:#fff;padding:26px 30px 0;box-shadow:0 24px 50px -16px rgba(42,26,43,.35);transform:rotate(2deg);transform-origin:top center;
      -webkit-mask-image:linear-gradient(to bottom,#000 82%,transparent 100%)">
      <div style="text-align:center;font-size:22px;font-weight:600;letter-spacing:.2em;color:var(--muted);padding-bottom:14px;border-bottom:2px dashed rgba(42,26,43,.25)">INVITADOS · HOJA 1 DE 7</div>
      ${MOM13.map((t, i) => `<div style="display:flex;gap:12px;padding:9px 0;font-size:23px;font-weight:500;border-bottom:1px dashed rgba(42,26,43,.12)"><span style="color:var(--rose);font-weight:600;width:34px;flex:none">${i + 1}.</span>${t}</div>`).join('')}
    </div>
    <div style="position:absolute;right:40px;bottom:120px;background:var(--rose);color:#fff;padding:16px 26px;border-radius:18px;transform:rotate(-6deg);box-shadow:0 18px 30px -12px rgba(42,26,43,.5);z-index:4;text-align:center">
      <div style="font-size:20px;font-weight:600;letter-spacing:.16em">TOTAL</div>
      <div class="serif" style="font-size:62px;line-height:1">347</div>
      <div style="font-size:20px;font-weight:600">y contando… <span class="emo">😅</span></div>
    </div>
    <img src="${LOGO_LIGHT}" style="position:absolute;left:70px;bottom:56px;height:48px">
  </div>`,
];

// ---------------------------------------------------------------- 7
/** Rama de acebo: dos hojas y tres frutos. */
const holly = (size) => `<svg viewBox="-60 -34 120 60" style="width:${size}px;display:block;overflow:visible">
  <path d="M-4 0 C-14 -14 -30 -10 -38 -22 C-40 -14 -50 -12 -56 -8 C-48 -2 -50 6 -46 12 C-34 4 -18 10 -4 0Z" fill="#4f7a5a"/>
  <path d="M4 0 C14 -14 30 -10 38 -22 C40 -14 50 -12 56 -8 C48 -2 50 6 46 12 C34 4 18 10 4 0Z" fill="#3f6a4c"/>
  <path d="M-4 0 C-20 -4 -34 -6 -44 -8 M4 0 C20 -4 34 -6 44 -8" stroke="rgba(255,255,255,.35)" stroke-width="1.5" fill="none"/>
  <circle cx="-8" cy="4" r="8" fill="#b8324a"/><circle cx="8" cy="4" r="8" fill="#a82840"/><circle cx="0" cy="-8" r="8" fill="#c43a52"/>
  <circle cx="-10" cy="1" r="2.4" fill="rgba(255,255,255,.55)"/><circle cx="-2" cy="-11" r="2.4" fill="rgba(255,255,255,.55)"/></svg>`;

/** Fuegos artificiales: rayos dorados alrededor de un centro. */
const firework = (size, color = '#dfa33f', rays = 14) => `<svg viewBox="-50 -50 100 100" style="width:${size}px;display:block">
  ${Array.from({ length: rays }, (_, i) => {
    const a = (i * 2 * Math.PI) / rays, c = Math.cos(a), s = Math.sin(a);
    return `<line x1="${(c * 14).toFixed(1)}" y1="${(s * 14).toFixed(1)}" x2="${(c * 40).toFixed(1)}" y2="${(s * 40).toFixed(1)}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${(c * 46).toFixed(1)}" cy="${(s * 46).toFixed(1)}" r="2.6" fill="${color}"/>`;
  }).join('')}</svg>`;

/** Destellos dorados repartidos por el fondo (semilla fija para que salgan siempre igual). */
function sparkles(h, seed = 3, n = 26, avoid = [0, 0]) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => {
    const size = 14 + rnd() * 26;
    const x = rnd() * 1040, y = rnd() * (h - 40);
    if (y > avoid[0] && y < avoid[1] && x > 180 && x < 900) {
      return '';
    }
    return `<span style="position:absolute;left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;font-size:${size.toFixed(0)}px;color:var(--gold);opacity:${(0.25 + rnd() * 0.55).toFixed(2)}">✦</span>`;
  }).join('');
}

/** La fecha como en las invitaciones: día de la semana | número | mes y año. */
const dateBlock = (weekday, day, month, ink) => `<div style="display:flex;align-items:center;justify-content:center;gap:30px;margin-top:34px">
  <span style="font-size:24px;letter-spacing:.24em;font-weight:600;padding:12px 0;border-top:2px solid var(--gold);border-bottom:2px solid var(--gold);width:190px;text-align:center">${weekday}</span>
  <span class="serif" style="font-size:118px;line-height:.9;color:${ink};font-variant-numeric:lining-nums">${day}</span>
  <span style="font-size:24px;letter-spacing:.24em;font-weight:600;padding:12px 0;border-top:2px solid var(--gold);border-bottom:2px solid var(--gold);width:190px;text-align:center">${month}</span>
</div>`;

const detail7 = (emo, label, text) => `<div style="display:flex;gap:22px;align-items:flex-start;padding:20px 0;border-top:1px solid rgba(223,163,63,.35);text-align:left">
  <span class="emo" style="font-size:38px;line-height:1.1">${emo}</span>
  <div><div style="font-size:20px;letter-spacing:.2em;font-weight:600;color:var(--gold-deep)">${label}</div>
  <div style="font-size:30px;font-weight:500;line-height:1.3;margin-top:6px">${text}</div></div></div>`;

/** La tarjeta de felicitación: el fondo, la tarjeta de invitación y el logo. Se ajusta a 1350 o 1920 de alto. */
function greeting7(h, { dark, card }) {
  const tall = h > 1500;
  return `<div class="slide dark" style="${dark}">
    ${sparkles(h, tall ? 5 : 3, tall ? 34 : 26, tall ? [1380, 1600] : [1140, 1260])}
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${tall ? 80 : 44}px;padding:${tall ? '120px 0 150px' : '60px 0 70px'}">
      ${card}
      <div style="display:flex;flex-direction:column;align-items:center;gap:${tall ? 22 : 14}px">
        <img src="${LOGO_DARK}" style="height:${tall ? 74 : 58}px">
        ${tall ? '<div style="font-size:26px;color:var(--gold-pale);font-weight:500;letter-spacing:.08em">Invitaciones digitales para cada celebración</div>' : ''}
      </div>
    </div>
  </div>`;
}

const christmasCard = `<div style="position:relative;width:860px;padding:64px 70px 40px;background:var(--ivory);color:var(--ink);border-radius:10px;text-align:center;box-shadow:0 40px 80px -20px rgba(0,0,0,.6)">
  <div style="position:absolute;inset:18px;border:2px solid var(--gold);border-radius:4px;pointer-events:none"></div>
  <div style="position:absolute;inset:28px;border:1px solid rgba(223,163,63,.5);border-radius:2px;pointer-events:none"></div>
  <div style="display:flex;justify-content:center">${holly(170)}</div>
  <div class="eyebrow" style="margin-top:26px;font-size:22px">Con todo nuestro cariño</div>
  <p style="font-size:30px;font-weight:500;color:var(--muted);margin-top:16px">El equipo de Convite te invita a celebrar</p>
  <div class="script" style="font-size:132px;line-height:1.15;color:var(--plum);margin-top:6px;white-space:nowrap">Feliz Navidad</div>
  ${dateBlock('JUEVES', '24', 'DIC · 2026', 'var(--rose)')}
  <div style="margin-top:38px">
    ${detail7('📍', 'LUGAR', 'Donde estén los tuyos')}
    ${detail7('🧣', 'VESTIMENTA', 'Suéter navideño opcional, abrazo obligatorio')}
    ${detail7('💌', 'CONFIRMACIÓN', 'No hace falta: tu lugar en la mesa ya está apartado')}
  </div>
</div>`;

const newYearCard = `<div style="position:relative;width:860px;padding:60px 70px 40px;background:linear-gradient(180deg,#2a1a2b 0%,#1d121e 100%);color:var(--ivory);border-radius:10px;text-align:center;box-shadow:0 40px 80px -20px rgba(0,0,0,.7),0 0 0 1px rgba(223,163,63,.4)">
  <div style="position:absolute;inset:18px;border:2px solid var(--gold);border-radius:4px;pointer-events:none"></div>
  <div style="position:absolute;inset:28px;border:1px solid rgba(223,163,63,.45);border-radius:2px;pointer-events:none"></div>
  <div style="position:absolute;left:60px;top:50px;opacity:.9">${firework(120)}</div>
  <div style="position:absolute;right:66px;top:120px;opacity:.75">${firework(90, '#f7e9cc', 12)}</div>
  <div class="eyebrow" style="margin-top:30px;font-size:22px">Te invitamos a recibir el</div>
  <div class="serif" style="font-size:210px;line-height:.9;color:var(--gold);margin-top:10px;font-variant-numeric:lining-nums">2027</div>
  <div class="script" style="font-size:96px;line-height:1;color:var(--ivory);margin-top:4px">Feliz Año Nuevo</div>
  ${dateBlock('JUEVES', '31', 'DIC · 2026', 'var(--ivory)')}
  <div style="margin-top:38px;--gold-deep:#dfa33f">
    ${detail7('🍇', '11:59 P. M.', 'Las 12 uvas, un deseo por cada una')}
    ${detail7('🥂', '12:00 A. M.', 'Abrazos para todos')}
    ${detail7('✨', 'VESTIMENTA', 'Algo rojo para el amor o amarillo para la abundancia')}
  </div>
</div>`;

const XMAS_BG = 'background:radial-gradient(110% 70% at 50% 25%, #5a3a5c 0%, var(--plum) 40%, var(--ink) 100%)';
const NY_BG = 'background:radial-gradient(100% 60% at 50% 20%, #4a2c4c 0%, #2a1a2b 55%, #140b14 100%)';
const P7 = [greeting7(1350, { dark: XMAS_BG, card: christmasCard }), greeting7(1350, { dark: NY_BG, card: newYearCard })];
const P7_STORY = [greeting7(1920, { dark: XMAS_BG, card: christmasCard }), greeting7(1920, { dark: NY_BG, card: newYearCard })];

// ---------------------------------------------------------------- 6
/** Un propósito: qué se promete, su dibujo y, abajo, cómo fue 2026 contra cómo será 2027. */
function resolution6(n, title, before, after, visual, scale = 1) {
  const row = (year, ok, text) => `<div style="display:flex;gap:20px;align-items:flex-start;padding:22px 0;${ok ? 'border-top:1px solid rgba(223,163,63,.35)' : ''}">
      <span style="flex:none;width:112px;height:50px;border-radius:99px;background:${ok ? '#2f8f5b' : '#f3dbe4'};color:${ok ? '#fff' : 'var(--rose)'};display:inline-flex;align-items:center;justify-content:center;font-size:27px;font-weight:600">${year}</span>
      <p style="font-size:31px;line-height:1.32;font-weight:500;padding-top:4px;${ok ? '' : 'color:var(--muted)'}">${text}</p></div>`;
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${n + 1} / 8</div>
    <div style="position:absolute;top:116px;left:96px;right:96px">
      <div style="display:flex;align-items:center;gap:24px">
        <span class="badge">${n}</span>
        <div class="eyebrow">En 2027 prometo</div>
      </div>
      <h2 class="serif" style="font-size:88px;line-height:1;margin-top:28px;text-wrap:balance">${title}</h2>
    </div>
    <div style="position:absolute;top:460px;left:96px;right:96px;height:520px;display:flex;align-items:center;justify-content:center"><div style="transform:scale(${scale})">${visual}</div></div>
    <div class="card" style="position:absolute;left:96px;right:96px;bottom:96px;padding:12px 36px">${row('2026', false, before)}${row('2027', true, after)}</div>
  </div>`;
}

/** Fondo de chat para los dibujos de esta publicación. */
const chatBox6 = (body, width = 700) => `<div style="position:relative;width:${width}px;padding:28px;border-radius:30px;background:#efe6da;display:flex;flex-direction:column;gap:14px">${body}</div>`;
const guest6 = (name, status, color, bg) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:20px 0;border-bottom:1px solid rgba(223,163,63,.3);font-size:33px;font-weight:500"><span>${name}</span>
  <span style="font-size:25px;font-weight:600;padding:9px 22px;border-radius:99px;background:${bg};color:${color}">${status}</span></div>`;

/** Hoja de calendario: el mes, el día y una nota debajo. */
const sheet6 = (month, day, note, dark = false) => `<div style="width:290px;border-radius:24px;overflow:hidden;background:#fff;text-align:center;box-shadow:0 24px 50px -16px rgba(42,26,43,.4)">
  <div style="background:${dark ? 'var(--ink)' : 'var(--rose)'};color:#fff;font-size:25px;letter-spacing:.2em;font-weight:600;padding:16px 0">${month}</div>
  <div class="serif" style="font-size:150px;line-height:1.05;font-variant-numeric:lining-nums">${day}</div>
  <div style="font-size:26px;font-weight:600;color:var(--muted);padding:0 14px 24px;line-height:1.25">${note}</div></div>`;

const RESOLUTIONS6 = [
  ['No perseguir a nadie para que confirme', '“¿Sí vienen?”, versión 14, un martes a las 11 de la noche.', 'La fecha límite va en la invitación. Quien quiere ir, contesta.',
    chatBox6(`
      ${chat2('¿Sí vienen el sábado? <span class="emo">😊</span>', { mine: true, time: 'Lun 9:02' })}
      ${chat2('Hola, ¿pudieron ver mi mensaje?', { mine: true, time: 'Mié 13:40' })}
      ${chat2('¿¿Entonces sí?? <span class="emo">🥲</span>', { mine: true, time: 'Vie 23:07' })}
      <div style="text-align:right;font-size:24px;font-weight:600;color:#34a7e0">Visto <span class="emo">👀</span></div>`)],
  ['Confirmar a tiempo en las fiestas de otros', 'Yo también dejé en visto a mi prima. Lo acepto.', 'Contesto el mismo día, aunque sea para decir que no puedo.',
    `<div style="position:relative"><div class="card" style="width:700px;padding:18px 40px 24px">
      ${guest6('Boda de mi prima', 'Sí voy ✓', '#fff', '#2f8f5b')}
      ${guest6('XV de Sofi', 'Sí voy ✓', '#fff', '#2f8f5b')}
      ${guest6('Bautizo de Leo', 'No puedo', 'var(--rose)', '#f3dbe4')}
      ${guest6('Carne asada del jefe', 'Ups… sin contestar', '#8a5a12', 'var(--gold-pale)')}
    </div><div class="emo" style="position:absolute;right:-70px;top:-104px;font-size:120px;transform:rotate(12deg)">🙋</div></div>`],
  ['Cerrar la lista… y no volver a abrirla', 'Eran 80. Llegó “uno más” 34 veces.', 'Si no está en la lista, la respuesta es “qué pena, ya cerramos”.',
    `<div style="position:relative"><div class="card" style="width:560px;padding:22px 44px 30px">
      <div style="font-size:23px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600;padding:12px 0">LISTA DE INVITADOS</div>
      ${['Familia', 'Amigos de siempre', 'Los del trabajo'].map((t) => listRow(t, { checked: true })).join('')}
      <div style="font-size:33px;font-weight:500;color:var(--rose);padding-top:22px;text-decoration:line-through">+ el vecino del primo</div>
    </div><div class="emo" style="position:absolute;right:-90px;bottom:-30px;font-size:190px;transform:rotate(8deg)">🔒</div></div>`],
  ['Mandar la invitación con tiempo', '“Es el sábado, ¿no te dije?”', 'Invitación semanas antes, para que nadie tenga ya otro plan.',
    `<div style="display:flex;align-items:center;gap:34px">
      <div style="transform:rotate(-4deg)">${sheet6('MAYO', '8', 'La invitación <span class="emo">💌</span>')}</div>
      <div style="text-align:center;font-size:30px;font-weight:600;color:var(--gold-deep);line-height:1.3">6 semanas<div style="font-size:70px;line-height:1">→</div></div>
      <div style="transform:rotate(4deg)">${sheet6('JUNIO', '19', 'La fiesta <span class="emo">🎉</span>', true)}</div>
    </div>`],
  ['No contestar 40 veces “¿a qué hora es?”', 'Lo respondí hasta en sueños. Y arriba estaba la foto con la hora.', 'Hora, lugar y mapa en un solo mensaje. Fijado.',
    chatBox6(`
      ${chat2('¿A qué hora es?', { who: ['Tío Juan', '#2f7fb8'], time: '10:15' })}
      ${chat2('Oye, ¿a qué hora era?', { who: ['Beto', '#b97a1f'], time: '10:16' })}
      ${chat2('¿Alguien sabe la hora? <span class="emo">🤔</span>', { who: ['Tía Lupita', '#b84c74'], time: '10:18' })}
      <div class="pill" style="position:absolute;right:-50px;top:-34px;background:var(--rose);color:#fff;transform:rotate(8deg);font-size:32px">+37 iguales</div>`)],
  ['Sentarme a cenar en mi propia fiesta', 'Probé el pastel… el lunes, del refri.', 'Ceno caliente, bailo tres canciones y salgo en las fotos.',
    `<div style="position:relative;width:640px;height:440px;display:flex;align-items:center;justify-content:center">
      <div class="emo" style="font-size:300px;line-height:1">🍽️</div>
      <div class="card" style="position:absolute;left:-20px;top:6px;padding:20px 32px;transform:rotate(-6deg);font-size:32px;font-weight:600">Reservado para mí</div>
      <div class="emo" style="position:absolute;right:10px;top:10px;font-size:130px;transform:rotate(10deg)">💃</div>
      <div class="emo" style="position:absolute;right:30px;bottom:0;font-size:120px;transform:rotate(-8deg)">🍰</div>
      <div class="emo" style="position:absolute;left:30px;bottom:0;font-size:110px;transform:rotate(8deg)">📸</div>
    </div>`],
];

const P6 = [
  `<div class="slide dark" style="${NY_BG}"><div class="frame"></div>
    <div style="position:absolute;right:90px;top:90px;opacity:.9">${firework(200)}</div>
    <div style="position:absolute;right:330px;top:96px;opacity:.6">${firework(90, '#f7e9cc', 12)}</div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Año Nuevo 2027</div>
      <h1 class="serif" style="font-size:122px;line-height:.95;margin-top:150px;text-wrap:balance"><span style="color:var(--gold)">Propósitos</span> de quien organiza las fiestas</h1>
      <p style="font-size:38px;font-weight:500;margin-top:30px;color:var(--gold-pale)">Este año sí los cumplo. <span class="emo">🤞</span></p>
    </div>
    <div class="card" style="position:absolute;left:110px;top:840px;width:590px;padding:16px 40px 24px;transform:rotate(-4deg);color:var(--ink)">
      ${listRow('Bajar 5 kilos', { checked: false }).replace('flex:1', 'flex:1;text-decoration:line-through;color:var(--muted)')}
      ${listRow('No perseguir a nadie', { checked: true })}
      ${listRow('Cenar en mi propia fiesta', { checked: true })}
    </div>
    <div class="emo" style="position:absolute;right:120px;top:850px;font-size:170px;transform:rotate(10deg)">🥂</div>
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Desliza →</div>
  </div>`,
  ...RESOLUTIONS6.map(([title, before, after, visual, scale], i) => resolution6(i + 1, title, before, after, visual, scale)),
  `<div class="slide dark" style="${NY_BG}"><div class="frame"></div>
    <div style="position:absolute;top:150px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y tú…</div>
      <h2 class="serif" style="font-size:96px;line-height:1;margin-top:20px">¿cuál vas a cumplir?</h2>
      <p style="font-size:38px;font-weight:500;color:var(--gold-pale);margin-top:22px">¿Y cuál no llega ni a febrero? <span class="emo">😅</span></p>
    </div>
    <div style="position:absolute;top:530px;left:130px;right:130px">
      ${['No perseguir a nadie', 'Confirmar a tiempo', 'Cerrar la lista', 'Invitar con tiempo', 'No repetir la hora', 'Cenar en mi fiesta'].map((t, i) => `<div style="display:flex;align-items:center;gap:26px;padding:13px 0;${i ? 'border-top:1px solid rgba(223,163,63,.28)' : ''};font-size:36px;font-weight:500">
        <span style="flex:none;width:56px;height:56px;border-radius:50%;border:2px solid var(--gold);color:var(--gold);display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:30px">${i + 1}</span>${t}</div>`).join('')}
    </div>
    <div style="position:absolute;bottom:220px;left:96px;right:96px;text-align:center;font-size:36px;font-weight:500">Comenta el número <span class="emo">👇</span></div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:96px;height:90px">
  </div>`,
];

// ---------------------------------------------------------------- 15
/** Una regla: qué no hacer, por qué y qué hacer mejor, con su dibujo al centro. */
function rule15(n, title, why, better, visual, scale = 1.3) {
  const visualTop = title.length > 26 ? 600 : 520;
  return `<div class="slide light"><div class="frame"></div>
    <div class="count">${n + 1} / 9</div>
    <div style="position:absolute;top:116px;left:96px;right:96px">
      <div style="display:flex;align-items:center;gap:24px">
        <span class="badge" style="background:var(--rose);color:#fff">${n}</span>
        <div class="eyebrow" style="color:var(--rose)">Nunca</div>
      </div>
      <h2 class="serif" style="font-size:84px;line-height:1;margin-top:28px">${title}</h2>
      <p style="font-size:31px;line-height:1.36;color:var(--muted);font-weight:500;margin-top:20px">${why}</p>
    </div>
    <div style="position:absolute;top:${visualTop}px;left:96px;right:96px;height:${1030 - visualTop}px;display:flex;align-items:center;justify-content:center"><div style="transform:scale(${scale})">${visual}</div></div>
    <div class="card" style="position:absolute;left:96px;right:96px;bottom:96px;padding:30px 36px;display:flex;gap:22px;align-items:flex-start;border-left:10px solid #2f8f5b">
      <span style="flex:none;width:50px;height:50px;border-radius:50%;background:#2f8f5b;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:28px;font-weight:700">✓</span>
      <p style="font-size:31px;line-height:1.34;font-weight:500"><b>Mejor:</b> ${better}</p>
    </div>
  </div>`;
}

/** Tache rosa sobre cualquier dibujo. */
const cross = (style = '') => `<div style="position:absolute;width:110px;height:110px;border-radius:50%;background:var(--rose);color:#fff;display:flex;align-items:center;justify-content:center;font-size:62px;font-weight:700;box-shadow:0 14px 28px -10px rgba(184,76,116,.7);${style}">✕</div>`;

const RULES15 = [
  ['Llevar a alguien sin avisar', 'Si la invitación dice 2 lugares, son 2. Cada lugar extra es un platillo, una silla y una cuenta que alguien ya hizo.',
    'pregunta antes si puedes llevar a alguien y, si te dicen que no, no insistas.',
    `<div style="position:relative">
      <div class="card" style="width:560px;padding:40px 44px;text-align:center;transform:rotate(-3deg);background:var(--ivory);border:2px solid rgba(223,163,63,.55)">
        <div style="font-size:22px;letter-spacing:.24em;color:var(--gold-deep);font-weight:600">PASE DE ENTRADA</div>
        <div class="script" style="font-size:70px;line-height:1.1;margin-top:8px">Familia Pérez</div>
        <div style="font-size:30px;font-weight:600;margin-top:10px">2 lugares <span class="emo">👫</span></div>
      </div>
      <div class="pill" style="position:absolute;right:-90px;top:-36px;background:#fff;box-shadow:0 14px 30px -10px rgba(42,26,43,.4);transform:rotate(8deg);font-size:34px">+3 <span class="emo">😬</span></div>
      ${cross('right:-40px;bottom:-40px')}
    </div>`],
  ['Dejar la confirmación en visto', 'Los anfitriones cierran la lista con el salón y pagan por persona. Tu “ahorita le contesto” les cuesta.',
    'contesta antes de la fecha límite, aunque sea para decir que no puedes ir.',
    `<div style="position:relative;width:640px;padding:30px;border-radius:30px;background:#efe6da">
      ${chat2('¿Nos confirmas antes del viernes? <span class="emo">💛</span>', { mine: true, time: 'Lun 9:02' })}
      <div style="text-align:right;font-size:22px;font-weight:600;color:#34a7e0;margin-top:8px">Visto <span class="emo">👀</span></div>
      ${chip2('5 días después')}
      <div style="text-align:center;font-size:30px;color:var(--muted);font-weight:500;margin-top:12px">…</div>
      ${cross('right:-50px;top:-50px')}
    </div>`],
  ['Confirmar y no llegar', 'Tu silla, tu platillo y tu recuerdo se quedan esperándote toda la noche.',
    'si algo cambia, avisa en cuanto lo sepas, aunque sea el mismo día.',
    `<div style="position:relative;display:flex;flex-direction:column;align-items:center">
      <div class="card" style="padding:16px 30px;font-size:26px;font-weight:600;transform:rotate(-4deg);margin-bottom:-14px;z-index:2">Mesa 4 · Fam. Ramírez</div>
      <div class="emo" style="font-size:230px;line-height:1;filter:saturate(.9)">🪑</div>
      <div class="emo" style="position:absolute;right:-110px;top:20px;font-size:110px;opacity:.85">👻</div>
    </div>`],
  ['Llegar tarde a la ceremonia', 'La entrada, los votos y el brindis pasan una sola vez. No se repiten porque apenas llegaste.',
    'llega 15 minutos antes y, si vas tarde, entra sin hacer ruido.',
    `<div style="position:relative;display:flex;gap:40px;align-items:center">
      <div class="card" style="padding:30px 40px;text-align:center">
        <div style="font-size:22px;letter-spacing:.2em;color:var(--gold-deep);font-weight:600">CEREMONIA</div>
        <div class="serif" style="font-size:96px;line-height:1;margin-top:8px;font-variant-numeric:lining-nums">6:00</div>
        <div style="font-size:24px;color:var(--muted);font-weight:600">P. M.</div>
      </div>
      <div style="font-size:60px;color:var(--gold-deep)">→</div>
      <div class="card" style="position:relative;padding:30px 40px;text-align:center;background:#f3dbe4">
        <div style="font-size:22px;letter-spacing:.2em;color:var(--rose);font-weight:600">TÚ LLEGAS</div>
        <div class="serif" style="font-size:96px;line-height:1;margin-top:8px;color:var(--rose);font-variant-numeric:lining-nums">6:47</div>
        <div style="font-size:24px;color:var(--rose);font-weight:600">P. M. <span class="emo">🏃</span></div>
      </div>
    </div>`],
  ['Ir de blanco a una boda', 'El blanco es de la novia, y en unos XV el color del vestido es de la quinceañera. No compitas en sus fotos.',
    'revisa el código de vestimenta de la invitación y, si tienes duda, pregunta.',
    `<div style="position:relative;display:flex;gap:44px;align-items:flex-end">
      ${[['#ffffff', true], ['#4a2c4c', false], ['#5aa58f', false], ['#dfa33f', false]].map(([c, no]) => `<div style="position:relative;text-align:center">
        <div style="width:150px;height:210px;border-radius:70px 70px 20px 20px;background:${c};box-shadow:0 0 0 4px #fff,0 18px 34px -12px rgba(42,26,43,.45)"></div>
        ${no ? cross('left:20px;top:50px') : ''}</div>`).join('')}
    </div>`, 1.15],
  ['Vivir la ceremonia detrás del celular', 'Los festejados contrataron fotógrafo. Ellos quieren ver caras, no 80 pantallas.',
    'guarda el celular en los momentos importantes y no subas fotos antes que los festejados.',
    `<div style="position:relative;display:flex;align-items:flex-end;gap:10px">
      ${[0, 1, 2, 3, 4].map((i) => `<div class="emo" style="font-size:120px;line-height:1;transform:rotate(${(i - 2) * 6}deg) translateY(${Math.abs(i - 2) * 22}px)">📱</div>`).join('')}
      ${cross('right:-30px;top:-60px')}
    </div>`, 1.15],
  ['Llevarte el centro de mesa', 'Muchas veces es rentado o ya tiene dueño: los festejados lo regalan a quien ellos eligen.',
    'pregunta antes de llevártelo. Si te lo regalan, ¡disfrútalo!',
    `<div style="position:relative;display:flex;align-items:center;gap:30px">
      <div class="emo" style="font-size:210px;line-height:1">💐</div>
      <div class="emo" style="font-size:150px;line-height:1;transform:rotate(-8deg)">🏃</div>
      ${cross('left:120px;top:-30px')}
    </div>`],
];

const P15 = [
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:120px;left:96px;right:96px">
      <div class="eyebrow">Etiqueta del invitado</div>
      <h1 class="serif" style="font-size:118px;line-height:.95;margin-top:30px">Lo que <span style="color:var(--gold)">nunca</span> debes hacer en una fiesta</h1>
      <p style="font-size:36px;font-weight:500;margin-top:28px;color:var(--gold-pale)">Bodas · XV años · Bautizos · Cumpleaños</p>
    </div>
    <div class="card" style="position:absolute;left:110px;top:760px;width:560px;padding:20px 36px 26px;transform:rotate(-4deg);color:var(--ink)">
      ${['Llevar a alguien sin avisar', 'Dejar la confirmación en visto', 'Llegar tarde a la ceremonia'].map((t, i) => `<div style="display:flex;align-items:center;gap:18px;padding:16px 0;font-size:29px;font-weight:600;${i < 2 ? 'border-bottom:1px solid rgba(223,163,63,.3)' : ''}">
        <span style="flex:none;width:44px;height:44px;border-radius:50%;background:#f3dbe4;color:var(--rose);display:inline-flex;align-items:center;justify-content:center;font-size:24px;font-weight:700">✕</span>${t}</div>`).join('')}
    </div>
    <div class="emo" style="position:absolute;right:120px;top:740px;font-size:170px;transform:rotate(10deg)">🙅</div>
    <div class="pill" style="position:absolute;right:96px;bottom:96px;background:var(--gold);color:var(--ink)">Desliza →</div>
  </div>`,
  ...RULES15.map(([title, why, better, visual, scale], i) => rule15(i + 1, title, why, better, visual, scale)),
  `<div class="slide dark"><div class="frame"></div>
    <div style="position:absolute;top:170px;left:96px;right:96px;text-align:center">
      <div class="script" style="font-size:96px;color:var(--gold);line-height:1">y tú…</div>
      <h2 class="serif" style="font-size:100px;line-height:1;margin-top:20px">¿cuál has visto más?</h2>
    </div>
    <div style="position:absolute;top:560px;left:0;right:0;display:flex;justify-content:center;gap:20px">
      ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<span class="badge" style="background:transparent;border:3px solid var(--gold);width:96px;height:96px;font-size:46px">${n}</span>`).join('')}
    </div>
    <div style="position:absolute;top:760px;left:96px;right:96px;text-align:center;font-size:40px;line-height:1.4;font-weight:500">
      Comenta el número <span class="emo">👇</span><br><span style="color:var(--gold)">Y mándasela a quien la necesita…</span><br>sin decir nada <span class="emo">🤭</span>
    </div>
    <img class="logo" src="${LOGO_DARK}" style="left:50%;transform:translateX(-50%);bottom:110px;height:110px">
  </div>`,
];

// ---------------------------------------------------------------- render
const SETS = {
  1: { w: 1080, h: 1350, slides: P1, dir: '01-carrusel-checklist-posada' },
  2: { w: 1080, h: 1350, slides: P2, dir: '02-meme-grupo-familiar' },
  3: { w: 1080, h: 1350, slides: P3, dir: '03-carrusel-quien-lleva-que' },
  5: { w: 1080, h: 1350, slides: P5, dir: '05-imagen-tipos-de-invitados' },
  6: { w: 1080, h: 1350, slides: P6, dir: '06-carrusel-propositos' },
  7: { w: 1080, h: 1350, slides: P7, dir: '07-imagen-felicitaciones' },
  '7-historia': { w: 1080, h: 1920, slides: P7_STORY, dir: '07-imagen-felicitaciones/historia' },
  9: { w: 1080, h: 1350, slides: P9, dir: '09-carrusel-cuando-enviar' },
  10: { w: 1080, h: 1350, slides: P10, dir: '10-carrusel-pedir-confirmacion' },
  12: { w: 1080, h: 1920, slides: P12, dir: '12-historias-encuesta' },
  13: { w: 1080, h: 1350, slides: P13, dir: '13-meme-lista-de-invitados' },
  14: { w: 1080, h: 1350, slides: P14, dir: '14-carrusel-tematicas-xv' },
  15: { w: 1080, h: 1350, slides: P15, dir: '15-carrusel-etiqueta-del-invitado' },
  16: { w: 1080, h: 1350, slides: P16, dir: '16-carrusel-digital-vs-papel' },
  19: { w: 1080, h: 1350, slides: P19, dir: '19-carrusel-plantillas' },
  20: { w: 1080, h: 1920, slides: P20, dir: '20-historias-preguntas' },
  semblanza: { w: 1080, h: 1350, slides: PSEMBLANZA, dir: 'video-semblanza' },
  comentario: { w: 1080, h: 1080, slides: PCOMENTARIO, dir: 'comentario-grupos' },
};
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SETS);
const browser = await chromium.launch({ channel: 'chrome' });
for (const key of wanted) {
  const { w, h, slides, dir } = SETS[key];
  const out = join(HERE, dir);
  mkdirSync(join(HERE, '.html'), { recursive: true });
  mkdirSync(out, { recursive: true });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const [i, body] of slides.entries()) {
    const file = join(HERE, '.html', `${key}-${i + 1}.html`);
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>:root{--w:${w}px;--h:${h}px}${CSS}</style>${body}`);
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, `${String(i + 1).padStart(2, '0')}.png`) });
  }
  await page.close();
  console.log(key, slides.length, out);
}
await browser.close();
