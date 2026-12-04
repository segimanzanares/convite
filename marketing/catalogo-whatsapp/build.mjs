// Catálogo de WhatsApp Business: una imagen cuadrada (1080 × 1080) por producto, más catalogo.csv y catalogo.md
// con el nombre, precio, descripción, enlace y código de cada uno, para darlos de alta en la app.
//   node catalogo-whatsapp/build.mjs                  -> todo
//   node catalogo-whatsapp/build.mjs premium galeria  -> solo esas imágenes (por código, sin el prefijo)
//   node catalogo-whatsapp/build.mjs --capturar [url] -> antes, captura la tarjeta y un pase del demo boda-clasica
//                                                        (url del sitio local, http://localhost:8000 por omisión)
// Usa las capturas de video/shots y las fuentes y logos de video/assets. Los precios son los de los planes activos:
// si cambian en el panel, cámbialos aquí.
import { chromium } from '../video/node_modules/playwright-core/index.mjs';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const VIDEO = join(HERE, '..', 'video');
const SITE = 'https://convite.mx';
const shot = (name) => pathToFileURL(join(VIDEO, 'shots', `${name}.png`)).href;
const asset = (name) => pathToFileURL(join(VIDEO, 'assets', name)).href;
const capture = (name) => pathToFileURL(join(HERE, 'capturas', `${name}.png`)).href;
const demoPhoto = (path) => pathToFileURL(join(HERE, '..', '..', 'public', 'invitations', path)).href;
const LOGO_DARK = asset('logo-negativo.png');
const LOGO_LIGHT = asset('logo-horizontal.png');

/** Enlace con UTM, para medir en Analytics las visitas que llegan del catálogo. */
function link(path, code) {
  const [base, hash] = path.split('#');
  const sep = base.includes('?') ? '&' : '?';
  return `${SITE}${base}${sep}utm_source=whatsapp&utm_medium=catalogo&utm_campaign=${code}${hash ? `#${hash}` : ''}`;
}

const CSS = `
@font-face { font-family: Geist; font-weight: 400; src: url(${asset('fonts/geist-400-normal.woff2')}); }
@font-face { font-family: Geist; font-weight: 500; src: url(${asset('fonts/geist-500-normal.woff2')}); }
@font-face { font-family: Geist; font-weight: 600; src: url(${asset('fonts/geist-600-normal.woff2')}); }
@font-face { font-family: Cormorant; font-weight: 600; src: url(${asset('fonts/cormorant-garamond-600-normal.woff2')}); }
@font-face { font-family: GreatVibes; src: url(${asset('fonts/great-vibes-400-normal.woff2')}); }
:root { --ink:#2a1a2b; --plum:#4a2c4c; --ivory:#fffdf9; --cream:#f8f1e6; --gold:#dfa33f; --gold-pale:#f7e9cc; --gold-deep:#b97a1f; --rose:#b84c74; --muted:#6d5a6e; }
* { box-sizing:border-box; margin:0; padding:0; }
html, body { width:1080px; height:1080px; overflow:hidden; }
body { font-family:Geist,'Noto Color Emoji',sans-serif; color:var(--ink); background:var(--ivory); -webkit-font-smoothing:antialiased; }
.emo { font-family:'Noto Color Emoji'; }
.slide { position:relative; width:1080px; height:1080px; overflow:hidden; }
.light { background: radial-gradient(90% 60% at 80% 10%, #fff 0%, var(--ivory) 45%, var(--cream) 100%); }
.dark { background: radial-gradient(110% 70% at 70% 25%, #5a3a5c 0%, var(--plum) 35%, var(--ink) 100%); color:var(--ivory); }
.frame { position:absolute; inset:26px; border:2px solid rgba(223,163,63,.55); border-radius:26px; pointer-events:none; z-index:20; }
.frame::after { content:''; position:absolute; inset:9px; border:1px solid rgba(223,163,63,.28); border-radius:18px; }
.serif { font-family:Cormorant,serif; font-weight:600; letter-spacing:-.01em; }
.script { font-family:GreatVibes,cursive; font-weight:400; }
.eyebrow { font-size:22px; font-weight:600; letter-spacing:.2em; text-transform:uppercase; color:var(--gold-deep); }
.dark .eyebrow { color:var(--gold); }
.text { position:absolute; left:84px; top:60px; bottom:150px; width:450px; z-index:5; display:flex; flex-direction:column; justify-content:center; }
.lead { font-size:29px; line-height:1.38; font-weight:500; margin-top:18px; color:var(--muted); }
.dark .lead { color:var(--gold-pale); }
.checks { display:flex; flex-direction:column; gap:12px; margin-top:28px; }
.check { display:flex; align-items:center; gap:16px; font-size:28px; font-weight:500; }
.check .emo { font-size:32px; width:38px; text-align:center; }
.foot { position:absolute; left:84px; bottom:76px; z-index:5; }
.foot img { height:50px; display:block; }
.visual { position:absolute; left:540px; right:0; top:0; bottom:0; }

.phone { position:absolute; width:var(--pw); aspect-ratio:390/844; border-radius:calc(var(--pw) * .14); background:#1b1119; padding:calc(var(--pw) * .035);
  box-shadow: 0 40px 80px -20px rgba(42,26,43,.5), 0 12px 30px rgba(42,26,43,.25), inset 0 0 0 2px #3b2a3a; }
.phone img.scr { width:100%; height:100%; object-fit:cover; border-radius:calc(var(--pw) * .11); display:block; }
.phone::before { content:''; position:absolute; top:calc(var(--pw) * .055); left:50%; transform:translateX(-50%); width:28%; height:calc(var(--pw) * .06); background:#1b1119; border-radius:99px; z-index:2; }
.card { position:absolute; background:#fff; color:var(--ink); border-radius:22px; box-shadow:0 24px 50px -16px rgba(42,26,43,.45); z-index:6; }
.chip { position:absolute; display:flex; align-items:center; gap:14px; padding:18px 26px; font-size:25px; font-weight:600; background:#fff; color:var(--ink); border-radius:20px; box-shadow:0 24px 50px -16px rgba(42,26,43,.45); z-index:6; white-space:nowrap; }
.chip .emo { font-size:34px; }
.crop { background-repeat:no-repeat; }
`;

const phone = (name, style, pw = 300, pos = 'top') =>
  `<div class="phone" style="--pw:${pw}px;${style}"><img class="scr" src="${shot(name)}" style="object-position:${pos}"></div>`;

/** Recorte de una captura: x0..x1, y0..y1 en fracción de la imagen (390 × 844 pt). */
function crop(name, [x0, x1], [y0, y1], style = '') {
  const w = x1 - x0, h = y1 - y0;
  return `<div class="crop" style="aspect-ratio:${(w * 390) / (h * 844)};background-image:url(${shot(name)});background-size:${100 / w}% ${100 / h}%;background-position:${(x0 / (1 - w || 1)) * 100}% ${(y0 / (1 - h || 1)) * 100}%;${style}"></div>`;
}

const chip = (emo, label, style) => `<div class="chip" style="${style}"><span class="emo">${emo}</span>${label}</div>`;

function qr(seed = 7) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const N = 25, finder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  let cells = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > 0.5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const eye = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" fill="#2a1a2b" shape-rendering="crispEdges" style="width:100%;display:block;background:#fff">${cells}${eye(0, 0)}${eye(N - 7, 0)}${eye(0, N - 7)}</svg>`;
}

/** Lámina: texto a la izquierda, ilustración a la derecha. */
function slide({ tone, eyebrow, title, lead, checks, visual }) {
  return `<div class="slide ${tone}"><div class="frame"></div>
    <div class="text">
      <div class="eyebrow">${eyebrow}</div>
      <h1 class="serif" style="font-size:${title.replace(/<[^>]+>/g, '').length > 22 ? 80 : 92}px;line-height:.98;margin-top:18px">${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ''}
      <div class="checks">${checks.map(([e, t]) => `<div class="check"><span class="emo">${e}</span>${t}</div>`).join('')}</div>
    </div>
    <div class="visual">${visual}</div>
    <div class="foot"><img src="${tone === 'dark' ? LOGO_DARK : LOGO_LIGHT}"></div>
  </div>`;
}

/** Tres celulares en abanico, el del centro al frente. */
const fan = ([a, b, c], pos = {}) => `
  ${phone(a, 'left:20px;top:300px;transform:rotate(-8deg);z-index:1', 215, pos[a] ?? 'top')}
  ${phone(c, 'left:270px;top:320px;transform:rotate(8deg);z-index:1', 215, pos[c] ?? 'top')}
  ${phone(b, 'left:120px;top:215px;z-index:2', 270, pos[b] ?? 'top')}`;

const SINGLE = (name, pos = 'top') => phone(name, 'left:150px;top:200px;z-index:2', 300, pos);

// ---------------------------------------------------------------- productos
const SECTIONS = ['🎵 Su canción de fondo', '📍 Mapa al salón', '⏳ Cuenta regresiva'];
const sectionChecks = SECTIONS.map((s) => [s.split(' ')[0], s.slice(s.indexOf(' ') + 1)]);

const EVENTS = [
  { code: 'boda', name: 'Invitación digital de boda', eyebrow: '10 diseños de boda', title: 'Invitaciones de <span style="color:var(--gold)">boda</span>', shots: ['boda-floral-01', 'boda-clasica-01', 'boda-oaxaquena-01'], demo: 'boda-clasica',
    kind: 'boda', styles: 'clásica, floral, moderna, art déco, botánica, mediterránea, oaxaqueña, en la playa y más' },
  { code: 'xv', name: 'Invitación digital de XV años', eyebrow: '8 diseños de XV años', title: 'Invitaciones de <span style="color:var(--gold)">XV años</span>', shots: ['xv-celestial-01', 'xv-aurora-01', 'xv-disco-01'], demo: 'xv-aurora',
    kind: 'XV años', styles: 'celestial, aurora, disco, jardín, cristal, mariposas, París y rosas' },
  { code: 'bautizo', name: 'Invitación digital de bautizo', eyebrow: '4 diseños de bautizo', title: 'Invitaciones de <span style="color:var(--gold)">bautizo</span>', shots: ['bautizo-celeste-01', 'bautizo-nube-01', 'bautizo-olivo-01'], demo: 'bautizo-nube',
    kind: 'bautizo', styles: 'celeste, luz, nube y olivo' },
  { code: 'cumpleanos', name: 'Invitación digital de cumpleaños', eyebrow: '4 diseños de cumpleaños', title: 'Invitaciones de <span style="color:var(--gold)">cumpleaños</span>', shots: ['cumpleanos-confeti-01', 'cumpleanos-reserva-01', 'cumpleanos-floral-01'], demo: 'cumpleanos-reserva',
    kind: 'cumpleaños', styles: 'confeti, floral, grafito y reserva' },
  { code: 'infantil', name: 'Invitación digital de fiesta infantil', eyebrow: '4 diseños infantiles', title: 'Fiestas <span style="color:var(--gold)">infantiles</span>', shots: ['infantil-dino-01', 'infantil-espacial-01', 'infantil-unicornio-01'], demo: 'infantil-espacial',
    kind: 'fiesta infantil', styles: 'dinosaurios, dulces, espacial y unicornio' },
  { code: 'revelacion', name: 'Invitación digital de revelación de género', eyebrow: '4 diseños de revelación', title: 'Revelación <span style="color:var(--gold)">de género</span>', shots: ['revelacion-dulce-01', 'revelacion-globos-01', 'revelacion-osito-01'], demo: 'revelacion-globos',
    kind: 'revelación de género', styles: 'dulce, estrellas, globos y osito',
    extra: 'Sus invitados votan “¿niño o niña?” desde la invitación, y la respuesta se muestra solo cuando ustedes lo decidan.' },
  { code: 'baby-shower', name: 'Invitación digital de baby shower', eyebrow: '5 diseños de baby shower', title: 'Invitaciones de <span style="color:var(--gold)">baby shower</span>', shots: ['baby-shower-safari-01', 'baby-shower-patito-01', 'baby-shower-lluvia-01'], demo: 'baby-shower-patito',
    kind: 'baby shower', styles: 'lluvia, osito, patito, safari y tendedero',
    extra: 'Incluye la lluvia de pañales con las tallas que piden a cada grupo de invitados.' },
];
const EVENT_POS = { 'boda-clasica-01': 'center 45%', 'xv-aurora-01': 'center 8%', 'bautizo-nube-01': 'center 45%', 'revelacion-dulce-01': 'center 12%' };

const PRODUCTS = [
  ...EVENTS.map((e) => ({
    code: e.code,
    collection: 'Invitaciones digitales',
    name: e.name,
    price: 349,
    from: true,
    link: link(`/i/${e.demo}`, e.code),
    description: [
      `Invitación digital de ${e.kind} con sus nombres, fecha, fotos y su canción, lista para enviar por WhatsApp.`,
      `Diseños: ${e.styles}.`,
      'Incluye cuenta regresiva, mapa al salón con un toque, código de vestimenta y música de fondo.',
      e.extra,
      'Desde $349 (plan Básico). Con el plan Premium sus invitados confirman en línea y ustedes ven quién viene en su panel.',
      'Lista en 3 a 5 días. El enlace es un demo: ábranlo para verla funcionando.',
    ].filter(Boolean).join('\n'),
    image: slide({ tone: 'dark', eyebrow: e.eyebrow, title: e.title, lead: 'Con sus nombres, fotos y su canción',
      checks: [...sectionChecks, ['📲', 'Se envía por WhatsApp']], visual: fan(e.shots, EVENT_POS) }),
  })),

  { code: 'plan-basico', collection: 'Planes de invitación digital', name: 'Plan Básico · Invitación digital', price: 349,
    link: link('/i/boda-floral?plan=basico', 'plan-basico'),
    description: [
      'Elijan un diseño de nuestro catálogo y lo personalizamos con los datos de su evento.',
      'Incluye: sus nombres, fecha y fotos, cuenta regresiva, ubicación con mapa, código de vestimenta y música de fondo. Programa, galería y mesa de regalos según el diseño.',
      'Para bodas, XV años, bautizos, cumpleaños, fiestas infantiles, revelación de género y baby shower.',
      'Pago único. Lista en 3 a 5 días.',
    ].join('\n'),
    image: slide({ tone: 'light', eyebrow: 'Plan Básico', title: 'Su invitación <span style="color:var(--rose)">digital</span>', lead: 'Un diseño del catálogo con los datos de su evento',
      checks: [...sectionChecks, ['👗', 'Código de vestimenta']],
      visual: `${SINGLE('boda-floral-01')}${chip('🎵', 'Su canción', 'left:40px;top:300px;transform:rotate(-4deg)')}${chip('📍', 'Cómo llegar', 'left:240px;top:800px;transform:rotate(3deg)')}` }) },

  { code: 'plan-estandar', collection: 'Planes de invitación digital', name: 'Plan Estándar · Invitación + imprimibles', price: 649,
    link: link('/i/boda-clasica?plan=estandar', 'plan-estandar'),
    description: [
      'Todo lo del plan Básico, más tarjeta y pases imprimibles con el mismo diseño de su invitación.',
      'La tarjeta lleva un QR a la invitación digital; los pases, el nombre y los lugares de cada invitado.',
      'Los reciben listos para imprimir.',
      'Pago único. Lista en 3 a 5 días.',
    ].join('\n'),
    image: slide({ tone: 'light', eyebrow: 'Plan Estándar', title: 'Digital <span style="color:var(--rose)">+ impresa</span>', lead: 'Todo lo del Básico, más tarjeta y pases',
      checks: [['📱', 'Invitación digital'], ['💌', 'Tarjeta imprimible'], ['🎟️', 'Pases con nombre y lugares']],
      visual: `${phone('boda-clasica-01', 'left:225px;top:170px;z-index:2;transform:rotate(5deg)', 260, 'center 45%')}
        <img src="${capture('tarjeta')}" style="position:absolute;left:10px;top:380px;width:300px;transform:rotate(-7deg);box-shadow:0 30px 60px -16px rgba(42,26,43,.5);z-index:3">
        <img src="${capture('pase')}" style="position:absolute;left:120px;top:770px;width:340px;transform:rotate(3deg);box-shadow:0 24px 50px -16px rgba(42,26,43,.5);z-index:4">` }) },

  { code: 'plan-premium', collection: 'Planes de invitación digital', name: 'Plan Premium · Confirmaciones en línea', price: 1199,
    link: link('/i/xv-aurora?plan=premium', 'plan-premium'),
    description: [
      'Todo lo del plan Estándar, más:',
      '• Lista de invitados con un enlace personalizado para cada familia (hasta 150).',
      '• Confirmaciones en línea: ven en su panel quién viene y cuántos lugares ocupa.',
      '• Libro de buenos deseos: sus invitados les escriben y ustedes lo descargan en PDF.',
      'Pago único. Lista en 3 a 5 días.',
    ].join('\n'),
    image: slide({ tone: 'light', eyebrow: 'Plan Premium', title: 'Saben <span style="color:var(--rose)">quién viene</span>', lead: 'Sus invitados confirman y ustedes lo ven en su panel',
      checks: [['🔗', 'Un enlace para cada familia'], ['✅', 'Confirmaciones en línea'], ['💌', 'Libro de buenos deseos'], ['🖨️', 'Tarjeta y pases']],
      visual: `${phone('xv-aurora-12', 'left:170px;top:180px;z-index:2', 290)}
        <div class="card" style="left:10px;top:740px;width:400px;padding:22px 26px;font-size:22px">
          <div style="font-size:17px;letter-spacing:.16em;color:var(--muted);font-weight:600">SU PANEL · 86 CONFIRMADOS</div>
          ${[['Familia Pérez', '4 lugares'], ['Tía Lupita', '2 lugares'], ['Los Ramírez', '5 lugares']].map(([n, l]) => `<div style="display:flex;justify-content:space-between;margin-top:10px;font-weight:600"><span>${n}</span><span style="color:#2f8f5b">✓ ${l}</span></div>`).join('')}
        </div>
        ${chip('💌', '¡Muchas felicidades!', 'left:200px;top:290px;transform:rotate(4deg);font-size:22px')}` }) },

  { code: 'plan-exclusivo', collection: 'Planes de invitación digital', name: 'Plan Exclusivo · Diseño único + galería en vivo', price: 2899,
    link: link('/i/boda-deco?plan=exclusivo', 'plan-exclusivo'),
    description: [
      'Todo lo del plan Premium, sin límite de invitados, más:',
      '• Un diseño creado solo para su evento.',
      '• Registro de llegadas en la entrada escaneando el QR de cada pase.',
      '• Galería en vivo: sus invitados suben fotos con un QR y se proyectan al momento en el salón.',
      'Pago único.',
    ].join('\n'),
    image: slide({ tone: 'dark', eyebrow: 'Plan Exclusivo', title: 'Un diseño <span style="color:var(--gold)">solo suyo</span>', lead: 'Todo lo del Premium, sin límite de invitados',
      checks: [['✨', 'Diseño exclusivo'], ['🚪', 'Registro de llegadas'], ['📸', 'Galería en vivo'], ['♾️', 'Invitados ilimitados']],
      visual: `${phone('boda-deco-01', 'left:170px;top:170px;z-index:2', 290)}
        <div class="card" style="left:30px;top:680px;width:210px;padding:16px;transform:rotate(-6deg)">${qr(5)}<div style="text-align:center;font-size:16px;font-weight:600;margin-top:8px;letter-spacing:.06em">SUBE TU FOTO</div></div>
        ${chip('✅', 'Llegó: Familia Pérez · 4', 'left:150px;top:940px;transform:rotate(2deg);font-size:22px')}` }) },

  { code: 'video-invitacion', collection: 'Servicios', name: 'Invitación en video', price: 349,
    link: link('/servicios#invitacion-en-video', 'video-invitacion'),
    description: [
      'Su invitación convertida en un video animado con sus fotos, su canción y los datos del evento.',
      'Se comparte por WhatsApp o redes y se reproduce al momento, sin abrir ningún enlace.',
      'Solo necesitamos: nombres, fecha, hora y lugares, algunas fotos y la canción.',
      'Listo en 2 a 5 días hábiles. En el enlace hay un video de muestra.',
    ].join('\n'),
    image: slide({ tone: 'dark', eyebrow: 'Invitación en video', title: 'Su invitación, <span style="color:var(--gold)">en video</span>', lead: 'Se reproduce en WhatsApp, sin abrir enlaces',
      checks: [['📸', 'Sus fotos'], ['🎵', 'Su canción'], ['📅', 'Fecha, hora y lugares'], ['📲', 'Lista para enviar']],
      visual: `<div class="phone" style="--pw:300px;left:150px;top:190px;z-index:2"><img class="scr" src="${shot('xv-celestial-01')}" style="object-position:top">
          <div style="position:absolute;inset:11px;border-radius:35px;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.6) 100%)"></div>
          <div style="position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:110px;height:110px;border-radius:50%;background:rgba(255,253,249,.92);display:flex;align-items:center;justify-content:center;font-size:46px;color:var(--plum);padding-left:10px;box-shadow:0 14px 34px rgba(0,0,0,.35)">▶</div>
          <div style="position:absolute;left:34px;right:34px;bottom:44px;display:flex;align-items:center;gap:12px;color:#fff;font-size:17px;font-weight:600">
            <div style="flex:1;height:5px;border-radius:9px;background:rgba(255,255,255,.35)"><div style="width:35%;height:100%;border-radius:9px;background:var(--gold)"></div></div><span>0:14 / 0:40</span></div>
        </div>
        ${chip('🎵', 'Su canción', 'left:40px;top:300px;transform:rotate(-4deg)')}` }) },

  ...[
    { code: 'semblanza-esencial', name: 'Video semblanza Esencial', price: 499, label: 'Esencial',
      lines: ['Duración de hasta 3 minutos.', 'Sus fotos con transiciones y su canción de fondo.'],
      checks: [['⏱️', 'Hasta 3 minutos'], ['📸', 'Sus fotos con transiciones'], ['🎵', 'Su canción de fondo'], ['✍️', 'Frases y fechas']] },
    { code: 'semblanza-premium', name: 'Video semblanza Premium', price: 799, label: 'Premium',
      lines: ['Duración de 3 a 5 minutos.', 'Fotos sincronizadas con el ritmo de la música.'],
      checks: [['⏱️', 'De 3 a 5 minutos'], ['🥁', 'Fotos al ritmo de la música'], ['🎵', 'Su canción de fondo'], ['✍️', 'Frases y fechas']] },
  ].map((v) => ({ code: v.code, collection: 'Servicios', name: v.name, price: v.price,
    link: link('/servicios#video-semblanza', v.code),
    description: [
      'Un recorrido por su historia, de las primeras fotos al gran día, con su canción favorita. Ideal para proyectarlo en la recepción.',
      ...v.lines,
      'Solo necesitamos: sus fotos favoritas (de preferencia en orden), la canción y las frases o fechas que quieran incluir.',
      'Listo en 2 a 5 días hábiles. En el enlace hay un video de muestra.',
    ].join('\n'),
    image: slide({ tone: 'dark', eyebrow: `Video semblanza · ${v.label}`, title: 'Su historia, <span style="color:var(--gold)">en pantalla</span>', lead: 'Para proyectar en la fiesta', checks: v.checks,
      visual: `<div style="position:absolute;left:20px;top:300px;width:480px;padding:12px;background:#120b12;border-radius:18px;box-shadow:0 40px 80px -20px rgba(0,0,0,.65),0 0 0 2px #3b2a3a">
          <div style="position:relative;border-radius:9px;overflow:hidden">
            ${crop('boda-moderna-01', [0.077, 0.923], [0.6, 0.82], 'width:100%')}
            <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(18,11,18,.75) 100%)"></div>
            <div class="script" style="position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:50px;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.6)">Así empezó todo…</div>
            <div style="position:absolute;left:20px;right:20px;bottom:16px;display:flex;align-items:center;gap:12px;color:#fff;font-size:15px;font-weight:600">
              <span>▶</span><div style="flex:1;height:5px;border-radius:9px;background:rgba(255,255,255,.3)"><div style="width:38%;height:100%;border-radius:9px;background:var(--gold)"></div></div><span>${v.label === 'Premium' ? '1:42 / 4:30' : '1:05 / 2:50'}</span></div>
          </div></div>
        <div style="position:absolute;left:20px;width:480px;top:650px;display:flex;gap:18px;justify-content:center">
          ${[['boda-clasica/images/01.jpeg', 'cover', '50% 75%'], ['boda-clasica/images/09.jpeg', '150%', '75% 28%'], ['boda-clasica/images/08.jpeg', 'cover', '50% 62%']].map(([p, size, pos], i) =>
            `<div style="width:140px;padding:9px 9px 26px;background:#fff;border-radius:6px;box-shadow:0 16px 30px -10px rgba(0,0,0,.55);transform:rotate(${[-5, 3, -3][i]}deg)"><div style="width:100%;aspect-ratio:1;border-radius:3px;background:url(${demoPhoto(p)}) ${pos} / ${size} no-repeat"></div></div>`).join('')}
        </div>` }) })),

  { code: 'imprimible-tarjeta', collection: 'Servicios', name: 'Tarjeta imprimible personalizada', price: 199,
    link: link('/servicios#imprimibles', 'imprimible-tarjeta'),
    description: [
      'Una tarjeta de invitación con un diseño hecho a la medida de su evento.',
      'La reciben en PDF, lista para imprimir.',
      'Solo necesitamos: nombres, fecha, hora y lugares, y los colores o el estilo que imaginan.',
      'Lista en 2 a 5 días hábiles.',
    ].join('\n'),
    image: slide({ tone: 'light', eyebrow: 'Imprimibles', title: 'Tarjeta <span style="color:var(--rose)">personalizada</span>', lead: 'Diseñada a la medida de su evento',
      checks: [['🎨', 'Sus colores y estilo'], ['📄', 'En PDF, lista para imprimir'], ['⏱️', 'En 2 a 5 días hábiles']],
      visual: `<img src="${capture('tarjeta')}" style="position:absolute;left:80px;top:230px;width:380px;transform:rotate(4deg);box-shadow:0 40px 80px -20px rgba(42,26,43,.5);z-index:2">` }) },

  { code: 'imprimible-pases', collection: 'Servicios', name: 'Pases imprimibles personalizados', price: 149,
    link: link('/servicios#imprimibles', 'imprimible-pases'),
    description: [
      'Un pase por invitado, con su nombre y sus lugares, con un diseño hecho a la medida de su evento.',
      'Incluye hasta 50 pases; +$99 por cada 50 pases adicionales.',
      'Los reciben en PDF, listos para imprimir. Solo necesitamos su lista de invitados con los lugares de cada uno.',
      'Listos en 2 a 5 días hábiles.',
    ].join('\n'),
    image: slide({ tone: 'light', eyebrow: 'Imprimibles', title: 'Pases <span style="color:var(--rose)">con su nombre</span>', lead: 'Uno por invitado, con sus lugares',
      checks: [['🎟️', 'Hasta 50 pases'], ['➕', '$99 por cada 50 más'], ['📄', 'En PDF, listos para imprimir']],
      visual: [0, 1, 2].map((i) => `<img src="${capture('pase')}" style="position:absolute;left:${30 + i * 20}px;top:${260 + i * 190}px;width:420px;transform:rotate(${[-6, 2, -2][i]}deg);box-shadow:0 30px 60px -18px rgba(42,26,43,.5);z-index:${i + 1}">`).join('') }) },

  { code: 'imprimible-tarjeta-pases', collection: 'Servicios', name: 'Tarjeta + pases imprimibles', price: 299,
    link: link('/servicios#imprimibles', 'imprimible-tarjeta-pases'),
    description: [
      'La tarjeta y los pases con el mismo diseño, hecho a la medida de su evento. Ahorran $79.',
      'Un pase por invitado, con su nombre y sus lugares. Incluye hasta 50 pases; +$99 por cada 50 adicionales.',
      'Los reciben en PDF, listos para imprimir.',
      'Listos en 2 a 5 días hábiles.',
    ].join('\n'),
    image: slide({ tone: 'light', eyebrow: 'Imprimibles · Paquete', title: 'Tarjeta <span style="color:var(--rose)">+ pases</span>', lead: 'El mismo diseño para los dos. Ahorran $79',
      checks: [['💌', 'Tarjeta personalizada'], ['🎟️', 'Hasta 50 pases'], ['📄', 'En PDF, listos para imprimir']],
      visual: `<img src="${capture('tarjeta')}" style="position:absolute;left:110px;top:130px;width:340px;transform:rotate(5deg);box-shadow:0 40px 80px -20px rgba(42,26,43,.5);z-index:2">
        <img src="${capture('pase')}" style="position:absolute;left:10px;top:640px;width:380px;transform:rotate(-5deg);box-shadow:0 30px 60px -18px rgba(42,26,43,.5);z-index:3">
        <img src="${capture('pase')}" style="position:absolute;left:90px;top:780px;width:380px;transform:rotate(3deg);box-shadow:0 30px 60px -18px rgba(42,26,43,.5);z-index:4">` }) },

  { code: 'galeria-en-vivo', collection: 'Servicios', name: 'Galería de fotos en vivo', price: 899,
    link: link('/servicios#galeria-en-vivo', 'galeria-en-vivo'),
    description: [
      'Un código QR en las mesas abre una página donde sus invitados comparten las fotos que toman en la fiesta, sin instalar nada.',
      '• Las fotos aparecen en un muro para proyectar en el salón.',
      '• Ustedes moderan las fotos desde su panel.',
      '• Al terminar, descargan todas en un solo archivo.',
      'Solo necesitamos el nombre del evento y la fecha.',
    ].join('\n'),
    image: slide({ tone: 'dark', eyebrow: 'Galería en vivo', title: 'Las fotos <span style="color:var(--gold)">de todos</span>', lead: 'Escanean un QR, suben su foto y sale en la pantalla',
      checks: [['📲', 'Sin instalar nada'], ['🖥️', 'Muro para proyectar'], ['🛡️', 'Ustedes las moderan'], ['📦', 'Todas en un archivo']],
      visual: `<div style="position:absolute;left:20px;top:200px;width:470px;padding:16px;background:#1b1119;border-radius:20px;box-shadow:0 40px 80px -20px rgba(0,0,0,.6);z-index:2">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            ${['boda-clasica/images/01.jpeg', 'boda-floral/images/02.jpeg', 'boda-clasica/images/08.jpeg', 'boda-floral/images/05.jpeg'].map((p) =>
              `<div style="aspect-ratio:1;border-radius:9px;background:url(${demoPhoto(p)}) center / cover no-repeat"></div>`).join('')}
          </div>
          <div style="text-align:center;color:var(--gold-pale);font-size:17px;letter-spacing:.2em;margin-top:12px;font-weight:600">PANTALLA DEL SALÓN</div>
        </div>
        <div class="card" style="left:50px;top:720px;width:200px;padding:16px;transform:rotate(-5deg)">${qr(11)}<div style="text-align:center;font-size:16px;font-weight:600;margin-top:8px;letter-spacing:.06em">ESCANEA Y SUBE TU FOTO</div></div>
        <div class="emo" style="position:absolute;left:300px;top:780px;font-size:110px;transform:rotate(10deg)">📸</div>` }) },
];

// ---------------------------------------------------------------- capturas de los imprimibles
const args = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
if (args[0] === '--capturar') {
  const base = args[1]?.startsWith('http') ? args.splice(1, 1)[0] : 'http://localhost:8000';
  args.shift();
  mkdirSync(join(HERE, 'capturas'), { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 }, deviceScaleFactor: 3 });
  await page.goto(`${base}/i/boda-clasica/tarjeta`, { waitUntil: 'networkidle' });
  await page.locator('.print-card--front').screenshot({ path: join(HERE, 'capturas', 'tarjeta.png') });
  await page.goto(`${base}/i/boda-clasica/pases`, { waitUntil: 'networkidle' });
  await page.locator('.guest-pass').first().screenshot({ path: join(HERE, 'capturas', 'pase.png') });
  await page.close();
  console.log('capturas', join(HERE, 'capturas'));
}
if (!existsSync(join(HERE, 'capturas', 'tarjeta.png'))) {
  console.warn('Faltan capturas/tarjeta.png y capturas/pase.png: corre el script con --capturar y el sitio local arriba.');
}

// ---------------------------------------------------------------- imágenes
const wanted = args.length ? PRODUCTS.filter((p) => args.includes(p.code)) : PRODUCTS;
const out = join(HERE, 'imagenes');
mkdirSync(join(HERE, '.html'), { recursive: true });
mkdirSync(out, { recursive: true });
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
for (const p of wanted) {
  const n = String(PRODUCTS.indexOf(p) + 1).padStart(2, '0');
  const file = join(HERE, '.html', `${p.code}.html`);
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${p.image}`);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(out, `${n}-${p.code}.jpg`), type: 'jpeg', quality: 92 });
}
await browser.close();
console.log('imagenes', wanted.length, out);

// ---------------------------------------------------------------- datos
const money = (n) => `$${n.toLocaleString('es-MX')}`;
const csvCell = (v) => `"${String(v).replaceAll('"', '""')}"`;
const rows = PRODUCTS.map((p, i) => ({ imagen: `imagenes/${String(i + 1).padStart(2, '0')}-${p.code}.jpg`, ...p }));
writeFileSync(join(HERE, 'catalogo.csv'), '﻿' + [
  ['imagen', 'coleccion', 'codigo', 'nombre', 'precio_mxn', 'descripcion', 'enlace'].join(','),
  ...rows.map((r) => [r.imagen, r.collection, r.code, r.name, r.price, r.description, r.link].map(csvCell).join(',')),
].join('\n') + '\n');

const collections = [...new Set(rows.map((r) => r.collection))];
writeFileSync(join(HERE, 'catalogo.md'), `# Catálogo de WhatsApp Business

Generado por \`node catalogo-whatsapp/build.mjs\`. En la app: Herramientas para la empresa → Catálogo → Agregar artículo.
Los artículos de invitaciones por evento llevan el precio del plan Básico, desde el que empiezan (su descripción lo aclara).

Colecciones: ${collections.join(' · ')}.

${collections.map((c) => `## ${c}\n\n${rows.filter((r) => r.collection === c).map((r) => `### ${r.name}

- Imagen: \`${r.imagen}\`
- Precio: ${r.from ? 'desde ' : ''}${money(r.price)} MXN
- Enlace: ${r.link}
- Código del artículo: \`${r.code}\`

${r.description}
`).join('\n')}`).join('\n')}`);
console.log('catalogo.csv, catalogo.md');
