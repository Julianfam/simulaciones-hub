// Prueba de ida y vuelta del idioma en los sitios publicados (teléfono Android): menú → simulación → cambio dentro → ⌂ / Atrás.
import puppeteer from 'puppeteer-core';
const HUB = process.argv[2] || 'https://micro-mundos.vercel.app/';
const SIMS = (process.env.ONLY ? [[process.env.ONLY, process.env.ONLY === 'digestivo' || process.env.ONLY === 'cerebro' ? '#mLang' : '#bLang']] : [['cuerpo', '#bLang'], ['cerebro', '#mLang'], ['acuario', '#bLang'], ['digestivo', '#mLang']]);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const res = []; const errs = [];
const ok = (name, cond, info) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (info ? '  [' + info + ']' : '')); };
for (const [id, btn] of SIMS) { try {
  const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); p.setDefaultNavigationTimeout(150000);
  p.on('pageerror', (e) => errs.push(id + ': ' + e.message));
  await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36');
  await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  // primer pintado: capturar idioma y texto de carga antes de que cargue la app
  await p.evaluateOnNewDocument(() => { document.addEventListener('DOMContentLoaded', () => { const l = document.getElementById('loading'); window.__firstPaint = { lang: document.documentElement.lang, loading: l ? l.textContent : null }; }); });
  await p.goto(HUB, { waitUntil: 'load' }); await sleep(1500);
  ok(id + ' hub abre en ES', (await p.evaluate(() => document.documentElement.lang)) === 'es');
  await p.click('#lang'); await sleep(400);
  const href = await p.evaluate((id) => [...document.querySelectorAll('#cards a')].map((a) => a.href).find((h) => h.toLowerCase().includes(id === 'acuario' ? 'acuario' : id)), id);
  ok(id + ' enlace lleva hub= y lang=en', /hub=/.test(href) && /lang=en/.test(href), href.replace(/hub=[^&]+/, 'hub=…'));
  await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 90000 }), p.evaluate((h) => { location.href = h; }, href)]);
  const fp = await p.evaluate(() => window.__firstPaint);
  ok(id + ' primer pintado en EN', fp && fp.lang === 'en' && (!fp.loading || !/[áéíóú]|Constru|Prepar|Encend/.test(fp.loading)), JSON.stringify(fp));
  await sleep(id === 'acuario' ? 14000 : 9000);
  const back1 = await p.evaluate(() => { const a = document.getElementById('hubBack'); return a ? a.textContent + ' ' + a.href : null; });
  ok(id + ' botón ⌂ en EN y vuelve con lang=en', back1 && /Menu/.test(back1) && /lang=en/.test(back1), back1);
  // Atrás del navegador → el menú sigue en EN
  await p.goBack({ waitUntil: 'load' }); await sleep(1200);
  ok(id + ' Atrás: menú sigue en EN', (await p.evaluate(() => document.documentElement.lang)) === 'en' && (await p.$eval('#lang', (e) => e.textContent)) === 'ES');
  await p.goForward({ waitUntil: 'load' }); await sleep(id === 'acuario' ? 14000 : 9000);
  // cambiar a ES dentro de la simulación
  await p.evaluate((btn) => { const e = document.querySelector(btn); if (e) e.click(); }, btn).catch(() => {});
  await p.waitForNavigation({ waitUntil: 'load', timeout: 60000 }).catch(() => {}); await sleep(id === 'acuario' ? 14000 : 9000);
  const st = await p.evaluate(() => ({ lang: document.documentElement.lang, back: (document.getElementById('hubBack') || {}).href, txt: (document.getElementById('hubBack') || {}).textContent }));
  ok(id + ' cambio a ES dentro de la sim', st.lang === 'es' && /lang=es/.test(st.back || '') && /Menú/.test(st.txt || ''), JSON.stringify(st));
  await p.screenshot({ path: `qa/local_roundtrip_${id}_es_phone.png` });
  // ⌂ Menú → el menú abre en ES y limpia ?lang de la URL
  await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.evaluate(() => document.getElementById('hubBack').click())]); await sleep(1500);
  const hub = await p.evaluate(() => ({ lang: document.documentElement.lang, url: location.href, title: document.title }));
  ok(id + ' ⌂ vuelve al menú en ES', hub.lang === 'es' && !/lang=/.test(hub.url), JSON.stringify(hub));
  // ⌂ también al revés: menú en ES → sim → cambio a EN → ⌂ → menú en EN
  const href2 = await p.evaluate((id) => [...document.querySelectorAll('#cards a')].map((a) => a.href).find((h) => h.toLowerCase().includes(id === 'acuario' ? 'acuario' : id)), id);
  await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 90000 }), p.evaluate((h) => { location.href = h; }, href2)]); await sleep(id === 'acuario' ? 14000 : 9000);
  await p.evaluate((btn) => { const e = document.querySelector(btn); if (e) e.click(); }, btn).catch(() => {});
  await p.waitForNavigation({ waitUntil: 'load', timeout: 60000 }).catch(() => {}); await sleep(id === 'acuario' ? 14000 : 9000);
  await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.evaluate(() => document.getElementById('hubBack').click())]); await sleep(1500);
  const hub2 = await p.evaluate(() => ({ lang: document.documentElement.lang, btn: document.getElementById('lang').textContent }));
  ok(id + ' ES→EN dentro de la sim → ⌂ menú en EN', hub2.lang === 'en', JSON.stringify(hub2));
  if (id === 'cuerpo') await p.screenshot({ path: 'qa/local_roundtrip_hub_en_phone.png' });
  await ctx.close(); } catch (e) { res.push('FAIL ' + id + ' excepción: ' + e.message.slice(0, 120)); }
}
console.log(res.join('\n')); console.log('errores:', JSON.stringify(errs)); await b.close();
