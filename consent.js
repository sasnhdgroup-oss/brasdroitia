/* Bras Droit IA : bandeau de consentement et traceurs publicitaires.
   Aucun traceur n'est chargé avant l'accord du visiteur (article 82 de la loi
   Informatique et Libertés, recommandations CNIL de 2020). Le choix est conservé
   6 mois, puis redemandé. Lien « Gérer les cookies » dans chaque pied de page.

   Identifiants à renseigner (laisser vide = traceur désactivé) : */
var BDIA_TRACEURS = {
  metaPixel: '1719625853506666', // Meta (Facebook, Instagram), pixel du portefeuille BRAS DROIT IA (France) créé le 01/11/2026
  tiktokPixel: 'DBMC8NJC77UFMFQAANOG', // TikTok, compte publicitaire Bras Droit IA (SCALINEA), ajouté le 05/11/2026
  googleTag: 'G-4W3MC6K296', // Google Analytics 4 (et plus tard Google Ads AW-…, ajouté par gtag('config'))
  googleConversion: '' // action de conversion Google Ads : AW-XXXXXXXXX/YYYYYYYY
};

(function () {
  var CLE = 'bdia_consentement';
  var DUREE = 182 * 24 * 3600 * 1000; // 6 mois
  var file = []; // événements émis avant le chargement des traceurs

  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (c && Date.now() - c.date < DUREE) return c;
    } catch (e) {}
    return null;
  }
  function ecrire(pub) {
    try { localStorage.setItem(CLE, JSON.stringify({ pub: pub, date: Date.now() })); } catch (e) {}
  }
  function actifs() {
    return BDIA_TRACEURS.metaPixel || BDIA_TRACEURS.tiktokPixel || BDIA_TRACEURS.googleTag || window.google_tag_manager || document.querySelector('script[src*="googletagmanager.com/gtm.js"]');
  }
  // Mode Consentement de Google (Tag Manager) : les balises attendent l'accord.
  function consentementGoogle(ok) {
    var v = ok ? 'granted' : 'denied';
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    window.dataLayer.push({ event: ok ? 'bdia_consentement_accepte' : 'bdia_consentement_refuse' });
  }

  function chargerMeta(id) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/fr_FR/fbevents.js');
    fbq('init', id);
    fbq('track', 'PageView');
  }
  function chargerTiktok(id) {
    !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e }; ttq.load = function (e, n) { var r = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {}; var o = d.createElement('script'); o.type = 'text/javascript'; o.async = !0; o.src = r + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a) }; ttq.holdConsent(); ttq.load(id); ttq.grantConsent(); ttq.page(); }(window, document, 'ttq');
  }
  function chargerGoogle(id) {
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', id);
  }

  var charges = false;
  function charger() {
    if (charges) return;
    charges = true;
    if (BDIA_TRACEURS.metaPixel) chargerMeta(BDIA_TRACEURS.metaPixel);
    if (BDIA_TRACEURS.tiktokPixel) chargerTiktok(BDIA_TRACEURS.tiktokPixel);
    if (BDIA_TRACEURS.googleTag) chargerGoogle(BDIA_TRACEURS.googleTag);
    file.splice(0).forEach(function (e) { emettre(e[0], e[1]); });
  }

  // Événements de conversion : « debut_paiement » (clic sur le bouton de paiement)
  // et « abonnement » (page merci, après le paiement Stripe).
  // Événements : « debut_paiement » (clic sur le bouton de paiement), « abonnement » (page merci,
  // après le paiement Stripe) et « prospect » (plan IA reçu par e-mail sur /plan/).
  var NOMS = {
    abonnement: { meta: 'Purchase', tiktok: 'CompletePayment', google: 'purchase' },
    // Achats ponctuels (page merci) : sans cette ligne, ils seraient émis comme « debut_paiement ».
    option_kit: { meta: 'Purchase', tiktok: 'CompletePayment', google: 'purchase' },
    fiche_google: { meta: 'Purchase', tiktok: 'CompletePayment', google: 'purchase' },
    debut_paiement: { meta: 'InitiateCheckout', tiktok: 'InitiateCheckout', google: 'begin_checkout' },
    // Plan gratuit reçu par e-mail (équivalent d'une demande de démo) : Contact chez TikTok (05/11/2026).
    prospect: { meta: 'Lead', tiktok: 'Contact', google: 'generate_lead' },
    vue_offre: { meta: 'ViewContent', tiktok: 'ViewContent', google: 'view_item' },
    inscription: { meta: 'CompleteRegistration', tiktok: 'CompleteRegistration', google: 'sign_up' }
  };
  // Correspondance avancée : e-mail haché (SHA-256, minuscules, sans espaces) côté navigateur, jamais en clair.
  var identite = null;
  function sha256(txt) {
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }).catch(function () { return null; });
  }
  window.bdiaIdentifier = function (email) {
    var e = String(email || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!/^[^@]+@[^@]+\.[a-z]{2,}$/.test(e)) return Promise.resolve();
    return sha256(e).then(function (h) { if (h) identite = { email: h }; });
  };
  function emettre(nom, params) {
    params = params || {};
    var n = NOMS[nom] || NOMS.debut_paiement;
    if (window.fbq) fbq('track', n.meta, params);
    if (window.ttq) {
      if (identite) ttq.identify(identite);
      var tp = { value: params.value, currency: params.currency };
      if (params.content_id) { tp.content_id = params.content_id; tp.content_type = 'product'; tp.contents = [{ content_id: params.content_id, content_type: 'product', quantity: 1, price: params.value }]; }
      ttq.track(n.tiktok, tp);
    }
    if (window.gtag && BDIA_TRACEURS.googleTag) gtag('event', n.google, { value: params.value, currency: params.currency });
    if (window.gtag && nom === 'abonnement' && BDIA_TRACEURS.googleConversion) {
      gtag('event', 'conversion', { send_to: BDIA_TRACEURS.googleConversion, value: params.value, currency: params.currency });
    }
  }
  window.bdiaEvenement = function (nom, params) {
    // Pour Tag Manager : l'événement est filtré par le mode Consentement.
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'bdia_' + nom, valeur: (params || {}).value, devise: (params || {}).currency });
    var c = lire();
    if (!c || !c.pub) return;
    if (charges) emettre(nom, params); else file.push([nom, params]);
  };

  function bandeau() {
    if (document.getElementById('bdia-cmp')) return;
    var css = document.createElement('style');
    css.textContent =
      // Style « à l'image d'Apple » (décision H9 du 10/12/2026) : carte blanche, un seul bleu, police système ; Refuser aussi visible qu'Accepter.
      // Bandeau compact (12/12/2026) : une ligne de texte et deux boutons de même taille côte à côte ; sur téléphone, collé en bas, environ 110 px de haut.
      '#bdia-cmp{position:fixed;left:16px;right:16px;bottom:16px;z-index:1000;max-width:760px;margin:0 auto;background:#FFFFFF;color:#1D1D1F;border:1px solid #D2D2D7;border-radius:16px;padding:12px 14px;font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.16);display:flex;align-items:center;gap:14px}' +
      '#bdia-cmp p{margin:0;flex:1 1 auto}#bdia-cmp a{color:#0071E3;white-space:nowrap}' +
      '#bdia-cmp .r{display:flex;gap:8px;flex:0 0 auto}' +
      '#bdia-cmp button{min-height:48px;min-width:108px;font:600 15px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;border-radius:12px;padding:8px 14px;cursor:pointer;border:2px solid #0071E3;background:#0071E3;color:#fff}' +
      '#bdia-cmp button.n{background:#fff;color:#0071E3}' +
      '@media (max-width:640px){#bdia-cmp{left:0;right:0;bottom:0;border-radius:16px 16px 0 0;border-width:1px 0 0;padding:10px 12px calc(10px + env(safe-area-inset-bottom));display:block;font-size:13px}#bdia-cmp p{margin:0 0 8px}#bdia-cmp .r{display:flex}#bdia-cmp button{flex:1 1 0;min-width:0}}';
    document.head.appendChild(css);
    var d = document.createElement('div');
    d.id = 'bdia-cmp';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Votre choix sur les cookies');
    d.innerHTML =
      '<p>Cookies de mesure et de publicité (Google, Meta, TikTok), seulement si vous acceptez. <a href="/confidentialite.html#cookies">En savoir plus</a></p>' +
      '<div class="r"><button type="button" class="n" data-c="0">Refuser</button><button type="button" data-c="1">Accepter</button></div>';
    d.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-c');
      if (v === null) return;
      var ok = v === '1';
      var avant = lire();
      ecrire(ok);
      consentementGoogle(ok);
      d.remove();
      if (ok) charger();
      else if (avant && avant.pub && charges) { if (window.ttq && ttq.revokeConsent) ttq.revokeConsent(); location.reload(); } // retrait : décharger les traceurs
    });
    document.body.appendChild(d);
    d.querySelector('button').focus();
  }

  window.bdiaGererCookies = function () { if (actifs()) bandeau(); else alert('Ce site n\'utilise actuellement aucun cookie publicitaire.'); };

  function init() {
    // Badge « Netlify » injecté par l'hébergeur : masqué (il recouvrait le texte au téléphone ; masquable hors offre gratuite).
    var nb = document.createElement('style'); nb.textContent = '#nl-badge-frame{display:none!important}'; document.head.appendChild(nb);
    // Lien « Gérer les cookies » ajouté dans chaque pied de page.
    var liens = document.querySelector('footer .links');
    if (liens && !document.getElementById('bdia-gerer')) {
      var a = document.createElement('a');
      a.href = '#'; a.id = 'bdia-gerer'; a.textContent = 'Gérer les cookies';
      a.addEventListener('click', function (e) { e.preventDefault(); bdiaGererCookies(); });
      liens.appendChild(a);
    }
    if (!actifs()) return;
    var c = lire();
    if (!c) bandeau();
    else if (c.pub) charger();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  // Liens externes : ouverture dans un nouvel onglet, pour garder brasdroitia.com ouvert (sauf le paiement).
  // Écoute au niveau du document : couvre aussi les liens ajoutés par script (plan IA, générateur).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (x) { return; }
    // Le paiement Stripe reste dans le même onglet : il revient ensuite sur la page merci du site.
    if (!/^https?:$/.test(u.protocol) || u.host === location.host || u.host === 'buy.stripe.com') return;
    a.target = '_blank';
    a.rel = ((a.rel || '') + ' noopener noreferrer').trim();
  });
})();
