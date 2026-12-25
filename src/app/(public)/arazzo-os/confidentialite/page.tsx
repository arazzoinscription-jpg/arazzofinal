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
  title: "Politique de confidentialité — Arazzo OS",
  description: "Privacy Policy — English version below",
  // Lien canonique EXPLICITE vers cette page (pas l'accueil du site).
  alternates: { canonical: "https://www.formation-arazzo.store/arazzo-os/confidentialite" },
  // Open Graph propre à la page : Meta exige og:url et og:image EXPLICITES.
  openGraph: {
    title: "Politique de confidentialité — Arazzo OS",
    description: "Privacy Policy — English version below",
    url: "https://www.formation-arazzo.store/arazzo-os/confidentialite",
    siteName: "Arazzo OS",
    type: "website",
    images: [{ url: "https://www.formation-arazzo.store/images/arazzo-icon.png", alt: "Arazzo OS" }],
  },
  twitter: {
    card: "summary",
    title: "Politique de confidentialité — Arazzo OS",
    description: "Privacy Policy — English version below",
    images: ["https://www.formation-arazzo.store/images/arazzo-icon.png"],
  },
};

export default function ArazzoOsConfidentialitePage() {
  return (
    <>
      {/* fb:app_id en « property » (Meta ignore « name »). React 19 le remonte dans <head>. */}
      <meta property="fb:app_id" content="1062409669599044" />
    <LegalShell
      title={"Politique de confidentialité"}
      subtitle={"Privacy Policy — English version below"}
      updated={"2026-12-25"}
    >
      <p className="mb-6 text-sm font-dm">
        <a href="#english" className="underline">English version</a>
      </p>
      <div className="mb-8 border-s-4 border-amber-500 bg-amber-50 p-4 text-sm text-gray-700 font-dm">
        <span dangerouslySetInnerHTML={{ __html: "En bref : chaque école relie ses propres comptes, ne voit que ses propres données, et peut tout faire effacer." }} />
      </div>

      <LegalSection title="Qui nous sommes">
        <p><span dangerouslySetInnerHTML={{ __html: "Arazzo OS est un outil en ligne pour les écoles et les petites boutiques, fait par Arazzo Formation (Algérie). Chaque école crée son compte et relie ses propres pages et réseaux sociaux." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Chaque école a son espace séparé : <strong>une école ne voit jamais les données d’une autre</strong>." }} /></p>
      </LegalSection>

      <LegalSection title="Ce que nous lisons sur Facebook et Instagram">
        <p><span dangerouslySetInnerHTML={{ __html: "Seulement quand la propriétaire d’une Page ou d’un compte professionnel clique « Connecter » et donne son accord sur l’écran de Meta :" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "son nom, la liste des Pages qu’elle gère et le compte Instagram relié ;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "les publications de sa Page ou de son compte, et leurs statistiques (vues, mentions « J’aime », abonnés) ;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "les commentaires laissés sous ses publications : le texte, le nom public de la personne, la date ;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "les messages que des personnes envoient à sa Page ou à son compte : le texte, le nom et la date." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="À quoi cela sert">
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "publier ce que l’école a préparé ;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "répondre aux commentaires et aux messages ;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "montrer à l’école ses propres statistiques ;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "garder la liste des personnes intéressées par un cours ou une commande, pour les rappeler." }} /></li>
        </ul>
        <p><span dangerouslySetInnerHTML={{ __html: "Nous ne vendons et ne louons <strong>aucune donnée</strong>." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Si une école fait de la publicité, elle peut elle-même envoyer à Meta, sur son propre compte publicitaire, la liste de ses clientes ou l’information qu’une vente a eu lieu, pour mesurer et améliorer ses publicités." }} /></p>
      </LegalSection>

      <LegalSection title="Ce que nous gardons">
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "<strong>Les clés d’accès</strong> aux comptes reliés, chiffrées (AES-256-GCM). Nous ne connaissons jamais votre mot de passe Facebook ou Instagram." }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "<strong>Les publications</strong> : textes, dates, adresses et statistiques." }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "<strong>Les commentaires et les messages</strong> reçus par l’école, pour qu’elle puisse y répondre." }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "<strong>Les coordonnées</strong> qu’une personne donne elle-même à l’école (nom, téléphone, e-mail), ses inscriptions et ses commandes." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="Les entreprises qui nous aident">
        <p><span dangerouslySetInnerHTML={{ __html: "Ces entreprises gardent ou traitent des données pour nous, seulement pour faire marcher le service :" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "Supabase : la base de données ;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "Cloudflare et Bunny : les vidéos, les images et le réseau ;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "Vercel : le site des cours ;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "Resend : les e-mails ;" }} /></li>
          <li key={4}><span dangerouslySetInnerHTML={{ __html: "Google (Gemini), Groq et Anthropic : l’intelligence artificielle, qui reçoit le texte ou l’image à traiter quand l’école utilise une aide automatique." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="Combien de temps">
        <p><span dangerouslySetInnerHTML={{ __html: "Les données d’une école sont gardées tant qu’elle utilise Arazzo OS. Quand elle ferme son compte ou nous demande d’effacer, nous effaçons dans les <strong>30 jours</strong>. Nous gardons seulement ce que la loi demande de garder (par exemple une facture)." }} /></p>
      </LegalSection>

      <LegalSection title="Faire effacer vos données">
        <p><span dangerouslySetInnerHTML={{ __html: "Vous avez trois façons de le demander :" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "<strong>Par e-mail</strong> : écrivez à arazzoinscription@gmail.com avec l’objet « Effacer mes données ». Dites-nous le nom de votre Page ou de votre compte. Nous répondons et nous effaçons dans les 30 jours." }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "<strong>Dans Facebook ou Instagram</strong> : Paramètres → Applications et sites web → Arazzo OS → Supprimer. Notre accès s’arrête tout de suite et Meta nous prévient de votre demande." }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "<strong>Dans Arazzo OS</strong> : page des comptes connectés → Déconnecter. La clé d’accès est effacée tout de suite." }} /></li>
        </ul>
        <p><span dangerouslySetInnerHTML={{ __html: "Vous avez seulement écrit un commentaire ou un message à une école ? L’e-mail marche aussi pour vous." }} /></p>
      </LegalSection>

      <LegalSection title="Les travaux des élèves d’Arazzo Formation">
        <p><span dangerouslySetInnerHTML={{ __html: "Pour l’école Arazzo Formation seulement, le logiciel peut montrer des travaux que les élèves ont déjà rendus <strong>publics</strong> :" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "une élève est nommée par le <strong>pseudonyme</strong> qu’elle a choisi, jamais par son vrai nom ;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "sans pseudonyme, aucune publication n’est possible ;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "les documents privés (identité, diplômes) ne sont jamais lus ;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "une élève peut retirer son accord à tout moment." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="Vos droits et contact">
        <p><span dangerouslySetInnerHTML={{ __html: "Vous pouvez demander à voir, corriger ou effacer vos données, et retirer votre accord à tout moment." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Écrivez à <strong>arazzoinscription@gmail.com</strong>." }} /></p>
      </LegalSection>

      <div id="english" lang="en" dir="ltr" className="mt-14 border-t border-cream-200 pt-10">
      <h2 className="font-playfair text-2xl lg:text-3xl font-bold text-gray-900 mb-4">Privacy Policy</h2>
      <div className="mb-8 border-s-4 border-amber-500 bg-amber-50 p-4 text-sm text-gray-700 font-dm">
        <span dangerouslySetInnerHTML={{ __html: "In short: each school connects its own accounts, sees only its own data, and can have everything deleted." }} />
      </div>

      <LegalSection title="Who we are">
        <p><span dangerouslySetInnerHTML={{ __html: "Arazzo OS is an online tool for schools and small shops, made by Arazzo Formation (Algeria). Each school creates its account and connects its own pages and social accounts." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Each school has its own separate space: <strong>a school never sees the data of another school</strong>." }} /></p>
      </LegalSection>

      <LegalSection title="What we read on Facebook and Instagram">
        <p><span dangerouslySetInnerHTML={{ __html: "Only when the owner of a Page or of a professional account clicks “Connect” and agrees on Meta’s screen:" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "her name, the list of Pages she manages and the linked Instagram account;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "the posts of her Page or account, and their statistics (views, likes, followers);" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "the comments left on her posts: the text, the public name of the person, the date;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "the messages people send to her Page or account: the text, the name and the date." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="What we use it for">
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "publishing what the school has prepared;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "answering comments and messages;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "showing the school its own statistics;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "keeping the list of people interested in a course or an order, to call them back." }} /></li>
        </ul>
        <p><span dangerouslySetInnerHTML={{ __html: "We <strong>never sell or rent</strong> any data." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "If a school runs ads, it can itself send Meta, on its own ad account, the list of its customers or the information that a sale took place, to measure and improve its ads." }} /></p>
      </LegalSection>

      <LegalSection title="What we keep">
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "<strong>Access keys</strong> to the connected accounts, encrypted (AES-256-GCM). We never know your Facebook or Instagram password." }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "<strong>Posts</strong>: texts, dates, links and statistics." }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "<strong>Comments and messages</strong> received by the school, so that it can answer them." }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "<strong>Contact details</strong> a person gives to the school herself (name, phone, e-mail), her enrolments and orders." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="Companies that help us">
        <p><span dangerouslySetInnerHTML={{ __html: "These companies store or process data for us, only to run the service:" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "Supabase: the database;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "Cloudflare and Bunny: videos, images and network;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "Vercel: the course website;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "Resend: e-mails;" }} /></li>
          <li key={4}><span dangerouslySetInnerHTML={{ __html: "Google (Gemini), Groq and Anthropic: artificial intelligence, which receives the text or image to process when the school uses an automatic helper." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="How long">
        <p><span dangerouslySetInnerHTML={{ __html: "A school’s data is kept as long as it uses Arazzo OS. When it closes its account or asks us to delete, we delete within <strong>30 days</strong>. We keep only what the law requires us to keep (an invoice, for example)." }} /></p>
      </LegalSection>

      <LegalSection title="Delete your data">
        <p><span dangerouslySetInnerHTML={{ __html: "There are three ways to ask:" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "<strong>By e-mail</strong>: write to arazzoinscription@gmail.com with the subject “Delete my data”. Tell us the name of your Page or account. We answer and delete within 30 days." }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "<strong>In Facebook or Instagram</strong>: Settings → Apps and websites → Arazzo OS → Remove. Our access stops immediately and Meta tells us about your request." }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "<strong>In Arazzo OS</strong>: connected accounts page → Disconnect. The access key is erased immediately." }} /></li>
        </ul>
        <p><span dangerouslySetInnerHTML={{ __html: "You only wrote a comment or a message to a school? The e-mail works for you too." }} /></p>
      </LegalSection>

      <LegalSection title="Student work at Arazzo Formation">
        <p><span dangerouslySetInnerHTML={{ __html: "For the Arazzo Formation school only, the software can show work that students have already made <strong>public</strong>:" }} /></p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li key={0}><span dangerouslySetInnerHTML={{ __html: "a student is named by the <strong>nickname</strong> she chose, never by her real name;" }} /></li>
          <li key={1}><span dangerouslySetInnerHTML={{ __html: "without a nickname, nothing can be published;" }} /></li>
          <li key={2}><span dangerouslySetInnerHTML={{ __html: "private documents (identity, diplomas) are never read;" }} /></li>
          <li key={3}><span dangerouslySetInnerHTML={{ __html: "a student can withdraw her agreement at any time." }} /></li>
        </ul>
      </LegalSection>

      <LegalSection title="Your rights and contact">
        <p><span dangerouslySetInnerHTML={{ __html: "You can ask to see, correct or delete your data, and withdraw your agreement at any time." }} /></p>
        <p><span dangerouslySetInnerHTML={{ __html: "Write to <strong>arazzoinscription@gmail.com</strong>." }} /></p>
      </LegalSection>
      </div>

      <p className="mt-10 text-sm text-gray-500 font-dm">
        <span dangerouslySetInnerHTML={{ __html: "Arazzo OS — arazzoinscription@gmail.com" }} />
      </p>
    </LegalShell>
    </>
  );
}
