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
  if (hero) {
    var m = /url\(["']?([^"')]+)["']?\)/.exec(hero.getAttribute('style') || '');
    if (m) {
      heroImg = document.createElement('img');
      heroImg.className = 'hero-bg'; heroImg.alt = ''; heroImg.src = m[1];
      hero.insertBefore(heroImg, hero.firstChild); hero.classList.add('js-bg');
    }
  }

  // Tour del dia
  var tour = document.querySelector('.tour');
  var scenes = tour ? tour.querySelectorAll('.scene') : [];
  var caps = tour ? tour.querySelectorAll('.cap') : [];
  var dots = tour ? tour.querySelectorAll('.tour-dots i') : [];
  var dotsBox = tour && tour.querySelector('.tour-dots');

  // Zoom suau a les fotos de la resta de la pàgina
  var zooms = [];
  document.querySelectorAll('.ph img, .split .ph img').forEach(function (img) {
    var box = img.parentNode;
    if (box.closest('.tour')) return;
    box.classList.add('zoomable'); zooms.push(box);
  });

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
    if (tour) {
      var tr = tour.getBoundingClientRect();
      var p = clamp(-tr.top / Math.max(1, tr.height - vh));
      var n = scenes.length, seg = p * n, cur = Math.min(n - 1, Math.floor(seg));
      for (var i = 0; i < n; i++) {
        var t = seg - i;                          // 0..1 dins l'escena
        var inn = i === 0 ? 1 : clamp((t + 0.22) / 0.22);   // entra fent fos
        scenes[i].style.opacity = inn;
        var img = scenes[i].firstElementChild;
        if (!calm) {
          var s;
          if (i === 0) s = 1 + 2.4 * ease(clamp(t / 1.05));            // capbussada als anells
          else if (scenes[i].classList.contains('paper')) s = 0.92 + 0.08 * ease(clamp((t + 0.22) / 0.8));
          else s = 1.22 - 0.22 * ease(clamp((t + 0.22) / 1.1));          // arriba i s'atura
          img.style.transform = 'scale(' + s + ')';
        }
        var c = caps[i];
        if (c) {
          var a = Math.min(clamp((t - 0.08) / 0.15), clamp((0.78 - t) / 0.12));
          if (i === n - 1) a = clamp((t - 0.08) / 0.15);
          c.style.opacity = a;
          c.style.transform = 'translateY(' + ((1 - a) * 18) + 'px)';
        }
      }
      dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); });
      if (dotsBox) dotsBox.classList.toggle('dark', scenes[cur] && scenes[cur].classList.contains('paper'));
    }
    if (!calm) zooms.forEach(function (box) {
      var r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var k = clamp((vh - r.top) / (vh + r.height));      // 0 entra per baix, 1 surt per dalt
      box.style.setProperty('--z', (1.14 - 0.14 * ease(clamp(k * 1.6))).toFixed(4));
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  frame();

  // Any al peu
  var y = document.getElementById('any');
  if (y) y.textContent = new Date().getFullYear();
})();
