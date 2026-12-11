/* Accueil, « La journée de Karim » : sur ordinateur, le téléphone collant affiche l'écran de l'étape visible.
   Sans ce script (ou sur téléphone), chaque étape garde son propre écran : rien n'est perdu. */
(function () {
  var s = document.querySelector('.jn');
  if (!s || !('IntersectionObserver' in window) || !window.matchMedia) return;
  var etapes = [].slice.call(s.querySelectorAll('.jn-etape'));
  var boite = s.querySelector('.jn-ecrans');
  var liens = [].slice.call(s.querySelectorAll('.jn-heures a'));
  if (!etapes.length || !boite) return;
  etapes.forEach(function (e) {
    var c = e.querySelector('.jn-ecran');
    if (c) boite.appendChild(c.cloneNode(true));
  });
  var ecrans = [].slice.call(boite.children), courant = -1;
  function activer(i) {
    if (i === courant || i < 0) return;
    courant = i;
    ecrans.forEach(function (c, j) { c.classList.toggle('jn-on', j === i); });
    etapes.forEach(function (e, j) { e.classList.toggle('jn-courante', j === i); });
    liens.forEach(function (a, j) { if (j === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  activer(0);
  var io = new IntersectionObserver(function (vus) {
    vus.forEach(function (v) { if (v.isIntersecting) activer(etapes.indexOf(v.target)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  etapes.forEach(function (e) { io.observe(e); });
  var mq = window.matchMedia('(min-width: 1000px)');
  function maj() { s.classList.toggle('jn-js', mq.matches); }
  if (mq.addEventListener) mq.addEventListener('change', maj); else if (mq.addListener) mq.addListener(maj);
  maj();
})();
/* Mesure anonyme de la lecture de la journée (11/12/2026) : chaque moment vu est compté une fois, sans cookie. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var S = function (e) { if (window.bdiaSuivi) window.bdiaSuivi(e); };
  var cibles = [].slice.call(document.querySelectorAll('.jn-etape'));
  var fin = document.querySelector('.jn-fin'); if (fin) cibles.push(fin);
  var io = new IntersectionObserver(function (vus) {
    vus.forEach(function (v) {
      if (!v.isIntersecting) return;
      var i = cibles.indexOf(v.target);
      S(v.target === fin ? 'journee_fin' : 'journee_' + (i + 1));
      io.unobserve(v.target);
    });
  }, { threshold: 0.5 });
  cibles.forEach(function (c) { io.observe(c); });
})();
