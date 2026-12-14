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

  // Any al peu
  var y = document.getElementById('any');
  if (y) y.textContent = new Date().getFullYear();
})();
