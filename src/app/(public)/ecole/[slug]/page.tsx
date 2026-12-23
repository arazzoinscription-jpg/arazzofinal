// 🎓 22/12 — La page publique d'une école partenaire : formation-arazzo.store/ecole/<nom>.
// Son nom, son logo, sa couleur et SES cours publiés ; les élèves s'inscrivent et paient ici (Arazzo encaisse,
// garde sa commission et reverse le reste à l'école). Les cours des écoles ne sont pas dans le catalogue d'Arazzo.
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CourseCard } from "@/components/ui/card";
import { createPublicClient } from "@/lib/supabase/public";
import { ecoleParSlug } from "@/lib/ecole-serveur";
import { slugValide } from "@/lib/ecole";
import { cheminFilEcole } from "@/lib/fil-ecole";
import { apercuFilEcole } from "@/lib/community";
import { normLang, isRtl } from "@/lib/store-i18n";

export const revalidate = 300;

const TXT = {
  fr: { cours: "Nos formations", vide: "Les formations de cette école arrivent bientôt.", entrer: "Mon espace élève", creer: "Créer mon compte", site: "Notre site", plateforme: "Formations en ligne sur la plateforme Arazzo", fil: "Notre fil", toutLeFil: "Voir tout le fil", video: "Vidéo" },
  ar: { cours: "دوراتنا", vide: "دورات هذه المدرسة ستكون متوفرة قريبا.", entrer: "فضائي", creer: "إنشاء حسابي", site: "موقعنا", plateforme: "دورات عبر الإنترنت على منصة Arazzo", fil: "منشوراتنا", toutLeFil: "شاهد كل المنشورات", video: "فيديو" },
  en: { cours: "Our courses", vide: "This school's courses are coming soon.", entrer: "My student space", creer: "Create my account", site: "Our website", plateforme: "Online courses on the Arazzo platform", fil: "Our feed", toutLeFil: "See the whole feed", video: "Video" },
} as const;

type Params = { params: { slug: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const f = slugValide(params.slug) ? await ecoleParSlug(params.slug).catch(() => null) : null;
  if (!f) return { title: "École introuvable — Arazzo" };
  return { title: `${f.ecole.nom} — Formations en ligne`, description: `Les formations de ${f.ecole.nom}, sur la plateforme Arazzo.` };
}

export default async function PageEcole({ params }: Params) {
  if (!slugValide(params.slug)) notFound();
  const formatrice = await ecoleParSlug(params.slug).catch(() => null);
  if (!formatrice) notFound();
  const { ecole } = formatrice;
  const lang = normLang((await cookies()).get("lang")?.value);
  const t = TXT[lang] ?? TXT.fr;
  const couleur = ecole.couleur ?? "#5b21b6";

  // 🎬 23/12 — L'aperçu de SON fil (Reels publiés avec « Mon feed », travaux de ses élèves) : jamais celui d'Arazzo.
  const apercu = await apercuFilEcole(formatrice.id, ecole, 6);

  const { data } = await createPublicClient()
    .from("courses")
    .select("id, slug, titre_fr, titre_ar, titre_en, thumbnail, prix_dzd, prix_eur, niveau, duree")
    .eq("formateur_id", formatrice.id)
    .eq("published", true)
    .order("ordre", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });
  const cours = (data ?? []) as {
    id: string; slug: string; titre_fr: string; titre_ar: string | null; titre_en: string | null; thumbnail: string | null;
    prix_dzd: number; prix_eur: number; niveau: string | null; duree: string | null;
  }[];

  return (
    <div dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen bg-cream-DEFAULT dark:bg-[#0b0818]">
      <Navbar lang={lang} solid />
      <main>
        <section className="px-4 pt-28 pb-12 text-white" style={{ background: `linear-gradient(135deg, ${couleur}, #1e1033)` }}>
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center gap-6 text-center sm:text-start">
            {ecole.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ecole.logo_url} alt={ecole.nom} className="w-24 h-24 rounded-2xl object-contain bg-white p-2 shadow-lg" />
            ) : (
              <span className="w-24 h-24 rounded-2xl bg-white/15 flex items-center justify-center text-4xl font-playfair font-bold">
                {ecole.nom.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="flex-1">
              <h1 className="font-playfair text-3xl sm:text-4xl font-bold">{ecole.nom}</h1>
              <p className="mt-2 text-white/80">{t.plateforme}</p>
              <div className="mt-5 flex flex-wrap gap-3 justify-center sm:justify-start">
                <Link href="/login" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold" style={{ color: couleur }}>{t.entrer}</Link>
                <Link href="/register" className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold">{t.creer}</Link>
                {ecole.site && (
                  <a href={ecole.site} rel="noopener" className="rounded-full border border-white/30 px-5 py-2.5 text-sm">{t.site} ↗</a>
                )}
              </div>
            </div>
          </div>
        </section>

        {apercu.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 pt-12">
            <div className="flex items-end justify-between gap-4 mb-5">
              <h2 className="font-playfair text-2xl font-bold text-gray-900 dark:text-white">{t.fil}</h2>
              <Link href={cheminFilEcole(ecole.slug)} className="text-sm font-semibold shrink-0" style={{ color: couleur }}>{t.toutLeFil} →</Link>
            </div>
            <ul className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
              {apercu.map((it) => (
                <li key={it.id}>
                  <Link href={cheminFilEcole(ecole.slug)} className="group relative block aspect-[9/16] overflow-hidden rounded-xl bg-gray-900" aria-label={it.caption ?? t.video}>
                    {it.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.thumbnail} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105" />
                    ) : it.mediaUrl && it.mediaKind === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.mediaUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105" />
                    ) : it.mediaUrl ? (
                      <video src={`${it.mediaUrl}#t=0.5`} muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <span className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${couleur}, #1e1033)` }} />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-[11px] text-white line-clamp-2 text-start">
                      ▶ {it.caption ?? t.video}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="max-w-6xl mx-auto px-4 py-12">
          <h2 className="font-playfair text-2xl font-bold text-gray-900 dark:text-white mb-6">{t.cours}</h2>
          {cours.length === 0 ? (
            <p className="text-gray-500 dark:text-white/60">{t.vide}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {cours.map((c) => {
                const titre = lang === "ar" ? (c.titre_ar || c.titre_fr) : lang === "en" ? (c.titre_en || c.titre_fr) : c.titre_fr;
                return (
                  <CourseCard key={c.id} title={titre} titleAr={lang === "ar" ? undefined : c.titre_ar ?? undefined}
                    thumbnail={c.thumbnail ?? undefined} prixDzd={c.prix_dzd} prixEur={c.prix_eur}
                    formateur={ecole.nom} niveau={c.niveau ?? undefined} duree={c.duree ?? undefined} slug={c.slug} />
                );
              })}
            </div>
          )}
        </section>
      </main>
      <Footer lang={lang} />
    </div>
  );
}
