# Cahier des charges commun des pages du site brasdroitia.com (10/12/2026)

Tu écris une ou plusieurs pages du nouveau site de Bras Droit IA (SCALINEA), un service en ligne pour les **artisans seuls du bâtiment** en France (plombiers, électriciens, chauffagistes…). Le site doit être bien référencé dans Google (SEO) et cité par les assistants IA comme ChatGPT et Perplexity (GEO). **Il a été déclassé par Google en novembre 2026 pour du contenu produit en série** : chaque page doit donc être profonde, utile, précise et différente des autres.

## Format d'une page
Un fichier par page dans `/home/user/brasdroitia/_pages/<nom>.html`. Modèle à suivre : `_pages/accueil.html`.
1. **En-tête JSON** entre `<!--{` et `}-->`, avec les champs suivants :
   - `url` (avec la barre finale) ;
   - `type` : `fonction`, `metier`, `guide`, `outil`, `tarifs`, `page` ou `rubrique` ;
   - `titre` : titre de l'onglet, **70 caractères au plus**, avec le mot-clé principal ;
   - `description` : **150 à 165 caractères au plus** ;
   - `sur` : petite ligne au-dessus du titre ;
   - `h1` ;
   - `chapo` ;
   - `definition` : **40 à 60 mots**, qui répondent à la question de la page en entier ; c'est le texte que les IA reprennent ;
   - `fil` : fil d'Ariane, liste de `[nom, url]` sans l'accueil, la page en dernier ;
   - `maj` : `"2026-12-10"` ;
   - `faq` : 4 à 6 paires `[question, réponse]`, de vraies questions d'artisans, réponses de 1 à 3 phrases, liens HTML permis ;
   - en option : `appel_titre`, `appel_texte`, `publie`.
2. **Corps HTML** fait de sections `<section class="bloc"><div class="wrap">…</div></section>`. Classes disponibles dans `site.css` :
   - textes : `texte`, `intro` ;
   - blocs : `cartes` (et `cartes trois`), `carte`, `a.carte` avec `<span class="suite">`, `etapes` (ol), `coche` (ul), `encadre`, `encadre neutre` ;
   - exemples : `exemple` avec `<span class="etiquette">Exemple</span>`, `bulle`, `bulle moi`, `fiche` (div > b + span) ;
   - tableau : `tableau` qui contient un `<table>` ;
   - pour finir : `limites` (h3 et ul), `sources` (ol de liens) ;
   - balises à remplacer : `{{PRIX}}` (bloc des tarifs) et `{{BOUTON}}` (bouton principal).

   Le générateur ajoute lui-même l'en-tête, le menu, le fil d'Ariane, la définition, la FAQ, l'appel à l'action, la liste d'attente, le pied de page et les données structurées. **Ne les écris pas.**
3. **Vérifie** avec `python3 /home/user/brasdroitia/_outils/site.py --verifier`. Les liens vers des pages pas encore écrites par les autres sont normaux. Corrige le reste qui te concerne. **Ne lance pas le script sans `--verifier`, ne fais aucun commit, ne touche à aucun autre fichier.**

## Contenu exigé dans chaque page
- **Au moins un élément qu'un concurrent ne peut pas copier** : un exemple réel du service (SMS, fiche triée, devis dicté, relance), marqué « Exemple » avec des données fictives ; un tableau utile (délais, étapes, coûts, taux) ; un cas concret de chantier.
- **Une section « Ce que l'outil ne fait pas » (`limites`)** sur les pages fonction et métier.
- **Chiffres et règles de droit sourcés**, avec un lien vers la source primaire dans une liste `sources` en fin de page : Légifrance, service-public.fr / entreprendre.service-public.fr, impots.gouv.fr, economie.gouv.fr, CNIL, INSEE, CAPEB, FFB. Niveau de chaque chiffre : **vérifié** (page officielle ouverte, à privilégier en ouvrant la page avec WebFetch ou l'agent web-fetch), sinon ne cite pas le chiffre. **Aucun chiffre inventé.**
- **Ton** : vouvoiement, phrases courtes, mots du métier, aucun jargon (pas de « SaaS », « CRM », « lead », « workflow »). Phrases de 25 mots au plus. Pas de promesse de résultat chiffrée (« +30 % de chantiers »).
- **Liens internes** : 4 à 8 par page, dont au moins une page « hub » (`/fonctions/`, `/metiers/`, `/guides/`, `/comment-ca-marche/`), vers les autres pages du site. Adresses du site :
  - pages de vente : `/`, `/tarifs/`, `/faq/` ;
  - service : `/comment-ca-marche/`, `/fonctions/` ; fonctions : `/assistant-ia-artisan/`, `/devis-dicte/`, `/relance-automatique-devis/`, `/relance-facture-impayee/`, `/avis-google-artisan/` ;
  - métiers : `/metiers/`, `/plombier/`, `/electricien/`, `/chauffagiste/`, `/serrurier/`, `/couvreur/`, `/climaticien/`, `/macon/`, `/menuisier/`, `/peintre/` ;
  - guides : `/ne-plus-rater-appels/`, `/guides/relancer-un-devis/`, `/guides/artisan-trouver-des-clients/`, `/guides/se-faire-payer-artisan/`, `/guides/demander-avis-google-client/`, `/guides/devis-artisan-mentions-tva/`, `/guides/page-demande-devis-artisan/`, `/guides/fiche-google-artisan/`, `/guides/logiciel-artisan-choisir/`, `/guides/` ;
  - outils : `/relance-devis/`, `/outils/modele-devis-artisan/`, `/outils/calcul-tva-travaux/` ;
  - confiance : `/securite-donnees/`, `/qui-sommes-nous/`.
- **Longueur** : page fonction ou métier de 700 à 1 100 mots ; guide de 1 500 à 2 500 mots ; outil de 500 à 900 mots autour de l'outil.

## Ce que fait le service À L'OUVERTURE (janvier 2027) : vérité à respecter, ne rien promettre d'autre
Source : `cgv-v4-ouverture.md` dans /home/user/nhd-qg/livrables/scalinea/bras-droit-ia-valeur/2026-11-29-L7-juridique/ (à lire pour tout détail).
- **Offres** : version gratuite à 0 € (page de demande de devis, QR code, assistant IA écrit, **5 demandes et 5 devis relancés par mois**, mention « avec Bras Droit IA ») ; **Le Bras Droit 49 € HT par mois (58,80 € TTC)**, sans option payante, demandes et relances sans quota mensuel (usage normal : 40 devis relancés par semaine). Prix fondateur : utiliser la balise `{{PRIX}}` ou **exactement** la phrase de l'art. 8.1. 14 jours gratuits sans carte ; 1er mois remboursé si l'on arrête dans les 30 jours qui suivent le premier prélèvement, une fois par entreprise ; sans engagement. Ouverture en **janvier 2027**.
- **Demandes** : page de demande de devis au nom de l'artisan, lien et QR code à mettre sur sa fiche Google, son véhicule, ses devis, WhatsApp, les réseaux et le message de son répondeur. Un **assistant IA écrit** pose les questions du métier et reçoit les photos ; il dit qu'il est une IA ; il ne donne ni prix ni date. La demande arrive triée, urgence repérée ; résumé du matin par e-mail.
- **Devis** : devis dicté (dictée sur le téléphone de l'artisan ou par le micro du clavier), mis en forme à son nom (PDF, mentions) ; l'artisan relit et envoie.
- **Relances** : de tous les devis (y compris Obat, PDF, photo d'un devis papier), à 3 et 7 jours, préparées par l'appli et **validées par l'artisan** ; par e-mail envoyée par le service, ou par SMS ou WhatsApp **envoyée par l'artisan lui-même** depuis son téléphone (« Ouvrir dans mon WhatsApp »). Garde-fous : 4 jours au moins entre deux relances, lien « Ne plus recevoir de rappel », arrêt sur Gagné ou Perdu.
- **« Parler au Bras Droit »** : l'artisan écrit ou dicte une phrase, l'IA prépare une carte « Préparé · à vous de valider », rien ne part sans lui.
- **Rendez-vous** : l'appli propose des créneaux que l'artisan valide et confirme lui-même à son client (sans agenda Google, sans SMS du service).
- **Argent et réputation** : rappels d'impayés préparés (l'artisan les envoie, jamais de mise en demeure automatique) ; une demande d'avis Google par chantier, sans relance, aucun avis inventé ; bilan en euros.
- **Données** : hébergement Render (Francfort), IA Claude d'Anthropic (sans entraînement, effacement sous 30 jours), e-mails Brevo. Les clients de l'artisan sont à lui seul, jamais revendus.
- **CE QUE LE SERVICE NE FAIT PAS (ne jamais le promettre, ne jamais écrire « bientôt »)** : il ne répond pas au téléphone (pas de standard vocal), ne renvoie pas d'appel, n'envoie **aucun SMS** de lui-même (ni après un appel manqué, ni confirmation, ni rappel la veille), pas de transfert d'urgence, pas d'agenda Google. Les guides peuvent décrire ces solutions comme existant **sur le marché**, en précisant que Bras Droit IA ne les propose pas.
- **Pas encore ouvert** : « à l'ouverture » ; aucun témoignage, avis ou note inventés ; jamais « des centaines d'artisans l'utilisent ».

## Charte des mots
Écrire « Bras Droit IA », « Le Bras Droit » (l'offre), « la version gratuite », « votre client », « votre demande », « votre devis ». Interdits : « leads », « prospects », « automatisation magique », « révolutionnaire ».
