// ⚠️ FICHIER GÉNÉRÉ — ne pas modifier à la main.
//
// Source : arazzo-os/apps/gateway/src/legal.js
// Régénérer : node infra/publier-pages-legales.mjs
//
// Ce texte affirme des choses vérifiables dans le code d'Arazzo OS (« clés
// chiffrées », « déconnecter efface la clé »). Le corriger ici le
// ferait diverger de ce que le logiciel fait vraiment — et c'est cette page-ci
// que les plateformes lisent.
import { LegalShell, LegalSection } from "@/components/legal/legal-shell";

export const metadata = {
  metadataBase: new URL("https://www.formation-arazzo.store"),
  title: "Conditions d’utilisation — Arazzo OS",
  description: "Terms of Service — English version below",
  // Lien canonique EXPLICITE vers cette page (pas l'accueil du site).
  alternates: { canonical: "https://www.formation-arazzo.store/arazzo-os/conditions" },
  // Open Graph propre à la page : Meta exige og:url et og:image EXPLICITES.
  openGraph: {
    title: "Conditions d’utilisation — Arazzo OS",
    description: "Terms of Service — English version below",
    url: "https://www.formation-arazzo.store/arazzo-os/conditions",
    siteName: "Arazzo OS",
    type: "website",
    images: [{ url: "https://www.formation-arazzo.store/images/arazzo-icon.png", alt: "Arazzo OS" }],
  },
  twitter: {
    card: "summary",
    title: "Conditions d’utilisation — Arazzo OS",
    description: "Terms of Service — English version below",
    images: ["https://www.formation-arazzo.store/images/arazzo-icon.png"],
  },
};

export default function ArazzoOsConditionsPage() {
  return (
    <>
      {/* fb:app_id en « property » (Meta ignore « name »). React 19 le remonte dans <head>. */}
      <meta property="fb:app_id" content="1062409669599044" />
    <LegalShell
      title={"Conditions d’utilisation"}
      subtitle={"Terms of Service — English version below"}
      updated={"2026-12-25"}
    >
      <p className="mb-6 text-sm font-dm">
        <a href="#english" className="underline">English version</a>
      </p>
      <div className="mb-8 border-s-4 border-amber-500 bg-amber-50 p-4 text-sm text-gray-700 font-dm">
        <span dangerouslySetInnerHTML={{ __html: "En bref : vous reliez vos propres comptes, vous décidez de ce qui est publié, et vous pouvez arrêter quand vous voulez." }} />
      </div>

      <LegalSection title="Le service">
        <p><span dangerouslySetInnerHTML={{ __html: "Arazzo OS aide une école ou une petite boutique à préparer et publier ses contenus, répondre à ses commentaires et messages, suivre ses inscriptions et ses commandes, et lire ses statistiques." }} /></p>
      </LegalSection>

      <LegalSection title="Qui peut l’utiliser">
        <p><span dangerouslySetInnerHTML={{ __html: "Toute personne majeure qui gère une école ou une activité. Vous devez être propriétaire ou administratrice des Pages et des comptes que vous reliez." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Gardez votre mot de passe pour vous. Vous pouvez inviter votre équipe : chacune a son propre accès." }} /></p>
      </LegalSection>

      <LegalSection title="Ce que l’outil publie">
        <p><span dangerouslySetInnerHTML={{ __html: "Arazzo OS publie ce que vous avez préparé ou programmé, et ce que font les automatisations que vous avez vous-même allumées. Vous pouvez les éteindre à tout moment." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Vous restez responsable des contenus publiés et des réponses envoyées sur vos comptes." }} /></p>
      </LegalSection>

      <LegalSection title="Les règles à respecter">
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "les règles de Facebook, Instagram, TikTok, YouTube et des autres réseaux que vous reliez ;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "pas de messages non demandés (spam) ;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "pas de contenu volé, trompeur ou illégal ;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "l’accord des personnes que l’on reconnaît dans vos photos et vidéos." }} /></li>
        </ul>
        <p><span dangerouslySetInnerHTML={{ __html: "Un compte qui ne respecte pas ces règles peut être suspendu." }} /></p>
      </LegalSection>

      <LegalSection title="Les plans et le paiement">
        <p><span dangerouslySetInnerHTML={{ __html: "Il existe un plan gratuit et des plans payants. Les prix sont affichés avant le paiement. Vous pouvez arrêter à la fin de la période payée." }} /></p>
      </LegalSection>

      <LegalSection title="Ce que nous ne pouvons pas garantir">
        <p><span dangerouslySetInnerHTML={{ __html: "Une publication peut être refusée, retardée ou retirée par le réseau social. Nous vous montrons alors sa raison. Le service peut aussi s’arrêter un moment, pour une réparation ou une mise à jour." }} /></p>
      </LegalSection>

      <LegalSection title="Arrêter">
        <p><span dangerouslySetInnerHTML={{ __html: "Vous pouvez déconnecter un compte à tout moment, et nous demander de fermer votre espace. Vos données sont alors effacées comme expliqué dans la <a href=\"/arazzo-os/confidentialite\">politique de confidentialité</a>." }} /></p>
      </LegalSection>

      <LegalSection title="Contact">
        <p><span dangerouslySetInnerHTML={{ __html: "<strong>arazzoinscription@gmail.com</strong>" }} /></p>
      </LegalSection>

      <div id="english" lang="en" dir="ltr" className="mt-14 border-t border-cream-200 pt-10">
      <h2 className="font-playfair text-2xl lg:text-3xl font-bold text-gray-900 mb-4">Terms of Service</h2>
      <div className="mb-8 border-s-4 border-amber-500 bg-amber-50 p-4 text-sm text-gray-700 font-dm">
        <span dangerouslySetInnerHTML={{ __html: "In short: you connect your own accounts, you decide what is published, and you can stop whenever you want." }} />
      </div>

      <LegalSection title="The service">
        <p><span dangerouslySetInnerHTML={{ __html: "Arazzo OS helps a school or a small shop prepare and publish its content, answer its comments and messages, follow its enrolments and orders, and read its statistics." }} /></p>
      </LegalSection>

      <LegalSection title="Who can use it">
        <p><span dangerouslySetInnerHTML={{ __html: "Any adult who runs a school or a business. You must be the owner or an administrator of the Pages and accounts you connect." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Keep your password to yourself. You can invite your team: each person has her own access." }} /></p>
      </LegalSection>

      <LegalSection title="What the tool publishes">
        <p><span dangerouslySetInnerHTML={{ __html: "Arazzo OS publishes what you have prepared or scheduled, and what the automations you switched on yourself do. You can switch them off at any time." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "You remain responsible for the content published and the answers sent on your accounts." }} /></p>
      </LegalSection>

      <LegalSection title="Rules to follow">
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "the rules of Facebook, Instagram, TikTok, YouTube and the other networks you connect;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "no unsolicited messages (spam);" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "no stolen, misleading or illegal content;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "the agreement of the people who can be recognised in your photos and videos." }} /></li>
        </ul>
        <p><span dangerouslySetInnerHTML={{ __html: "An account that does not follow these rules can be suspended." }} /></p>
      </LegalSection>

      <LegalSection title="Plans and payment">
        <p><span dangerouslySetInnerHTML={{ __html: "There is a free plan and there are paid plans. Prices are displayed before payment. You can stop at the end of the paid period." }} /></p>
      </LegalSection>

      <LegalSection title="What we cannot guarantee">
        <p><span dangerouslySetInnerHTML={{ __html: "A post can be refused, delayed or removed by the social network. We then show you its reason. The service can also stop for a while, for a repair or an update." }} /></p>
      </LegalSection>

      <LegalSection title="Stopping">
        <p><span dangerouslySetInnerHTML={{ __html: "You can disconnect an account at any time, and ask us to close your space. Your data is then deleted as explained in the <a href=\"/arazzo-os/confidentialite\">privacy policy</a>." }} /></p>
      </LegalSection>

      <LegalSection title="Contact">
        <p><span dangerouslySetInnerHTML={{ __html: "<strong>arazzoinscription@gmail.com</strong>" }} /></p>
      </LegalSection>
      </div>

      <p className="mt-10 text-sm text-gray-500 font-dm">
        <span dangerouslySetInnerHTML={{ __html: "Arazzo OS — arazzoinscription@gmail.com" }} />
      </p>
    </LegalShell>
    </>
  );
}
