// 🎓 22/12 — « École avec tableau de bord », côté serveur : qui est une école, quelles élèves elle voit,
// et la page publique /ecole/<nom>. Les règles pures sont dans ./ecole.ts (testées).
import { unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin, isFormateur } from "@/lib/roles";
import { lireParIds } from "@/lib/student-care/paginate";
import { lireEcole, limiteeASesEleves, type Ecole } from "@/lib/ecole";

type Admin = ReturnType<typeof createAdminClient>;
export type FormatriceEcole = { id: string; nom: string | null; ecole: Ecole };

/**
 * Les comptes formatrice qui portent une école. Peu nombreux : on lit les formatrices (quelques dizaines),
 * puis leur app_metadata (écrit seulement avec la clé service). Gardé 5 minutes.
 */
async function chargerFormatricesEcoles(): Promise<FormatriceEcole[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("users").select("id, nom").or("roles.cs.{formateur},role.eq.formateur").limit(1000);
  if (error) throw new Error(`Formatrices illisibles : ${error.message}`);
  const lignes = (data ?? []) as { id: string; nom: string | null }[];
  const trouvees: FormatriceEcole[] = [];
  for (let i = 0; i < lignes.length; i += 10) {
    // eslint-disable-next-line no-await-in-loop
    const lus = await Promise.all(lignes.slice(i, i + 10).map(async (l) => {
      const { data: u } = await admin.auth.admin.getUserById(l.id);
      const ecole = lireEcole(u?.user?.app_metadata);
      return ecole ? { id: l.id, nom: l.nom, ecole } : null;
    }));
    for (const f of lus) if (f) trouvees.push(f);
  }
  return trouvees;
}

export const formatricesEcoles = unstable_cache(chargerFormatricesEcoles, ["formatrices-ecoles-v1"], { revalidate: 300, tags: ["ecoles"] });

/** Les comptes des écoles ; en cas de panne, aucun (le catalogue d'Arazzo ne doit jamais tomber pour ça). */
export async function idsFormatricesEcoles(): Promise<Set<string>> {
  try {
    return new Set((await formatricesEcoles()).map((f) => f.id));
  } catch {
    return new Set();
  }
}

export async function ecoleParSlug(slug: string): Promise<FormatriceEcole | null> {
  return (await formatricesEcoles()).find((f) => f.ecole.slug === slug) ?? null;
}

/** Les cours d'une formatrice. */
export async function coursDeFormatrice(admin: Admin, formateurId: string): Promise<Set<string>> {
  const { data, error } = await admin.from("courses").select("id").eq("formateur_id", formateurId);
  if (error) throw new Error(`Cours illisibles : ${error.message}`);
  return new Set((data ?? []).map((c: { id: string }) => c.id));
}

/** Les élèves d'une formatrice : inscrites à l'un de ses cours (toutes, même au-delà de 1 000 inscriptions). */
export async function elevesDeFormatrice(admin: Admin, formateurId: string): Promise<Set<string>> {
  const cours = [...(await coursDeFormatrice(admin, formateurId))];
  if (!cours.length) return new Set();
  const lignes = await lireParIds<{ user_id: string }>(cours, (lot, de, a) => admin
    .from("enrollments").select("user_id").in("course_id", lot).order("id").range(de, a));
  return new Set(lignes.map((l) => l.user_id).filter(Boolean));
}

export type Portee = {
  userId: string;
  estAdmin: boolean;
  ecole: Ecole | null;
  /** null = voit toutes les élèves (équipe Arazzo) ; sinon, seulement celles-ci (école). */
  eleves: Set<string> | null;
  /** null = tous les cours ; sinon, seulement les siens (école). */
  cours: Set<string> | null;
};

/** La portée de la personne connectée dans l'espace formatrice (null = pas formatrice). */
export async function porteeFormatrice(): Promise<Portee | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profil } = await supabase.from("users").select("role, roles").eq("id", user.id).maybeSingle();
  if (!isFormateur(profil)) return null;
  const estAdmin = isAdmin(profil);
  const ecole = lireEcole(user.app_metadata);
  if (!limiteeASesEleves({ estAdmin, ecole })) return { userId: user.id, estAdmin, ecole, eleves: null, cours: null };
  const admin = createAdminClient();
  const [cours, eleves] = await Promise.all([coursDeFormatrice(admin, user.id), elevesDeFormatrice(admin, user.id)]);
  return { userId: user.id, estAdmin, ecole, eleves, cours };
}
