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
    etapas: [['Modelo de datos', 'Pedido'], ['Servicio', 'POST /pedidos'], ['Interfaz', 'Nuevo pedido'], ['Producción', 'Pedido despachado']],
  },
  en: {
    file: 'og-en.png',
    role: 'Full-stack developer · Panama',
    line: 'I build business systems, from the data model to production.',
    etapas: [['Data model', 'Order'], ['Service', 'POST /orders'], ['Interface', 'New order'], ['Production', 'Order shipped']],
  },
};

const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Google Sans';font-weight:400 700;src:url(${font('@fontsource-variable/google-sans/files/google-sans-latin-opsz-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0b0b0d;color:#f5f5f3;font-family:'Google Sans';position:relative;overflow:hidden}
canvas{position:absolute;inset:0}
.texto{position:absolute;left:75px;top:90px;bottom:90px;width:570px;display:flex;flex-direction:column;justify-content:space-between}
h1{font-weight:600;font-size:60px;line-height:1.04;letter-spacing:-.028em;text-wrap:balance}
p{font-size:24px;line-height:1.4;color:#a9a9b2}b{display:block;font-weight:600;color:#f5f5f3}
.marco{position:absolute;left:720px;top:80px;width:405px;height:450px;margin:0;padding:0;list-style:none;display:grid;grid-template-rows:repeat(4,1fr);background:rgb(11 11 13/.8);border:2px solid #2a9c68}
.marco::before{content:'';position:absolute;left:35px;top:12.5%;height:75%;width:3px;background:#38d18c}li::before{content:'';position:absolute;left:-46px;top:calc(50% - 8px);width:16px;height:16px;border-radius:50%;background:#38d18c}
li{position:relative;display:flex;flex-direction:column;justify-content:center;margin-left:74px;font-size:19px;color:#a9a9b2}li b{font-size:27px;line-height:1.25}
</style></head><body><canvas width="1200" height="630"></canvas>
<div class="texto"><h1>${c.line}</h1><p><b>Einer Mosquera</b>${c.role}</p></div><ol class="marco">${c.etapas.map(([a, b]) => `<li>${a}<b>${b}</b></li>`).join('')}</ol><script>
// La luz de la presentación.
const x=document.querySelector('canvas').getContext('2d'),W=1200,H=630,im=x.createImageData(W,H),cx=720,cy=530,a=-34*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
const luz=(X,Y)=>{const p=X-cx,q=Y-cy;return Math.max(0,1-((p*c+q*s)/560)**2-((q*c-p*s)/265)**2)};
for(let j=0,o=0;j<H;j++)for(let i=0;i<W;i++,o+=4){const f=luz(i,j)**2.4*.36,g=(Math.random()+Math.random()-1)*1.5*(f>0);[11,11,13].forEach((b,n)=>im.data[o+n]=b+([56,209,140][n]-b)*f+g);im.data[o+3]=255}
x.putImageData(im,0,0);
x.fillStyle='#f5f5f3';
for(let X=45;X<W;X+=75)for(let Y=0;Y<H;Y+=6){x.globalAlpha=.1*luz(X,Y)**1.3;x.fillRect(X,Y,1,6)}
for(let Y=5;Y<H;Y+=75)for(let X=0;X<W;X+=6){x.globalAlpha=.1*luz(X,Y)**1.3;x.fillRect(X,Y,6,1)}
</script></body></html>`;

(async () => {
  const browser = await chromium.launch();
  for (const c of Object.values(copy)) {
    // Una pestaña por imagen: en la misma, el dibujo de la segunda fallaría al repetir sus variables.
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.setContent(html(c), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(root, 'public', c.file), type: 'png' });
    console.log('public/' + c.file);
  }
  await browser.close();
})();
