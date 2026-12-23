/**
 * 🤖 GEO (23/12) — /llms.txt : la fiche qui présente Arazzo aux IA (ChatGPT, Gemini, Perplexity, Claude…).
 *
 * Un simple texte (format llmstxt.org) : qui est Arazzo, ses pages importantes, ses formations publiées
 * (lues dans la base, prix compris) et ses machines. Seulement des faits déjà publiés sur le site.
 * Relu toutes les heures ; si la base ne répond pas, la fiche reste servie sans la liste des formations.
 */
import { canonicalSiteUrl } from "@/lib/site-url";
import { createPublicClient } from "@/lib/supabase/public";
import { auCatalogue, DESCRIPTION_SITE, NOM_SITE, PAIEMENTS } from "@/lib/geo";
import { idsFormatricesEcoles } from "@/lib/ecole-serveur";
import { sansCoursDesEcoles } from "@/lib/ecole";
import { MACHINES } from "@/app/(public)/machines/catalogue";

export const revalidate = 3600;

const prix = (n: unknown) => (typeof n === "number" && n > 0 ? `${n.toLocaleString("fr-FR")} DA` : null);
const ligne = (t: unknown) => String(t ?? "").replace(/\s+/g, " ").trim();

export async function GET() {
  const base = canonicalSiteUrl();
  let formations: Array<{ slug: string; titre_fr: string; titre_ar: string | null; prix_dzd: number | null }> = [];
  try {
    const client = createPublicClient();
    const [{ data }, { data: liens }] = await Promise.all([
      client.from("courses").select("id, slug, titre_fr, titre_ar, prix_dzd, ordre, formateur_id")
        .eq("published", true).order("ordre", { ascending: true, nullsFirst: false }).limit(200),
      client.from("course_categories").select("course_id"),
    ]);
    // 🎓 Les cours des écoles partenaires restent sur leur page (/ecole/<nom>) : pas dans la fiche d'Arazzo.
    formations = sansCoursDesEcoles(auCatalogue((data ?? []) as any[], (liens ?? []) as any[]), await idsFormatricesEcoles())
      .filter((c: any) => c?.slug && c?.titre_fr) as typeof formations;
  } catch {
    formations = [];
  }

  const texte = [
    `# ${NOM_SITE}`,
    "",
    `> ${DESCRIPTION_SITE} Leçons vidéo pas à pas, accès à vie, patrons PDF et certificat de réussite. Paiement par ${PAIEMENTS}.`,
    "",
    "Le site est en français, en arabe et en anglais. Arazzo propose aussi des formations en présentiel, la vente de machines à coudre DOLLOR (paiement à la livraison ou retrait à Alger) et la réparation de machines.",
    "",
    "## Pages importantes",
    "",
    `- [Formations](${base}/formations) : toutes les formations en ligne, par catégorie`,
    `- [Offres et tarifs](${base}/offres) : les niveaux et les packs, avec leurs prix`,
    `- [Machines à coudre DOLLOR](${base}/machines) : catalogue, prix et commande`,
    `- [Pack machines + formation](${base}/machines/pack)`,
    `- [Réparation de machines](${base}/reparation-machines)`,
    `- [Patrons](${base}/patrons) : patrons de couture à télécharger`,
    `- [Boutique](${base}/boutique)`,
    `- [À propos](${base}/a-propos)`,
    `- [Contact](${base}/contact)`,
    `- [Aide](${base}/aide)`,
    "",
    ...(formations.length ? [
      "## Formations en ligne",
      "",
      ...formations.map((c) => {
        const p = prix(c.prix_dzd);
        const ar = ligne(c.titre_ar);
        return `- [${ligne(c.titre_fr)}](${base}/formations/${encodeURIComponent(c.slug)})${ar ? ` — ${ar}` : ""}${p ? ` : ${p}` : ""}`;
      }),
      "",
    ] : []),
    "## Machines à coudre",
    "",
    ...MACHINES.map((m) => `- [${ligne(m.nom)}](${base}/machines/${m.slug})${prix(m.prix) ? ` : ${prix(m.prix)}` : ""}`),
    "",
    "## Optional",
    "",
    `- [Plan du site](${base}/sitemap.xml)`,
    `- [Conditions de vente](${base}/cgv)`,
    `- [Confidentialité](${base}/confidentialite)`,
    "",
  ].join("\n");

  return new Response(texte, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
