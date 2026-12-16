/**
 * Genera las imágenes Open Graph (1200x630) en public/og.png y public/og-en.png.
 * Uso: node scripts/og.cjs   (requiere Playwright con Chromium instalado)
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const root = path.resolve(__dirname, '..');
// Las fuentes van incrustadas: una página creada con setContent no puede leer file://.
const font = (p) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules', p)).toString('base64');

const copy = {
  es: {
    file: 'og.png',
    eyebrow: 'Einer Mosquera · Ciudad de Panamá',
    a: 'Construyo el ',
    acc: 'software',
    b: ' con el que las empresas operan.',
    role: 'Desarrollador full-stack',
    stack: 'ERP · APIs · Web · Móvil',
  },
  en: {
    file: 'og-en.png',
    eyebrow: 'Einer Mosquera · Panama City',
    a: 'I build the ',
    acc: 'software',
    b: ' companies run on.',
    role: 'Full-stack developer',
    stack: 'ERP · APIs · Web · Mobile',
  },
};

const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Newsreader;font-weight:300;src:url(${font('@fontsource/newsreader/files/newsreader-latin-300-normal.woff2')})}
@font-face{font-family:Newsreader;font-weight:300;font-style:italic;src:url(${font('@fontsource/newsreader/files/newsreader-latin-300-italic.woff2')})}
@font-face{font-family:Geist;font-weight:100 900;src:url(${font('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')})}
@font-face{font-family:GeistMono;font-weight:100 900;src:url(${font('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0b0c0e;color:#ecebe6;font-family:Geist,sans-serif;position:relative}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgb(236 235 230/.05) 1px,transparent 1px),linear-gradient(90deg,rgb(236 235 230/.05) 1px,transparent 1px);background-size:80px 80px;mask-image:radial-gradient(ellipse at 70% 30%,#000 20%,transparent 75%)}
.glow{position:absolute;right:-160px;top:-220px;width:820px;height:640px;border-radius:50%;background:radial-gradient(closest-side,rgb(62 123 255/.28),transparent)}
.in{position:absolute;inset:72px 80px 64px;display:flex;flex-direction:column}
.eyebrow{display:flex;align-items:center;gap:14px;font-family:GeistMono,monospace;font-size:22px;letter-spacing:.06em;text-transform:uppercase;color:#cfcfca}
.dot{width:10px;height:10px;border-radius:50%;background:#8fd3ff;box-shadow:0 0 16px #8fd3ff}
h1{margin-top:auto;font-family:Newsreader,serif;font-weight:300;font-size:84px;line-height:1.02;letter-spacing:-.025em;max-width:20ch}
h1 i{color:#8fd3ff}
.foot{margin-top:44px;padding-top:26px;border-top:1px solid rgb(236 235 230/.14);display:flex;justify-content:space-between;font-size:26px}
.foot span:last-child{font-family:GeistMono,monospace;font-size:20px;color:#9a9c9f;align-self:center}
</style></head><body><div class="grid"></div><div class="glow"></div><div class="in">
<p class="eyebrow"><span class="dot"></span>${c.eyebrow}</p>
<h1>${c.a}<i>${c.acc}</i>${c.b}</h1>
<div class="foot"><span>${c.role}</span><span>${c.stack}</span></div>
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const c of Object.values(copy)) {
    await page.setContent(html(c), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(root, 'public', c.file), type: 'png' });
    console.log('public/' + c.file);
  }
  await browser.close();
})();
