import type { MetadataRoute } from "next";
import { canonicalSiteUrl } from "@/lib/site-url";
import { createPublicClient } from "@/lib/supabase/public";
import { MACHINES } from "@/app/(public)/machines/catalogue";
import { auCatalogue } from "@/lib/geo";
import { formatricesEcoles, idsFormatricesEcoles } from "@/lib/ecole-serveur";
import { cheminPageEcole, sansCoursDesEcoles } from "@/lib/ecole";

/** 🤖 GEO (23/12) — relu toutes les heures : une nouvelle formation publiée y entre toute seule. */
export const revalidate = 3600;

/**
 * sitemap.xml — généré par Next (App Router), servi sur /sitemap.xml.
 *
 * Liste les pages PUBLIQUES du site pour que Google les découvre sans avoir à
 * les deviner — le levier n°1 pour indexer un site récent. Volontairement
 * limité aux pages de contenu : ni tunnel d'achat, ni compte, ni admin (ceux-là
 * sont exclus dans robots.txt).
 *
 * 🤖 23/12 — chaque FORMATION publiée (formations/[slug]) et chaque MACHINE du catalogue y sont aussi :
 * les moteurs (Google, et les IA qui s'en servent) les trouvent sans deviner. Si la base ne répond pas,
 * le plan du site garde au moins ses pages fixes (jamais d'erreur).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = canonicalSiteUrl();
  const now = new Date();

  // [chemin, priorité, fréquence] — les pages « argent » d'abord.
  const routes: Array<[string, number, MetadataRoute.Sitemap[number]["changeFrequency"]]> = [
    ["", 1.0, "weekly"], // accueil
    ["/formations", 0.9, "weekly"],
    ["/offres", 0.9, "weekly"],
    ["/tarifs", 0.9, "monthly"],
    ["/reparation-machines", 0.8, "monthly"],
    ["/machines", 0.8, "weekly"],
    ["/machines/pack", 0.7, "monthly"],
    ["/patrons", 0.8, "weekly"],
    ["/boutique", 0.8, "weekly"],
    ["/rejoindre", 0.7, "monthly"],
    ["/devenir-formateur", 0.6, "monthly"],
    ["/a-propos", 0.5, "yearly"],
    ["/aide", 0.5, "monthly"],
    ["/contact", 0.5, "yearly"],
    ["/cgu", 0.3, "yearly"],
    ["/cgv", 0.3, "yearly"],
    ["/confidentialite", 0.3, "yearly"],
  ];

  const fixes: MetadataRoute.Sitemap = routes.map(([path, priority, changeFrequency]) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  let formations: MetadataRoute.Sitemap = [];
  try {
    const client = createPublicClient();
    const [{ data }, { data: liens }] = await Promise.all([
      client.from("courses").select("id, slug, created_at, formateur_id").eq("published", true).limit(500),
      client.from("course_categories").select("course_id"),
    ]);
    formations = sansCoursDesEcoles(auCatalogue((data ?? []) as any[], (liens ?? []) as any[]), await idsFormatricesEcoles())
      .filter((c: any) => typeof c?.slug === "string" && c.slug)
      .map((c: any) => ({
        url: `${base}/formations/${encodeURIComponent(c.slug)}`,
        lastModified: new Date(c.created_at ?? now),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
  } catch {
    formations = [];
  }

  const machines: MetadataRoute.Sitemap = MACHINES.map((m) => ({
    url: `${base}/machines/${m.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // 🎓 La page publique de chaque école partenaire (/ecole/<nom>).
  let ecoles: MetadataRoute.Sitemap = [];
  try {
    ecoles = (await formatricesEcoles()).map((f) => ({
      url: `${base}${cheminPageEcole(f.ecole.slug)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch {
    ecoles = [];
  }

  return [...fixes, ...formations, ...machines, ...ecoles];
}
