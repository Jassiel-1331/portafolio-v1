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
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${font('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0a1628;color:#eaf1fa;font-family:Archivo,sans-serif;position:relative}
canvas{position:absolute;inset:0}
.panel{position:absolute;left:20px;right:20px;bottom:20px;padding:34px 44px 40px;border-radius:14px;background:#0a1628}
.quien{display:flex;justify-content:space-between;padding-bottom:22px;border-bottom:1px solid rgb(230 240 248/.32);font-size:25px;color:#9fb4cf}
.quien b{font-weight:600;font-stretch:108%;color:#eaf1fa}
h1{margin-top:26px;font-weight:500;font-stretch:108%;font-size:58px;line-height:1.08;letter-spacing:-.03em;text-wrap:balance}
</style></head><body><canvas width="1200" height="630"></canvas>
<div class="panel"><p class="quien"><b>Einer Mosquera</b><span>${c.role}</span></p><h1>${c.line}</h1></div><script>
// La escalera de luz del inicio (src/lib/campo.ts) en un instante fijo.
const W=1200,H=630,C=10,F=110,T=13.4,TAU=Math.PI*2,x=document.querySelector('canvas').getContext('2d'),im=x.createImageData(W,H);
const ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const fondo=[10,22,40],medio=[53,105,212],luz=[164,208,255],brillo=[248,242,228];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
const cx=W/2+(Math.floor((i-W/2)/C)+.5)*C,cy=(Math.floor(j/C)+.5)*C,f=Math.floor(cy/F);
const s=Math.sin(f*1.9+T*.31)*.06+Math.sin(f*.7-T*.23)*.04,o=cx/W*1.12+f*.085-.02+s;
const v=Math.max(ss(-.3,.74,Math.cos(TAU*o)),.52*Math.pow(.5+.5*Math.cos(TAU*(o*1.25-.62+s*.6)),2.2));
const tr=.5-.25*(Math.cos(TAU*(i+.5-W/2)/C)+Math.cos(TAU*(j+.5)/C));
let p=ss(1-v-.15,1-v+.15,tr);p=mix(p,1,ss(.93,.99,v))*ss(.012,.05,v);
const l=ss(.42,.8,v),g=.45+.9*Math.min(v*1.8,.62),k=(j*W+i)*4;
const nu=.92*ss(.55,1,Math.cos(TAU*o))*ss(.8,1,v),h=mix(ss(1-nu-.15,1-nu+.15,tr)*ss(.02,.06,nu),1,ss(.93,.99,nu));
for(let n=0;n<3;n++)im.data[k+n]=mix(fondo[n],mix(mix(medio[n]*g,luz[n],l),brillo[n],h),p);im.data[k+3]=255}
x.putImageData(im,0,0);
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
