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

const img = 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'src/assets/pantallas/erp.webp')).toString('base64');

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
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${font('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0b131c;color:#e6f0f8;font-family:Archivo,sans-serif;position:relative}
.txt{position:absolute;left:64px;top:0;bottom:0;width:500px;display:flex;flex-direction:column;justify-content:center}
.quien{font-size:25px;font-weight:600;font-stretch:108%;color:#b5def5}
.rol{margin-top:2px;font-size:20px;color:#9bb1c2}
h1{margin-top:26px;font-weight:500;font-stretch:108%;font-size:47px;line-height:1.1;letter-spacing:-.025em;text-wrap:balance}
canvas{position:absolute;left:620px;top:112px;width:640px;height:407px;border-radius:14px;box-shadow:0 0 0 1px rgb(181 222 245/.15)}
</style></head><body><div class="txt"><p class="quien">Einer Mosquera</p><p class="rol">${c.role}</p><h1>${c.line}</h1></div>
<canvas width="1280" height="814"></canvas><script>
// La captura del ERP dibujada con puntos, igual que en el inicio del sitio.
window.listo=new Promise((ok)=>{const im=new Image();im.onload=()=>{
const C=10,W=128,H=81,m=document.createElement('canvas');m.width=W;m.height=H;const y=m.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(im,0,0,W,H);
const d=y.getImageData(0,0,W,H).data,x=document.querySelector('canvas').getContext('2d');x.fillStyle='#0e1823';x.fillRect(0,0,1280,814);x.fillStyle='#b5def5';
for(let j=0;j<=H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,r=d[k]/255,g=d[k+1]/255,b=d[k+2]/255,l=.299*r+.587*g+.114*b,cr=Math.max(r,g,b)-Math.min(r,g,b),t=.06+.8*Math.min(1,Math.max(0,(1-l)*1.25+cr*.9));
x.globalAlpha=.45+.55*t;x.beginPath();x.arc(i*C+5,j*C+5,C*.6*Math.sqrt(t),0,7);x.fill()}ok()};im.src='${img}'});
</script></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const c of Object.values(copy)) {
    await page.setContent(html(c), { waitUntil: 'load' });
    await page.evaluate(() => Promise.all([document.fonts.ready, window.listo]));
    await page.screenshot({ path: path.join(root, 'public', c.file), type: 'png' });
    console.log('public/' + c.file);
  }
  await browser.close();
})();
