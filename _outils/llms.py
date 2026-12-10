"""Régénère la section « Pages » de llms.txt à partir des en-têtes de _pages (pages indexables seulement)."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
GROUPES = [('Le service', ('accueil', 'tarifs', 'page')), ('Fonctions', ('fonction',)), ('Métiers', ('metier',)),
           ('Guides', ('guide', 'rubrique')), ('Outils gratuits', ('outil',))]
pages = []
for f in sorted((R / '_pages').glob('*.html')):
    m = re.match(r'\s*<!--(\{.*?\})-->', f.read_text(), re.S)
    if not m: continue
    h = json.loads(m.group(1))
    if 'noindex' in h.get('robots', ''): continue
    pages.append(h)
ordre = {'/': 0, '/comment-ca-marche/': 1, '/tarifs/': 2}
lignes = []
for nom, types in GROUPES:
    lot = sorted([p for p in pages if p.get('type', 'page') in types], key=lambda p: (ordre.get(p['url'], 9), p['url']))
    if not lot: continue
    lignes.append(f'\n## {nom}')
    lignes += [f"- [{p.get('h1') or p['titre']}](https://brasdroitia.com{p['url']}) : {p['description']}" for p in lot]
lignes.append('- [Générateur de relance de devis](https://brasdroitia.com/relance-devis/) : outil gratuit, message de relance prêt en 30 secondes.')
t = (R / 'llms.txt').read_text()
tete = re.split(r'\n## (?:Pages|Le service)\n', t)[0].rstrip()
(R / 'llms.txt').write_text(tete + '\n' + '\n'.join(lignes) + '\n')
print(len(pages), 'pages dans llms.txt')
