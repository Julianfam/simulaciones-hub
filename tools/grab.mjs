// uso: node tools/grab.mjs url salida.png espera_ms [W H] [eval]
import puppeteer from 'puppeteer-core';
const [url, out, wait = '8000', W = '1280', H = '720', ev = ''] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
await p.setViewport({ width: +W, height: +H }); await p.goto(url, { waitUntil: 'load', timeout: 120000 }); await new Promise((r) => setTimeout(r, +wait));
if (ev) console.log('eval', await p.evaluate(ev));
await p.screenshot({ path: out }); console.log(JSON.stringify({ out, errs })); await b.close();
