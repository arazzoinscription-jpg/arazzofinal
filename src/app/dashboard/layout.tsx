import Link from "next/link";
import { EcouteCloche } from "@/components/cloche/ecoute-cloche";
import { Suspense } from "react";
import { PileFlottante } from "@/components/layout/pile-flottante";
import { utilisatriceCourante } from "@/lib/supabase/utilisatrice";
import { etatPreuveTelegram } from "./donnees-partagees";
import { coursEnCours } from "@/lib/cours-en-cours";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Scissors } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { lireEcole, limiteeASesEleves } from "@/lib/ecole";
import { isAdmin, isFormateur } from "@/lib/roles";
import { ChatWidget } from "@/components/messaging/chat-widget";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { SearchBar } from "@/components/search/search-bar";
import { Toaster } from "@/components/ui/toast";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AnimatedBackground } from "@/components/ui/animated-bg";
import { DashboardSubnav } from "./dashboard-subnav";
import { SidebarInner } from "./sidebar-inner";
import { MobileNav } from "./mobile-nav";
import { MobileQuickNav } from "@/components/layout/mobile-quick-nav";
import { OnboardingTour } from "./onboarding-tour";
import { TopbarIcon } from "./topbar-icon";
import { PageTransition } from "./page-transition";
import { LangSwitcher } from "./lang-switcher";
import { normLang, isRtl } from "./dash-i18n";
import { TelegramProofPopup } from "./telegram-proof-popup";
import { PushOptIn } from "@/components/pwa/push-opt-in";
import { PwaBackButton } from "@/components/pwa/pwa-back-button";
import { CelebrationListener } from "@/components/celebration/celebration-listener";
import { PseudoPrompt } from "@/components/community/pseudo-prompt";
import { PublicationConsentPopup } from "@/components/community/publication-consent-popup";
import { SignalPresenceMembre } from "@/components/presence/membres";

const ROLE_LABEL: Record<string, Record<string, string>> = {
  fr: { eleve: "Élève", formateur: "Formatrice", patronniste: "Patronniste", admin: "Administratrice", acheteur: "Acheteur de patrons" },
  ar: { eleve: "طالبة", formateur: "مدرّبة", patronniste: "مصمّمة باترونات", admin: "مديرة", acheteur: "مشترية باترونات" },
  en: { eleve: "Student", formateur: "Trainer", patronniste: "Pattern maker", admin: "Administrator", acheteur: "Pattern buyer" },
};

/**
 * La fenêtre d'autorisation de publication est-elle posée aux élèves ?
 *
 * Coupée le 2026-08-05, le temps de finir le module Stories. Elle tournait
 * devant de vraies élèves alors que rien ne pouvait encore être publié :
 * demander un accord qu'on ne saurait pas honorer use la confiance pour rien,
 * et une deuxième demande, plus tard, se heurterait à un « on m'a déjà
 * demandé ».
 *
 * Ce qui a déjà été répondu reste enregistré et valable : couper la question
 * n'efface aucune réponse. Remettre `true` la repose aux seules élèves qui
 * n'ont pas encore décidé.
 */
const DEMANDE_CONSENTEMENT_ACTIVE = false;

/** Les boutons flottants avec « Mon cours » (lu à part : il n'empêche jamais la page de s'afficher). */
async function PileAvecCours({ userId, lang }: { userId: string; lang: "fr" | "ar" | "en" }) {
  return <PileFlottante cours={await coursEnCours(createAdminClient(), userId)} lang={lang} />;
}

/** Écran affiché lorsqu'un compte est bloqué ou mis en veille. */
function SuspendedScreen({ status }: { status: "bloque" | "veille" }) {
  const blocked = status === "bloque";
  return (
    <div className="min-h-screen bg-cream-DEFAULT flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-cream-200 p-8 text-center">
        <div className="text-5xl mb-4">{blocked ? "🚫" : "⏸️"}</div>
        <h1 className="font-playfair text-2xl font-bold text-gray-900 mb-2">
          {blocked ? "Compte bloqué" : "Compte en veille"}
        </h1>
        <p className="text-gray-500 font-dm mb-6">
          {blocked
            ? "Votre accès a été suspendu par l'équipe Arazzo. Contactez le support pour plus d'informations."
            : "Votre compte est temporairement en veille. Contactez l'équipe Arazzo pour le réactiver."}
        </p>
        <form action="/api/auth/signout" method="POST">
          <button type="submit" className="w-full bg-orange-DEFAULT text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Connexion vérifiée UNE fois par requête (partagée avec la page).
  const user = await utilisatriceCourante();
  if (!user) redirect("/login");
  const supabase = await createClient();

  // Compte bloqué / en veille : accès suspendu (le ban Auth empêche aussi la reconnexion).
  const acctStatus = (user.app_metadata?.status as string) ?? "actif";
  if (acctStatus === "bloque" || acctStatus === "veille") {
    return <SuspendedScreen status={acctStatus as "bloque" | "veille"} />;
  }

  // 🎓 24/12 — une école partenaire n'a QU'UN espace : le sien. Son compte a parfois été élève avant (« malgré qu'il ait
  // un compte élève, il ne doit pas le voir ») : l'espace élève ne s'ouvre donc jamais pour elle.
  const ecole = lireEcole(user.app_metadata);
  if (ecole) {
    const { data: qui } = await supabase.from("users").select("role, roles").eq("id", user.id).maybeSingle();
    if (isFormateur(qui) && limiteeASesEleves({ estAdmin: isAdmin(qui), ecole })) redirect("/formateur");
  }

  // Étudiante importée (0 DA) sans preuve Telegram, au-delà de 7 jours → compte
  // fermé jusqu'à l'envoi de la preuve finale (gate plein écran, non refermable).
  // Tout ce dont le gabarit a besoin est lu EN MÊME TEMPS (avant : 4 lectures l'une après l'autre).
  const [tgProof, { data: profile }, { data: accordPublication }, jar] = await Promise.all([
    etatPreuveTelegram(user.id),
    supabase.from("users").select("nom, role, roles, avatar_url, username").eq("id", user.id).single(),
    // Autorisation de publication : a-t-elle deja REPONDU ? L'etat vient de la base et non du navigateur — un
    // consentement doit survivre a un changement d'appareil et a un vidage de cache.
    supabase.from("publication_consent_status").select("granted").eq("user_id", user.id).maybeSingle(),
    cookies(),
  ]);
  if (tgProof.blocked) {
    return (
      <div className="min-h-screen bg-cream-DEFAULT dark:bg-[#0d0a1c]">
        <TelegramProofPopup blocking />
      </div>
    );
  }

  const role = profile?.role ?? "eleve";
  const roles = profile?.roles ?? [];
  // Acheteur de patrons : navigation réduite (uniquement si encore simple élève).
  const accountType = (user.user_metadata?.account_type as string) ?? "formations";
  const buyer = accountType === "patrons" && role === "eleve";
  const lang = normLang(jar.get("lang")?.value);
  const roleLabel = buyer ? ROLE_LABEL[lang].acheteur : (ROLE_LABEL[lang][role] ?? role);

  return (
    <div dir={isRtl(lang) ? "rtl" : "ltr"} className="relative min-h-screen bg-cream-DEFAULT dark:bg-[#0d0a1c] flex">
      <AnimatedBackground />
      {/* ── Sidebar desktop (≥ lg) ── */}
      <aside className="app-sidebar hidden lg:flex w-64 flex-col fixed inset-y-0 start-0 z-30 bg-gradient-to-b from-violet-800 to-violet-900 shadow-xl">
        <SidebarInner nom={profile?.nom ?? null} avatarUrl={profile?.avatar_url ?? null} role={role} roles={roles} roleLabel={roleLabel} lang={lang} buyer={buyer} />
      </aside>

      {/* ── Contenu ── */}
      <main className="app-main flex-1 lg:ms-64 min-w-0">
        {/* Barre supérieure (même identité que la barre publique) + menu horizontal */}
        <div
          className="sticky top-0 z-20 bg-white dark:bg-[#15102b] backdrop-blur-md border-b border-cream-200 dark:border-white/10 pt-[env(safe-area-inset-top)]"
          style={{ boxShadow: "0 4px 24px rgba(107,33,200,0.12)" }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 h-20">
              {/* ── Gauche : menu mobile + logo identité (identique à la barre publique) ── */}
              <div className="flex items-center gap-3 min-w-0">
                <PwaBackButton />
                <MobileNav nom={profile?.nom ?? null} avatarUrl={profile?.avatar_url ?? null} role={role} roles={roles} roleLabel={roleLabel} lang={lang} buyer={buyer} />
                <Link href="/" aria-label="Accueil Arazzo" className="group flex items-center gap-3 shrink-0">
                  <span className="relative grid place-items-center">
                    <img src="/images/arazzo-icon.png" alt="Arazzo Formation" width={44} height={44} className="h-11 w-11 rounded-xl shadow-sm" />
                    <span className="absolute -bottom-1 -end-1 w-5 h-5 rounded-md bg-white dark:bg-[#15102b] ring-1 ring-violet-950/10 grid place-items-center">
                      <Scissors size={11} className="text-orange-600 -rotate-12" />
                    </span>
                  </span>
                  <span className="leading-none whitespace-nowrap hidden sm:block">
                    <span className="block font-mono text-[9px] tracking-[0.32em] uppercase text-orange-600/80">N° 01 · Atelier</span>
                    <span className="block font-playfair font-bold text-xl mt-0.5">
                      <span className="text-orange-500">Arazzo</span>{" "}
                      <span className="text-violet-800 dark:text-white">Formation</span>
                    </span>
                  </span>
                </Link>
              </div>

              {/* ── Centre : recherche (desktop) ── */}
              <div className="hidden md:block flex-1 max-w-md mx-4">
                <SearchBar compact />
              </div>

              {/* ── Droite : outils de l'espace ── */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <TopbarIcon><LangSwitcher current={lang} /></TopbarIcon>
                <TopbarIcon><ThemeToggle /></TopbarIcon>
                <TopbarIcon><NotificationBell userId={user.id} /></TopbarIcon>
              </div>
            </div>
          </div>
          <DashboardSubnav lang={lang} />
        </div>
        <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8"><PushOptIn /><PageTransition>{children}</PageTransition></div>
        <Toaster />
      </main>

      {/* Menu flottant unique (mêmes 5 entrées que le reste du site) + visite guidée 1er accès */}
      <MobileQuickNav lang={lang} />
      {role === "eleve" && <OnboardingTour lang={lang} />}
      {/* Popup « Bravo » temps réel (diplôme obtenu) + invitation pseudo (1 fois) */}
      <CelebrationListener />
      {role === "eleve" && <PseudoPrompt hasUsername={!!profile?.username} />}

      {/* Tant qu'aucune reponse n'existe, la demande revient a chaque
          connexion. Accepter ET refuser sont deux reponses : une fois l'une ou
          l'autre enregistree, la fenetre ne reparait plus. Continuer apres un
          refus serait une pression, et un accord obtenu par usure n'en est pas
          un. */}
      {DEMANDE_CONSENTEMENT_ACTIVE && role === "eleve" && !accordPublication && (
        <PublicationConsentPopup userId={user.id} username={profile?.username ?? null} />
      )}
      <ChatWidget />
      {/* Accès directs, empilés à gauche : le cours en cours (dernière leçon ouverte), « Ma classe », « La Cour ». */}
      <Suspense fallback={<PileFlottante cours={null} lang={lang} />}><PileAvecCours userId={user.id} lang={lang} /></Suspense>
      {/* Cloche de la classe : bannière + son quand l'enseignante la fait sonner. */}
      <EcouteCloche userId={user.id} />
      {/* « En ligne » + activité choisie, visibles des camarades — temps réel, rien en base (mode discrète possible). */}
      <SignalPresenceMembre userId={user.id} />
    </div>
  );
}
