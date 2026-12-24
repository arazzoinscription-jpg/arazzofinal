import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cheminConnexionEcole, lireEcole } from "@/lib/ecole";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  // 🎓 24/12 — une école partenaire revient à SA connexion, pas à l'accueil d'Arazzo.
  const { data: { user } } = await supabase.auth.getUser();
  const ecole = lireEcole(user?.app_metadata);
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL(ecole ? cheminConnexionEcole(ecole.slug) : "/", req.url), ecole ? 303 : 307);
}
