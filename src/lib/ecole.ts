// 🎓 22/12 — « École avec tableau de bord » : une école partenaire (cliente de l'OS Arazzo) reçoit UN compte
// formatrice sur cette plateforme. Ses cours, ses élèves et son tableau de bord vivent ici ; les élèves paient
// Arazzo, qui garde sa commission (lib/commissions.ts) et reverse le reste à l'école (décision du 22/12).
//
// La marque « école » est rangée dans app_metadata.ecole du compte (Supabase Auth) : seule la clé service peut
// l'écrire (l'OS, ou un admin) — une élève ou une formatrice ne peut pas se donner une école elle-même.
//
// Règle d'accès : l'équipe Arazzo (admin, ou formatrice SANS école) garde exactement ce qu'elle voit aujourd'hui ;
// une formatrice D'UNE ÉCOLE ne voit que les élèves inscrites à SES cours.
//
// Module PUR (aucun import serveur) : testé dans ecole.test.ts.

export type PolicesEcole = {
  titre: string | null;
  texte: string | null;
  arabe: string | null;
  /** Le titre est une écriture « à la main » (Great Vibes…) : belle en grand, illisible en petit. */
  manuscrite: boolean;
};

export type Ecole = {
  slug: string;
  nom: string;
  logo_url: string | null;
  /** Sa couleur principale (boutons, menu). */
  couleur: string | null;
  /** 🎨 24/12 — le reste de son identité (kit de l'OS) : 2e couleur, fond, encre des titres, polices. */
  couleur2: string | null;
  fond: string | null;
  encre: string | null;
  polices: PolicesEcole | null;
  /** L'adresse du site de l'école créé avec l'OS (vitrine), s'il existe. */
  site: string | null;
};

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/;
const COULEUR = /^#[0-9a-fA-F]{6}$/;
/** Adresses réservées : elles ne peuvent pas devenir le nom d'une page d'école. */
const RESERVES = new Set(["arazzo", "admin", "formateur", "formatrice", "dashboard", "api", "ecole", "ecoles", "nouveau", "nouvelle"]);

/** « École Nour d'Oran » → « ecole-nour-d-oran » (48 caractères au plus). */
export function slugEcole(texte: string): string {
  return String(texte ?? "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
}

export function slugValide(slug: string): boolean {
  return SLUG.test(slug) && !RESERVES.has(slug);
}

function adresseSure(v: unknown): string | null {
  if (typeof v !== "string" || v.length > 500) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const POLICE = /^[A-Za-z0-9][A-Za-z0-9 ]{1,39}$/;
const couleurSure = (v: unknown): string | null => (typeof v === "string" && COULEUR.test(v) ? v : null);
const policeSure = (v: unknown): string | null => (typeof v === "string" && POLICE.test(v) ? v : null);

function lirePolices(v: unknown): PolicesEcole | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Record<string, unknown>;
  const lues = { titre: policeSure(p.titre), texte: policeSure(p.texte), arabe: policeSure(p.arabe) };
  return lues.titre || lues.texte || lues.arabe ? { ...lues, manuscrite: p.manuscrite === true } : null;
}

/** L'école d'un compte, lue dans son app_metadata (null = pas une école : équipe Arazzo, élève…). */
export function lireEcole(appMetadata: unknown): Ecole | null {
  const brut = (appMetadata as { ecole?: unknown } | null | undefined)?.ecole;
  if (!brut || typeof brut !== "object") return null;
  const e = brut as Record<string, unknown>;
  const slug = typeof e.slug === "string" ? e.slug : "";
  const nom = typeof e.nom === "string" ? e.nom.trim() : "";
  if (!slugValide(slug) || !nom || nom.length > 80) return null;
  return {
    slug,
    nom,
    logo_url: adresseSure(e.logo_url),
    couleur: couleurSure(e.couleur),
    couleur2: couleurSure(e.couleur2),
    fond: couleurSure(e.fond),
    encre: couleurSure(e.encre),
    polices: lirePolices(e.polices),
    site: adresseSure(e.site),
  };
}

/** Vrai quand la personne ne doit voir QUE ses élèves : une formatrice d'école (jamais un admin). */
export function limiteeASesEleves(p: { estAdmin: boolean; ecole: Ecole | null }): boolean {
  return !p.estAdmin && p.ecole !== null;
}

/** Une élève est-elle visible ? `eleves` null = tout voir (équipe Arazzo). */
export function voitCetteEleve(eleves: ReadonlySet<string> | null, userId: string | null | undefined): boolean {
  if (eleves === null) return true;
  return Boolean(userId) && eleves.has(userId as string);
}

/** Les cours d'Arazzo seulement : ceux des écoles ont leur propre page (/ecole/<nom>), pas le catalogue d'Arazzo. */
export function sansCoursDesEcoles<T extends { formateur_id?: string | null }>(cours: readonly T[], formatricesEcoles: ReadonlySet<string>): T[] {
  if (formatricesEcoles.size === 0) return [...cours];
  return cours.filter((c) => !c.formateur_id || !formatricesEcoles.has(c.formateur_id));
}

/** Cours d'une école que la personne a le droit de toucher (null = tous, pour l'équipe Arazzo). */
export function coursAutorises(demandes: readonly string[], siens: ReadonlySet<string> | null): string[] {
  const uniques = [...new Set(demandes.filter(Boolean))];
  return siens === null ? uniques : uniques.filter((id) => siens.has(id));
}

export function cheminPageEcole(slug: string): string {
  return `/ecole/${slug}`;
}

/** « d’Atelier Nour », « de Zorra ». */
export function deNom(nom: string): string {
  const n = nom.trim();
  return /^[aeiouyàâäéèêëîïôöùûü]/i.test(n) ? `d’${n}` : `de ${n}`;
}

/** 🔑 24/12 — La connexion de l'école : son logo, ses couleurs, un e-mail et un mot de passe. Rien d'autre. */
export function cheminConnexionEcole(slug: string): string {
  return `/ecole/${slug}/connexion`;
}
