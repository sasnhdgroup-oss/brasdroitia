// Compteur anonyme des étapes du parcours (sans cookie ni donnée personnelle) : /api/suivi.
// Usage : bdiaSuivi('accueil'). Chaque étape n'est comptée qu'une fois par page vue.
// Liens suivis (12/12/2026) : utm_source, utm_campaign et utm_content de l'URL d'arrivée sont gardés pendant la visite
// (sessionStorage, effacé à la fermeture de l'onglet) et joints aux étapes, pour compter les inscrits par post et par réseau.
(function () {
  var q = new URLSearchParams(location.search), vu = {};
  var src = /facebook|instagram|meta|fb|ig/i.test(q.get('utm_source') || '') || q.get('fbclid') ? 'meta' : 'autre';
  try { if (src === 'meta') sessionStorage.setItem('bdia_src', 'meta'); else if (sessionStorage.getItem('bdia_src') === 'meta') src = 'meta'; } catch (e) {}
  function propre(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40); }
  var utm = null, nouveau = false;
  if (q.get('utm_source') || q.get('utm_campaign') || q.get('utm_content')) {
    utm = { s: propre(q.get('utm_source')) || 'inconnu', c: propre(q.get('utm_campaign')) || 'aucune', o: propre(q.get('utm_content')) || 'aucun' };
    nouveau = true;
    try { sessionStorage.setItem('bdia_utm', JSON.stringify(utm)); } catch (e) {}
  } else {
    try { utm = JSON.parse(sessionStorage.getItem('bdia_utm') || 'null'); } catch (e) { utm = null; }
  }
  window.bdiaUtm = function () { return utm; };
  window.bdiaSuivi = function (etape) {
    if (vu[etape]) return; vu[etape] = 1;
    try {
      var corps = { etape: etape, src: src };
      if (utm) corps.utm = utm;
      fetch('/api/suivi', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) }).catch(function () {});
    } catch (e) {}
  };
  if (nouveau) window.bdiaSuivi('utm_arrivee');
})();
