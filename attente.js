/* Formulaire « liste d'attente » commun à toutes les pages (fonction /api/inscription, parcours « attente », double confirmation Brevo).
   Compteur anonyme (suivi.js) : attente_debut, attente_envoi, attente_erreur ; la page d'origine part dans « source ». */
(function () {
  var S = window.bdiaSuivi || function () {};
  // Liens suivis (12/12/2026) : « page~source~campagne~contenu » si la visite vient d'un lien avec utm_* (voir suivi.js).
  function avecUtm(s) { var u = window.bdiaUtm && window.bdiaUtm(); return u ? s + '~' + u.s + '~' + u.c + '~' + u.o : s; }
  document.querySelectorAll('form[data-attente]').forEach(function (f) {
    var m = f.querySelector('.msg'), b = f.querySelector('button[type=submit]'), libelle = b.textContent, debut = false;
    var source = (f.getAttribute('data-attente') || location.pathname).replace(/[^a-z0-9/_-]/gi, '').slice(0, 60) || 'accueil';
    f.email.addEventListener('input', function () { if (!debut) { debut = true; S('attente_debut'); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = f.email.value.trim();
      m.className = 'msg';
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { m.className = 'msg err'; m.textContent = 'Vérifiez votre adresse e-mail.'; f.email.focus(); return; }
      b.disabled = true; b.textContent = 'Envoi…'; m.textContent = '';
      fetch('/api/inscription', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ liste: 'attente', email: email, metier: f.metier ? f.metier.value : '', site: f.site.value, consentement: true, source: avecUtm(source) }) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (d) {
          if (d && d.ok) { S('attente_envoi'); try { (window.dataLayer = window.dataLayer || []).push({ event: 'bdia_liste_attente' }); } catch (x) {} location.href = '/merci.html?etape=email'; return; }
          S('attente_erreur'); b.disabled = false; b.textContent = libelle; m.className = 'msg err'; m.textContent = (d && d.message) || "L'envoi n'a pas abouti. Réessayez dans un instant.";
        })
        .catch(function () { S('attente_erreur'); b.disabled = false; b.textContent = libelle; m.className = 'msg err'; m.textContent = 'Pas de connexion. Réessayez dans un instant.'; });
    });
  });
})();
