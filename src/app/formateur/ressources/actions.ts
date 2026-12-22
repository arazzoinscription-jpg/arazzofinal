"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isFormateur } from "@/lib/roles";
import { porteeFormatrice } from "@/lib/ecole-serveur";

export async function deleteResource(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const { data: prof } = await supabase.from("users").select("role, roles").eq("id", user.id).single();
  if (!isFormateur(prof)) return { ok: false };

  const admin = createAdminClient();
  const { data: r } = await admin.from("resources").select("file_path, formateur_id").eq("id", id).single();
  // 🎓 Une école ne supprime que SES ressources (l'équipe Arazzo : comme avant).
  const portee = await porteeFormatrice();
  if (!portee || (portee.cours !== null && r?.formateur_id !== user.id)) return { ok: false };
  if (r?.file_path) await admin.storage.from("resources").remove([r.file_path]);
  await admin.from("resources").delete().eq("id", id);
  revalidatePath("/formateur/ressources");
  return { ok: true };
}
