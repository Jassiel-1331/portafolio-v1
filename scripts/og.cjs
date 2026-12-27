/**
 * Genera las imágenes Open Graph (1200x630) en public/og.png y public/og-en.png.
 * Uso: node scripts/og.cjs   (requiere Playwright con Chromium instalado)
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const root = path.resolve(__dirname, '..');
// La fuente va incrustada: una página creada con setContent no puede leer file://.
const font = (p) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules', p)).toString('base64');

const copy = {
  es: {
    file: 'og.png',
    role: 'Desarrollador full-stack · Panamá',
    line: 'Desarrollo sistemas empresariales, del modelo de datos a producción.',
  },
  en: {
    file: 'og-en.png',
    role: 'Full-stack developer · Panama',
    line: 'I build business systems, from the data model to production.',
  },
};

const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:SG;font-weight:100 900;font-stretch:50% 200%;src:url(${font('@fontsource-variable/science-gothic/files/science-gothic-latin-wdth-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#b9dcf2;color:#2a0a1b;font-family:SG,sans-serif;position:relative}
canvas{position:absolute;left:0;bottom:0}
.in{position:relative;padding:52px 60px}
.quien{display:flex;align-items:baseline;gap:18px;font-size:24px}
.quien b{font-size:32px;font-weight:600;font-stretch:125%;letter-spacing:-.02em}
h1{margin-top:22px;max-width:1060px;font-weight:500;font-stretch:104%;font-size:78px;line-height:.99;letter-spacing:-.045em;text-wrap:balance}
</style></head><body><canvas width="1200" height="206"></canvas><div class="in">
<p class="quien"><b>Einer Mosquera</b>${c.role}</p>
<h1>${c.line}</h1>
</div><script>
const x=document.querySelector('canvas').getContext('2d'),C=10,F=20.6,N=13;x.fillStyle='#2a0a1b';
const h=[.42,.55,.5,.7,.62,.86,.74,1,.8,.92,.66,.78,.58];
for(let c=0;c<120;c++){const a=h[Math.min(N-1,Math.floor(c/120*N))]*F;for(let f=0;f<21;f++){const v=Math.min(1,(a-f-.5)/12);if(v<=.02)continue;x.beginPath();x.arc(c*C+5,206-f*C-5,C*.74*Math.pow(v,.62),0,7);x.fill()}}
</script></body></html>`;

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
