// uso: node tools/shot.mjs url salida.png W H tipo(0 escritorio,1 teléfono,2 iPad)
import puppeteer from 'puppeteer-core';
const [url, out, W = '1440', H = '900', t = '0', wait = '3500'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); }); p.on('requestfailed', (r) => errs.push('reqfail: ' + r.url()));
if (t === '1') { await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36'); await p.setViewport({ width: +W, height: +H, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); }
else if (t === '2') { await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'); await p.setViewport({ width: +W, height: +H, deviceScaleFactor: 2, isMobile: true, hasTouch: true, isLandscape: +W > +H }); }
else await p.setViewport({ width: +W, height: +H });
await p.goto(url, { waitUntil: 'load' }); await new Promise((r) => setTimeout(r, +wait));
if (process.env.EVAL) console.log('eval', JSON.stringify(await p.evaluate(process.env.EVAL)));
if (process.env.HOVER) { await p.hover(process.env.HOVER); await new Promise((r) => setTimeout(r, 600)); }
await p.screenshot({ path: out, fullPage: process.env.FULL === '1' }); console.log(JSON.stringify({ out, errs })); await b.close();
