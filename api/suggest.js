'use strict';

// Destination is the same address already listed in src/config.js (SUGGEST.email).
// Kept here so the client does not have to post to a public form endpoint.
var TO = 'realismomagico57@gmail.com';
var MAX_TEXT = 2000;
var MAX_NAME = 80;
var MAX_EMAIL = 200;
var WINDOW_MS = 10 * 60 * 1000;
var MAX_HITS = 5;
var MIN_GAP_MS = 20 * 1000;

var hits = globalThis.__twSuggestHits || (globalThis.__twSuggestHits = new Map());

function allowedHost(hostname) {
  if (!hostname) return false;
  var h = String(hostname).toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1') return true;
  if (h === 'tiny-worlds-sims.vercel.app' || h === 'micro-mundos.vercel.app' || h === 'simulaciones-hub.vercel.app') return true;
  if (h === 'tinyworlds.dev' || h === 'www.tinyworlds.dev') return true;
  return h.endsWith('.vercel.app');
}

function hostFrom(url) {
  try { return new URL(url).hostname; } catch (e) { return ''; }
}

function clientIp(req) {
  var xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function prune(ip, now) {
  var list = (hits.get(ip) || []).filter(function (t) { return now - t < WINDOW_MS; });
  hits.set(ip, list);
  return list;
}

function rateLimited(ip) {
  var now = Date.now();
  var list = prune(ip, now);
  if (list.length && now - list[list.length - 1] < MIN_GAP_MS) return true;
  if (list.length >= MAX_HITS) return true;
  list.push(now);
  hits.set(ip, list);
  return false;
}

function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve({}); }
  }
  return new Promise(function (resolve, reject) {
    var raw = '';
    req.on('data', function (c) {
      raw += c;
      if (raw.length > 20000) {
        try { req.destroy(); } catch (e) {}
        reject(new Error('too large'));
      }
    });
    req.on('end', function () {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { resolve({}); }
    });
    req.on('error', reject);
  });
}

function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function okId(id) {
  return typeof id === 'string' && /^(general|[a-z0-9][a-z0-9_-]{0,39})$/.test(id);
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  var origin = req.headers.origin || '';
  var referer = req.headers.referer || req.headers.referrer || '';
  var originHost = hostFrom(origin);
  var refererHost = hostFrom(referer);
  var host = String(req.headers.host || '').split(':')[0];
  var allowed = (originHost && allowedHost(originHost)) || (refererHost && allowedHost(refererHost)) || (!origin && host && allowedHost(host));
  if (origin && allowedHost(originHost)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ ok: false, error: 'method' }));
  }
  if (!allowed) {
    res.statusCode = 403;
    return res.end(JSON.stringify({ ok: false, error: 'origin' }));
  }

  var body;
  try { body = await readBody(req); } catch (e) {
    res.statusCode = 413;
    return res.end(JSON.stringify({ ok: false, error: 'large' }));
  }
  body = body || {};

  var honey = String(body.company || body.website || body._honey || '').trim();
  if (honey) {
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true }));
  }

  var project = String(body.project || '').trim();
  var name = String(body.name || '').trim().slice(0, MAX_NAME);
  var email = String(body.email || '').trim().slice(0, MAX_EMAIL);
  var text = String(body.text || '').trim();
  var newsletter = body.newsletter === true || body.newsletter === 'yes' || body.newsletter === 'on';
  var lang = body.lang === 'es' ? 'es' : 'en';
  var projectLabel = String(body.projectLabel || project).trim().slice(0, 80);

  if (!okId(project)) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ ok: false, error: 'project' }));
  }
  if (!text || text.length > MAX_TEXT) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ ok: false, error: 'text' }));
  }
  if ((newsletter && !isEmail(email)) || (email && !isEmail(email))) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ ok: false, error: 'email' }));
  }

  var ip = clientIp(req);
  if (rateLimited(ip)) {
    res.statusCode = 429;
    return res.end(JSON.stringify({ ok: false, error: 'rate' }));
  }

  var subject = (lang === 'es' ? 'Micro Mundos · comentario · ' : 'Tiny Worlds · comment · ') + (projectLabel || project);
  var payload = {
    _subject: subject,
    _template: 'box',
    _captcha: 'false',
    project: projectLabel || project,
    project_id: project,
    name: name || '(anonymous)',
    message: text,
    newsletter: newsletter ? 'yes' : 'no',
    language: lang
  };
  if (email) {
    payload.email = email;
    payload._replyto = email;
  }

  try {
    var r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(TO), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    var data = await r.json().catch(function () { return {}; });
    var ok = r.ok || data.success === true || data.success === 'true';
    if (!ok) {
      res.statusCode = 502;
      return res.end(JSON.stringify({ ok: false, error: 'forward' }));
    }
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true }));
  } catch (e) {
    res.statusCode = 502;
    return res.end(JSON.stringify({ ok: false, error: 'forward' }));
  }
};
