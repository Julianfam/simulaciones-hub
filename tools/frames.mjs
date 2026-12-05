// uso: node tools/frames.mjs url prefijo n intervalo_ms espera_ms [pre-eval]
import puppeteer from 'puppeteer-core';
const [url, pre, n = '3', iv = '4000', wait = '10000', ev = ''] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 960, height: 600 }); await p.goto(url, { waitUntil: 'load', timeout: 120000 }); await new Promise((r) => setTimeout(r, +wait));
if (ev) await p.evaluate(ev).catch((e) => console.log('ev err', e.message));
const hide = () => { const s = document.createElement('style'); s.textContent = 'body>*:not(#view):not(canvas){visibility:hidden!important} #view, #view *{visibility:visible!important} #tags{display:none!important}'; document.head.appendChild(s); };
await p.evaluate(hide); await new Promise((r) => setTimeout(r, 600));
for (let i = 0; i < +n; i++) { await p.screenshot({ path: `${pre}${i}.jpg`, type: 'jpeg', quality: 72 }); if (i < n - 1) await new Promise((r) => setTimeout(r, +iv)); }
console.log('ok', pre); await b.close();
