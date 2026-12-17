// Mobile menu + reveal on scroll. No dependencies.
(function () {
  var d = document, b = d.querySelector('.burger'), nav = d.getElementById('nav');
  if (b) {
    b.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      b.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
  }
  if (!('IntersectionObserver' in window)) return;
  d.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
})();
