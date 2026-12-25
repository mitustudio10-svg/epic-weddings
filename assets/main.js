// EPIC Weddings — comportament comú
(function () {
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    if (header) header.classList.toggle('solid', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menú mòbil
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.querySelector('.nav ul');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { menu.classList.remove('open'); });
    });
  }

  // Aparició suau en fer scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Si s'arriba al formulari amb ?servei=..., es marca el servei
  var params = new URLSearchParams(window.location.search);
  var servei = params.get('servei');
  if (servei) {
    var box = document.querySelector('input[name="serveis"][value="' + servei + '"]');
    if (box) box.checked = true;
  }


  // ---------- Moviment amb el scroll ----------
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (v) { return v * v * (3 - 2 * v); };

  // La foto del hero passa a ser una <img> per poder-hi fer zoom
  var hero = document.querySelector('.hero.has-img');
  var heroImg = null, heroInner = hero && hero.querySelector('.hero-inner');
  if (hero) heroImg = hero.querySelector('.hero-bg');     // ja ve escrita a l'HTML perquè es carregui abans
  if (hero && !heroImg) {
    var m = /url\(["']?([^"')]+)["']?\)/.exec(hero.getAttribute('style') || '');
    if (m) {
      heroImg = document.createElement('img');
      var mm = /--bgm:url\(["']?([^"')]+)["']?\)/.exec(hero.getAttribute('style') || '');
      var src = (mm && window.matchMedia('(max-width:700px),(max-width:1100px) and (orientation:portrait)').matches) ? mm[1] : m[1];
      heroImg.className = 'hero-bg'; heroImg.alt = ''; heroImg.src = src;
      if (hero.dataset.pos) heroImg.style.objectPosition = hero.dataset.pos;
      hero.insertBefore(heroImg, hero.firstChild); hero.classList.add('js-bg');
    }
  }

  // Els vídeos es baixen i es reprodueixen només quan s'hi arriba
  var vids = [].slice.call(document.querySelectorAll('video[data-auto]'));
  if (vids.length) {
    var engega = function (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if ('IntersectionObserver' in window) {
      var ojo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) engega(e.target); else e.target.pause(); });
      }, { rootMargin: '150px 0px' });
      vids.forEach(function (v) { ojo.observe(v); });
    } else vids.forEach(engega);
  }

  // Zoom suau a les fotos de la resta de la pàgina
  var zooms = [];
  // (desactivat: tant de zoom cansava; les fotos ara només apareixen amb el fos de .reveal)
  [].forEach(function (img) {
    var box = img.parentNode;
    if (box.closest('.tour')) return;
    box.classList.add('zoomable'); zooms.push(box);
  });

  var frase = document.querySelector('.tour .cap');       // la frase dels anells passa de difuminada a nítida un sol cop, sense moure's
  if (frase && !calm && 'IntersectionObserver' in window) {
    frase.classList.add('difumina');
    new IntersectionObserver(function (es, ob) {
      if (es[0].isIntersecting) { frase.classList.add('nitida'); ob.disconnect(); }
    }, { threshold: 0.15 }).observe(frase);
  }
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    if (heroImg && !calm) {
      var r = hero.getBoundingClientRect();
      var h = clamp(-r.top / r.height);
      heroImg.style.transform = 'scale(' + (1 + h * 0.18) + ')';
      if (heroInner) { heroInner.style.opacity = 1 - h * 1.6; heroInner.style.transform = 'translateY(' + (h * -60) + 'px)'; }
    }
    if (!calm) zooms.forEach(function (box) {
      var r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var k = clamp((vh - r.top) / (vh + r.height));      // 0 entra per baix, 1 surt per dalt
      box.style.setProperty('--z', (1.14 - 0.14 * ease(clamp(k * 1.6))).toFixed(4));
    });
  }
  // El dia en lateral: l'scroll vertical mou la tira de fotos cap a l'esquerra
  var lat = document.querySelector('.dia-lat'), tira = lat && lat.querySelector('.lat-tira'), barra = lat && lat.querySelector('.lat-barra i');
  var calmLat = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mesuraLat() { if (lat && !calmLat) lat.style.height = (tira.scrollWidth - window.innerWidth + window.innerHeight * 1.15) + 'px'; }
  function mouLat() {
    if (!lat || calmLat) return;
    var r = lat.getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp(-r.top / Math.max(1, r.height - vh));
    var dist = Math.max(0, tira.scrollWidth - window.innerWidth);
    tira.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
    if (barra) barra.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  mesuraLat(); window.addEventListener('resize', mesuraLat); window.addEventListener('load', mesuraLat);
  var frame0 = frame; frame = function () { frame0(); mouLat(); };
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  frame();
  // ...i també es pot passar amb el dit (o arrossegant amb el ratolí): el moviment lateral es tradueix en scroll de la pàgina
  if (lat && !calmLat) (function () {
    var pin = lat.querySelector('.lat-pin'), meta = null, viu = 0, x0 = 0, y0 = 0, p0 = 0, xs = [], agafat = false, meu = false;
    pin.style.touchAction = 'pan-y'; pin.style.cursor = 'grab'; pin.style.userSelect = pin.style.webkitUserSelect = 'none';
    var dalt = function () { return lat.getBoundingClientRect().top + window.scrollY; };
    var tram = function () { return Math.max(1, lat.offsetHeight - window.innerHeight); };
    var dist = function () { return Math.max(1, tira.scrollWidth - window.innerWidth); };
    var ara = function () { return clamp((window.scrollY - dalt()) / tram()) * dist(); };
    var pos = 0, tAbans = 0;
    var va = function (t) {      // s'acosta al destí amb suavitat, igual de ràpid a 60 que a 120 Hz
      viu = 0; if (meta === null) return;
      var fi = dalt() + clamp(meta / dist()) * tram(), dt = tAbans ? Math.min(60, t - tAbans) : 16; tAbans = t;
      pos += (fi - pos) * (1 - Math.exp(-dt / (meu ? 22 : 110)));
      var ja = Math.abs(fi - pos) < 0.6; if (ja) pos = fi;
      window.scrollTo({ top: pos, behavior: 'instant' });
      if (ja && !meu) { meta = null; return; }
      viu = requestAnimationFrame(va);
    };
    var cap = function (x) { meta = Math.max(0, Math.min(dist(), x)); if (!viu) { pos = window.scrollY; tAbans = 0; viu = requestAnimationFrame(va); } };
    var atura = function () { meta = null; if (viu) cancelAnimationFrame(viu); viu = 0; };
    pin.addEventListener('dragstart', function (e) { e.preventDefault(); });
    pin.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button) return;
      atura(); agafat = true; meu = false; x0 = e.clientX; y0 = e.clientY; xs = [];
    });
    window.addEventListener('pointermove', function (e) {
      if (!agafat || !e.isPrimary) return;
      var dx = e.clientX - x0;
      if (!meu) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
        meu = true; p0 = ara(); x0 = e.clientX; dx = 0; pin.style.cursor = 'grabbing';
      }
      xs.push([e.timeStamp, e.clientX]); if (xs.length > 6) xs.shift();
      cap(p0 - dx);
    });
    var deixa = function (e) {
      if (!agafat || !e.isPrimary) return;
      agafat = false; if (!meu) return;
      meu = false; pin.style.cursor = 'grab';
      var a = xs[0], z = xs[xs.length - 1], v = z && z[0] > a[0] && e.timeStamp - z[0] < 80 ? (z[1] - a[1]) / (z[0] - a[0]) : 0;
      var on = p0 - ((z ? z[1] : x0) - x0) - v * 220;
      if (window.innerWidth <= 760) {      // al mòbil, sempre queda una foto centrada
        var t = tira.getBoundingClientRect().left, millor = null, c0 = tira.querySelectorAll('.lat-card'), pas = c0[1].offsetLeft - c0[0].offsetLeft;
        on = Math.max(p0 - pas, Math.min(p0 + pas, on));      // una foto per gest
        c0.forEach(function (c) {
          var r = c.getBoundingClientRect(), q = Math.max(0, Math.min(dist(), r.left - t + r.width / 2 - window.innerWidth / 2));
          if (millor === null || Math.abs(q - on) < Math.abs(millor - on)) millor = q;
        });
        on = millor;
      }
      cap(on);
    };
    window.addEventListener('pointerup', deixa); window.addEventListener('pointercancel', deixa);
    window.addEventListener('wheel', atura, { passive: true });
    pin.addEventListener('wheel', function (e) {      // gest lateral del trackpad
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); cap(ara() + e.deltaX);
    }, { passive: false });
  })();


  // ---------- Dies amb serveis ja reservats (del CRM): el calendari els marca i el formulari no els deixa triar ----------
  var OCUP = {}, SERVEIS4 = ['filmmaker', 'fotografia', 'festa-360', 'papereria'];
  var ocupCarregat = document.getElementById('form-casament') ? fetch((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8797' : 'https://epic-crm.mitustudio10.workers.dev') + '/api/public/ocupats')
    .then(function (r) { return r.ok ? r.json() : {}; }).then(function (o) { OCUP = o || {}; }).catch(function () {}) : null;

  // ---------- Selector de data propi (el del navegador és lleig i diferent a cada mòbil) ----------
  var campData = document.querySelector('#form-casament input[type="date"]');
  if (campData) (function () {
    var es = document.documentElement.lang === 'es', loc = es ? 'es-ES' : 'ca-ES';
    var TX = es ? { tria: 'Elegid el día', treu: 'Borrar', tanca: 'Cerrar', ant: 'Mes anterior', seg: 'Mes siguiente', dies: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], ple: 'Día completo', mig: 'Algunos servicios ya están reservados', llegenda: 'Algún servicio ya reservado' }
                : { tria: 'Trieu el dia', treu: 'Esborrar', tanca: 'Tancar', ant: 'Mes anterior', seg: 'Mes següent', dies: ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'], ple: 'Dia complet', mig: 'Alguns serveis ja estan reservats', llegenda: 'Algun servei ja reservat' };
    var amagat = document.createElement('input'); amagat.type = 'hidden'; amagat.name = campData.name;
    var caixa = document.createElement('div'); caixa.className = 'dia-camp';
    caixa.innerHTML = '<button type="button" class="dia-boto buit" id="' + campData.id + '" aria-haspopup="dialog" aria-expanded="false"><span>' + TX.tria + '</span><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="1"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button><div class="calendari" role="dialog"></div>';
    campData.replaceWith(caixa); caixa.appendChild(amagat);
    var boto = caixa.querySelector('.dia-boto'), cal = caixa.querySelector('.calendari');
    var avui = new Date(); avui.setHours(0, 0, 0, 0);
    var vist = new Date(avui.getFullYear(), avui.getMonth(), 1), triat = null;
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    var pinta = function () {
      var primer = (vist.getDay() + 6) % 7, dies = new Date(vist.getFullYear(), vist.getMonth() + 1, 0).getDate();
      var h = '<div class="cal-cap"><button type="button" data-m="-1" aria-label="' + TX.ant + '"' + (vist <= new Date(avui.getFullYear(), avui.getMonth(), 1) ? ' disabled' : '') + '>‹</button><b>' + (function (t) { return t.charAt(0).toUpperCase() + t.slice(1); })(vist.toLocaleDateString(loc, { month: 'long', year: 'numeric' })) + '</b><button type="button" data-m="1" aria-label="' + TX.seg + '">›</button></div><div class="cal-graella">';
      h += TX.dies.map(function (d) { return '<i>' + d + '</i>'; }).join('');
      for (var i = 0; i < primer; i++) h += '<span></span>';
      for (var d = 1; d <= dies; d++) {
        var dt = new Date(vist.getFullYear(), vist.getMonth(), d), k = iso(dt);
        var oc = OCUP[k] || [], ple = SERVEIS4.every(function (x) { return oc.indexOf(x) >= 0; });
        h += '<button type="button" data-d="' + k + '" class="' + (dt.getDay() === 0 || dt.getDay() === 6 ? 'cap-de-setmana ' : '') + (triat === k ? 'triat ' : '') + (ple ? 'ple' : oc.length ? 'mig' : '') + '"' +
          (dt < avui || ple ? ' disabled' : '') + (ple ? ' title="' + TX.ple + '"' : oc.length ? ' title="' + TX.mig + '"' : '') + '>' + d + '</button>';
      }
      cal.innerHTML = h + '</div>' + (/ (mig|ple)"/.test(h) ? '<div class="cal-llegenda"><i></i>' + TX.llegenda + '</div>' : '') + '<div class="cal-peu"><button type="button" data-treu>' + TX.treu + '</button><button type="button" data-tanca>' + TX.tanca + '</button></div>';
    };
    if (ocupCarregat) ocupCarregat.then(function () { if (caixa.classList.contains('obert')) pinta(); avisaDia(); });
    var avisaDia = function () { document.dispatchEvent(new CustomEvent('epic-dia', { detail: triat })); };
    var obre = function (o) { caixa.classList.toggle('obert', o); boto.setAttribute('aria-expanded', o); if (o) { pinta(); var r = cal.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: r.bottom - innerHeight + 16, behavior: 'smooth' }); } };
    boto.addEventListener('click', function () { obre(!caixa.classList.contains('obert')); });
    cal.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { vist = new Date(vist.getFullYear(), vist.getMonth() + +b.dataset.m, 1); pinta(); return; }
      if (b.hasAttribute('data-tanca')) return obre(false);
      if (b.hasAttribute('data-treu')) triat = null; else if (b.dataset.d) triat = b.dataset.d; else return;
      amagat.value = triat || '';
      boto.classList.toggle('buit', !triat);
      boto.querySelector('span').textContent = triat ? new Date(triat + 'T12:00:00').toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : TX.tria;
      obre(false);
      avisaDia();
    });
    document.addEventListener('click', function (e) { if (e.target.isConnected && !caixa.contains(e.target)) obre(false); });   // (si el botó ja s'ha redibuixat, no és un clic de fora)
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') obre(false); });
  })();

  // ---------- Quan es tria un dia: els serveis ja reservats es bloquegen i es diu què queda lliure ----------
  (function () {
    var tries = document.querySelectorAll('#form-casament .tria');
    if (!tries.length) return;
    var es = document.documentElement.lang === 'es', loc = es ? 'es-ES' : 'ca-ES';
    var NOM = es ? { filmmaker: 'el vídeo', fotografia: 'la fotografía', 'festa-360': 'la fiesta 360', papereria: 'la papelería' }
                 : { filmmaker: 'el vídeo', fotografia: 'la fotografia', 'festa-360': 'la festa 360', papereria: 'la papereria' };
    var llista = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (es ? ' y ' : ' i ') + a[a.length - 1]; };
    var avis = document.createElement('p'); avis.className = 'dia-avis'; avis.hidden = true; avis.setAttribute('role', 'status');
    var camp = document.querySelector('#form-casament .dia-camp:not(.hora-camp)');
    if (camp) camp.closest('.row').after(avis);
    var avis2 = avis.cloneNode(); document.querySelector('#form-casament .tries').before(avis2);
    document.addEventListener('epic-dia', function (ev) {
      var dia = ev.detail, oc = (dia && OCUP[dia]) || [];
      tries.forEach(function (t) {
        var i = t.querySelector('input[name=serveis]'), sv = i.value, ocupat = oc.indexOf(sv) >= 0;
        if (ocupat && i.checked) { i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }
        i.disabled = ocupat; t.classList.toggle('ocupat', ocupat);
        var et = t.querySelector('.tria-ocupat');
        if (ocupat && !et) { et = document.createElement('em'); et.className = 'tria-ocupat'; et.textContent = es ? 'Ya reservado ese día' : 'Ja reservat aquell dia'; t.querySelector('.tria-cap span').appendChild(et); }
        if (!ocupat && et) et.remove();
      });
      if (!oc.length) { avis.hidden = avis2.hidden = true; return; }
      var lliures = SERVEIS4.filter(function (x) { return oc.indexOf(x) < 0; }).map(function (x) { return NOM[x]; });
      var quan = new Date(dia + 'T12:00:00').toLocaleDateString(loc, { day: 'numeric', month: 'long' });
      var t = (es ? 'El ' + quan + ' ya tenemos reservado ' : 'El ' + quan + ' ja tenim reservat ') + llista(oc.map(function (x) { return NOM[x]; })) + '. ' +
        (es ? 'Aún tenemos disponible ' : 'Encara tenim disponible ') + llista(lliures) + '.';
      avis.textContent = avis2.textContent = t; avis.hidden = avis2.hidden = false;
    });
  })();

  // ---------- Selector d'hora propi, amb el mateix estil que el de la data ----------
  var campHora = document.querySelector('#form-casament select[name="hora"]');
  if (campHora) (function () {
    var es = document.documentElement.lang === 'es';
    var TX = es ? { tria: 'Aún no lo sabemos', tit: 'Hora de la ceremonia', treu: 'Aún no lo sabemos', tanca: 'Cerrar' }
                : { tria: 'Encara no ho sabem', tit: 'Hora de la cerimònia', treu: 'Encara no ho sabem', tanca: 'Tancar' };
    var hores = [].slice.call(campHora.options).map(function (o) { return o.value; }).filter(Boolean);
    var amagat = document.createElement('input'); amagat.type = 'hidden'; amagat.name = 'hora';
    var caixa = document.createElement('div'); caixa.className = 'dia-camp hora-camp';
    caixa.innerHTML = '<button type="button" class="dia-boto buit" id="' + campHora.id + '" aria-haspopup="dialog" aria-expanded="false"><span>' + TX.tria + '</span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></button><div class="calendari" role="dialog"></div>';
    campHora.replaceWith(caixa); caixa.appendChild(amagat);
    var boto = caixa.querySelector('.dia-boto'), cal = caixa.querySelector('.calendari'), triat = '';
    var pinta = function () {
      cal.innerHTML = '<div class="cal-cap"><b>' + TX.tit + '</b></div><div class="hores-graella">' + hores.map(function (h) {
        return '<button type="button" data-h="' + h + '" class="' + (h === triat ? 'triat' : '') + (h.slice(3) === '00' ? ' en-punt' : '') + '">' + h + '</button>'; }).join('') +
        '</div><div class="cal-peu"><button type="button" data-treu>' + TX.treu + '</button><button type="button" data-tanca>' + TX.tanca + '</button></div>';
    };
    var obre = function (o) { caixa.classList.toggle('obert', o); boto.setAttribute('aria-expanded', o); if (o) { pinta(); var r = cal.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: r.bottom - innerHeight + 16, behavior: 'smooth' }); } };
    boto.addEventListener('click', function () { obre(!caixa.classList.contains('obert')); });
    cal.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-tanca')) return obre(false);
      triat = b.hasAttribute('data-treu') ? '' : (b.dataset.h || triat);
      amagat.value = triat; boto.classList.toggle('buit', !triat);
      boto.querySelector('span').textContent = triat ? (es ? 'A las ' : 'A les ') + triat : TX.tria;
      obre(false);
    });
    document.addEventListener('click', function (e) { if (e.target.isConnected && !caixa.contains(e.target)) obre(false); });   // (si el botó ja s'ha redibuixat, no és un clic de fora)
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') obre(false); });
  })();

  // ---------- Enllaç del CRM: #contacte/<dades> omple el nom i el correu i baixa al formulari ----------
  // (les dades van després del #, que no s'envia mai al servidor)
  (function () {
    var m = location.hash.match(/^#contacte\/(.+)$/);
    if (!m) return;
    try {
      var d = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
      var nom = document.getElementById('nom1'), correu = document.getElementById('email');
      if (nom && d.n && !nom.value) nom.value = d.n;
      if (correu && d.c && !correu.value) correu.value = d.c;
    } catch (_) {}
    history.replaceState(null, '', location.pathname + location.search + '#contacte');
    var sec = document.getElementById('contacte');
    if (sec) setTimeout(function () { sec.scrollIntoView(); }, 60);
  })();

  // ---------- Formulari de casament: va directe al CRM ----------
  var form = document.getElementById('form-casament');
  if (form) {
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var CRM = local ? 'http://localhost:8797' : 'https://epic-crm.mitustudio10.workers.dev';
    var es = document.documentElement.lang === 'es';
    var T = es ? { falta: 'Falta el nombre, un correo válido, un WhatsApp y al menos un servicio.', accepta: 'Marcad la casilla de privacidad para poder enviarlo.', envia: 'Enviando…', ok: '¡Gracias! Os responderemos en menos de 48 horas.', ko: 'No se ha podido enviar. Escribidnos a epicweddings.team@gmail.com', titol: '¡Gracias!', text: 'Hemos recibido vuestra solicitud. Os escribiremos en menos de 48 horas.' }
                 : { falta: 'Falten el nom, un correu vàlid, un WhatsApp i almenys un servei.', accepta: 'Marqueu la casella de privacitat per poder enviar-ho.', envia: 'Enviant…', ok: 'Gràcies! Us respondrem en menys de 48 hores.', ko: "No s'ha pogut enviar. Escriviu-nos a epicweddings.team@gmail.com", titol: 'Gràcies!', text: 'Hem rebut la vostra sol·licitud. Us escriurem en menys de 48 hores.' };
    var estat = document.getElementById('form-estat');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(form);
      var serveis = fd.getAll('serveis');
      var d = { web: fd.get('web'), nom1: fd.get('nom1'), nom2: fd.get('nom2'), correu: fd.get('correu'), telefon: fd.get('telefon'),
        data: fd.get('data'), hora: fd.get('hora'), data_text: fd.get('data_text'), lloc: fd.get('lloc'), poblacio: fd.get('poblacio'),
        convidats: fd.get('convidats'), missatge: fd.get('missatge'), serveis: serveis, opcions: {}, es: es };
      serveis.forEach(function (s) { d.opcions[s] = fd.getAll('op-' + s); });
      estat.className = 'form-note';
      if (!d.nom1 || !/@/.test(d.correu || '') || String(d.telefon || '').replace(/\D/g, '').length < 9 || !serveis.length) { estat.textContent = T.falta; estat.className = 'form-note ko'; return; }
      if (!fd.get('accepto')) { estat.textContent = T.accepta; estat.className = 'form-note ko'; return; }
      var boto = form.querySelector('button[type="submit"]'); boto.disabled = true; estat.textContent = T.envia;
      var gracies = function () {
        form.innerHTML = '<div class="form-gracies"><h3>' + T.titol + '</h3><p>' + T.text + '</p></div>';
      };
      // Pla B: si el CRM no respon, la sol·licitud arriba igualment per correu
      var perCorreu = function () {
        var resum = Object.assign({}, d, { serveis: serveis.join(', '), opcions: JSON.stringify(d.opcions), _subject: 'Sol·licitud web (CRM no disponible)' });
        delete resum.web;
        return fetch('https://formsubmit.co/ajax/epicweddings.team@gmail.com', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(resum) })
          .then(function (r) { if (!r.ok) throw new Error(); });
      };
      fetch(CRM + '/api/public/sollicitud', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().then(function (j) { return { r: r, j: j }; }); })
        .then(function (x) {
          if (x.r.ok) return gracies();
          if (x.r.status >= 500) return perCorreu().then(gracies);
          throw new Error(x.j.error || T.ko);
        })
        .catch(function (e) {
          if (e instanceof TypeError) return perCorreu().then(gracies).catch(function () { estat.textContent = T.ko; estat.className = 'form-note ko'; boto.disabled = false; });
          estat.textContent = e.message || T.ko; estat.className = 'form-note ko'; boto.disabled = false;
        });
    });
  }


  // ---------- Opcions del formulari: les agafa del catàleg del CRM (packs i opcions actius) ----------
  (function () {
    var trias = document.querySelectorAll('.tries .tria');
    if (!trias.length) return;
    var crm = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8797' : 'https://epic-crm.mitustudio10.workers.dev';
    var es = document.documentElement.lang === 'es';
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    fetch(crm + '/api/public/cataleg').then(function (r) { return r.ok ? r.json() : null; }).then(function (cat) {
      if (!cat || !cat.length) return; // si el CRM no respon, es queden les opcions de sempre
      trias.forEach(function (t) {
        var sv = t.querySelector('input[name=serveis]').value, marcs = t.querySelector('.marcs');
        var ops = cat.filter(function (o) { return o.servei === sv; });
        if (!marcs || !ops.length) return;
        var pks = ops.filter(function (o) { return o.pack; }), exs = ops.filter(function (o) { return !o.pack; });
        // el pack destacat: el que diu «prèmium/premium/complet», si no, l'últim
        var dest = pks.filter(function (x) { return /pr[eè]mium|complet/i.test(x.nom); }).pop() || (pks.length > 1 ? pks[pks.length - 1] : null);
        var net = function (n) { return n.replace(/^pack\s+/i, ''); };
        var h = '';
        if (pks.length) h += '<div class="pk-tit">' + (es ? 'Elegid un pack' : 'Trieu un pack') + '</div><div class="pk-tabs">' + pks.map(function (x) {
          return '<label class="pk-card' + (x === dest ? ' dest' : '') + '"><input type="checkbox" name="op-' + sv + '" value="' + esc(x.clau) + '" data-pack="1">' +
            (x === dest ? '<em class="pk-tag">' + (es ? 'El más completo' : 'El més complet') + '</em>' : '') +
            '<small>Pack</small><b' + (net(x.nom).length > 14 ? ' class="llarg"' : '') + '>' + esc(net(x.nom)) + '</b>' +
            (x.inclou && x.inclou.length ? '<ul>' + x.inclou.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '</label>';
        }).join('') + '</div>';
        if (exs.length) h += '<div class="pk-tit">' + (pks.length ? (es ? 'Extras para añadir' : 'Extres per afegir') : (es ? '¿Qué os interesa?' : 'Què us interessa?')) + '</div><div class="ex-llista">' + exs.map(function (o) {
          return '<label class="ex"><input type="checkbox" name="op-' + sv + '" value="' + esc(o.clau) + '" data-nom="' + esc(o.nom) + '"><span>' + esc(o.nom) + '</span><small class="ex-avis" hidden></small></label>';
        }).join('') + '</div>';
        marcs.innerHTML = h;
        var revisa = function (ev) {
          var el = ev && ev.target;
          // un sol pack per servei
          if (el && el.dataset.pack && el.checked) marcs.querySelectorAll('input[data-pack]').forEach(function (i) { if (i !== el) i.checked = false; });
          var triat = pks.filter(function (x) { var i = marcs.querySelector('input[value="' + x.clau + '"]'); return i && i.checked; })[0];
          marcs.querySelectorAll('label.ex').forEach(function (l) {
            var i = l.querySelector('input'), av = l.querySelector('.ex-avis');
            var dins = triat && triat.inclou && triat.inclou.indexOf(i.dataset.nom) >= 0;
            l.classList.toggle('inclos', !!dins);
            if (dins) {
              i.checked = false;
              av.textContent = (es ? 'Ya incluido en el Pack ' : 'Ja inclòs al Pack ') + net(triat.nom) + (es ? ' seleccionado' : ' seleccionat');
              av.hidden = false;
              if (el === i) { l.classList.remove('avisa'); void l.offsetWidth; l.classList.add('avisa'); }
            } else av.hidden = true;
          });
        };
        marcs.addEventListener('change', revisa);
      });
    }).catch(function () {});
  })();

  // ---------- Botons i contacte configurats des del CRM (pestanya Web) ----------
  (function () {
    var crm = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8797' : 'https://epic-crm.mitustudio10.workers.dev';
    fetch(crm + '/api/public/web').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
      if (!c) return;
      var es = document.documentElement.lang === 'es';
      if (c.correu) document.querySelectorAll('a[data-cfg="correu"], a[href^="mailto:"]').forEach(function (a) { a.href = 'mailto:' + c.correu; if (/@/.test(a.textContent)) a.textContent = c.correu; });
      var tel = String(c.whatsapp || '').replace(/\D/g, ''); if (tel.length === 9) tel = '34' + tel;
      if (tel) document.querySelectorAll('a[data-cfg="whatsapp"]').forEach(function (a) { a.href = 'https://wa.me/' + tel; a.parentNode.hidden = false; });
      if (c.instagram) document.querySelectorAll('a[data-cfg="instagram"]').forEach(function (a) {
        a.href = /^https?:/.test(c.instagram) ? c.instagram : 'https://instagram.com/' + c.instagram.replace(/^@/, '');
        a.textContent = 'Instagram'; a.parentNode.hidden = false;
      });
      var txt = es ? c.boto_es : c.boto_ca;
      if (txt) document.querySelectorAll('.nav .btn').forEach(function (b) { b.textContent = txt; });
      if (tel && c.mostrar_whatsapp) {
        var w = document.createElement('a');
        w.className = 'wa-flota'; w.href = 'https://wa.me/' + tel; w.target = '_blank'; w.rel = 'noopener';
        w.setAttribute('aria-label', 'WhatsApp');
        w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.2L3.3 20.8l4.5-1.2A8.7 8.7 0 1 0 12 3.2z"/><path d="M9 8.4c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3 0 .5.4.7 1.5 1.8 2.3 2.2.2.1.4.1.5-.1l.5-.6c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.3 1.3-1 1.6-.6.3-1.6.4-3.5-.6-2.2-1.2-3.4-3.3-3.6-3.7-.2-.4-.8-1.4-.3-2.4z" fill="currentColor" stroke="none"/></svg>';
        document.body.appendChild(w);
      }
    }).catch(function () {});
  })();

  // Any al peu
  var y = document.getElementById('any');
  if (y) y.textContent = new Date().getFullYear();
})();
// hora sense triar en gris (per als navegadors sense :has)
(function () { var h = document.getElementById('hora'); if (!h) return; var f = function () { h.classList.toggle('buit', !h.value); }; h.addEventListener('change', f); f(); })();

// Comptador de visites d'EPIC (sense galetes ni dades personals): pàgina, d'on ve la visita i mida de pantalla.
// Les visites que obre l'equip des del CRM (?web=1) no compten.
(function () {
  try {
    if (!/teamepicweddings\.com$/.test(location.hostname)) return;
    if (/[?&]web=1/.test(location.search)) localStorage.setItem('epic_jo', '1');
    if (localStorage.getItem('epic_jo')) return;
    var nova = !sessionStorage.getItem('epic_v');
    if (nova) {
      var m = location.search.match(/[?&]utm_source=([^&]+)/);
      sessionStorage.setItem('epic_v', '1');
      sessionStorage.setItem('epic_r', document.referrer || '');
      sessionStorage.setItem('epic_u', m ? decodeURIComponent(m[1]) : '');
    }
    var d = JSON.stringify({ p: location.pathname, e: nova ? 1 : 0, r: sessionStorage.getItem('epic_r') || '', u: sessionStorage.getItem('epic_u') || '', w: window.innerWidth });
    var url = 'https://epic-crm.mitustudio10.workers.dev/api/public/visita';
    if (navigator.sendBeacon) navigator.sendBeacon(url, d);
    else fetch(url, { method: 'POST', body: d, keepalive: true, mode: 'no-cors' });
  } catch (e) {}
})();
