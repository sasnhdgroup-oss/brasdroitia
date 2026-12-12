// Inscriptions Brevo avec double confirmation par e-mail : lettre « L'astuce du mardi », guide artisans,
// et liste d'attente de l'ouverture de Bras Droit V2 (accueil, 10/12/2026).
// Variables d'environnement Netlify : BREVO_API_KEY (obligatoire), BREVO_MODELE_CONFIRMATION (id du modèle
// d'e-mail de confirmation de la lettre), BREVO_LISTE (id de la liste, défaut 3),
// BREVO_LISTE_ATTENTE et BREVO_MODELE_ATTENTE (liste « Liste d'attente Bras Droit V2 » et son modèle de
// confirmation « optin » : à créer dans Brevo puis à renseigner dans Netlify ; sans elles, la liste d'attente répond 503).
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";

const LISTE = Number(process.env.BREVO_LISTE || 3);
// Guide « 5 modèles de messages » pour artisans (15/11/2026) : liste Brevo 7, modèle de confirmation 12.
const PARCOURS = {
  lettre: { liste: LISTE, modele: () => Number(process.env.BREVO_MODELE_CONFIRMATION), retour: "https://brasdroitia.com/guides/?inscription=ok", refus: "Cochez la case pour accepter de recevoir l'astuce du mardi." },
  attente: { liste: Number(process.env.BREVO_LISTE_ATTENTE), modele: () => Number(process.env.BREVO_MODELE_ATTENTE), retour: "https://brasdroitia.com/merci.html?confirme=1", refus: "Inscription refusée." },
  artisans: { liste: 7, modele: () => 12, retour: "https://brasdroitia.com/guide-devis/modeles/?inscription=ok", refus: "Cochez la case pour recevoir le guide et nos astuces par e-mail." },
};
const metierPropre = (m) => String(m || "").replace(/[^\p{L} '-]/gu, "").trim().slice(0, 40);
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export default async (req, context) => {
  if (req.method !== "POST") return json({ ok: false, message: "Méthode non autorisée." }, 405);
  let e;
  try { e = await req.json(); } catch { return json({ ok: false, message: "Requête illisible." }, 400); }
  if (e.site) return json({ ok: true, message: "Merci !" }); // champ piège pour les robots
  const email = String(e.email || "").trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(email)) return json({ ok: false, message: "Adresse e-mail invalide." }, 400);
  const p = PARCOURS[e.liste === "artisans" || e.liste === "attente" ? e.liste : "lettre"];
  if (e.consentement !== true) return json({ ok: false, message: p.refus }, 400);
  if (!process.env.BREVO_API_KEY || !(p.liste > 0) || !(p.modele() > 0)) {
    console.error("inscription : configuration Brevo absente pour", e.liste || "lettre");
    return json({ ok: false, message: "L'inscription n'a pas pu aboutir. Écrivez-nous à contact@brasdroitia.com." }, 503);
  }

  // 3 inscriptions par jour et par visiteur (empreinte d'IP non conservée en clair).
  const jour = new Date().toISOString().slice(0, 10);
  const cle = "i-" + jour + "-" + createHash("sha256").update(jour + (context.ip || "inconnu") + "bdia").digest("hex").slice(0, 16);
  const store = getStore("inscriptions");
  const n = Number((await store.get(cle)) || 0);
  if (n >= 3) return json({ ok: false, message: "Trop de tentatives aujourd'hui. Réessayez demain." }, 429);
  await store.set(cle, String(n + 1));

  // Mobile facultatif (23/11/2026) : conservé seulement avec l'accord SMS coché, format international.
  let mobile = "";
  if (p === PARCOURS.artisans && e.sms === true) {
    const m = String(e.mobile || "").replace(/[\s.()-]/g, "");
    if (/^0[67]\d{8}$/.test(m)) mobile = "+33" + m.slice(1);
    else if (/^0033[67]\d{8}$/.test(m)) mobile = "+" + m.slice(2);
    else if (/^\+\d{10,14}$/.test(m)) mobile = m;
    else return json({ ok: false, message: "Numéro de mobile invalide (ex. 06 12 34 56 78)." }, 400);
  }
  const source = String(e.source || "site").replace(/[^a-z0-9/_~-]/gi, "").slice(0, 200); // « ~ » sépare page, utm_source, utm_campaign, utm_content (12/12/2026)
  const r = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      email,
      includeListIds: [p.liste],
      templateId: p.modele(),
      redirectionUrl: p.retour,
      attributes: p === PARCOURS.attente
        ? { SOURCE: "attente-" + source, DATE_INSCRIPTION: jour, ...(metierPropre(e.metier) ? { METIER: metierPropre(e.metier) } : {}) }
        : Object.assign({ SOURCE: source, DATE_INSCRIPTION: jour, ETAPE_BIENVENUE: 0 },
        p === PARCOURS.artisans ? { METIER: String(e.metier || "").replace(/[^\p{L} '-]/gu, "").slice(0, 40), SALARIES: String(e.salaries || "").replace(/[^0-9a-z+ -]/gi, "").slice(0, 12), ...(mobile ? { MOBILE: mobile, CONSENTEMENT_SMS: jour } : {}) } : {}),
    }),
  });
  if (r.ok || r.status === 204) return json({ ok: true, message: "C'est presque fini : ouvrez l'e-mail que nous venons d'envoyer et cliquez sur le lien de confirmation." });
  console.error("Brevo", r.status, await r.text());
  return json({ ok: false, message: "L'inscription n'a pas pu aboutir. Réessayez dans quelques minutes." }, 502);
};

export const config = { path: "/api/inscription" };
