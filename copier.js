// Guide SMS de relance : bouton « Copier » sous chaque modèle. Les boutons n'existent qu'avec JavaScript.
(function () {
  var modeles = document.querySelectorAll('.sms-modele');
  if (!modeles.length) return;
  var annonce = document.createElement('p');
  annonce.className = 'cache';
  annonce.setAttribute('aria-live', 'polite');
  document.body.appendChild(annonce);

  function repli(p) {
    var ok = false;
    try {
      var r = document.createRange(); r.selectNodeContents(p);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      ok = document.execCommand('copy');
    } catch (e) {}
    return ok;
  }

  Array.prototype.forEach.call(modeles, function (bloc, i) {
    var p = bloc.querySelector('p');
    if (!p) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sms-copier';
    b.textContent = 'Copier';
    b.setAttribute('aria-label', 'Copier le modèle n° ' + (i + 1));
    var minuteur;
    function fait(ok) {
      b.textContent = ok ? 'Copié' : 'Texte sélectionné';
      annonce.textContent = ok ? 'Modèle n° ' + (i + 1) + ' copié' : 'Texte sélectionné, copiez-le avec votre téléphone';
      if (ok && window.bdiaSuivi) window.bdiaSuivi('sms_copie');
      clearTimeout(minuteur);
      minuteur = setTimeout(function () { b.textContent = 'Copier'; }, 2000);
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
})();
