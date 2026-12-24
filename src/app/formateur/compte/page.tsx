// 👤 24/12 — « Mon compte » dans l'espace formatrice : une école partenaire n'a pas d'espace élève, elle change donc ici
// son nom, sa photo, son numéro, son mot de passe et la protection de son compte.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { utilisatriceCourante } from "@/lib/supabase/utilisatrice";
import { DashHeader } from "@/app/dashboard/dash-header";
import { ProfileForm } from "@/app/dashboard/profil/profile-form";
import { TwoFactor } from "@/app/dashboard/securite/two-factor";
import { LogoutOthers } from "@/app/dashboard/securite/logout-others";

export const metadata = { title: "Mon compte — Arazzo Formation" };
export const dynamic = "force-dynamic";

export default async function CompteFormatrice() {
  const user = await utilisatriceCourante();
  if (!user) redirect("/login");
  const { data: p } = await (await createClient())
    .from("users").select("nom, email, ville, pays, avatar_url, role, whatsapp, username").eq("id", user.id).single();

  return (
    <div className="max-w-2xl space-y-8">
      <DashHeader index="09" eyebrow="Espace formatrice" title="Mon compte" subtitle="Vos informations, votre mot de passe et la protection de votre compte." />
      <ProfileForm
        initial={{
          nom: p?.nom ?? "", email: p?.email ?? user.email ?? "", ville: p?.ville ?? "", pays: p?.pays ?? "DZ",
          // Ouvert depuis l'espace formatrice : le compte s'y présente comme formatrice, même si son 1er rôle était élève.
          avatar_url: p?.avatar_url ?? "", role: p?.role === "admin" ? "admin" : "formateur", whatsapp: p?.whatsapp ?? "", username: p?.username ?? "",
        }}
      />
      <TwoFactor />
      <LogoutOthers />
    </div>
  );
}
