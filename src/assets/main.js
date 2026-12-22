// Hero carousel (inline script yerine ayrı dosya: CSP script-src 'self' için)
(function () {
  var root = document.querySelector('[data-carousel]');
  if (!root) return;
  var slides = root.querySelectorAll('[data-slide]');
  var dots = root.querySelectorAll('[data-dot]');
  var i = 0, timer = null;
  function show(n) {
    i = n;
    slides.forEach(function (el, k) { el.classList.toggle('is-active', k === n); });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === n ? 'true' : 'false'); });
  }
  function start() { clearInterval(timer); timer = setInterval(function () { show((i + 1) % slides.length); }, 5000); }
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-dot')); start(); }); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && slides.length > 1) start();
})();
