// 🎬 23/12 — « Le fil de chaque école » : formation-arazzo.store/ecole/<nom>/fil.
// Les Reels et les Stories qu'une école partenaire publie depuis l'OS (« Mon feed »), et les travaux pratiques de
// ses élèves : jamais dans La Cour d'Arazzo. Ouvert à tous, comme La Cour ; aimer et commenter demandent un compte.
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { normLang } from "@/app/dashboard/dash-i18n";
import { FeedClient } from "@/app/communaute/feed-client";
import { BarreStories } from "@/components/stories/barre-stories";
import { MobileQuickNav } from "@/components/layout/mobile-quick-nav";
import { loadFilEcole } from "@/lib/community";
import { ecoleParSlug } from "@/lib/ecole-serveur";
import { cheminPageEcole, slugValide } from "@/lib/ecole";
import { cheminFilEcole } from "@/lib/fil-ecole";
import { storiesActives } from "@/lib/stories/load";
import { createAdminClient } from "@/lib/supabase/admin";
import { FEED_LIBRARY_ID } from "@/lib/bunny/stream";
import { espaceAccueil } from "@/lib/espace-accueil";
import { getRoles } from "@/lib/roles";

export const dynamic = "force-dynamic";

type Params = { params: { slug: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const f = slugValide(params.slug) ? await ecoleParSlug(params.slug).catch(() => null) : null;
  if (!f) return { title: "École introuvable — Arazzo" };
  return { title: `Le fil de ${f.ecole.nom}`, description: `Les vidéos et les Stories de ${f.ecole.nom}.` };
}

export default async function FilEcolePage({ params }: Params) {
  if (!slugValide(params.slug)) notFound();
  const formatrice = await ecoleParSlug(params.slug).catch(() => null);
  if (!formatrice) notFound();
  const { ecole } = formatrice;

  const { me, items } = await loadFilEcole(formatrice.id, ecole);

  let monEspace = "/mon-espace";
  let barreStories = null;
  let moderation = false;
  if (me) {
    const admin = createAdminClient();
    const [{ data: prof }, stories] = await Promise.all([
      admin.from("users").select("role, roles").eq("id", me.id).maybeSingle(),
      // Les Stories de l'école seulement (24 h), en lecture : « Ma story » reste dans La Cour et Ma classe.
      storiesActives(admin, [formatrice.id]),
    ]);
    monEspace = espaceAccueil(getRoles(prof), "lien");
    moderation = getRoles(prof).includes("admin");
    const pourBarre = stories.map((s) => (s.userId === formatrice.id ? { ...s, nom: ecole.nom, avatar: s.avatar ?? ecole.logo_url } : s));
    if (pourBarre.length) {
      barreStories = (
        <BarreStories variante="feed" titre={`Stories de ${ecole.nom}`} stories={pourBarre} meId={me.id} ajout={false}
          moderation={moderation} bibliotheque={FEED_LIBRARY_ID} />
      );
    }
  }

  return (
    <>
      <FeedClient items={items} meId={me?.id ?? ""} bunnyLibraryId={FEED_LIBRARY_ID} canModerate={moderation} isGuest={!me} stories={barreStories}
        monEspace={monEspace} marque={{ nom: ecole.nom, lien: cheminPageEcole(ecole.slug), fil: cheminFilEcole(ecole.slug) }} />
      <MobileQuickNav compact monEspace={monEspace} lang={normLang((await cookies()).get("lang")?.value)} />
    </>
  );
}
