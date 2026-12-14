/* =====================================================================
   CREATIVE-GENERATOR · Graf GmbH Tief- und Straßenbau · LKW-Fahrer
   ---------------------------------------------------------------------
   Rendert alle Meta-Ads-Creatives und die Facebook-Bilder aus HTML/CSS –
   im CI der Karriereseite (gleiche Farben, gleiche Schriften).

     node creatives/build.mjs

   Bildmaterial: ausschließlich aus bilder/ (Foto + Original-Logo).
   Das Logo wird unverändert eingesetzt: nicht nachgebaut, nicht
   eingefärbt, Seitenverhältnis bleibt erhalten.

   Gestaltungselement: die Schräge der Logo-Balken (23°) – als
   Fotofenster, Balken und Badge. Damit wirken Creatives, Facebook-Bilder
   und Logo als ein Auftritt.
   ===================================================================== */

import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs')); }

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

/* ---------- CI (identisch mit dem :root-Block in index.html) ---------- */
const CI = {
  dark:  '#1b1f1d',   // Anthrazit der Website-Kopfzeile
  dark2: '#232a26',
  olive: '#4b5f23',   // Graf-Oliv (Logo, Buttons der Website)
  green: '#144632',   // Graf-Dunkelgrün
  acc:   '#b9cf7f',   // helles Oliv für Akzente auf Dunkel
};
const SLANT = 23;     // Neigung der Logo-Balken in Grad

/* ---------- Dateien ---------- */
const dataUri = (rel, mime) => {
  const p = join(ROOT, rel);
  if (!existsSync(p)) throw new Error('Datei fehlt: ' + rel);
  return `data:${mime};base64,${readFileSync(p).toString('base64')}`;
};
const LOGO  = dataUri('bilder/graf-logo-weiss-600.webp', 'image/webp');   // Original, 600 × 200
const PHOTO = dataUri('bilder/graf-lkw-kipper.jpg', 'image/jpeg');        // Foto aus dem Briefing
const font  = f => readFileSync(join(HERE, 'fonts', f)).toString('base64');
const FONTS = `
@font-face{font-family:'Bebas Neue';font-weight:400;font-display:block;src:url(data:font/woff2;base64,${font('bebas-neue-latin-400.woff2')}) format('woff2')}
@font-face{font-family:'Red Hat Text';font-weight:300 700;font-display:block;src:url(data:font/woff2;base64,${font('red-hat-text-latin-var.woff2')}) format('woff2')}
@font-face{font-family:'Graf Emoji';font-display:block;src:url(data:font/woff2;base64,${font('noto-color-emoji-subset.woff2')}) format('woff2')}`;

/* ---------- Emojis – sparsam und immer mit Bedeutung ----------
   Noto Color Emoji (Vektor, OFL), als Teilmenge eingebettet: Die Bilder
   sehen damit auf jedem Rechner gleich aus. Neue Emojis müssen erst in
   fonts/noto-color-emoji-subset.woff2 aufgenommen werden (README). */
const E = {
  lkw: '🚛', ort: '📍', geld: '💶', schutz: '🛡️', hand: '🤝',
  unten: '👇', haken: '✅', strasse: '🛣️', rad: '🚲',
};
const EMOJI_OK = new Set(Object.values(E).map(x => x.replace('\uFE0F', '')));
const em = (x, style = '') => `<span class="e"${style ? ` style="${style}"` : ''}>${x}</span>`;
const BIETEN_E = [[E.geld, 'Übertarifliche Prämien'], [E.schutz, 'Betriebliche Altersvorsorge'], [E.hand, 'Familienbetrieb seit 1934']];
const CHIPS_E  = [[E.geld, 'Übertarifliche Prämien'], [E.schutz, 'Altersvorsorge'], [E.rad, 'E-Bike-Leasing']];

/* ---------- Inhalte – geprüft gegen index.html ---------- */
const T = {
  stelle:   'LKW-Fahrer',
  mwd:      '(m/w/d)',
  ort:      'Dietingen',
  muss: [   // = die drei Pflichtfragen des Formulars
    'LKW-Führerschein C oder CE',
    'Erfahrung im Kipperbetrieb',
    'Baustellenverkehr im Umkreis von 50&nbsp;km',
  ],
  bieten: [ // = graf-bau.com/karriere
    'Übertarifliche Prämien',
    'Betriebliche Altersvorsorge',
    'Familienbetrieb seit 1934',
  ],
  cta:      'In 60 Sek. bewerben',
  ctaKlein: 'Ohne Anschreiben.<br>Ohne Lebenslauf.',
  firma:    'Graf GmbH Tief- und Straßenbau · Köhlerstraße 1 · 78661 Dietingen',
};

/* ---------- Bausteine ---------- */
const ICON_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const ICON_PLUS  = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
const ICON_ARROW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;

/* Parallelogramm in Logo-Neigung: x = linke Unterkante, Breite, Höhe */
const bar = (x, y, w, h, color, extra = '') =>
  `<div class="bar" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${color};${extra}"></div>`;

const BASE_CSS = (w, h) => `${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{position:relative;background:${CI.dark};color:#fff;font-family:'Red Hat Text','Graf Emoji',sans-serif;-webkit-font-smoothing:antialiased}
.e{font-family:'Graf Emoji';font-weight:400;font-style:normal;letter-spacing:0;text-transform:none;line-height:0;position:relative}
.d{font-family:'Bebas Neue','Graf Emoji',sans-serif;font-weight:400;line-height:.9;letter-spacing:.012em}
.abs{position:absolute}
.photo{position:absolute;background-image:url(${PHOTO});background-size:cover;background-repeat:no-repeat}
.bar{position:absolute;transform:skewX(-${SLANT}deg);transform-origin:0 100%}
.logo{display:block;width:100%;height:auto}
.kicker{font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:${CI.acc}}
.btn{display:inline-flex;align-items:center;gap:18px;background:${CI.olive};color:#fff;font-family:'Bebas Neue';letter-spacing:.05em;line-height:1;border-radius:12px;box-shadow:0 18px 44px rgba(0,0,0,.38),inset 0 -5px 0 rgba(0,0,0,.18)}
.btn svg{flex:0 0 auto}
.list{list-style:none;display:grid}
.list li{display:flex;align-items:flex-start;font-weight:600;line-height:1.22}
.list i{flex:0 0 auto;display:grid;place-items:center;border-radius:8px}
.list i svg{width:62%;height:62%}
`;

const page = (w, h, css, body) =>
  `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS(w, h)}${css}</style></head><body>${body}</body></html>`;

/* Logo-Badge: Anthrazit-Parallelogramm in Logo-Neigung, Oliv-Kante links.
   Das Logo selbst bleibt gerade und unverändert. */
const badge = (style, logoW = 290) =>
  `<div class="badge" style="${style}"><div class="in"><div style="width:${logoW}px"><img class="logo" src="${LOGO}" alt="Graf"></div></div></div>`;
const BADGE_CSS = `
.badge{position:absolute;width:390px;height:140px;background:${CI.dark};transform:skewX(-${SLANT}deg);transform-origin:0 100%;box-shadow:0 20px 50px rgba(0,0,0,.42);border-left:14px solid ${CI.olive}}
.badge .in{position:absolute;inset:0;display:grid;place-items:center;transform:skewX(${SLANT}deg);transform-origin:0 100%}
.stack{position:absolute;left:64px;right:64px;display:flex;flex-direction:column}
.foot{margin-top:auto;display:flex;align-items:center;gap:28px}
.btn{font-size:54px;padding:26px 38px 20px}
.btn svg{width:42px;height:42px;margin-top:-6px}
.foot small{font-size:24px;line-height:1.3;font-weight:600;color:rgba(255,255,255,.72)}
`;
const decoBottom = tall => tall ? bar(-80, 1830, 520, 30, CI.olive) + bar(470, 1830, 200, 30, CI.green) : '';

/* =====================================================================
   MOTIV 1 · STELLE – direkte Ansprache, Aufbau wie der Referenz-Flyer:
   Foto oben, schräge Kante mit CI-Balken, Logo-Badge, Störer,
   große Stelle, "Das bringst du mit" / "Das bieten wir", CTA.
   ===================================================================== */
function motivStelle({ w, h, tall, quer }) {
  if (quer) return stelleQuer();
  const edgeL = tall ? 760 : 600;             // Fotokante links (y)
  const edgeR = edgeL - 150;                  // steigt nach rechts – wie die Logo-Balken
  const css = `${BADGE_CSS}
.panel{position:absolute;inset:0;background:${CI.dark};clip-path:polygon(0 ${edgeL}px,${w}px ${edgeR}px,${w}px ${h}px,0 ${h}px)}
.s1{position:absolute;inset:0;background:${CI.olive};clip-path:polygon(0 ${edgeL - 34}px,${w}px ${edgeR - 34}px,${w}px ${edgeR}px,0 ${edgeL}px)}
.s2{position:absolute;inset:0;background:${CI.green};clip-path:polygon(0 ${edgeL - 62}px,${w}px ${edgeR - 62}px,${w}px ${edgeR - 44}px,0 ${edgeL - 44}px)}
.shade{position:absolute;left:0;top:0;width:${w}px;height:${edgeL}px;background:linear-gradient(180deg,rgba(27,31,29,.3) 0,rgba(27,31,29,0) 30%)}
.stoerer{position:absolute;left:64px;top:${tall ? 290 : 64}px;width:214px;height:214px;border-radius:50%;background:${CI.acc};color:${CI.dark};display:grid;place-content:center;text-align:center;transform:rotate(-9deg);box-shadow:0 16px 40px rgba(0,0,0,.35)}
.stoerer::after{content:"";position:absolute;inset:9px;border-radius:50%;border:3px solid rgba(27,31,29,.55)}
.stoerer small{font-weight:800;font-size:22px;letter-spacing:.14em;text-transform:uppercase}
.stoerer b{font-family:'Bebas Neue';font-weight:400;font-size:96px;line-height:.86;margin-top:4px}
.stack{top:${edgeL + 30}px;bottom:${tall ? 420 : 62}px}
.kicker{font-size:29px}
h1{font-size:176px;margin-top:8px;white-space:nowrap}
h1 span{font-size:.4em;color:${CI.acc};margin-left:14px;letter-spacing:.04em}
.sub{font-size:31px;font-weight:600;color:rgba(255,255,255,.86);margin-top:10px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:${tall ? 46 : 36}px}
.cols h2{font-family:'Bebas Neue';font-weight:400;font-size:42px;letter-spacing:.04em;color:${CI.acc};margin-bottom:14px}
.list{gap:14px}
.list li{font-size:27px;gap:14px}
.list i{width:38px;height:38px;margin-top:-2px}
.muss i{background:${CI.olive}}
.bieten i{background:none;font-size:30px;margin-top:-3px}
.foot{padding-top:26px}
.firma{font-size:21px;color:rgba(255,255,255,.45);font-weight:500;margin-top:20px}
`;
  return page(w, h, css, `
<div class="photo" style="left:0;top:0;width:${w}px;height:${edgeL + 10}px;background-position:${tall ? '58% 46%' : '62% 56%'}"></div>
<div class="shade"></div>
<div class="s2"></div><div class="s1"></div><div class="panel"></div>
${badge(`right:90px;top:${edgeR - 150}px`)}
<div class="stoerer"><small>Umkreis</small><b>50 km</b></div>
<div class="stack">
  <div class="kicker">Wir suchen dich als</div>
  <h1 class="d">${T.stelle}<span>${T.mwd}</span></h1>
  <div class="sub">${em(E.lkw)} Kipper im Baustellenverkehr · ${em(E.ort)} Standort ${T.ort}</div>
  <div class="cols">
    <div><h2>Das bringst du mit</h2><ul class="list muss">${T.muss.map(x => `<li><i>${ICON_CHECK}</i><span>${x}</span></li>`).join('')}</ul></div>
    <div><h2>Das bieten wir</h2><ul class="list bieten">${BIETEN_E.map(([e, x]) => `<li><i>${em(e)}</i><span>${x}</span></li>`).join('')}</ul></div>
  </div>
  <div class="foot"><span class="btn">${T.cta}${ICON_ARROW}</span><small>${T.ctaKlein}</small></div>
  ${tall ? `<div class="firma">${T.firma}</div>` : ''}
</div>
${decoBottom(tall)}`);
}

/* =====================================================================
   MOTIV 2 · CHECK – Qualifizierer: nennt die drei K.-o.-Kriterien,
   filtert auf Qualität statt Masse. Headline als schräge Banderolen.
   ===================================================================== */
function motivCheck({ w, h, tall, quer }) {
  if (quer) return checkQuer();
  const P = tall ? 840 : 600;                 // Fotohöhe (links)
  const bandsTop = P - (tall ? 220 : 210);
  const css = `${BADGE_CSS}
.photo{clip-path:polygon(0 0,${w}px 0,${w}px ${P - 120}px,0 ${P}px)}
.s1{position:absolute;inset:0;background:${CI.olive};clip-path:polygon(0 ${P}px,${w}px ${P - 120}px,${w}px ${P - 98}px,0 ${P + 22}px)}
.bands{position:absolute;left:0;top:${bandsTop}px;display:flex;flex-direction:column;align-items:flex-start;gap:0}
.band{position:relative;padding:0 48px 0 64px}
.band::before{content:"";position:absolute;inset:0 0 0 -80px;transform:skewX(-${SLANT}deg);transform-origin:0 100%;box-shadow:0 18px 44px rgba(0,0,0,.35)}
.band > span{position:relative;display:block;font-family:'Bebas Neue';line-height:1}
.b1::before{background:${CI.olive}}
.b1 > span{font-size:124px;padding-top:14px;color:#fff}
.b2::before{background:#fff}
.b2 > span{font-size:206px;padding-top:16px;color:${CI.dark};margin-bottom:-12px}
.b2 > span em{font-style:normal;color:${CI.olive}}
.pill{position:absolute;right:64px;top:${tall ? 300 : 92}px;font-weight:700;font-size:24px;letter-spacing:.12em;text-transform:uppercase;background:${CI.dark};padding:13px 22px 11px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.stack{top:${bandsTop + (tall ? 380 : 370)}px;bottom:${tall ? 420 : 62}px}
.sub{font-size:32px;font-weight:600;color:rgba(255,255,255,.9)}
.checks{list-style:none;display:grid;gap:14px;margin-top:18px}
.checks li{display:flex;align-items:center;gap:22px;background:#fff;color:${CI.dark};border-radius:14px;padding:18px 24px;font-size:31px;font-weight:700;line-height:1.2;box-shadow:0 14px 34px rgba(0,0,0,.3)}
.checks li i{flex:0 0 auto;width:50px;height:50px;border-radius:10px;background:${CI.olive};display:grid;place-items:center}
.checks li i svg{width:32px;height:32px}
.checks li small{display:block;font-size:23px;font-weight:600;color:#5d6862;margin-top:2px}
.foot{justify-content:space-between;padding-top:24px}
.foot b{font-family:'Bebas Neue';font-weight:400;font-size:50px;line-height:1;letter-spacing:.03em}
.foot b > span:not(.e){display:block;font-family:'Red Hat Text';font-size:24px;font-weight:600;letter-spacing:0;color:rgba(255,255,255,.72);margin-top:8px}
`;
  return page(w, h, css, `
<div class="photo" style="left:0;top:0;width:${w}px;height:${P}px;background-position:${tall ? '66% 40%' : '66% 50%'}"></div>
<div class="s1"></div>
${badge(`left:40px;top:${tall ? 270 : 56}px`, 270)}
<div class="pill">${T.stelle} ${T.mwd}</div>
<div class="bands"><div class="band b1"><span>Du fährst</span></div><div class="band b2"><span><em>Kipper?</em> ${em(E.lkw, 'font-size:.56em;top:-.2em')}</span></div></div>
<div class="stack">
  <div class="sub">Dann passt du zu uns, wenn du … ${em(E.unten)}</div>
  <ul class="checks">
    <li><i>${ICON_CHECK}</i><span>einen LKW-Führerschein C/CE hast</span></li>
    <li><i>${ICON_CHECK}</i><span>Erfahrung im Kipperbetrieb mitbringst</span></li>
    <li><i>${ICON_CHECK}</i><span>Baustellenverkehr fahren willst<small>im Umkreis von 50&nbsp;km um ${T.ort} – kein Fernverkehr</small></span></li>
  </ul>
  <div class="foot"><b>Alle drei Haken? ${em(E.haken, 'font-size:.82em;top:-.04em')}<span>Bewerben in 60 Sek. – ohne Lebenslauf</span></b><span class="btn">Bewerben${ICON_ARROW}</span></div>
</div>
${decoBottom(tall)}`);
}

/* =====================================================================
   MOTIV 3 · REVIER – Problem → Lösung: "Genug vom Fernverkehr?"
   Große Zahl, Foto im Schrägfenster, daneben die zwei Logo-Balken.
   ===================================================================== */
function motivRevier({ w, h, tall, quer }) {
  if (quer) return revierQuer();
  const winH = tall ? 400 : 350;
  const t = Math.tan(SLANT * Math.PI / 180);
  const css = `${BADGE_CSS}
.stack{top:${tall ? 270 : 64}px;bottom:${tall ? 420 : 62}px}
.row{display:flex;justify-content:space-between;align-items:center}
.row .lg{width:230px}
.kicker{font-size:30px}
h1{margin-top:${tall ? 14 : 16}px}
h1 .l1{display:block;font-size:${tall ? 140 : 132}px;line-height:.9}
h1 .l2{display:flex;align-items:flex-end;gap:26px}
h1 .l2 b{font-weight:400;font-size:${tall ? 300 : 280}px;line-height:.8;color:${CI.acc};padding-top:.08em}
h1 .l2 small{font-family:'Red Hat Text';font-size:31px;font-weight:700;letter-spacing:0;line-height:1.25;color:rgba(255,255,255,.9);padding-bottom:10px}
.win{position:relative;height:${winH}px;margin:${tall ? 30 : 30}px -64px 0;flex:0 0 auto}
.win .frame{position:absolute;top:0;bottom:0;left:${150}px;right:-${Math.round(winH * t) + 40}px;transform:skewX(-${SLANT}deg);transform-origin:0 100%;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.45)}
.win .photo{top:0;bottom:0;left:-${Math.round(winH * t) + 30}px;right:-60px;transform:skewX(${SLANT}deg);transform-origin:0 100%;background-position:54% 64%}
.text{margin-top:${tall ? 26 : 28}px}
.text p{font-size:${tall ? 34 : 32}px;font-weight:600;line-height:1.3;color:rgba(255,255,255,.9)}
.text p b{color:#fff}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}
.chips{flex-wrap:nowrap}
.chips > span{white-space:nowrap;font-size:23px;font-weight:700;border:2px solid rgba(185,207,127,.55);color:${CI.acc};padding:9px 15px 8px;border-radius:999px}
.foot{padding-top:24px}
`;
  return page(w, h, css, `
<div class="stack">
  <div class="row"><div class="kicker">Genug vom Fernverkehr? ${em(E.strasse)}</div><div class="lg"><img class="logo" src="${LOGO}" alt="Graf"></div></div>
  <h1 class="d"><span class="l1">Dein Revier:</span><span class="l2"><b>50 km.</b><small>Umkreis um<br>${T.ort}.</small></span></h1>
  <div class="win">
    ${bar(-30, 0, 70, winH, CI.olive, 'top:0')}${bar(62, 0, 30, winH, CI.green, 'top:0')}
    <div class="frame"><div class="photo"></div></div>
  </div>
  <div class="text">
    <p><b>${T.stelle} ${T.mwd}</b> für den Kipper im Baustellenverkehr. Mit LKW-Führerschein C/CE und Kipper-Erfahrung.</p>
    <div class="chips">${CHIPS_E.map(([e, x]) => `<span>${em(e)} ${x}</span>`).join('')}</div>
  </div>
  <div class="foot"><span class="btn">${T.cta}${ICON_ARROW}</span><small>${T.ctaKlein}</small></div>
</div>
${decoBottom(tall)}`);
}

/* =====================================================================
   QUERFORMAT 1200 × 628 (1.91 : 1) – Feed quer, Marketplace, Audience
   Network. Text links auf Anthrazit, Foto rechts im Schrägfenster mit
   den zwei Logo-Balken davor. Inhalte wie im Post, nur kompakter.
   ===================================================================== */
const QW = 1200, QH = 628, QPAD = 44;
const QT = Math.tan(SLANT * Math.PI / 180);
/* Fotofenster rechts: x0 = linke Unterkante des Fensters */
const quarFenster = (x0, bg) => `
${bar(x0 - 122, 0, 64, QH, CI.olive)}${bar(x0 - 46, 0, 24, QH, CI.green)}
<div class="qwin" style="left:${x0}px"><div class="photo" style="${bg}"></div></div>`;
const QUER_CSS = (x0, rechts = 60) => `
.qwin{position:absolute;top:0;height:${QH}px;width:${QW}px;transform:skewX(-${SLANT}deg);transform-origin:0 100%;overflow:hidden}
.qwin .photo{top:0;bottom:0;left:-${Math.round(QH * QT) + 20}px;width:${QW - x0 + Math.round(QH * QT) + 80}px;transform:skewX(${SLANT}deg);transform-origin:0 100%}
.stack{position:absolute;left:${QPAD}px;top:40px;bottom:40px;right:${QW - x0 + rechts}px;display:flex;flex-direction:column}
.qlogo{width:170px}
.foot{margin-top:auto;display:flex;align-items:center;gap:18px}
.btn{font-size:30px;padding:15px 22px 11px;border-radius:9px;gap:12px;box-shadow:0 12px 30px rgba(0,0,0,.38),inset 0 -4px 0 rgba(0,0,0,.18)}
.btn svg{width:24px;height:24px;margin-top:-4px}
.foot small{font-size:15px;line-height:1.3;font-weight:600;color:rgba(255,255,255,.72)}
`;

function stelleQuer() {
  const x0 = 660;
  const css = `${QUER_CSS(x0, 20)}
.stoerer{position:absolute;right:40px;top:36px;width:146px;height:146px;border-radius:50%;background:${CI.acc};color:${CI.dark};display:grid;place-content:center;text-align:center;transform:rotate(-9deg);box-shadow:0 12px 30px rgba(0,0,0,.35)}
.stoerer::after{content:"";position:absolute;inset:6px;border-radius:50%;border:2px solid rgba(27,31,29,.55)}
.stoerer small{font-weight:800;font-size:15px;letter-spacing:.14em;text-transform:uppercase}
.stoerer b{font-family:'Bebas Neue';font-weight:400;font-size:64px;line-height:.86;margin-top:3px}
.kicker{font-size:17px;margin-top:24px}
h1{font-size:108px;margin-top:4px;white-space:nowrap}
h1 span{font-size:.42em;color:${CI.acc};margin-left:10px;letter-spacing:.04em}
.sub{font-size:19px;font-weight:600;color:rgba(255,255,255,.86);margin-top:6px}
.list{gap:10px;margin-top:22px;justify-items:start}
.list li{font-size:21px;gap:10px}
.list i{width:26px;height:26px;margin-top:-1px;border-radius:6px;background:${CI.olive}}
.bieten{display:flex;gap:16px;margin-top:18px;font-size:16px;font-weight:700;color:${CI.acc}}
.bieten > span{display:flex;align-items:center;gap:6px;white-space:nowrap}
.bieten .e{font-size:19px}
`;
  return page(QW, QH, css, `
${quarFenster(x0, 'background-position:44% 40%')}
<div class="stoerer"><small>Umkreis</small><b>50 km</b></div>
<div class="stack">
  <div class="qlogo"><img class="logo" src="${LOGO}" alt="Graf"></div>
  <div class="kicker">Wir suchen dich als</div>
  <h1 class="d">${T.stelle}<span>${T.mwd}</span></h1>
  <div class="sub">${em(E.lkw)} Kipper im Baustellenverkehr · ${em(E.ort)} Standort ${T.ort}</div>
  <ul class="list">${T.muss.map(x => `<li><i>${ICON_CHECK}</i><span>${x}</span></li>`).join('')}</ul>
  <div class="bieten">${[[E.geld, 'Übertarifliche Prämien'], [E.schutz, 'Altersvorsorge'], [E.hand, 'Seit 1934']].map(([e, x]) => `<span>${em(e)}${x}</span>`).join('')}</div>
  <div class="foot"><span class="btn">${T.cta}${ICON_ARROW}</span><small>${T.ctaKlein}</small></div>
</div>`);
}

function checkQuer() {
  const x0 = 720;
  const css = `${QUER_CSS(x0, 100)}
.row{display:flex;align-items:center;gap:18px}
.row .qlogo{width:150px}
.pill{font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;background:${CI.olive};padding:8px 13px 7px;border-radius:999px;white-space:nowrap}
.bands{display:flex;flex-direction:column;align-items:flex-start;margin:16px 0 0 -${QPAD}px}
.band{position:relative;padding:0 30px 0 ${QPAD}px}
.band::before{content:"";position:absolute;inset:0 0 0 -60px;transform:skewX(-${SLANT}deg);transform-origin:0 100%;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.band > span{position:relative;display:block;font-family:'Bebas Neue';line-height:1}
.b1::before{background:${CI.olive}}
.b1 > span{font-size:62px;padding-top:7px;color:#fff}
.b2::before{background:#fff}
.b2 > span{font-size:104px;padding-top:8px;color:${CI.olive};margin-bottom:-6px}
.checks{list-style:none;display:grid;gap:9px;margin-top:14px}
.checks li{display:flex;align-items:center;gap:12px;background:#fff;color:${CI.dark};border-radius:9px;padding:9px 14px;font-size:19px;font-weight:700;line-height:1.2;box-shadow:0 8px 20px rgba(0,0,0,.3)}
.checks li i{flex:0 0 auto;width:28px;height:28px;border-radius:6px;background:${CI.olive};display:grid;place-items:center}
.checks li i svg{width:18px;height:18px}
.checks li small{display:block;font-size:14px;font-weight:600;color:#5d6862;margin-top:1px}
.foot{gap:24px}
.foot b{font-family:'Bebas Neue';font-weight:400;font-size:32px;line-height:1;letter-spacing:.03em}
`;
  return page(QW, QH, css, `
${quarFenster(x0, 'background-size:900px 1200px;background-position:-74px -250px')}
<div class="stack">
  <div class="row"><div class="qlogo"><img class="logo" src="${LOGO}" alt="Graf"></div><div class="pill">${T.stelle} ${T.mwd}</div></div>
  <div class="bands"><div class="band b1"><span>Du fährst</span></div><div class="band b2"><span>Kipper? ${em(E.lkw, 'font-size:.56em;top:-.2em')}</span></div></div>
  <ul class="checks">
    <li><i>${ICON_CHECK}</i><span>einen LKW-Führerschein C/CE hast</span></li>
    <li><i>${ICON_CHECK}</i><span>Erfahrung im Kipperbetrieb mitbringst</span></li>
    <li><i>${ICON_CHECK}</i><span>Baustellenverkehr fahren willst<small>Umkreis 50&nbsp;km um ${T.ort} – kein Fernverkehr</small></span></li>
  </ul>
  <div class="foot"><b>Alle drei Haken? ${em(E.haken, 'font-size:.82em;top:-.04em')}</b><span class="btn">Bewerben${ICON_ARROW}</span></div>
</div>`);
}

function revierQuer() {
  const x0 = 720;
  const css = `${QUER_CSS(x0)}
.row{display:flex;justify-content:space-between;align-items:center}
.row .qlogo{width:150px}
.kicker{font-size:17px}
h1{margin-top:14px}
h1 .l1{display:block;font-size:80px;line-height:.9}
h1 .l2{display:flex;align-items:flex-end;gap:16px}
h1 .l2 b{font-weight:400;font-size:186px;line-height:.8;color:${CI.acc};padding-top:.08em}
h1 .l2 small{font-family:'Red Hat Text';font-size:19px;font-weight:700;letter-spacing:0;line-height:1.25;color:rgba(255,255,255,.9);padding-bottom:6px}
.text p{margin-top:18px;font-size:19px;font-weight:600;line-height:1.32;color:rgba(255,255,255,.9)}
.text p b{color:#fff}
.chips{display:flex;gap:8px;margin-top:12px}
.chips > span{white-space:nowrap;font-size:15px;font-weight:700;border:1.5px solid rgba(185,207,127,.55);color:${CI.acc};padding:6px 10px 5px;border-radius:999px}
.chips{gap:7px}
`;
  return page(QW, QH, css, `
${quarFenster(x0, 'background-size:1200px 1600px;background-position:-6px -628px')}
<div class="stack">
  <div class="row"><div class="kicker">Genug vom Fernverkehr? ${em(E.strasse)}</div><div class="qlogo"><img class="logo" src="${LOGO}" alt="Graf"></div></div>
  <h1 class="d"><span class="l1">Dein Revier:</span><span class="l2"><b>50 km.</b><small>Umkreis um<br>${T.ort}.</small></span></h1>
  <div class="text">
    <p><b>${T.stelle} ${T.mwd}</b> für den Kipper im Baustellenverkehr. Mit LKW-Führerschein C/CE und Kipper-Erfahrung.</p>
    <div class="chips">${CHIPS_E.map(([e, x]) => `<span>${em(e)} ${x}</span>`).join('')}</div>
  </div>
  <div class="foot"><span class="btn">${T.cta}${ICON_ARROW}</span><small>${T.ctaKlein}</small></div>
</div>`);
}

/* =====================================================================
   FACEBOOK · Profilbild 1080 × 1080 – nur das Original-Logo, mittig,
   mit viel Rand für den runden Zuschnitt.
   ===================================================================== */
function fbProfil() {
  const css = `
body{background:radial-gradient(circle at 50% 50%,#272e2a 0,${CI.dark} 70%)}
.lg{position:absolute;left:50%;top:50%;width:600px;transform:translate(-50%,-50%)}
`;
  return page(1080, 1080, css, `<div class="lg"><img class="logo" src="${LOGO}" alt="Graf"></div>`);
}

/* =====================================================================
   FACEBOOK · Titelbild 1640 × 856 – alles Wichtige in der mittigen
   Sicherheitszone 1092 × 616 (x 274–1366, y 120–736), unten rechts
   nur Foto (Platz für den Button).
   ===================================================================== */
function fbTitel() {
  const w = 1640, h = 856;
  const x0 = 1080;                             // linke Unterkante des Fotofensters
  const t = Math.tan(SLANT * Math.PI / 180);
  const css = `
.win{position:absolute;top:0;height:${h}px;left:${x0}px;width:${w}px;transform:skewX(-${SLANT}deg);transform-origin:0 100%;overflow:hidden}
.win .photo{top:0;bottom:0;left:-${Math.round(h * t) + 20}px;width:${w - x0 + Math.round(h * t) + 80}px;transform:skewX(${SLANT}deg);transform-origin:0 100%;background-size:auto 165%;background-position:30% 58%}
.txt{position:absolute;left:300px;top:168px;width:720px}
.txt .lg{width:330px;margin-bottom:34px}
h1{font-size:116px}
h1 em{font-style:normal;color:${CI.acc}}
.txt p{font-size:30px;font-weight:600;color:rgba(255,255,255,.86);margin-top:18px}
.pill{display:inline-block;margin-top:28px;font-weight:700;font-size:23px;letter-spacing:.1em;text-transform:uppercase;background:${CI.olive};padding:12px 22px 10px;border-radius:999px}
`;
  return page(w, h, css, `
${bar(x0 - 150, 0, 80, h, CI.olive)}${bar(x0 - 54, 0, 30, h, CI.green)}
<div class="win"><div class="photo"></div></div>
<div class="txt">
  <div class="lg"><img class="logo" src="${LOGO}" alt="Graf"></div>
  <h1 class="d">Wir bauen<br>in die <em>Zukunft.</em></h1>
  <p>Erdbau · Tiefbau · Straßenbau – seit 1934.</p>
  <div class="pill">Wir stellen ein: LKW-Fahrer (m/w/d)</div>
</div>`);
}

/* ---------- Auftrag ---------- */
// Ordner = Platzierung im Werbeanzeigenmanager
const FORMATE = {
  story:      { w: 1080, h: 1920, tall: true },                // 9:16  · Stories, Reels
  post:       { w: 1080, h: 1350, tall: false },               // 4:5   · Feed
  querformat: { w: QW,   h: QH,   tall: false, quer: true },   // 1.91:1 · Feed quer, Marketplace
};
const KURZ = { story: 'story', post: 'post', querformat: 'quer' };
const MOTIVE = { stelle: motivStelle, check: motivCheck, revier: motivRevier };
const JOBS = [];
for (const [f, fmt] of Object.entries(FORMATE))
  for (const [m, fn] of Object.entries(MOTIVE))
    JOBS.push({ datei: `${f}/graf-lkw-${m}-${KURZ[f]}-${fmt.w}x${fmt.h}.png`, w: fmt.w, h: fmt.h, html: fn(fmt),
      // Story: oben ~250 px und unten ~420 px liegen unter der App-Oberfläche
      safe: fmt.tall ? { sel: '.stack,.badge,.stoerer,.pill', x0: 0, y0: 250, x1: 1080, y1: 1500 } : null,
      // Querformat: Text darf die Logo-Balken vor dem Foto nicht berühren
      kante: fmt.quer ? true : false });
JOBS.push({ datei: 'facebook/facebook-profilbild-1080x1080.png', w: 1080, h: 1080, html: fbProfil(), rund: true });
JOBS.push({ datei: 'facebook/facebook-titelbild-1640x856.png',  w: 1640, h: 856,  html: fbTitel(),
  safe: { sel: '.txt', x0: 274, y0: 120, x1: 1366, y1: 736 } });

const nur = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const p = await ctx.newPage();
for (const job of JOBS) {
  if (nur.length && !nur.some(n => job.datei.includes(n))) continue;
  if (/undefined|NaN/.test(job.html.replace(/data:[^)"']+/g, ''))) throw new Error('Platzhalter im Text: ' + job.datei);
  const benutzt = [...new Set(job.html.replace(/data:[^)"']+/g, '').match(/\p{Extended_Pictographic}/gu) || [])];
  const fremd = benutzt.filter(x => !EMOJI_OK.has(x));
  if (fremd.length) throw new Error(`Emoji nicht in der eingebetteten Schrift: ${fremd.join(' ')} (${job.datei})`);
  await p.setViewportSize({ width: job.w, height: job.h });
  await p.setContent(job.html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const fehlt = await p.evaluate(list => list.filter(x => !document.fonts.check("40px 'Graf Emoji'", x)), benutzt);
  if (fehlt.length) throw new Error(`Emoji-Schrift liefert nicht: ${fehlt.join(' ')} (${job.datei})`);
  // Qualitätsprüfung: nichts darf aus dem Inhaltsbereich oder dem Bild laufen
  const fehler = await p.evaluate(({ W, H, S, R, K }) => {
    const out = [];
    for (const st of document.querySelectorAll('.stack')) {
      const r = st.getBoundingClientRect();
      if (st.scrollHeight > st.clientHeight + 1) out.push(`Inhalt ${st.scrollHeight - st.clientHeight}px zu hoch`);
      for (const el of st.querySelectorAll('*')) {
        const e = el.getBoundingClientRect();
        if (e.width && (e.right > r.right + 1 || e.left < r.left - 1) && !el.closest('.win') && !el.closest('.bands')) out.push('zu breit: ' + (el.className || el.tagName) + ' ' + Math.round(e.right));
      }
    }
    for (const el of document.querySelectorAll('h1,.txt,.pill,.btn,.badge .logo')) {
      const e = el.getBoundingClientRect();
      if (e.right > W || e.bottom > H || e.left < 0 || e.top < 0) out.push('außerhalb: ' + (el.className || el.tagName));
    }
    if (S) for (const el of document.querySelectorAll(S.sel)) {
      const e = el.getBoundingClientRect();
      if (e.left < S.x0 || e.top < S.y0 || e.right > S.x1 || e.bottom > S.y1)
        out.push(`außerhalb der Sicherheitszone: ${el.className} (${Math.round(e.left)},${Math.round(e.top)})–(${Math.round(e.right)},${Math.round(e.bottom)})`);
    }
    if (R) { // Profilbild: Logo muss vollständig im runden Ausschnitt liegen, mit Rand
      const e = document.querySelector('.lg').getBoundingClientRect();
      for (const [x, y] of [[e.left, e.top], [e.right, e.top], [e.left, e.bottom], [e.right, e.bottom]])
        if (Math.hypot(x - W / 2, y - H / 2) > W / 2 - 120) out.push('Logo zu nah am Kreisrand');
    }
    if (K) { // Querformat: Abstand zum ersten Logo-Balken (Schräge) – Text, Buttons, Karten
      const b = document.querySelector('.bar').getBoundingClientRect();   // umschließendes Rechteck des Balkens
      const t = Math.tan(23 * Math.PI / 180), xUnten = b.left;            // Unterkante links
      const teile = [...document.querySelectorAll('.stack .btn, .stack li, .stack .chips span, .stack img, .stack .pill, .stack .bieten span, .stack .band span')].map(e => [e, e.getBoundingClientRect()]);
      const walker = document.createTreeWalker(document.querySelector('.stack'), NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) { const n = walker.currentNode; if (!n.textContent.trim()) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) teile.push([n.parentElement, r]); }
      for (const [el, r] of teile) {
        const grenze = xUnten + (H - r.bottom) * t - 14;
        if (r.right > grenze) out.push(`berührt Balken: ${(el.className || el.tagName)} (${Math.round(r.right)} > ${Math.round(grenze)})`);
      }
    }
    return out;
  }, { W: job.w, H: job.h, S: job.safe || null, R: !!job.rund, K: !!job.kante });
  if (fehler.length) { console.error('✗', job.datei, fehler.join(' | ')); process.exitCode = 1; }
  mkdirSync(dirname(join(HERE, job.datei)), { recursive: true });
  await p.screenshot({ path: join(HERE, job.datei), clip: { x: 0, y: 0, width: job.w, height: job.h } });
  console.log('✓', job.datei, `${job.w}×${job.h}`);
}
await browser.close();
