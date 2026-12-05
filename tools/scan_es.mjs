// Busca restos de español en la interfaz de Acuario en inglés (texto visible + títulos) mientras la simulación corre.
import puppeteer from 'puppeteer-core';
const [url, mobile = '0', secs = '60'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
if (mobile === '1') { await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36'); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); }
else await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction('window.__ready', { timeout: 120000 });
const ES = /[áéíóúñ¿¡]|\b(el|la|los|las|del|una?|que|para|con|por|sus?|está|ahora|cámara|pez|peces|arrecife|huevos|comida|tortuga|cangrejo|pulpo|tiburón|medusa|limpieza|cardumen|hembra|macho|juvenil|clic|toca|ver|sonido|calidad|velocidad|pantalla|nadar|salir|días?)\b/i;
const seen = new Map();
const grab = async () => p.evaluate(() => { const out = []; const w = (n) => { if (n.nodeType === 3) { const t = n.nodeValue.trim(); if (t) out.push(t); return; } if (n.nodeType !== 1 || /SCRIPT|STYLE/.test(n.tagName)) return; if (n.title) out.push('[title] ' + n.title); if (n.tagName === 'OPTION') out.push('[opt] ' + n.textContent); for (let c = n.firstChild; c; c = c.nextSibling) w(c); }; w(document.body); out.push('[doc] ' + document.title); return out; });
await p.evaluate(() => { document.querySelector('.spd[data-s="16"]') && document.querySelector('.spd[data-s="16"]').click(); });
await p.evaluate(() => { const d = document.getElementById('bHelp'); if (d && getComputedStyle(d).display !== 'none') d.click(); });
const t0 = Date.now(); let i = 0;
while (Date.now() - t0 < +secs * 1000) {
  await p.evaluate((i) => { const q = window.__qa, cs = q.world.creatures.filter((c) => c.alive && !c.hidden); const c = cs[(i * 7) % cs.length]; if (c) q.select(c); if (i % 5 === 2) q.setCamMode(['eventos', 'saltos', 'libre', 'frontal'][i % 4]); if (i === 6) q.dayNight(); }, i++);
  await new Promise((r) => setTimeout(r, 1500));
  for (const s of await grab()) if (ES.test(s.replace(/\[(title|opt|doc)\] /, ''))) seen.set(s, (seen.get(s) || 0) + 1);
}
// modo Ser pez
await p.evaluate(() => document.getElementById('bFish').click()); await new Promise((r) => setTimeout(r, 1200));
for (const s of await grab()) if (ES.test(s.replace(/\[(title|opt|doc)\] /, ''))) seen.set(s, (seen.get(s) || 0) + 1);
await p.screenshot({ path: process.env.OUT || '/tmp/scan.png' });
console.log(JSON.stringify({ restos: [...seen.keys()], errs }, null, 1)); await b.close();
