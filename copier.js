// Bouton « Copier » sous chaque modèle (.sms-modele) : guide SMS de relance, guide et outil TVA.
// Réglages lus sur le bloc modèle ou sur son conteneur :
//   data-suivi="..."   événement de mesure envoyé à la copie (par défaut 'sms_copie') ;
//   data-libelle="..." texte du bouton (par défaut « Copier »).
// Les pages qui ajoutent des modèles après chargement appellent window.bdiaCopier(conteneur).
// Les boutons n'existent qu'avec JavaScript.
(function () {
  var annonce = null;
  function annonceur() {
    if (annonce) return annonce;
    annonce = document.createElement('p');
    annonce.className = 'cache';
    annonce.setAttribute('aria-live', 'polite');
    document.body.appendChild(annonce);
    return annonce;
  }

  function repli(p) {
    var ok = false;
    try {
      var r = document.createRange(); r.selectNodeContents(p);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      ok = document.execCommand('copy');
    } catch (e) {}
    return ok;
  }

  function reglage(bloc, nom) {
    var porteur = bloc.closest('[data-' + nom + ']');
    return porteur ? porteur.getAttribute('data-' + nom) : '';
  }

  function equiper(racine) {
    var modeles = (racine || document).querySelectorAll('.sms-modele:not([data-copie-pret])');
    Array.prototype.forEach.call(modeles, function (bloc, i) {
      var p = bloc.querySelector('p');
      if (!p) return;
      bloc.setAttribute('data-copie-pret', '1');
      var suivi = reglage(bloc, 'suivi') || 'sms_copie';
      var libelle = reglage(bloc, 'libelle') || 'Copier';
      var etiquette = bloc.previousElementSibling && bloc.previousElementSibling.classList.contains('etiquette') ? bloc.previousElementSibling.textContent.trim() : '';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sms-copier';
      b.textContent = libelle;
      b.setAttribute('aria-label', etiquette ? libelle + ' : ' + etiquette : (libelle === 'Copier' ? 'Copier le modèle n° ' + (i + 1) : libelle));
      var minuteur;
      function fait(ok) {
        b.textContent = ok ? 'Copié' : 'Texte sélectionné';
        annonceur().textContent = ok ? (etiquette ? 'Copié : ' + etiquette : 'Modèle n° ' + (i + 1) + ' copié') : 'Texte sélectionné, copiez-le avec votre téléphone';
        if (ok && window.bdiaSuivi) window.bdiaSuivi(suivi);
        clearTimeout(minuteur);
        minuteur = setTimeout(function () { b.textContent = libelle; }, 2000);
      }
      b.addEventListener('click', function () {
        var texte = p.textContent.trim();
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(texte).then(function () { fait(true); }, function () { fait(repli(p)); });
        } else {
          fait(repli(p));
        }
      });
      bloc.parentNode.insertBefore(b, bloc.nextSibling);
    });
  }

  window.bdiaCopier = equiper;
  equiper(document);
})();
