import { deNom } from "@/lib/ecole";
import { createClient } from "@/lib/supabase/server";
import { isAdmin, isFormateur, isPatronniste } from "@/lib/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { leconEssai } from "@/lib/visiteuses/load";
import { coursGratuitsDe } from "@/lib/visiteuses/annuaire-load";
import type { CoursGratuit } from "@/lib/visiteuses/annuaire";
import { CarteDecouverte } from "./carte-decouverte";
import { cookies } from "next/headers";
import { DICT, normLang } from "./dash-i18n";
import { RoleRequestCTA } from "./role-request/cta";
import { BuyerHome } from "./buyer-home";
import { CommunityGlobe } from "./community-globe";
import { TelegramProofPopup } from "./telegram-proof-popup";
import { etatPreuveTelegram } from "./donnees-partagees";
import { utilisatriceCourante } from "@/lib/supabase/utilisatrice";
import { migrationAbsente } from "@/lib/live-care/repli";
import { livesVisibles } from "@/lib/live-care/visibles";
import { ecolesDesCours } from "@/lib/ecole-serveur";
import { cheminFilEcole } from "@/lib/fil-ecole";
import Link from "next/link";
import {
  Reveal, StaggerGroup, StaggerItem, StaggerLink, CtaLink, AnimatedBadge, HoverTile, Counter,
} from "./anim";
import {
  Flame, Sparkles, BookOpen, CheckCircle2, Play, ArrowUpRight, Trophy, Zap, Calendar,
} from "lucide-react";

export const metadata = { title: "Mon espace — Arazzo Formation" };
export const dynamic = "force-dynamic";

const LOCALE: Record<string, string> = { fr: "fr-FR", ar: "ar", en: "en-US" };

/** Les deux boutons de l'en-tête « La Cour » : entrer en classe, voir son cours. */
const BOUTONS: Record<string, { classe: string; cours: string; aucun: string }> = {
  fr: { classe: "Entrer en classe", cours: "Voir ton cours", aucun: "Aucun cours pour l'instant." },
  ar: { classe: "ادخلي إلى القسم", cours: "اطّلعي على الدرس", aucun: "لا توجد دروس حاليًا." },
  en: { classe: "Enter the class", cours: "See your course", aucun: "No course yet." },
};

/** 🎬 23/12 — Le bouton vers le fil de l'école d'une élève inscrite à un cours d'école partenaire. */
const FIL_ECOLE: Record<string, { titre: (nom: string) => string; sous: string }> = {
  fr: { titre: (nom) => `Le fil ${deNom(nom)}`, sous: "Les vidéos et les Stories de ton école" },
  ar: { titre: (nom) => `منشورات ${nom}`, sous: "فيديوهات وقصص مدرستك" },
  en: { titre: (nom) => `${nom}'s feed`, sous: "Your school's videos and Stories" },
};

const FALLBACKS = ["/images/mannequin-couture.jpg", "/images/mannequin-dessin.jpg", "/images/mannequin-mode.jpg"];

type Client = Awaited<ReturnType<typeof createClient>>;

/**
 * Les prochains lives (colonnes et table de la migration 096 ; sans elles, la requête d'origine).
 */
async function prochainsLives(supabase: Client, depuis: string) {
  const r = await supabase
    .from("live_sessions").select("id, titre, starts_at, course_id, audience, cancelled_at").gte("starts_at", depuis)
    .order("starts_at", { ascending: true }).limit(200);
  if (r.error && migrationAbsente(r.error)) {
    const repli = await supabase.from("live_sessions").select("id, titre, starts_at, course_id, audience").gte("starts_at", depuis)
      .order("starts_at", { ascending: true }).limit(200);
    return repli.data as typeof r.data;
  }
  return r.data;
}

export default async function DashboardPage() {
  // Connexion vérifiée une seule fois (partagée avec le gabarit), puis TOUTES les lectures en même temps
  // (avant : 7 lectures l'une après l'autre → plusieurs secondes sur téléphone).
  const user = await utilisatriceCourante();
  const supabase = await createClient();
  const depuis = new Date().toISOString();
  const [{ data: profile }, { data: roleReqs }, { data: enrollments }, { data: progressRecords }, prochains, tgProof, jar] = await Promise.all([
    supabase.from("users").select("nom, role, roles, xp_total, xp_this_month, level_label, current_streak, weekly_goal")
      .eq("id", user!.id).single(),
    // Demandes de rôle (élève → formatrice / patronniste)
    supabase.from("role_requests").select("requested_role, statut, created_at").eq("user_id", user!.id).order("created_at", { ascending: false }),
    supabase.from("enrollments")
      .select(`id, course_id, course:courses(id, titre_fr, thumbnail, ordre, chapters(lessons(id)))`)
      .eq("user_id", user!.id).order("paid_at", { ascending: false }),
    supabase.from("progress").select("lesson_id, completed_at").eq("user_id", user!.id),
    // Prochain live QUE L'ÉLÈVE VOIT dans /dashboard/sessions : global ou d'un de ses niveaux, non annulé.
    prochainsLives(supabase, depuis),
    // Étudiante importée (inscription 0 DA) sans preuve Telegram → popup obligatoire (lu une fois, avec le gabarit).
    etatPreuveTelegram(user!.id),
    cookies(),
  ]);

  const hasFormateur = isFormateur(profile);
  const hasPatronniste = isPatronniste(profile);

  // Espace acheteur de patrons : compte créé en mode "patrons", encore simple élève.
  const accountType = (user!.user_metadata?.account_type as string) ?? "formations";
  if (accountType === "patrons" && (profile?.role ?? "eleve") === "eleve" && !hasFormateur && !hasPatronniste) {
    return <BuyerHome prenom={profile?.nom?.split(" ")[0] ?? ""} />;
  }

  const latestStatus = (r: "formateur" | "patronniste"): "none" | "en_attente" | "approuve" | "refuse" =>
    (roleReqs?.find((x) => x.requested_role === r)?.statut as "en_attente" | "approuve" | "refuse" | undefined) ?? "none";

  const completed = new Set((progressRecords ?? []).map((p) => p.lesson_id));

  const coursParLive = new Map<string, string[]>();
  const idsProchains = (prochains ?? []).map((s) => s.id as string);
  if (idsProchains.length) {
    const { data: liens } = await supabase.from("live_session_courses").select("session_id, course_id").in("session_id", idsProchains);
    for (const x of (liens ?? []) as { session_id: string; course_id: string }[]) {
      coursParLive.set(x.session_id, [...(coursParLive.get(x.session_id) ?? []), x.course_id]);
    }
  }
  const coursSuivis = new Set((enrollments ?? []).map((e) => e.course_id as string));
  const nextSession = livesVisibles((prochains ?? []) as (NonNullable<typeof prochains>[number] & { cancelled_at?: string | null })[], coursSuivis, coursParLive)[0] as
    { titre?: string; starts_at?: string } | undefined;

  type Course = { id: string; titre: string; thumbnail: string | null; ordre: number | null; total: number; done: number; pct: number; firstLesson: string | null };
  const courses: Course[] = (enrollments ?? []).map((e) => {
    const c = e.course as any;
    const lessons: { id: string }[] = c?.chapters?.flatMap((ch: any) => ch.lessons ?? []) ?? [];
    const total = lessons.length;
    const done = lessons.filter((l) => completed.has(l.id)).length;
    return {
      id: c?.id, titre: c?.titre_fr ?? "Formation", thumbnail: c?.thumbnail ?? null, ordre: c?.ordre ?? null,
      total, done, pct: total ? Math.round((done / total) * 100) : 0,
      firstLesson: lessons.find((l) => !completed.has(l.id))?.id ?? lessons[0]?.id ?? null,
    };
  });
  // Ordre du parcours (1 → 12), cours sans ordre à la fin
  courses.sort((a, b) => (a.ordre ?? 9999) - (b.ordre ?? 9999));

  const xpTotal = profile?.xp_total ?? 0;
  const streak = profile?.current_streak ?? 0;
  const lessonsDone = completed.size;
  const hero = courses.find((c) => c.pct < 100 && c.done > 0) ?? courses.find((c) => c.pct < 100) ?? courses[0];
  const heroImg = hero?.thumbnail || FALLBACKS[0]; // (une visiteuse : la couverture de son cours gratuit, plus bas)
  const others = courses.filter((c) => c.id !== hero?.id).slice(0, 3);
  const prenom = profile?.nom?.split(" ")[0] ?? "";

  const todayKey = new Date().toISOString().slice(0, 10);
  const lessonsToday = (progressRecords ?? []).filter((p) => p.completed_at?.slice(0, 10) === todayKey).length;
  const xpToday = lessonsToday * 20;

  const lang = normLang(jar.get("lang")?.value);
  const t = DICT[lang];
  // 🎬 23/12 — Inscrite à un cours d'une école partenaire : le bouton « Le fil de mon école ».
  const mesEcoles = await ecolesDesCours([...coursSuivis]);

  // Compte SANS formation (ni rôle d'équipe) : la leçon d'essai gratuite et les missions du feed, dès la création du compte.
  const visiteuse = courses.length === 0 && !hasFormateur && !hasPatronniste && !isAdmin(profile);
  // …et ses COURS GRATUITS : seulement les Delivery Pages dont elle a rempli le formulaire (jamais les autres cours
  // gratuits d'office) — à la place du « Aucun cours » du héros, l'accès à son cours d'abord, comme une élève.
  const [decouverte, gratuits] = visiteuse
    ? await Promise.all([
      leconEssai(createAdminClient(), user!.id).catch(() => null),
      coursGratuitsDe(createAdminClient(), user!.email).then((l) => l.filter((c) => c.enLigne)).catch(() => [] as CoursGratuit[]),
    ])
    : [undefined, [] as CoursGratuit[]];
  const gratuit = hero ? undefined : gratuits[0];
  const TXT_GRATUIT = {
    fr: { badge: "🎁 Cours gratuit", regarder: "Regarder mon cours gratuit", cadeau: "Votre cadeau" },
    ar: { badge: "🎁 درس مجاني", regarder: "شاهدي درسك المجاني", cadeau: "هديتك" },
    en: { badge: "🎁 Free course", regarder: "Watch my free course", cadeau: "Your gift" },
  }[lang];


  // Styles réutilisés — surface « atelier » (clair / sombre)
  const card = "bg-white dark:bg-white/[0.04] ring-1 ring-violet-950/[0.07] dark:ring-white/10 shadow-[0_14px_34px_-22px_rgba(43,18,69,0.32)] dark:shadow-none";
  const muted = "text-violet-950/55 dark:text-white/50";

  return (
    <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 -mt-4 sm:-mt-6 lg:-mt-8 -mb-4 sm:-mb-6 lg:-mb-8 px-4 sm:px-5 lg:px-8 py-7 min-h-[calc(100vh-4rem)] bg-cream-DEFAULT text-violet-950 dark:bg-[#0d0a1c] dark:text-white">
      {/* Popup preuve de paiement Telegram (étudiantes importées, inscription 0 DA) */}
      {tgProof.isImported && !tgProof.hasProof && <TelegramProofPopup />}

      {/* Texture papier à patron */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 opacity-70 dark:opacity-100"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(91,22,249,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(91,22,249,0.035) 1px, transparent 1px)",
          backgroundSize: "27px 27px",
        }} />

      {/* En-tête éditorial */}
      <div className="relative flex items-end justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-3 mb-2.5">
            <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-orange-600 dark:text-orange-400">N° 00</span>
            <span className="h-px w-8 bg-violet-950/20 dark:bg-white/20" />
            <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-violet-950/45 dark:text-white/45">Arazzo · Atelier</span>
          </div>
          <h1 className="font-playfair text-3xl sm:text-4xl font-bold tracking-tight leading-[1.05]">{t.greeting}, {prenom}</h1>
          <p className={`${muted} font-mono text-[11px] uppercase tracking-[0.16em] mt-2.5 capitalize`}>
            {new Date().toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <AnimatedBadge className={`hidden sm:flex items-center gap-2 rounded-2xl px-4 py-2 ${card}`}>
          <Trophy size={18} className="text-orange-500 dark:text-orange-300" />
          <span className="text-sm font-semibold capitalize">{profile?.level_label ?? "apprentie"}</span>
        </AnimatedBadge>
      </div>

      {/* 1. L'ACCÈS AU COURS, en premier : le cours en cours (reprendre) puis les autres formations. */}
      <section aria-label={t.resume} className="relative space-y-4 mb-6">
          {/* Héro (image + lecteur) — texte blanc dans les deux thèmes (sur photo) */}
        <Reveal className="relative rounded-3xl overflow-hidden border border-cream-200 dark:border-white/10 h-[22rem] text-white" duration={0.6}>
          <img src={gratuit?.couverture || heroImg} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a1c] via-[#0d0a1c]/40 to-transparent" />
          {hero ? (
            <>
              <div className="absolute top-4 start-4">
                <span className="inline-flex items-center gap-1.5 bg-orange-DEFAULT text-white text-xs font-bold px-3 py-1.5 rounded-full">● {t.inProgress}</span>
              </div>
              <div className="absolute top-4 end-4 flex items-center gap-2 text-xs font-semibold">
                <span className="bg-black/40 backdrop-blur px-3 py-1.5 rounded-full">{t.ofLessons(hero.done, hero.total)}</span>
                <span className="bg-black/40 backdrop-blur px-3 py-1.5 rounded-full">{hero.pct}%</span>
              </div>
              <div className="absolute bottom-4 start-4 end-4">
                <p className="text-white/60 text-xs font-dm mb-1">{t.resume}</p>
                <h2 className="font-playfair text-2xl font-bold mb-3 line-clamp-1">{hero.titre}</h2>
                <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md rounded-2xl p-2.5">
                  <a href={`/dashboard/cours/${hero.firstLesson ?? hero.id}`}
                    className="w-11 h-11 rounded-full bg-orange-DEFAULT hover:bg-orange-600 flex items-center justify-center flex-shrink-0 transition-colors">
                    <Play size={18} className="text-white fill-white ml-0.5" />
                  </a>
                  <div className="flex-1 min-w-0">
                    <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-orange-DEFAULT to-orange-400 rounded-full" style={{ width: `${hero.pct}%` }} />
                    </div>
                  </div>
                  <span className="text-xs text-white/70 font-dm flex-shrink-0">{hero.pct}%</span>
                </div>
              </div>
            </>
          ) : gratuit ? (
            <>
              <div className="absolute top-4 start-4">
                <span className="inline-flex items-center gap-1.5 bg-orange-DEFAULT text-white text-xs font-bold px-3 py-1.5 rounded-full">{TXT_GRATUIT.badge}</span>
              </div>
              <div className="absolute bottom-4 start-4 end-4">
                <p className="text-white/60 text-xs font-dm mb-1">{TXT_GRATUIT.cadeau}</p>
                <h2 className="font-playfair text-2xl font-bold mb-3 line-clamp-2">{gratuit.titre}</h2>
                <a href={gratuit.lien} className="inline-flex items-center gap-2 bg-orange-DEFAULT hover:bg-orange-600 rounded-xl px-5 py-3 font-semibold transition-colors">
                  <Play size={16} className="text-white fill-white" /> {TXT_GRATUIT.regarder}
                </a>
              </div>
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <p className="text-white/70 font-dm mb-4">{t.noCourse}</p>
              <CtaLink href="/formations" className="bg-orange-DEFAULT px-6 py-3 rounded-xl font-semibold">{t.explore}</CtaLink>
            </div>
          )}
        </Reveal>

        {/* Cartes cours */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {others.length > 0 ? others.map((c, i) => (
            <a key={c.id} href={`/dashboard/cours/${c.firstLesson ?? c.id}`}
              className="group relative rounded-3xl overflow-hidden border border-cream-200 dark:border-white/10 h-44 text-white">
              <img src={c.thumbnail || FALLBACKS[(i + 1) % FALLBACKS.length]} alt=""
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a1c] via-[#0d0a1c]/30 to-transparent" />
              <span className="absolute top-3 right-3 w-10 h-10 rounded-full bg-orange-DEFAULT group-hover:bg-orange-600 flex items-center justify-center transition-colors">
                <Play size={15} className="text-white fill-white ml-0.5" />
              </span>
              <div className="absolute bottom-0 start-0 end-0 p-4">
                <h3 className="font-semibold line-clamp-1">{c.titre}</h3>
                <p className="text-xs text-white/50 font-dm mt-0.5">{c.pct}% {t.completed}</p>
              </div>
            </a>
          )) : gratuits.length > 1 && !hero ? gratuits.slice(1, 4).map((c, i) => (
            <a key={c.slug} href={c.lien}
              className="group relative rounded-3xl overflow-hidden border border-cream-200 dark:border-white/10 h-44 text-white">
              <img src={c.couverture || FALLBACKS[(i + 1) % FALLBACKS.length]} alt=""
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a1c] via-[#0d0a1c]/30 to-transparent" />
              <span className="absolute top-3 right-3 w-10 h-10 rounded-full bg-orange-DEFAULT group-hover:bg-orange-600 flex items-center justify-center transition-colors">
                <Play size={15} className="text-white fill-white ml-0.5" />
              </span>
              <div className="absolute bottom-0 start-0 end-0 p-4">
                <h3 className="font-semibold line-clamp-1">{c.titre}</h3>
                <p className="text-xs text-white/60 font-dm mt-0.5">{TXT_GRATUIT.cadeau}</p>
              </div>
            </a>
          )) : (
            <div className={`sm:col-span-3 rounded-3xl p-6 text-center font-dm ${card} ${muted}`}>
              {t.soonHere}
            </div>
          )}
        </div>
      </section>

      {/* 2. La Cour (globe) — avec « Entrer en classe » et « Voir ton cours » */}
      <div className="relative">
        <CommunityGlobe prenom={prenom} lang={lang}
          classe={{ href: "/dashboard/classe", label: BOUTONS[lang].classe }}
          cours={hero || gratuit ? { href: "/dashboard/mon-cours", label: BOUTONS[lang].cours } : undefined} />
      </div>

      {mesEcoles.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {mesEcoles.map((e) => (
            <Link key={e.slug} href={cheminFilEcole(e.slug)}
              className={`flex items-center gap-3 rounded-3xl p-4 ${card} hover:ring-violet-950/20 dark:hover:ring-white/25 transition`}>
              <span className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center text-white font-bold text-lg"
                style={{ background: e.couleur ?? "#5b21b6" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {e.logo_url ? <img src={e.logo_url} alt="" className="w-full h-full object-contain bg-white p-1" /> : e.nom.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold truncate">{FIL_ECOLE[lang].titre(e.nom)}</span>
                <span className={`block text-xs font-dm ${muted}`}>{FIL_ECOLE[lang].sous}</span>
              </span>
              <Play size={18} className="shrink-0 text-orange-500" />
            </Link>
          ))}
        </div>
      )}

      {decouverte !== undefined && <CarteDecouverte essai={decouverte} />}

      {(!hasFormateur || !hasPatronniste) && (
        <div className="mb-6">
          <RoleRequestCTA
            formateurStatus={latestStatus("formateur")}
            patronnisteStatus={latestStatus("patronniste")}
            hasFormateur={hasFormateur}
            hasPatronniste={hasPatronniste}
          />
        </div>
      )}

      <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ── Série + activité ── */}
        <StaggerGroup className="space-y-4 lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0" stagger={0.1}>
          {/* Carte série */}
          <StaggerItem className={`rounded-3xl p-6 ${card}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-end gap-2">
                  <span className="font-playfair text-5xl font-bold">{streak}</span>
                  <span className={`${muted} mb-2 font-dm`}>{t.streakDays}</span>
                </div>
                <p className={`${muted} font-dm mt-1`}>{t.streakNow}</p>
              </div>
              <span className="w-14 h-14 rounded-2xl bg-orange-500/15 dark:bg-orange-500/20 flex items-center justify-center text-orange-500 dark:text-orange-300">
                <Flame size={26} />
              </span>
            </div>
            <div className="mt-5 pt-4 border-t border-cream-200 dark:border-white/10 grid grid-cols-3 gap-2 text-center">
              <div><Counter value={lessonsDone} className="text-lg font-bold" /><div className={`text-[11px] ${muted} font-dm`}>{t.lessons}</div></div>
              <div><Counter value={xpTotal} className="text-lg font-bold" /><div className={`text-[11px] ${muted} font-dm`}>{t.xpTotal}</div></div>
              <div><Counter value={courses.length} className="text-lg font-bold" /><div className={`text-[11px] ${muted} font-dm`}>{t.courses}</div></div>
            </div>
          </StaggerItem>

          {/* Carte activité */}
          <StaggerItem className={`rounded-3xl p-6 ${card}`}>
            <h3 className="font-bold text-lg">{t.activity}</h3>
            <p className={`${muted} text-sm font-dm mb-4`}>{t.activitySub}</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <HoverTile className="rounded-2xl p-4 bg-gradient-to-br from-violet-500 to-violet-700 text-white">
                <Zap size={18} className="mb-3" />
                <div className="font-playfair text-2xl font-bold">{xpToday}</div>
                <div className="text-[11px] text-white/70 font-dm mt-0.5">{t.today}</div>
              </HoverTile>
              <HoverTile className="rounded-2xl p-4 bg-gradient-to-br from-orange-400 to-orange-600 text-white">
                <Sparkles size={18} className="mb-3" />
                <div className="font-playfair text-2xl font-bold">{profile?.xp_this_month ?? 0}</div>
                <div className="text-[11px] text-white/80 font-dm mt-0.5">{t.thisMonth}</div>
              </HoverTile>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto no-scrollbar pr-1">
              {courses.map((c) => (
                <a key={c.id} href={`/dashboard/cours/${c.firstLesson ?? c.id}`} className="flex items-center gap-3 group">
                  <span className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-white/10 flex items-center justify-center text-orange-500 dark:text-orange-300 flex-shrink-0"><BookOpen size={16} /></span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">{c.titre}</p>
                    <div className="h-1 bg-cream-200 dark:bg-white/10 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-orange-DEFAULT rounded-full" style={{ width: `${c.pct}%` }} />
                    </div>
                  </div>
                  <span className={`text-xs ${muted} font-dm`}>{c.pct}%</span>
                </a>
              ))}
              {courses.length === 0 && <p className={`text-sm ${muted} font-dm`}>{BOUTONS[lang].aucun}</p>}
            </div>
          </StaggerItem>
        </StaggerGroup>

        {/* ── Raccourcis ── */}
        <div className="space-y-4">

          {/* Raccourcis */}
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4" stagger={0.15}>
            <StaggerLink href="/dashboard/sessions" className={`flex items-center gap-3 rounded-3xl p-5 transition-colors hover:bg-cream-50 dark:hover:bg-white/[0.07] ${card}`}>
              <span className="w-11 h-11 rounded-2xl bg-violet-500/15 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300 flex items-center justify-center"><Calendar size={20} /></span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{t.nextSession}</p>
                <p className={`text-xs ${muted} font-dm truncate`}>{nextSession?.titre ?? t.noSession}</p>
              </div>
              <ArrowUpRight size={18} className="text-gray-300 dark:text-white/30" />
            </StaggerLink>
            <StaggerLink href="/dashboard/recompenses" className={`flex items-center gap-3 rounded-3xl p-5 transition-colors hover:bg-cream-50 dark:hover:bg-white/[0.07] ${card}`}>
              <span className="w-11 h-11 rounded-2xl bg-orange-500/15 dark:bg-orange-500/20 text-orange-500 dark:text-orange-300 flex items-center justify-center"><CheckCircle2 size={20} /></span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{t.rewards}</p>
                <p className={`text-xs ${muted} font-dm`}>{t.weeklyGoal(profile?.weekly_goal ?? 3)}</p>
              </div>
              <ArrowUpRight size={18} className="text-gray-300 dark:text-white/30" />
            </StaggerLink>
          </StaggerGroup>
        </div>
      </div>
    </div>
  );
}
