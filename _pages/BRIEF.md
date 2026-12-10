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
- **Liens internes** : 3 à 6 par page, vers les autres pages du site. Adresses du site :
  - pages de vente : `/`, `/tarifs/`, `/faq/` ;
  - fonctions : `/sms-appel-manque/`, `/assistant-ia-artisan/`, `/devis-dicte/`, `/relance-automatique-devis/`, `/relance-facture-impayee/`, `/avis-google-artisan/` ;
  - métiers : `/plombier/`, `/electricien/`, `/chauffagiste/` ;
  - guides : `/ne-plus-rater-appels/`, `/guides/relancer-un-devis/`, `/guides/artisan-trouver-des-clients/`, `/guides/se-faire-payer-artisan/`, `/guides/demander-avis-google-client/`, `/guides/devis-artisan-mentions-tva/`, `/guides/` ;
  - outils : `/relance-devis/`, `/outils/modele-devis-artisan/`, `/outils/calcul-tva-travaux/` ;
  - confiance : `/securite-donnees/`, `/qui-sommes-nous/`.
- **Longueur** : page fonction ou métier de 700 à 1 100 mots ; guide de 1 500 à 2 500 mots ; outil de 500 à 900 mots autour de l'outil.

## Ce que fait le service (vérité à respecter, ne rien promettre d'autre)
Source : les CGV v4 (`/home/user/nhd-qg/livrables/scalinea/bras-droit-ia-valeur/2026-11-29-L7-juridique/cgv-v4.md`), à lire pour tout détail.
- **Offres** :
  - Version gratuite à 0 € : page de demande de devis, QR code, assistante écrite, **5 demandes et 5 devis relancés par mois**, mention « avec Bras Droit IA ».
  - **Le Bras Droit à 49 € HT par mois (58,80 € TTC)** : tout, sans option payante.
  - Prix fondateur : utiliser **exactement** la phrase de l'art. 8.1, ou la balise `{{PRIX}}`.
  - 14 jours gratuits sans carte bancaire ; 1er mois remboursé si l'on arrête dans les 30 jours, une fois par entreprise ; sans engagement.
  - Ouverture en **janvier 2027**.
- **Téléphone** : l'artisan garde son numéro, grâce à un renvoi d'appel « si pas de réponse » vers un numéro du service.
  - Standard vocal IA qui s'annonce comme une IA et prend la demande.
  - Appel manqué : le client reçoit un SMS « [Entreprise] : appel manqué. Décrivez votre besoin, [Prénom] vous rappelle : [lien] Stop SMS : [lien] ».
  - Si le client dit « urgent », l'IA essaie de passer l'appel à l'artisan (réglage par défaut : « toujours »).
  - Danger signalé (gaz, feu, électricité) : l'IA lit la consigne de sécurité officielle, raccroche et prévient l'artisan.
  - 100 minutes et 100 SMS inclus par mois ; au-delà, SMS au lieu du standard, jamais coupé, rien à payer en plus.
- **Demandes** : page de demande à son nom, QR code, partage sur WhatsApp et les réseaux. Un assistant IA écrit pose les questions et reçoit les photos. La demande arrive triée, l'urgence est repérée. Résumé du matin.
- **Devis** :
  - devis dicté à l'oral, mis en forme à son nom (PDF, mentions) ;
  - relance de tous les devis, y compris Obat ou photo d'un devis papier : à 3 jours et 7 jours, préparée par l'appli et **validée par l'artisan** ;
  - par e-mail, envoyée par le service ; par WhatsApp ou SMS, envoyée par l'artisan lui-même depuis son téléphone ;
  - arrêt sur « Gagné » ou « Perdu », lien « Ne plus recevoir de rappel ».
- **Argent et réputation** : rappels d'impayés préparés (l'artisan les envoie lui-même, jamais de mise en demeure automatique), demande d'avis Google (lien vers la fiche, aucun avis inventé), bilan en euros.
- **Données** : hébergement Render (Francfort) ; IA Claude d'Anthropic (sans entraînement sur les données) ; voix Twilio et Google, aucun enregistrement du son, seulement la transcription. Les clients de l'artisan sont à lui seul, jamais revendus.
- **Pas encore ouvert** : écrire « à l'ouverture », ne jamais dire « des centaines d'artisans l'utilisent ». **Aucun témoignage, aucun avis, aucune note inventés.**

## Charte des mots
Écrire « Bras Droit IA », « Le Bras Droit » (l'offre), « la version gratuite », « votre client », « votre demande », « votre devis ». Interdits : « leads », « prospects », « automatisation magique », « révolutionnaire ».
