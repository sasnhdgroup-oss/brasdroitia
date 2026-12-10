#!/usr/bin/env python3
"""Site Bras Droit IA : contrôle qualité SEO des guides, page /guides/, sitemap.xml et robots.txt.

Usage (depuis la racine du dépôt brasdroitia) : python3 _outils/seo_build.py .
"""
import html, json, re, sys
from pathlib import Path

SITE = 'https://brasdroitia.com'
racine = Path(sys.argv[1])
guides = racine / 'guides'

def texte(s):
    s = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', s, flags=re.S)
    return html.unescape(re.sub(r'<[^>]+>', ' ', s))

def balise(s, motif):
    m = re.search(motif, s, flags=re.S)
    return html.unescape(m.group(1).strip()) if m else ''

pages, erreurs = [], []
slugs = sorted(p.parent.name for p in guides.glob('*/index.html'))
for slug in slugs:
    s = (guides / slug / 'index.html').read_text(encoding='utf-8')
    title = balise(s, r'<title>(.*?)</title>')
    desc = balise(s, r'<meta name="description" content="(.*?)">')
    h1 = balise(s, r'<h1>(.*?)</h1>')
    article = balise(s, r'<article>(.*?)</article>')
    mots = len(texte(article).split())
    e = []
    if '{{' in s: e.append('balise {{ restante')
    if s.count('<h1') != 1: e.append(f"{s.count('<h1')} h1")
    if not 30 <= len(title) <= 65: e.append(f'title {len(title)} car.')
    if not 120 <= len(desc) <= 160: e.append(f'description {len(desc)} car.')
    if s.count('<h2') < 5: e.append('moins de 5 h2')
    if mots < 1000: e.append(f'{mots} mots')
    if f'/guides/{slug}/' not in balise(s, r'<link rel="canonical" href="(.*?)">'): e.append('canonical')
    for bloc in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, flags=re.S):
        try: json.loads(bloc)
        except Exception as x: e.append(f'JSON-LD invalide ({x})')
    for lien in set(re.findall(r'href="/guides/([^"/#]+)/', s)):
        if lien not in slugs: e.append(f'lien mort /guides/{lien}/')
    if e: erreurs.append((slug, e))
    pages.append({'slug': slug, 'title': title, 'desc': desc, 'h1': h1, 'mots': mots})

# Contenu dupliqué : phrases de plus de 12 mots présentes sur plusieurs pages.
vues = {}
for p in pages:
    s = texte(balise((guides / p['slug'] / 'index.html').read_text(encoding='utf-8'), r'<article>(.*?)</article>'))
    for phrase in set(x.strip() for x in re.split(r'[.!?]\s', s) if len(x.split()) > 12):
        vues.setdefault(phrase, set()).add(p['slug'])
doublons = [(ph, sorted(sl)) for ph, sl in vues.items() if len(sl) > 1]

# ---------- Étape 1 du 10/12/2026 : site réduit aux ressources artisans ----------
# Les pages en noindex (tri SEO du 10/12/2026) restent en ligne mais sortent du sitemap et de llms.txt.
def indexable(chemin):
    s4 = (racine / chemin.strip('/') / 'index.html').read_text(encoding='utf-8')
    m = re.search(r'<meta name="robots" content="([^"]*)"', s4)
    return not (m and 'noindex' in m.group(1))
def infos(chemin):
    s4 = (racine / chemin.strip('/') / 'index.html').read_text(encoding='utf-8')
    return balise(s4, r'<h1>(.*?)</h1>'), balise(s4, r'<meta name="description" content="(.*?)">')

# Page /guides/ : les ressources pour artisans, dans cet ordre (gardées et à réécrire).
RESSOURCES = ['/guides/relancer-un-devis/', '/astuces/sms-confirmation-rendez-vous-chantier/', '/astuces/ne-plus-rater-appels-chantier/',
              '/guides/message-accueil-whatsapp-business/', '/guides/ia-pour-artisan/', '/guides/artisan-trouver-des-clients/', '/guides/site-internet-artisan-prix/']
MENU = '<nav class="menu" aria-label="Menu principal"><a href="/">Accueil</a><a href="/relance-devis/" class="g">Relance de devis</a><a href="/guides/" class="g">Guides</a></nav>'
lis = '\n'.join(f'  <li><a href="{u}"><b>{html.escape(infos(u)[0])}</b></a><br><span>{html.escape(infos(u)[1])}</span></li>' for u in RESSOURCES if (racine / u.strip('/') / 'index.html').exists())
gabarit = (guides / '_gabarit.html').read_text(encoding='utf-8')
tete = gabarit.split('<script type="application/ld+json">')[0]
tete = (tete.replace('{{TITLE}}', 'Guides pour artisans : demandes, devis, relances | Bras Droit IA')
            .replace('{{DESCRIPTION}}', "Guides gratuits pour les artisans du bâtiment : répondre à une demande, relancer un devis, confirmer un rendez-vous, ne plus rater d'appels sur un chantier.")
            .replace('https://brasdroitia.com/guides/{{SLUG}}/', 'https://brasdroitia.com/guides/')
            .replace('content="article"', 'content="website"'))
hub = tete + f'''<style>.hub{{list-style:none;padding:0}}.hub li{{padding:12px 0;border-bottom:1px solid var(--line)}}.hub span{{color:var(--muted);font-size:15px}}</style>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MDXSWKZP" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<header><div class="wrap">
 <a class="brand" href="/"><img src="/logo.png" alt="" width="34" height="34">Bras Droit <span class="tag">IA</span></a>
 {MENU}
 <a class="btn" href="/#attente">Être prévenu</a>
</div></header>
<main class="wrap">
<nav class="fil" aria-label="Fil d'Ariane"><a href="/">Accueil</a> › Guides</nav>
<article>
<h1>Guides pour les artisans : aucune demande perdue</h1>
<p class="chapo">Des méthodes simples pour répondre vite, relancer un devis sans insister et ne plus rater d'appels sur un chantier.</p>
<p class="encart-devis"><b>Outil gratuit :</b> votre <a href="/relance-devis/?utm_source=seo&amp;utm_medium=hub&amp;utm_campaign=guides">message de relance de devis prêt en 30 secondes</a>, sans inscription. Et nos <a href="/guide-devis/?utm_source=seo&amp;utm_medium=hub&amp;utm_campaign=guides">5 modèles pour répondre à une demande et relancer un devis</a>.</p>
<h2 id="ressources">Ressources pour les artisans</h2>
<ul class="hub">
{lis}
</ul>
<div class="cta">
 <h2>Aucune demande perdue.</h2>
 <p>Bras Droit IA, pour les artisans : quand vous ne décrochez pas, votre client reçoit un SMS à votre nom. Sa demande arrive triée, vous dictez le devis, les relances sont prêtes et rien ne part sans votre accord. Ouverture en janvier 2027 : page gratuite à 0 €, ou Le Bras Droit à 49 € HT par mois (58,80 € TTC) ; prix fondateur 39 € HT/mois (46,80 € TTC) pendant 12 mois pour les 30 premiers abonnés dont l'essai a commencé au plus tard le 28 février 2027 ; 14 jours gratuits sans carte bancaire.</p>
 <a class="btn" href="/#attente">Être prévenu de l'ouverture</a>
</div>
</article>
</main>
<footer><div class="wrap">
 <div><b>Bras Droit IA</b> est une marque de SCALINEA EURL.</div>
 <div class="links"><a href="/">Accueil</a><a href="/mentions-legales.html">Mentions légales</a><a href="/cgv.html">CGV</a><a href="/confidentialite.html">Confidentialité</a></div>
</div></footer>
<script src="/consent.js"></script>
<script src="/lettre.js" defer></script>
</body>
</html>
'''
(guides / 'index.html').write_text(hub, encoding='utf-8')

# ---------- Astuces : contrôle qualité (la page /astuces/ redirige vers /guides/ depuis le 10/12/2026) ----------
astuces_dir = racine / 'astuces'
astuces = []
for f in sorted(astuces_dir.glob('*/index.html')):
    slug = f.parent.name
    s2 = f.read_text(encoding='utf-8')
    a = {'slug': slug, 'title': balise(s2, r'<title>(.*?)</title>'), 'desc': balise(s2, r'<meta name="description" content="(.*?)">'),
         'date': balise(s2, r'<meta property="article:published_time" content="(.*?)">')}
    e = []
    if '{{' in s2: e.append('balise {{ restante')
    if s2.count('<h1') != 1: e.append('h1')
    for lien in set(re.findall(r'href="/guides/([^"/#]+)/', s2)):
        if lien not in slugs: e.append(f'lien mort /guides/{lien}/')
    autres = [d.name for d in astuces_dir.iterdir() if d.is_dir()]
    for lien in set(re.findall(r'href="/astuces/([^"/#]+)/', s2)):
        if lien not in autres: e.append(f'lien mort /astuces/{lien}/')
    if e: erreurs.append(('astuces/' + slug, e))
    astuces.append(a)

# ---------- Sitemap : seulement les pages indexables ----------
def mod_guide(slug):
    s3 = (guides / slug / 'index.html').read_text(encoding='utf-8')
    m = re.search(r'"dateModified":"(\d{4}-\d{2}-\d{2})"', s3)
    return m.group(1) if m else '2026-10-27'
JOUR = '2026-12-10'
urls = [('/', '1.0', JOUR), ('/relance-devis/', '0.9', JOUR), ('/guide-devis/', '0.8', '2026-11-15'), ('/guides/', '0.8', JOUR)]
urls += [(f'/guides/{p["slug"]}/', '0.7', mod_guide(p['slug'])) for p in pages if indexable(f'/guides/{p["slug"]}/')]
urls += [(f'/astuces/{a["slug"]}/', '0.6', a['date'] or JOUR) for a in astuces if indexable(f'/astuces/{a["slug"]}/')]
urls = [u for u in urls if indexable(u[0]) or u[0] == '/']
(racine / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{u}</loc><lastmod>{d}</lastmod><priority>{pr}</priority></url>\n' for u, pr, d in urls) + '</urlset>\n', encoding='utf-8')
# robots.txt : tous les robots, dont ceux des moteurs IA (ChatGPT, Claude, Perplexity, Gemini, Copilot), nommés explicitement (05/11/2026).
INTERDITS = 'Disallow: /merci.html\nDisallow: /guides/_gabarit.html\nDisallow: /astuces/_gabarit.html\n'
ROBOTS_IA = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'MistralAI-User', 'DuckAssistBot']
(racine / 'robots.txt').write_text('User-agent: *\nAllow: /\n' + INTERDITS + '\n# Moteurs de recherche et assistants IA : bienvenus.\n' + ''.join(f'User-agent: {r}\n' for r in ROBOTS_IA) + 'Allow: /\n' + INTERDITS + f'\nSitemap: {SITE}/sitemap.xml\n', encoding='utf-8')
# llms.txt : résumé du site pour les assistants IA (format llmstxt.org), offre V2 (10/12/2026).
res = ''.join(f'- [{infos(u)[0]}]({SITE}{u}): {infos(u)[1]}\n' for u, _, _ in urls if u.startswith(('/guides/', '/astuces/')) and u != '/guides/')
(racine / 'llms.txt').write_text(f"""# Bras Droit IA

> Bras Droit IA (marque de SCALINEA EURL, France) est un service en ligne pour les artisans du bâtiment (plombiers, chauffagistes, électriciens, serruriers, climaticiens, vitriers, maçons, peintres, menuisiers, carreleurs, couvreurs, plaquistes). Quand l'artisan manque un appel, son client reçoit un SMS à son nom et décrit sa demande ; l'artisan la retrouve triée, dicte son devis, et les relances sont prêtes : rien ne part vers un client sans son accord. Ouverture en janvier 2027. Réservé aux professionnels.

## Prix (hors taxes, en euros)
- Page gratuite : 0 €, 5 demandes et 5 devis relancés par mois.
- Le Bras Droit : 49 € HT par mois (58,80 € TTC). Offre de lancement : 39 € HT par mois (46,80 € TTC) pendant 12 mois pour les 30 premiers abonnés, valable jusqu'au 28/02/2027.
- 14 jours gratuits, sans carte bancaire ; 1er mois remboursé si l'on arrête dans les 30 jours, une fois par entreprise ; sans engagement.

## Pages
- [Accueil et liste d'attente]({SITE}/): le service, les prix, l'inscription pour être prévenu de l'ouverture.
- [Générateur gratuit de relance de devis]({SITE}/relance-devis/): message de relance prêt en 30 secondes, sans inscription.
- [5 modèles gratuits pour les devis]({SITE}/guide-devis/): répondre à une demande, envoyer et relancer un devis.
- [Guides pour les artisans]({SITE}/guides/)

## Ressources pour les artisans
{res}""", encoding='utf-8')

print(f'{len(astuces)} astuces, {len(urls)} URL dans le sitemap')

print(f'{len(pages)} guides, {sum(p["mots"] for p in pages)} mots au total')
for slug, e in erreurs: print('ERREUR', slug, ':', '; '.join(e))
print(f'{len(doublons)} phrases dupliquées entre pages')
for ph, sl in doublons[:15]: print('  DOUBLON', sl, ':', ph[:110])
