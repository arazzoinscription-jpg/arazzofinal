// 🎓 22/12 — La page publique d'une école partenaire : formation-arazzo.store/ecole/<nom>.
// 24/12 : la page est à SON identité (logo, couleurs, polices de son kit) — plus de menu ni de pied de page d'Arazzo —
// et n'a qu'un bouton « Se connecter » (l'école arrive dans son espace formatrice, une élève dans ses cours).
// Son nom, son logo, ses couleurs et SES cours publiés ; les élèves s'inscrivent et paient ici (Arazzo encaisse,
// garde sa commission et reverse le reste à l'école). Les cours des écoles ne sont pas dans le catalogue d'Arazzo.
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { LangSwitcher } from "@/app/dashboard/lang-switcher";
import { ThemeEcole } from "@/components/ecole/theme-ecole";
import { LogoEcole } from "@/components/ecole/logo-ecole";
import { CourseCard } from "@/components/ui/card";
import { createPublicClient } from "@/lib/supabase/public";
import { ecoleParSlug } from "@/lib/ecole-serveur";
import { cheminConnexionEcole, cheminPageEcole, slugValide } from "@/lib/ecole";
import { cheminFilEcole } from "@/lib/fil-ecole";
import { apercuFilEcole } from "@/lib/community";
import { normLang, isRtl } from "@/lib/store-i18n";

export const revalidate = 300;

const TXT = {
  fr: { cours: "Nos formations", vide: "Les formations de cette école arrivent bientôt.", entrer: "Se connecter", site: "Notre site", plateforme: "Formations en ligne", fil: "Notre fil", toutLeFil: "Voir tout le fil", video: "Vidéo", paiement: "Paiement et cours en vidéo assurés par la plateforme Arazzo Formation.", conditions: "Conditions de vente", confidentialite: "Confidentialité" },
  ar: { cours: "دوراتنا", vide: "دورات هذه المدرسة ستكون متوفرة قريبا.", entrer: "تسجيل الدخول", site: "موقعنا", plateforme: "تكوينات عبر الإنترنت", fil: "منشوراتنا", toutLeFil: "شاهد كل المنشورات", video: "فيديو", paiement: "الدفع والدروس المصورة عبر منصة Arazzo Formation.", conditions: "شروط البيع", confidentialite: "الخصوصية" },
  en: { cours: "Our courses", vide: "This school's courses are coming soon.", entrer: "Sign in", site: "Our website", plateforme: "Online courses", fil: "Our feed", toutLeFil: "See the whole feed", video: "Video", paiement: "Payments and video lessons are handled by the Arazzo Formation platform.", conditions: "Terms of sale", confidentialite: "Privacy" },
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
    <div dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen flex flex-col bg-cream-DEFAULT text-violet-950">
      <ThemeEcole ecole={ecole} />
      <header className="sticky top-0 z-20 bg-cream-50/95 backdrop-blur border-b border-cream-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href={cheminPageEcole(ecole.slug)} className="flex items-center gap-2.5 min-w-0">
            <LogoEcole ecole={ecole} className="w-10 h-10 rounded-xl p-1 text-lg" />
            <span className="font-ecole text-xl truncate">{ecole.nom}</span>
          </Link>
          <div className="flex-1" />
          <span className="hidden sm:block"><LangSwitcher current={lang} /></span>
          <Link href={cheminConnexionEcole(ecole.slug)} className="shrink-0 rounded-full bg-orange-DEFAULT hover:bg-orange-600 text-white px-5 py-2.5 text-sm font-semibold transition-colors">{t.entrer}</Link>
        </div>
      </header>
      <main className="flex-1">
        <section className="px-4 py-14 sm:py-20 bg-gradient-to-b from-orange-50 to-cream-DEFAULT">
          <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
            <LogoEcole ecole={ecole} className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl p-3 text-5xl ring-1 ring-violet-950/10" />
            <h1 className="mt-6 font-ecole text-4xl sm:text-6xl leading-tight">{ecole.nom}</h1>
            <p className="mt-3 text-lg text-violet-950/70">{t.plateforme}</p>
            {ecole.site && (
              <a href={ecole.site} rel="noopener" className="mt-6 rounded-full border-2 border-orange-DEFAULT text-orange-600 hover:bg-orange-50 px-6 py-2.5 text-sm font-semibold transition-colors">{t.site} ↗</a>
            )}
          </div>
        </section>

        {apercu.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 pt-12">
            <div className="flex items-end justify-between gap-4 mb-5">
              <h2 className="font-playfair text-2xl font-bold">{t.fil}</h2>
              <Link href={cheminFilEcole(ecole.slug)} className="text-sm font-semibold shrink-0 text-orange-600 hover:underline">{t.toutLeFil} →</Link>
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
                      <span className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-900" />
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
          <h2 className="font-playfair text-2xl font-bold mb-6">{t.cours}</h2>
          {cours.length === 0 ? (
            <p className="rounded-2xl bg-white/70 border border-cream-200 px-6 py-8 text-center text-violet-950/60">{t.vide}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {cours.map((c) => {
                const titre = lang === "ar" ? (c.titre_ar || c.titre_fr) : lang === "en" ? (c.titre_en || c.titre_fr) : c.titre_fr;
                return (
                  <CourseCard key={c.id} title={titre} titleAr={lang === "ar" ? undefined : c.titre_ar ?? undefined}
                    thumbnail={c.thumbnail ?? undefined} prixDzd={c.prix_dzd} prixEur={c.prix_eur}
                    formateur={ecole.nom} niveau={c.niveau ?? undefined} duree={c.duree ?? undefined} slug={c.slug} repere="🎓" />
                );
              })}
            </div>
          )}
        </section>
      </main>
      <footer className="border-t border-cream-200 bg-cream-50">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col items-center gap-2 text-center text-sm text-violet-950/60">
          <span className="font-ecole text-xl text-violet-950">{ecole.nom}</span>
          <p>{t.paiement}</p>
          <p className="flex gap-4">
            <Link href="/cgv" className="hover:underline">{t.conditions}</Link>
            <Link href="/confidentialite" className="hover:underline">{t.confidentialite}</Link>
          </p>
          <span className="sm:hidden mt-2"><LangSwitcher current={lang} /></span>
        </div>
      </footer>
    </div>
  );
}
