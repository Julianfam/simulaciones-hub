// Menú principal de la colección: fondo cinematográfico en WebGL (niebla volumétrica, células bioluminiscentes con
// bokeh y paralaje, rayos de luz, curva tipo AgX, grano y viñeta) + tarjetas con vista previa animada. Funciona en file://.
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var q = new URLSearchParams(location.search), store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  // idioma compartido de la colección: ?lang= → 'mm_lang' (compartido) → 'hub_lang' → inglés; se guarda en cada cambio
  var norm = function (l) { return l === 'en' || l === 'es' ? l : null; };
  var lang = norm(q.get('lang')) || norm(store('mm_lang')) || norm(store('hub_lang')) || 'en';
  var persist = function () { store('mm_lang', lang); store('hub_lang', lang); };
  persist();
  if (q.has('lang')) { try { var cu = new URL(location.href); cu.searchParams.delete('lang'); history.replaceState(history.state, '', cu.href); } catch (e) {} } // así Atrás/recargar usan lo guardado
  var LOCAL = location.protocol === 'file:', coarse = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  var short = Math.min(innerWidth, innerHeight), tier = coarse ? (short >= 700 ? 'tablet' : 'phone') : 'desktop';
  document.documentElement.classList.add(tier);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var UI = { es: { pick: 'Simulaciones', pickGames: 'Juegos', pickGamesBlurb: 'Juega ya en el navegador — sin instalar', playFree: 'Jugar en el navegador · gratis', featured: 'Destacado', enter: 'Entrar', soon: 'Próximamente', web: 'Versión web', local: 'Versión instalada en este PC', webFallback: 'en línea', foot: 'Hecho con Grok Creations · usa ← → para moverte, Enter para entrar, L para idioma', lock: 'Bloqueado', donateTitle: 'Apoya Micro Mundos', donateBlurb: 'Simulaciones educativas gratis. Si te gustan, puedes dejar una propina opcional en Bitcoin.', donateCopy: 'Copiar', donateCopied: 'Copiado', donateNet: 'BTC · Bitcoin', suggestTitle: 'Comentarios y sugerencias', suggestBlurb: 'Puedes comentar un proyecto concreto. El nombre es opcional (puedes ser anónimo) y, si quieres el boletín, deja tu correo. Los comentarios no se publican: los leemos primero.', suggestName: 'Nombre (opcional)', suggestEmail: 'Correo (opcional)', suggestNews: 'Quiero recibir el boletín', suggestText: 'Tu comentario', suggestProject: 'Proyecto', suggestProjectPh: 'Elige un proyecto…', suggestProjectGeneral: 'Micro Mundos / general', suggestSend: 'Enviar', suggestThanks: 'Gracias — recibimos tu comentario y lo leeremos. No se publica en la página.', suggestThanksMail: 'Gracias — se abrió tu correo. Si no, pega el texto en un mail a', suggestCopied: 'Copiado — pégalo en un correo a', suggestNeed: 'Escribe un comentario primero.', suggestNeedProject: 'Elige un proyecto primero.', suggestNeedEmail: 'Escribe tu correo para recibir el boletín.', suggestWait: 'Espera un momento antes de enviar otro comentario.', suggestError: 'No se pudo enviar ahora. Puedes intentarlo de nuevo, o pegar el texto en un mail a', suggestSubject: 'Micro Mundos · comentario' },
            en: { pick: 'Simulations', pickGames: 'Games', pickGamesBlurb: 'Play now in the browser — no install', playFree: 'Play in the browser · free', featured: 'Featured', enter: 'Enter', soon: 'Coming soon', web: 'Web version', local: 'Installed on this PC', webFallback: 'online', foot: 'Made with Grok Creations · use ← → to move, Enter to open, L for language', lock: 'Locked', donateTitle: 'Support Tiny Worlds', donateBlurb: 'Free educational sims. If you like them, you can leave an optional tip in Bitcoin.', donateCopy: 'Copy', donateCopied: 'Copied', donateNet: 'BTC · Bitcoin', suggestTitle: 'Comments & suggestions', suggestBlurb: 'Leave a comment on a specific project. You can stay anonymous — name is optional — or leave your email if you want the newsletter. Comments are not published; we read them first.', suggestName: 'Name (optional)', suggestEmail: 'Email (optional)', suggestNews: 'Send me the newsletter', suggestText: 'Your comment', suggestProject: 'Project', suggestProjectPh: 'Choose a project…', suggestProjectGeneral: 'Tiny Worlds / general', suggestSend: 'Send', suggestThanks: 'Thanks — we received your comment and will read it. It is not published on the page.', suggestThanksMail: 'Thanks — your mail app opened. If not, paste the text in an email to', suggestCopied: 'Copied — paste it in an email to', suggestNeed: 'Write a comment first.', suggestNeedProject: 'Choose a project first.', suggestNeedEmail: 'Add your email to get the newsletter.', suggestWait: 'Please wait a moment before sending another comment.', suggestError: 'Could not send just now. You can try again, or paste the text in an email to', suggestSubject: 'Tiny Worlds · comment' } };
  function hrefFor(s) {
    var loc = LOCAL && window.LOCAL_SIMS && window.LOCAL_SIMS[s.id], base = loc || s.web; if (!base) return null;
    var me = location.href.split('#')[0].split('?')[0], sep = base.indexOf('?') >= 0 ? '&' : '?';
    return base + sep + 'hub=' + encodeURIComponent(me) + '&lang=' + lang;
  }
  function cardEl(s, i, T, opts) {
    opts = opts || {};
    var isGame = s.section === 'juegos';
    var li = document.createElement('li'); li.className = 'card' + (s.locked ? ' locked' : '') + (s.featured && isGame ? ' featured' : ''); li.style.setProperty('--acc', s.accent); li.style.setProperty('--i', i);
    var h = s.locked ? null : hrefFor(s), isLocal = LOCAL && window.LOCAL_SIMS && window.LOCAL_SIMS[s.id];
    var media = s.locked ? (s.art ? '<div class="art svg">' + s.art + '<span class="artEm">' + s.emoji + '</span></div>' : '<div class="art"><span>' + s.emoji + '</span></div>') : s.imgs.map(function (src, k) { return '<img src="' + src + '" alt="" loading="' + (i < 2 ? 'eager' : 'lazy') + '" class="' + (k === 0 ? 'on' : '') + '">'; }).join('');
    var tags = s.tags[lang].map(function (t) { return '<span>' + t + '</span>'; }).join('');
    var badges = [];
    if (s.locked) badges.push('<em class="badge">🔒 ' + T.soon + '</em>');
    else if (LOCAL && !isLocal) badges.push('<em class="badge web">🌐 ' + T.webFallback + '</em>');
    if (s.featured && isGame && !s.locked) badges.push('<em class="badge feat">★ ' + T.featured + '</em>');
    if (isGame && !s.locked) badges.push('<em class="badge play">' + T.playFree + '</em>');
    var badge = badges.join('');
    var inner = '<div class="media">' + media + '<div class="shade"></div>' + badge + '</div><div class="body"><h3><span class="em">' + s.emoji + '</span><span class="tt">' + s.title[lang] + '</span></h3><p>' + s.desc[lang] + '</p><div class="tags">' + tags + '</div>' +
      (s.locked ? '<span class="go off">' + T.lock + '</span>' : '<span class="go">' + T.enter + ' <b>▸</b></span>') + '</div>';
    li.innerHTML = s.locked ? '<div class="cin" tabindex="0" aria-disabled="true">' + inner + '</div>' : '<a class="cin" href="' + h + '">' + inner + '</a>';
    return li;
  }
  function render() {
    var T = UI[lang]; document.documentElement.lang = lang;
    document.title = BRAND.name[lang] + ' · ' + BRAND.tagline[lang];
    var nm = BRAND.name[lang].split(' '), h = $('#bName'); h.textContent = ''; nm.forEach(function (w, i) { var e = document.createElement('span'); e.className = i ? 'w2' : 'w1'; e.textContent = (i ? ' ' : '') + w; h.appendChild(e); }); h.setAttribute('aria-label', BRAND.name[lang]); $('#bTag').textContent = BRAND.tagline[lang]; $('#pick').textContent = T.pick; $('#lang').textContent = lang === 'es' ? 'EN' : 'ES';
    $('#mode').textContent = LOCAL ? '💻 ' + T.local : '🌐 ' + T.web; $('#foot').textContent = T.foot;
    var D = window.DONATE || {};
    var dt = $('#donateTitle'), db = $('#donateBlurb'), dn = $('#donateNet'), da = $('#donateAddr'), dc = $('#donateCopy');
    if (dt) dt.textContent = T.donateTitle;
    if (db) db.textContent = T.donateBlurb;
    if (dn) dn.textContent = T.donateNet || ((D.network || 'BTC') + ' · Bitcoin');
    if (da) da.textContent = D.btc || '';
    if (dc) { dc.textContent = T.donateCopy; dc.setAttribute('aria-label', T.donateCopy); }
    var st = $('#suggestTitle'), sb = $('#suggestBlurb'), snl = $('#suggestNameLbl'), stl = $('#suggestTextLbl'), ss = $('#suggestSend');
    var spl = $('#suggestProjectLbl'), sel = $('#suggestEmailLbl'), snw = $('#suggestNewsLbl');
    if (st) st.textContent = T.suggestTitle;
    if (sb) sb.textContent = T.suggestBlurb;
    if (spl) spl.textContent = T.suggestProject;
    if (snl) snl.textContent = T.suggestName;
    if (sel) sel.textContent = T.suggestEmail;
    if (snw) snw.textContent = T.suggestNews;
    if (stl) stl.textContent = T.suggestText;
    if (ss && !ss.classList.contains('sent') && !ss.disabled) { ss.textContent = T.suggestSend; ss.setAttribute('aria-label', T.suggestSend); }
    fillProjects();
    var sims = [], games = [];
    SIMS.forEach(function (s) { (s.section === 'juegos' ? games : sims).push(s); });
    var ul = $('#cards'); ul.innerHTML = '';
    sims.forEach(function (s, i) { ul.appendChild(cardEl(s, i, T)); });
    var pg = $('#pickGames'), pgb = $('#pickGamesBlurb'), ug = $('#cardsGames'), sec = $('#secGames');
    if (pg && ug) {
      if (games.length) {
        if (sec) sec.hidden = false;
        pg.hidden = false; pg.textContent = T.pickGames;
        if (pgb) { pgb.hidden = false; pgb.textContent = T.pickGamesBlurb; }
        ug.hidden = false; ug.innerHTML = '';
        games.forEach(function (s, i) { ug.appendChild(cardEl(s, i, T)); });
      } else {
        if (sec) sec.hidden = true;
        pg.hidden = true;
        if (pgb) pgb.hidden = true;
        ug.hidden = true; ug.innerHTML = '';
      }
    }
    tilt();
  }
  // vista previa en bucle: fundido entre fotogramas + Ken Burns (CSS)
  var fr = 0; setInterval(function () { if (document.hidden || reduce) return; fr++; document.querySelectorAll('.card:not(.locked) .media').forEach(function (m, j) { var im = m.querySelectorAll('img'); if (!im.length) return; var k = (fr + j) % im.length; im.forEach(function (x, n) { x.classList.toggle('on', n === k); }); }); }, 3400);
  // inclinación suave al pasar el ratón
  function tilt() { if (coarse || reduce) return; document.querySelectorAll('.card .cin').forEach(function (c) { c.onpointermove = function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = 'perspective(900px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg) translateY(-4px)'; c.style.setProperty('--mx', (x + 0.5) * 100 + '%'); c.style.setProperty('--my', (y + 0.5) * 100 + '%'); }; c.onpointerleave = function () { c.style.transform = ''; }; }); }
  $('#lang').onclick = function () { lang = lang === 'es' ? 'en' : 'es'; persist(); render(); };
  var copyBtn = $('#donateCopy');
  if (copyBtn) {
    copyBtn.onclick = function () {
      var addr = (window.DONATE && window.DONATE.btc) || ($('#donateAddr') && $('#donateAddr').textContent) || '';
      if (!addr) return;
      var T = UI[lang], done = function () {
        copyBtn.textContent = T.donateCopied;
        copyBtn.classList.add('copied');
        setTimeout(function () { copyBtn.textContent = T.donateCopy; copyBtn.classList.remove('copied'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(done).catch(function () {
          try { var ta = document.createElement('textarea'); ta.value = addr; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); } catch (e) {}
        });
      } else {
        try { var ta = document.createElement('textarea'); ta.value = addr; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); } catch (e) {}
      }
    };
  }
  function copyText(text, ok, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {
        try { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); ok(); } catch (e) { if (fail) fail(); }
      });
    } else {
      try { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); ok(); } catch (e) { if (fail) fail(); }
    }
  }
  function fillProjects() {
    var sel = $('#suggestProject');
    if (!sel) return;
    var prev = sel.value, T = UI[lang];
    sel.innerHTML = '';
    var ph = document.createElement('option');
    ph.value = '';
    ph.textContent = T.suggestProjectPh;
    sel.appendChild(ph);
    var gen = document.createElement('option');
    gen.value = 'general';
    gen.textContent = T.suggestProjectGeneral;
    sel.appendChild(gen);
    var sims = [], games = [];
    (window.SIMS || []).forEach(function (s) { (s.section === 'juegos' ? games : sims).push(s); });
    function group(label, list) {
      if (!list.length) return;
      var g = document.createElement('optgroup');
      g.label = label;
      list.forEach(function (s) {
        var o = document.createElement('option');
        o.value = s.id;
        o.textContent = s.title[lang];
        g.appendChild(o);
      });
      sel.appendChild(g);
    }
    group(T.pick, sims);
    group(T.pickGames, games);
    if (prev) {
      var ok = false;
      Array.prototype.forEach.call(sel.options, function (o) { if (o.value === prev) ok = true; });
      if (ok) sel.value = prev;
    }
  }
  function projectLabel(id) {
    if (!id || id === 'general') return UI[lang].suggestProjectGeneral;
    var found = null;
    (window.SIMS || []).forEach(function (s) { if (s.id === id) found = s; });
    return found ? found.title[lang] : id;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function suggestPayload() {
    var T = UI[lang];
    var projectEl = $('#suggestProject'), nameEl = $('#suggestName'), emailEl = $('#suggestEmail');
    var textEl = $('#suggestText'), newsEl = $('#suggestNews'), honeyEl = $('#suggestCompany');
    return {
      project: (projectEl && projectEl.value || '').trim(),
      projectLabel: projectLabel((projectEl && projectEl.value || '').trim()),
      name: (nameEl && nameEl.value || '').trim().slice(0, 80),
      email: (emailEl && emailEl.value || '').trim().slice(0, 200),
      newsletter: !!(newsEl && newsEl.checked),
      text: (textEl && textEl.value || '').trim().slice(0, 2000),
      company: (honeyEl && honeyEl.value || '').trim(),
      lang: lang
    };
  }
  function suggestBody(data) {
    var T = UI[lang], lines = [];
    lines.push(T.suggestProject + ': ' + data.projectLabel);
    if (data.name) lines.push(T.suggestName.replace(/\s*\(.*\)\s*$/, '') + ': ' + data.name);
    if (data.email) lines.push(T.suggestEmail.replace(/\s*\(.*\)\s*$/, '') + ': ' + data.email);
    lines.push(T.suggestNews + ': ' + (data.newsletter ? 'yes' : 'no'));
    lines.push('');
    lines.push(data.text);
    return lines.join('\n');
  }
  function mailtoFallback(data, T, status, sendBtn) {
    var email = (window.SUGGEST && window.SUGGEST.email) || '';
    var body = suggestBody(data);
    var subject = T.suggestSubject + ' · ' + data.projectLabel;
    var mailto = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    var opened = false;
    try {
      var a = document.createElement('a');
      a.href = mailto; a.style.display = 'none'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      opened = true;
    } catch (err) { opened = false; }
    var show = function (copied) {
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = T.suggestSend; sendBtn.classList.add('sent'); setTimeout(function () { sendBtn.classList.remove('sent'); }, 2200); }
      if (status) {
        status.hidden = false;
        status.className = 'suggestStatus fallback';
        status.textContent = (copied ? T.suggestCopied : T.suggestThanksMail) + ' ' + email;
      }
    };
    if (!opened) {
      copyText(body + '\n\n—\n' + email, function () { show(true); }, function () { show(true); });
      return;
    }
    show(false);
    var fallbackTimer = setTimeout(function () {
      if (document.hidden) return;
      copyText(body + '\n\n—\n' + email, function () {
        if (status) { status.hidden = false; status.className = 'suggestStatus fallback'; status.textContent = T.suggestCopied + ' ' + email; }
      });
    }, 900);
    document.addEventListener('visibilitychange', function once() {
      if (document.hidden) { clearTimeout(fallbackTimer); document.removeEventListener('visibilitychange', once); }
    });
  }
  var suggestForm = $('#suggestForm');
  if (suggestForm) {
    suggestForm.onsubmit = function (e) {
      e.preventDefault();
      var T = UI[lang];
      var status = $('#suggestStatus'), sendBtn = $('#suggestSend');
      var projectEl = $('#suggestProject'), textEl = $('#suggestText'), emailEl = $('#suggestEmail'), newsEl = $('#suggestNews');
      var data = suggestPayload();
      var showErr = function (msg, el) {
        if (status) { status.hidden = false; status.className = 'suggestStatus fallback'; status.textContent = msg; }
        if (el) el.focus();
      };
      if (data.company) {
        if (status) { status.hidden = false; status.className = 'suggestStatus'; status.textContent = T.suggestThanks; }
        return;
      }
      if (!data.project) { showErr(T.suggestNeedProject, projectEl); return; }
      if (!data.text) { showErr(T.suggestNeed, textEl); return; }
      if (data.newsletter && !validEmail(data.email)) { showErr(T.suggestNeedEmail, emailEl); return; }
      if (data.email && !validEmail(data.email)) { showErr(T.suggestNeedEmail, emailEl); return; }
      var now = Date.now(), last = 0;
      try { last = parseInt(store('tw_suggest_at') || '0', 10) || 0; } catch (err) { last = 0; }
      if (last && now - last < 45000) { showErr(T.suggestWait); return; }
      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = T.suggestSend; }
      var finishOk = function () {
        try { store('tw_suggest_at', String(Date.now())); } catch (err) {}
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = T.suggestSend; sendBtn.classList.add('sent'); setTimeout(function () { sendBtn.classList.remove('sent'); }, 2200); }
        if (status) { status.hidden = false; status.className = 'suggestStatus'; status.textContent = T.suggestThanks; }
        if (textEl) textEl.value = '';
        if (newsEl) newsEl.checked = false;
      };
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
      var opts = { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) };
      if (ctrl) opts.signal = ctrl.signal;
      var post = fetch('/api/suggest', opts);
      post.then(function (res) {
        return res.json().then(function (j) { return { res: res, j: j || {} }; }).catch(function () { return { res: res, j: {} }; });
      }).then(function (out) {
        clearTimeout(timer);
        if (out.res.status === 429) {
          if (sendBtn) sendBtn.disabled = false;
          showErr(T.suggestWait);
          return;
        }
        if (out.res.ok && out.j.ok) { finishOk(); return; }
        if (sendBtn) sendBtn.disabled = false;
        mailtoFallback(data, T, status, sendBtn);
      }).catch(function () {
        clearTimeout(timer);
        if (sendBtn) sendBtn.disabled = false;
        mailtoFallback(data, T, status, sendBtn);
      });
    };
  }
  // al volver con el botón Atrás (bfcache) o al regresar a la pestaña: releer el idioma guardado
  var resync = function () { var l = norm(store('mm_lang')) || norm(store('hub_lang')); if (l && l !== lang) { lang = l; render(); } };
  addEventListener('pageshow', function (e) { if (e.persisted) resync(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) resync(); });
  // teclado: flechas entre tarjetas, Enter abre, L idioma
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
    var cs = Array.prototype.slice.call(document.querySelectorAll('.card .cin')), i = cs.indexOf(document.activeElement);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); cs[(i + 1 + cs.length) % cs.length].focus(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); cs[(i - 1 + cs.length * 2) % cs.length].focus(); }
    else if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey) $('#lang').click();
  });
  render();
  // ---------- fondo WebGL ----------
  var cv = $('#bg'), gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: q.has('qa') });
  if (!gl) { document.documentElement.classList.add('nogl'); return; }
  var FS = [
    'precision highp float; uniform vec2 R; uniform float T; uniform vec2 M;',
    'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
    'float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }',
    'float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }',
    // capa de células bioluminiscentes (bokeh): celdas con un disco suave por celda
    'vec3 cells(vec2 uv, float sc, float sp, float blur, vec3 c1, vec3 c2){ vec2 p=uv*sc+vec2(T*sp*.3, -T*sp); vec2 i=floor(p), f=fract(p); vec3 col=vec3(0.);',
    '  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); float r=h(i+g); if(r<.55) continue; vec2 o=vec2(h(i+g+3.1),h(i+g+7.7))*.8+.1; o+=.12*vec2(sin(T*.4+r*20.),cos(T*.33+r*13.));',
    '    float d=length(g+o-f); float rad=.06+.14*h(i+g+1.3); float a=smoothstep(rad,rad*(1.-blur),d); float ring=smoothstep(rad*.98,rad*.8,d)*smoothstep(rad*.55,rad*.85,d)*.6;',
    '    col+=mix(c1,c2,h(i+g+5.))*(a*(.35+.65*blur)+ring*(1.-blur))*(.5+.5*sin(T*.7+r*40.)); } return col; }',
    'vec3 agx(vec3 x){ x=max(x,0.); x=x/(1.+x); x=pow(x,vec3(1.08)); float l=dot(x,vec3(.2126,.7152,.0722)); return mix(vec3(l),x,.92); }',
    'void main(){ vec2 uv=(gl_FragCoord.xy-.5*R)/R.y; vec2 m=M*.04;',
    '  float fog=fbm(uv*1.4+vec2(T*.02,T*.01)+m*.5), fog2=fbm(uv*3.1-vec2(T*.035,0.)+fog+m);',
    '  vec3 col=mix(vec3(.010,.016,.045),vec3(.02,.075,.11),fog*fog2*1.6);',
    '  col+=vec3(.20,.10,.32)*pow(fbm(uv*.9-vec2(0.,T*.015)+fog2*.6),3.)*.9;',
    // rayos de luz que bajan en diagonal
    '  float ray=pow(max(0.,sin((uv.x+uv.y*.45)*7.+fog*2.+T*.05)),12.)*smoothstep(-.6,.8,uv.y)*.12; col+=vec3(.35,.6,.75)*ray*fog;',
    '  col+=cells(uv+m*2.0,3.2,.035,.9,vec3(.25,.75,.9),vec3(.95,.8,.35))*.18;',
    '  col+=cells(uv+m*1.0,6.0,.05,.5,vec3(.3,.85,.95),vec3(.6,.45,1.))*.16;',
    '  col+=cells(uv+m*.4,13.,.07,.2,vec3(.5,.9,1.),vec3(1.,.85,.5))*.10;',
    '  float v=length(uv*vec2(.85,1.)); col*=1.-.65*smoothstep(.35,1.15,v);',
    '  col=agx(col*1.9); col+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.03;',
    '  gl_FragColor=vec4(col,1.); }'].join('\n');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uM = gl.getUniformLocation(pr, 'M');
  var scale = tier === 'phone' ? 0.45 : tier === 'tablet' ? 0.6 : 0.75, mx = 0, my = 0, tx = 0, ty = 0;
  function size() { var w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale); cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(uR, w, h); }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - 0.5; ty = 0.5 - e.clientY / innerHeight; });
  var t0 = performance.now(), last = 0, minDt = tier === 'phone' ? 33 : 0, slow = 0;
  function frame(now) { requestAnimationFrame(frame); if (document.hidden || now - last < minDt) return; var dt = now - last; last = now;
    if (dt > 60 && scale > 0.3) { if (++slow > 40) { scale -= 0.1; size(); slow = 0; } } else slow = Math.max(0, slow - 1);
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04; gl.uniform1f(uT, ((now - t0) / 1000) * (reduce ? 0.2 : 1) + 20); gl.uniform2f(uM, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  requestAnimationFrame(frame);
})();
