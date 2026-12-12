// Compteur anonyme des parcours du site (plan gratuit à partir du 10/11/2026, service artisans à partir du 25/11/2026).
// Aucune donnée personnelle : ni cookie, ni e-mail, ni adresse IP conservée. Une empreinte du jour (IP hachée avec la date)
// sert seulement à compter une fois chaque visiteur par étape et par jour ; elle change chaque jour.
//   POST /api/suivi {etape, src}   compte une étape (src : « meta » pour les visiteurs venus des pubs, sinon « autre »)
//   GET  /api/suivi?jours=14       lecture réservée au script nhd-qg tools/bras_droit_ia_site/suivi_plan.mjs
//                                  (en-têtes x-bdia-ts et x-bdia-sig, comme /api/echantillon-export)
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import { signerExport, egal, FENETRE_EXPORT } from "../lib/signature.mjs";
import { json } from "../lib/brevo.mjs";

const ETAPES = ["arrivee", "vu10s", "touche", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "attente", "plan", "erreur", "email", "echantillon", "paiement",
  // Service artisans (25/11/2026) : accueil, page Pilote, générateur de relance de devis.
  "accueil", "accueil_vu10s", "accueil_cta", "journee_1", "journee_2", "journee_3", "journee_4", "journee_5", "journee_fin", "pilote_vue", "pilote_debut", "pilote_envoi", "pilote_erreur",
  "generateur_arrivee", "generateur_choix", "generateur_copie", "generateur_envoi", "generateur_guide", "generateur_pilote",
  // Liste d'attente de l'ouverture (accueil provisoire, 10/12/2026) : saisie commencée, envoi accepté, erreur,
  // page « dernière étape » vue, inscription confirmée (retour du lien de l'e-mail Brevo).
  "attente_debut", "attente_envoi", "attente_erreur", "attente_merci", "attente_confirme",
  // Liens suivis (12/12/2026) : arrivée par un lien avec utm_*.
  "utm_arrivee",
  // Guide SMS de relance (11/12/2026) : bouton « Copier » d'un modèle.
  "sms_copie",
  // Guide et outil TVA des travaux (11/12/2026) : bouton « Copier la mention ».
  "tva_mention_copie", "outil_tva_mention_copie",
  // Guide de l'acompte (12/12/2026) : bouton « Copier » d'une clause ou d'un message.
  "acompte_copie",
  // Guide du devis signé (12/12/2026) : bouton « Copier le modèle ».
  "devis_signe_copie",
  // Guide du message de répondeur (12/12/2026) : bouton « Copier le message ».
  "repondeur_copie"];
const SOURCES = ["meta", "autre"];
// Étapes aussi comptées par lien suivi (utm_source, utm_campaign, utm_content), clés u/jour/source/campagne/contenu/étape.
const ETAPES_UTM = ["utm_arrivee", "accueil", "attente_debut", "attente_envoi", "attente_erreur"];
const propre = (v, d) => String(v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40) || d;

// Empreintes de plus de 30 jours supprimées (engagement de la page Confidentialité) ; totaux gardés 25 mois.
async function purger(store) {
  const limite = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const limiteTotaux = new Date(Date.now() - 760 * 86400000).toISOString().slice(0, 10);
  const { blobs } = await store.list({ prefix: "d/" });
  for (const { key } of blobs) if (key.split("/")[1] < limite) await store.delete(key);
  for (const prefixe of ["c/", "u/"]) {
    const t = await store.list({ prefix: prefixe });
    for (const { key } of t.blobs) if (key.split("/")[1] < limiteTotaux) await store.delete(key);
  }
}

export default async (req, context) => {
  const store = getStore({ name: "suivi", consistency: "strong" });

  if (req.method === "GET") {
    const url = new URL(req.url);
    const ts = Number(req.headers.get("x-bdia-ts") || 0);
    const sig = req.headers.get("x-bdia-sig") || "";
    if (!process.env.BREVO_API_KEY || !ts || Math.abs(Date.now() / 1000 - ts) > FENETRE_EXPORT || !egal(sig, signerExport(ts, url.pathname + url.search))) {
      return json({ ok: false, message: "Accès refusé." }, 403);
    }
    await purger(store);
    const n = Math.min(60, Math.max(1, Number(url.searchParams.get("jours") || 14)));
    const depuis = new Date(Date.now() - (n - 1) * 86400000).toISOString().slice(0, 10);
    const { blobs } = await store.list({ prefix: "c/" });
    const jours = {};
    for (const { key } of blobs) {
      const [, jour, src, etape] = key.split("/");
      if (!jour || jour < depuis) continue;
      const v = Number((await store.get(key)) || 0);
      ((jours[jour] ??= {})[src] ??= {})[etape] = v;
    }
    // Plans lancés par jour selon le compteur du plafond de /api/plan (existe depuis l'ouverture du plan, avant ce suivi).
    const plafond = getStore("plan-ia"), plansLances = {};
    for (let k = 0; k < n; k++) {
      const j = new Date(Date.now() - k * 86400000).toISOString().slice(0, 10);
      const v = Number((await plafond.get(`total-${j}`)) || 0);
      if (v) plansLances[j] = v;
    }
    const liens = {};
    for (const { key } of (await store.list({ prefix: "u/" })).blobs) {
      const [, jour, s, c, o, etape] = key.split("/");
      if (!jour || jour < depuis) continue;
      const v = Number((await store.get(key)) || 0);
      ((liens[`${s}/${c}/${o}`] ??= {})[etape] ??= 0);
      liens[`${s}/${c}/${o}`][etape] += v;
    }
    return json({ ok: true, etapes: ETAPES, jours, plansLances, liens });
  }

  if (req.method !== "POST") return json({ ok: false }, 405);
  let e = {};
  try { e = await req.json(); } catch {}
  const etape = String(e.etape || ""), src = SOURCES.includes(e.src) ? e.src : "autre";
  if (!ETAPES.includes(etape)) return json({ ok: false }, 400);

  const jour = new Date().toISOString().slice(0, 10);
  const visiteur = createHash("sha256").update(jour + (context.ip || "inconnu") + "suivi").digest("hex").slice(0, 16);
  const dejaCle = `d/${jour}/${visiteur}/${etape}`;
  if (await store.get(dejaCle)) return json({ ok: true });
  const cle = `c/${jour}/${src}/${etape}`;
  const v = Number((await store.get(cle)) || 0);
  await Promise.all([store.set(dejaCle, "1"), store.set(cle, String(v + 1))]);
  if (e.utm && typeof e.utm === "object" && ETAPES_UTM.includes(etape)) {
    const u = `u/${jour}/${propre(e.utm.s, "inconnu")}/${propre(e.utm.c, "aucune")}/${propre(e.utm.o, "aucun")}/${etape}`;
    await store.set(u, String(Number((await store.get(u)) || 0) + 1));
  }
  if (etape === "arrivee" && Math.random() < 0.02) await purger(store).catch(() => {});
  return json({ ok: true });
};

export const config = { path: "/api/suivi" };
