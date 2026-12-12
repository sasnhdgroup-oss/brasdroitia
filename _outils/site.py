# Générateur du site complet brasdroitia.com (décision d'Abdellah du 10/12/2026 : ~25 pages profondes, SEO et GEO).
# Chaque page est un fragment dans _pages/<nom>.html : un en-tête JSON entre <!--{ ... }--> puis le corps HTML (classes de site.css).
# Le générateur ajoute : <head> (consentement, GTM, méta, Open Graph, canonique), en-tête et menu, fil d'Ariane, définition,
# FAQ (et son JSON-LD), appel à l'action avec la liste d'attente, pied de page, données structurées, puis refait sitemap.xml.
# Usage : python3 _outils/site.py            (écrit les pages et le sitemap)
#         python3 _outils/site.py --verifier (contrôles seulement, sans rien écrire)
# Les pages publiées sont committées : Netlify ne lance pas ce script (la commande de build retire _pages et _outils).
import html, json, pathlib, re, sys
from datetime import date

RACINE = pathlib.Path(__file__).resolve().parents[1]
SITE = 'https://brasdroitia.com'
OUVERT = False  # jour de l'ouverture : True, et LIEN_APPLI ci-dessous ; le bouton passe de « Être prévenu » à « Essayer 14 jours »
LIEN_APPLI = 'https://app.brasdroitia.com/'

MENU = [('Comment ça marche', '/comment-ca-marche/'), ('Fonctions', '/fonctions/'), ('Métiers', '/metiers/'), ('Tarifs', '/tarifs/'), ('Guides', '/guides/'), ('L\'entreprise', '/qui-sommes-nous/')]
PIED = [
    ('Le service', [('Comment ça marche', '/comment-ca-marche/'), ('Toutes les fonctions', '/fonctions/'), ('Page de demande et assistant IA', '/assistant-ia-artisan/'), ('Devis dicté', '/devis-dicte/'),
                   ('Relance des devis', '/relance-automatique-devis/'), ('Relance des impayés', '/relance-facture-impayee/'), ('Avis Google', '/avis-google-artisan/')]),
    ('Métiers', [('Tous les métiers', '/metiers/'), ('Plombier', '/plombier/'), ('Électricien', '/electricien/'), ('Chauffagiste', '/chauffagiste/'), ('Serrurier', '/serrurier/'), ('Couvreur', '/couvreur/'), ('Climaticien', '/climaticien/'), ('Maçon', '/macon/'), ('Menuisier', '/menuisier/'), ('Peintre', '/peintre/')]),
    ('Guides', [('Tous les guides', '/guides/'), ('Ne plus rater d\'appels', '/ne-plus-rater-appels/'), ('Message de répondeur', '/guides/message-repondeur-artisan/'), ('Relancer un devis', '/guides/relancer-un-devis/'), ('Relance de devis par SMS', '/guides/sms-relance-devis/'), ('Acompte', '/guides/acompte-artisan/'), ('Devis signé', '/guides/devis-signe-valeur/'),
                    ('Page de demande de devis', '/guides/page-demande-devis-artisan/'), ('Fiche Google', '/guides/fiche-google-artisan/'), ('Choisir son logiciel', '/guides/logiciel-artisan-choisir/'), ('Facture électronique', '/guides/facture-electronique-artisan-2027/'), ('TVA des travaux', '/guides/tva-travaux-mention-devis/'), ('Générateur de relance', '/relance-devis/'), ('Modèle de devis', '/outils/modele-devis-artisan/'), ('Calcul de la TVA des travaux', '/outils/calcul-tva-travaux/')]),
    ('Bras Droit IA', [('Tarifs', '/tarifs/'), ('Questions fréquentes', '/faq/'), ('Sécurité des données', '/securite-donnees/'), ('Qui sommes-nous', '/qui-sommes-nous/'),
                       ('Mentions légales', '/mentions-legales.html'), ('CGV', '/cgv.html'), ('Confidentialité', '/confidentialite.html'), ('Nous écrire', 'mailto:contact@brasdroitia.com')]),
]
METIERS = ['Plombier', 'Chauffagiste', 'Électricien', 'Serrurier', 'Climaticien', 'Vitrier', 'Maçon', 'Peintre', 'Menuisier', 'Carreleur', 'Couvreur', 'Plaquiste', 'Autre métier du bâtiment']

ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": "Bras Droit IA", "legalName": "SCALINEA", "url": SITE + "/", "logo": SITE + "/logo.png",
       "email": "contact@brasdroitia.com",
       "address": {"@type": "PostalAddress", "streetAddress": "22 rue Parmentier", "postalCode": "94550", "addressLocality": "Chevilly-Larue", "addressCountry": "FR"},
       "sameAs": ["https://www.instagram.com/bras_droit_ia/", "https://www.facebook.com/1445083355348580"]}
LOGICIEL = {"@type": "SoftwareApplication", "@id": SITE + "/#logiciel", "name": "Bras Droit IA", "applicationCategory": "BusinessApplication",
            "operatingSystem": "Web, Android, iOS", "publisher": {"@id": SITE + "/#org"},
            "description": "Service en ligne pour les artisans : page de demande de devis avec un assistant IA, demande triée, devis dicté, relance des devis et des impayés, demande d'avis Google.",
            "offers": [{"@type": "Offer", "name": "Page gratuite", "price": "0", "priceCurrency": "EUR", "description": "Page de demande de devis : 5 demandes et 5 devis relancés par mois."},
                       {"@type": "Offer", "name": "Le Bras Droit", "priceSpecification": {"@type": "UnitPriceSpecification", "price": "49", "priceCurrency": "EUR", "valueAddedTaxIncluded": False, "billingDuration": "P1M"}},
                       {"@type": "Offer", "name": "Prix fondateur", "description": "Prix fondateur : 39 € HT/mois (46,80 € TTC) pendant 12 mois, réservé aux 30 premiers abonnés qui enregistrent leur carte et dont l'essai a commencé au plus tard le 28 février 2027. Ensuite 49 € HT/mois (58,80 € TTC), tarif standard.",
                        "priceSpecification": {"@type": "UnitPriceSpecification", "price": "39", "priceCurrency": "EUR", "valueAddedTaxIncluded": False, "billingDuration": "P1M"}, "validThrough": "2027-02-28"}]}

with open(RACINE / 'index.html', encoding='utf-8') as f:
    _acc = f.read()
TETE_SUIVI = re.search(r'<!-- Consentement par défaut.*?</script>\s*<script>\(function\(w,d,s,l,i\).*?</script>', _acc, re.S).group(0)

E = lambda s: html.escape(s, quote=True)


def etiqueter_tableaux(html):
    """Ajoute data-label (titre de colonne) à chaque cellule, pour l'affichage en cartes sur téléphone."""
    def un(tab):
        tete = re.search(r'<thead>(.*?)</thead>', tab, re.S)
        if not tete: return tab
        titres = [re.sub(r'<[^>]+>', '', x).strip().replace('"', '&quot;') for x in re.findall(r'<th[^>]*>(.*?)</th>', tete.group(1), re.S)]
        def ligne(tr):
            i = [0]
            def cell(c):
                lab = titres[i[0]] if i[0] < len(titres) else ''
                i[0] += 1
                return f'<{c.group(1)} data-label="{lab}"{c.group(2)}>'
            return re.sub(r'<(td|th)(\b[^>]*)>', cell, tr.group(0))
        corps = re.search(r'<tbody>.*?</tbody>', tab, re.S)
        if not corps: return tab
        return tab.replace(corps.group(0), re.sub(r'<tr\b.*?</tr>', ligne, corps.group(0), flags=re.S))
    return re.sub(r'<table\b.*?</table>', lambda m: un(m.group(0)), html, flags=re.S)

def lire(p):
    t = p.read_text(encoding='utf-8')
    m = re.match(r'\s*<!--(\{.*?\})-->\s*', t, re.S)
    if not m:
        raise SystemExit(f'{p.name} : en-tête JSON manquant')
    meta = json.loads(m.group(1))
    meta['corps'] = t[m.end():]
    meta['fichier'] = p.name
    return meta


def bouton(cta):
    if OUVERT:
        return f'<a class="btn" href="{LIEN_APPLI}" data-cta="{cta}">Essayer<span class="long">&nbsp;14 jours gratuits</span></a>'
    return f'<a class="btn" href="#attente" data-cta="{cta}">Être prévenu<span class="long">&nbsp;de l\'ouverture</span></a>'


def formulaire(source):
    opts = ''.join(f'<option>{E(m)}</option>' for m in METIERS)
    return f'''<div class="attente" id="attente">
<p class="date">Ouverture en janvier 2027</p>
<h2>Soyez prévenu en premier</h2>
<form data-attente="{E(source)}" novalidate>
<label class="cache" for="email-{E(source)}">Votre e-mail</label>
<input id="email-{E(source)}" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Votre e-mail" required>
<label class="cache" for="metier-{E(source)}">Votre métier (facultatif)</label>
<select id="metier-{E(source)}" name="metier"><option value="">Votre métier (facultatif)</option>{opts}</select>
<input class="piege" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn" type="submit">Être prévenu</button>
<p class="msg" role="status" aria-live="polite"></p>
</form>
<p class="aide">En touchant « Être prévenu », vous acceptez que SCALINEA (Bras Droit IA) vous écrive par e-mail pour l'ouverture et l'offre de lancement. Désinscription en un clic. <a href="/confidentialite.html">Confidentialité</a></p>
</div>'''


PRIX = '''<div class="offres">
<div class="offre"><p class="nom">Version gratuite</p><p class="px">0 €</p>
<p>Votre page de demande de devis : 5 demandes et 5 devis relancés par mois.</p></div>
<div class="offre"><p class="nom">Le Bras Droit</p><p class="px px2"><span>49 € HT</span> <span>58,80 € TTC</span></p><p>Par mois. Tout ce que fait le service, sans option payante.</p>
<p class="lancement"><b>Prix fondateur : 39 € HT/mois (46,80 € TTC) pendant 12 mois</b>, réservé aux 30 premiers abonnés qui enregistrent leur carte et dont l'essai a commencé au plus tard le 28 février 2027. Ensuite 49 € HT/mois (58,80 € TTC), tarif standard.</p>
<p class="tva">Si vous êtes en franchise de TVA, vous payez le prix TTC. Conditions complètes publiées à l'ouverture, avant toute inscription.</p></div>
</div>
<ul class="coche"><li>14 jours gratuits, sans carte bancaire</li><li>1er mois remboursé si vous arrêtez dans les 30 jours, une fois par entreprise</li><li>Sans engagement</li></ul>'''


def page(m, toutes):
    url = m['url']
    fil = m.get('fil') or []
    titre_onglet = m['titre']
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == url else ""}>{E(n)}</a>' for n, h in MENU)
    fil_html = ''
    if fil:
        morceaux = ['<a href="/">Accueil</a>'] + [f'<a href="{h}">{E(n)}</a>' for n, h in fil[:-1]] + [f'<span aria-current="page">{E(fil[-1][0])}</span>']
        fil_html = '<nav class="fil" aria-label="Fil d\'Ariane"><div class="wrap">' + '<span aria-hidden="true">›</span>'.join(morceaux) + '</div></nav>'
    faq = m.get('faq') or []
    faq_html = ''
    if faq:
        faq_html = '<section class="bloc" id="questions"><div class="wrap"><h2>Questions fréquentes</h2><div class="faq">' + ''.join(
            f'<details><summary>{E(q)}</summary><div><p>{r}</p></div></details>' for q, r in faq) + '</div></div></section>'
    corps = m['corps'].replace('{{DEFINITION}}', f'<p class="definition">{m.get("definition", "")}</p>').replace('{{PRIX}}', PRIX).replace('{{BOUTON}}', bouton('corps')).replace('{{ATTENTE}}', formulaire(url.strip('/') or 'accueil'))
    corps = etiqueter_tableaux(corps)
    appel = '' if m.get('sans_appel') or '{{ATTENTE}}' in m['corps'] else f'''<section class="bloc"><div class="wrap"><div class="appel">
<h2>{E(m.get("appel_titre", "Aucune demande perdue, même les mains prises"))}</h2>
<p>{m.get("appel_texte", "Bras Droit IA ouvre en janvier 2027. Laissez votre e-mail : vous serez prévenu en premier, avec le prix fondateur pour les 30 premiers.")}</p>
<div class="actions">{bouton("fin")}<a class="btn second" href="/tarifs/">Voir les tarifs</a></div></div></div></section>
<section class="bloc"><div class="wrap">{formulaire(url.strip("/") or "accueil")}</div></section>'''
    if OUVERT:
        appel = appel.replace(formulaire(url.strip('/') or 'accueil'), '')
    maj = m.get('maj', date.today().isoformat())
    jj = maj[8:10] + '/' + maj[5:7] + '/' + maj[:4]
    entete = '' if m.get('entete_perso') else f'''<section class="haut"><div class="wrap">
{f'<p class="sur">{E(m["sur"])}</p>' if m.get("sur") else ''}
<h1>{m["h1"]}</h1>
{f'<p class="chapo">{m["chapo"]}</p>' if m.get("chapo") else ''}
{f'<p class="definition">{m["definition"]}</p>' if m.get("definition") and not m.get("definition_bas") else ''}
{'' if m.get("sans_maj") else f'<p class="maj">Mis à jour le {jj}</p>'}
{f'<div class="actions">{bouton("haut")}</div>' if m.get("bouton_haut", True) and not m.get("sans_appel") else ''}
</div></section>'''
    # Données structurées
    graphe = [ORG]
    if fil:
        graphe.append({"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"}] + [
            {"@type": "ListItem", "position": i + 2, "name": n, "item": SITE + h} for i, (n, h) in enumerate(fil)]})
    if m.get('type') in ('accueil', 'tarifs', 'metier', 'fonction'):
        graphe.append(LOGICIEL)
    if m.get('type') == 'guide':
        graphe.append({"@type": "Article", "headline": re.sub('<[^>]+>', '', m['h1']), "description": m['description'], "dateModified": maj,
                       "datePublished": m.get('publie', maj), "author": {"@id": SITE + "/#org"}, "publisher": {"@id": SITE + "/#org"},
                       "mainEntityOfPage": SITE + url, "inLanguage": "fr-FR"})
    if m.get('type') == 'outil':
        graphe.append({"@type": "WebApplication", "name": re.sub('<[^>]+>', '', m['h1']), "applicationCategory": "BusinessApplication", "operatingSystem": "Web",
                       "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}, "publisher": {"@id": SITE + "/#org"}, "url": SITE + url})
    if faq:
        graphe.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', r)}} for q, r in faq]})
    if m.get('type') == 'accueil':
        graphe.append({"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "Bras Droit IA", "inLanguage": "fr-FR", "publisher": {"@id": SITE + "/#org"}})
    jsonld = json.dumps({"@context": "https://schema.org", "@graph": graphe}, ensure_ascii=False)
    pied = ''.join(f'<div><h2>{E(t)}</h2><ul>' + ''.join(f'<li><a href="{h}">{E(n)}</a></li>' for n, h in liens) + '</ul></div>' for t, liens in PIED)
    robots = m.get('robots', 'index,follow,max-image-preview:large')
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="facebook-domain-verification" content="a2xrmqg2uzoctcpq6t8nq3h8papyt2" />
{TETE_SUIVI}
<title>{E(titre_onglet)}</title>
<meta name="description" content="{E(m["description"])}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{SITE}{url}">
<meta property="og:title" content="{E(m.get("og_titre", titre_onglet))}">
<meta property="og:description" content="{E(m["description"])}">
<meta property="og:image" content="{SITE}/og.jpg">
<meta property="og:url" content="{SITE}{url}">
<meta property="og:type" content="{"article" if m.get("type") == "guide" else "website"}">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F5F5F7">
<link rel="icon" href="/favicon.png">
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{jsonld}</script>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MDXSWKZP" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<header class="entete"><div class="wrap"><a class="marque" href="/">Bras Droit IA</a><nav class="menu" aria-label="Menu principal">{nav}</nav>{bouton("entete").replace('class="btn"', 'class="btn"', 1)}</div></header>
{fil_html}
<main>
{entete}
{corps}
{faq_html}
{appel}
</main>
<footer class="pied"><div class="wrap"><div class="colonnes">{pied}</div>
<p class="legal">Bras Droit IA est une marque de SCALINEA (EURL, France). Service réservé aux professionnels.</p>
<p class="legal"><small>Bras Droit IA et SCALINEA ne sont ni affiliés, ni partenaires, ni approuvés par Anthropic, Meta ou Google. Ces noms sont leurs marques.</small></p><div class="links"></div></div></footer>
<script src="/suivi.js"></script>
<script>(function(){{var S=window.bdiaSuivi||function(){{}};var p={json.dumps(m.get("suivi", "page_" + (url.strip("/").replace("/", "_") or "accueil")))};S(p);document.querySelectorAll('[data-cta]').forEach(function(a){{a.addEventListener('click',function(){{S(p+'_cta');}});}});}})();</script>
<script src="/attente.js"></script>
<script src="/consent.js"></script>
</body>
</html>
'''


def chemin(url):
    if url.endswith('.html'):
        return RACINE / url.lstrip('/')
    return RACINE / url.strip('/') / 'index.html' if url != '/' else RACINE / 'index.html'


def verifier(pages):
    erreurs = []
    urls = {p['url'] for p in pages}
    connues = urls | {'/relance-devis/', '/mentions-legales.html', '/cgv.html', '/confidentialite.html', '/merci.html'}
    for p in pages:
        for champ in ('url', 'titre', 'description', 'h1'):
            if not p.get(champ):
                erreurs.append(f"{p['fichier']} : champ « {champ} » manquant")
        if len(p.get('description', '')) > 165:
            erreurs.append(f"{p['fichier']} : description de {len(p['description'])} caractères (165 au plus)")
        if len(p.get('titre', '')) > 70:
            erreurs.append(f"{p['fichier']} : titre de {len(p['titre'])} caractères (70 au plus)")
        d = re.sub('<[^>]+>', '', p.get('definition', ''))
        if p.get('definition') and not 25 <= len(d.split()) <= 75:
            erreurs.append(f"{p['fichier']} : définition de {len(d.split())} mots (40 à 60 visés)")
        for lien in re.findall(r'href="(/[^"#?]*)', p['corps']):
            if lien not in connues and not (RACINE / lien.lstrip('/')).exists() and not (RACINE / lien.strip('/') / 'index.html').exists():
                erreurs.append(f"{p['fichier']} : lien interne inconnu {lien}")
        if re.search(r'\b(29|99) ?€', p['corps']) or '13/01/2027' in p['corps']:
            erreurs.append(f"{p['fichier']} : ancien prix ou ancienne date")
    return erreurs


def main():
    pages = [lire(p) for p in sorted((RACINE / '_pages').glob('*.html'))]
    erreurs = verifier(pages)
    for e in erreurs:
        print('À corriger :', e)
    if '--verifier' in sys.argv:
        sys.exit(1 if erreurs else 0)
    for p in pages:
        c = chemin(p['url'])
        c.parent.mkdir(parents=True, exist_ok=True)
        c.write_text(page(p, pages), encoding='utf-8')
    # Sitemap : pages générées indexables + outil de relance existant
    entrees = [(p['url'], p.get('maj', date.today().isoformat())) for p in pages if 'noindex' not in p.get('robots', '')]
    if '/relance-devis/' not in {u for u, _ in entrees}:
        entrees.append(('/relance-devis/', date.today().isoformat()))
    entrees.sort(key=lambda x: (x[0] != '/', x[0]))
    (RACINE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        f'  <url><loc>{SITE}{u}</loc><lastmod>{d}</lastmod></url>\n' for u, d in entrees) + '</urlset>\n', encoding='utf-8')
    print(f'{len(pages)} pages écrites, sitemap de {len(entrees)} adresses.', 'Points à corriger :' if erreurs else '', len(erreurs) if erreurs else '')


if __name__ == '__main__':
    main()
