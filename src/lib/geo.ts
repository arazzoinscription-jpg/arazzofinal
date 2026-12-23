/**
 * 🤖 GEO (23/12) — être bien compris par les moteurs de réponse (ChatGPT, Gemini, Perplexity, Claude…)
 * et par Google : des « fiches » lisibles par les machines (JSON-LD schema.org), avec SEULEMENT des faits
 * que la page montre déjà (prix, leçons, accès à vie, certificat, moyens de paiement). Rien d'inventé.
 */
import { canonicalSiteUrl } from "@/lib/site-url";

export const NOM_SITE = "Arazzo Formation";
export const DESCRIPTION_SITE =
  "Plateforme de formation en couture, broderie et modélisme pour le Maghreb et sa diaspora.";
export const PAIEMENTS = "CCP, BaridiMob ou Stripe";

/** Un JSON-LD sûr dans une balise <script> : « < » ne peut jamais la refermer. */
export function jsonLd(objet: unknown): string {
  return JSON.stringify(objet).replace(/</g, "\\u003c");
}

/** L'organisation (une seule fiche, réutilisée par les autres via son @id). */
export function organisation(base = canonicalSiteUrl()) {
  return {
    "@type": "EducationalOrganization",
    "@id": `${base}/#organisation`,
    name: NOM_SITE,
    url: base,
    logo: `${base}/icon.png`,
    description: DESCRIPTION_SITE,
    address: { "@type": "PostalAddress", addressCountry: "DZ" },
    areaServed: { "@type": "Country", name: "Algérie" },
  };
}

/** L'accueil : le site et son organisation. */
export function ficheAccueil(base = canonicalSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organisation(base),
      {
        "@type": "WebSite",
        "@id": `${base}/#site`,
        name: NOM_SITE,
        url: base,
        inLanguage: ["fr", "ar", "en"],
        publisher: { "@id": `${base}/#organisation` },
      },
    ],
  };
}

export type CoursFiche = {
  slug: string;
  titre: string;
  description?: string | null;
  prixDzd?: number | null;
  niveau?: string | null;
  lecons: number;
  minutes: number;
  note?: number | null;
  avis: number;
};

const court = (texte: string | null | undefined, max = 480) => {
  const t = String(texte ?? "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
};

/** La fiche d'UNE formation : Course + fil d'Ariane + questions fréquentes (faits de la page seulement). */
export function ficheCours(c: CoursFiche, base = canonicalSiteUrl()) {
  const url = `${base}/formations/${encodeURIComponent(c.slug)}`;
  const prix = typeof c.prixDzd === "number" && c.prixDzd > 0 ? c.prixDzd : null;
  const description = court(c.description) || `Formation en ligne « ${c.titre} » proposée par ${NOM_SITE}.`;
  const lecons = c.lecons > 0 ? `${c.lecons} leçon${c.lecons > 1 ? "s" : ""} vidéo HD` : "des leçons vidéo HD";
  const cours: Record<string, unknown> = {
    "@type": "Course",
    "@id": `${url}#formation`,
    name: c.titre,
    description,
    url,
    provider: { "@id": `${base}/#organisation` },
    ...(c.niveau ? { educationalLevel: c.niveau } : {}),
    offers: [prix
      ? { "@type": "Offer", category: "Paid", price: prix, priceCurrency: "DZD", availability: "https://schema.org/InStock", url }
      : { "@type": "Offer", category: "Free", price: 0, priceCurrency: "DZD", url }],
    hasCourseInstance: [{
      "@type": "CourseInstance",
      courseMode: "Online",
      ...(c.minutes > 0 ? { courseWorkload: `PT${Math.round(c.minutes)}M` } : {}),
    }],
    ...(c.avis > 0 && typeof c.note === "number"
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(c.note.toFixed(1)), reviewCount: c.avis, bestRating: 5 } }
      : {}),
  };
  const questions: Array<[string, string]> = [
    ...(prix ? [[`Combien coûte la formation « ${c.titre} » ?`,
      `${prix.toLocaleString("fr-FR")} DA, payables par ${PAIEMENTS}.`] as [string, string]] : []),
    [`La formation « ${c.titre} » se suit-elle en ligne ?`,
      `Oui : ${lecons}, avec un accès à vie, des patrons PDF inclus et un certificat de réussite.`],
    ["Comment payer une formation Arazzo ?", `Par ${PAIEMENTS}, depuis la page de la formation.`],
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      organisation(base),
      cours,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: base },
          { "@type": "ListItem", position: 2, name: "Formations", item: `${base}/formations` },
          { "@type": "ListItem", position: 3, name: c.titre, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: questions.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })),
      },
    ],
  };
}

/** La liste des formations (page /formations). */
export function ficheListe(cours: Array<{ slug: string; titre: string }>, base = canonicalSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Formations Arazzo",
    itemListElement: cours.map((c, i) => ({
      "@type": "ListItem", position: i + 1, name: c.titre, url: `${base}/formations/${encodeURIComponent(c.slug)}`,
    })),
  };
}

/**
 * Garde seulement les formations visibles dans le catalogue /formations :
 * publiées ET rangées dans au moins une catégorie (comme la page Formations).
 * Une formation publiée sans catégorie (ex. un cours réservé au présentiel)
 * n'est pas montrée aux IA ni à Google.
 */
export function auCatalogue<T extends { id?: string | null }>(
  cours: T[],
  liens: Array<{ course_id?: string | null }>,
): T[] {
  const ranges = new Set(liens.map((l) => l?.course_id).filter(Boolean) as string[]);
  return cours.filter((c) => !!c?.id && ranges.has(c.id));
}
