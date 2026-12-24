// 🔑 24/12 — La connexion d'une école partenaire : formation-arazzo.store/ecole/<nom>/connexion.
// Une seule porte, à ses couleurs : un e-mail et un mot de passe. L'école arrive dans son espace formatrice (jamais
// dans un espace élève), une élève arrive dans ses cours. C'est l'adresse que l'OS ouvre.
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/app/(auth)/login/login-form";
import { ThemeEcole } from "@/components/ecole/theme-ecole";
import { cheminPageEcole, lireEcole, slugValide } from "@/lib/ecole";
import { ecoleParSlug } from "@/lib/ecole-serveur";
import { masquerIdentifiant } from "@/lib/identifiant-masque";
import { utilisatriceCourante } from "@/lib/supabase/utilisatrice";
import { normLang } from "@/lib/store-i18n";

export const dynamic = "force-dynamic";

type Params = { params: { slug: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const f = slugValide(params.slug) ? await ecoleParSlug(params.slug).catch(() => null) : null;
  return { title: f ? `Se connecter — ${f.ecole.nom}` : "École introuvable", robots: { index: false } };
}

export default async function ConnexionEcole({ params }: Params) {
  if (!slugValide(params.slug)) notFound();
  const user = await utilisatriceCourante();
  const sienne = lireEcole(user?.app_metadata);
  if (sienne?.slug === params.slug) redirect("/formateur");

  const formatrice = await ecoleParSlug(params.slug).catch(() => null);
  if (!formatrice) notFound();
  const { ecole } = formatrice;
  const lang = normLang((await cookies()).get("lang")?.value);
  return (
    <>
      <ThemeEcole ecole={ecole} />
      <LoginForm lang={lang} ecole={{ nom: ecole.nom, logo_url: ecole.logo_url, page: cheminPageEcole(ecole.slug) }}
        // 24/12 : connectée au compte d'une AUTRE école, elle demande le sien — jamais « continuer » avec l'autre.
        autreEcole={Boolean(sienne)}
        dejaConnectee={user && !sienne ? masquerIdentifiant(user.email) : null} />
    </>
  );
}
