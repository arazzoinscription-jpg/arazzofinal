// 🎬 23/12 — « Le fil de chaque école » : une école partenaire publie ses Reels et ses Stories dans SON fil
// (/ecole/<nom>/fil), jamais dans La Cour d'Arazzo. Décision de l'utilisatrice : « ce qui est à l'école reste à
// l'école », sans changement de base de données.
//
// Une publication est À UNE ÉCOLE quand :
//   - son autrice est le compte de l'école (Reel ou Story publié depuis l'OS avec « Mon feed ») ;
//   - OU son cours est un cours de l'école (travail pratique d'une élève, partagé par le cron de nuit).
// Tout le reste est à Arazzo (La Cour), comme avant.
//
// Module PUR (aucun import serveur) : testé dans fil-ecole.test.ts.

/** Les repères des écoles : leurs comptes, et à qui appartient chaque cours d'école. */
export type ReperesEcoles = {
  /** Identifiants des comptes des écoles (formatrices portant une fiche école). */
  comptes: ReadonlySet<string>;
  /** course_id → compte de l'école qui le donne (seulement les cours des écoles). */
  cours: ReadonlyMap<string, string>;
};

export const AUCUNE_ECOLE: ReperesEcoles = { comptes: new Set(), cours: new Map() };

/** Ce qu'il faut savoir d'une publication pour la ranger. */
export type PublicationRangee = { auteurId?: string | null; coursId?: string | null };

/** Le compte de l'école à qui appartient cette publication (null = Arazzo). */
export function ecoleDePublication(p: PublicationRangee, r: ReperesEcoles): string | null {
  if (p.auteurId && r.comptes.has(p.auteurId)) return p.auteurId;
  if (p.coursId) return r.cours.get(p.coursId) ?? null;
  return null;
}

/** Vrai quand la publication va dans La Cour d'Arazzo (elle n'est à aucune école). */
export function vaDansLaCour(p: PublicationRangee, r: ReperesEcoles): boolean {
  return ecoleDePublication(p, r) === null;
}

/** Vrai quand la publication va dans le fil de CETTE école (son compte). */
export function vaDansLeFilDe(p: PublicationRangee, compteEcole: string, r: ReperesEcoles): boolean {
  return ecoleDePublication(p, r) === compteEcole;
}

/** La Cour : seulement ce qui n'est à aucune école. */
export function pourLaCour<T>(liste: readonly T[], lire: (x: T) => PublicationRangee, r: ReperesEcoles): T[] {
  if (r.comptes.size === 0 && r.cours.size === 0) return [...liste];
  return liste.filter((x) => vaDansLaCour(lire(x), r));
}

/** Les Stories de La Cour : jamais celles d'un compte d'école (elles vont dans le fil de l'école). */
export function storiesPourLaCour<T extends { userId: string }>(stories: readonly T[], r: ReperesEcoles): T[] {
  if (r.comptes.size === 0) return [...stories];
  return stories.filter((s) => !r.comptes.has(s.userId));
}

/** Le fil d'une école : du plus récent au plus ancien, sans doublon, `max` au plus. */
export function trierFil<T extends { id: string; createdAt: string }>(liste: readonly T[], max = 60): T[] {
  const vus = new Set<string>();
  const uniques: T[] = [];
  for (const x of liste) {
    if (vus.has(x.id)) continue;
    vus.add(x.id);
    uniques.push(x);
  }
  return uniques.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, Math.max(0, max));
}

/** Les écoles d'une élève : celles dont elle suit au moins un cours (sans doublon, dans l'ordre des inscriptions). */
export function ecolesDeLEleve(coursSuivis: readonly string[], r: ReperesEcoles): string[] {
  const vus = new Set<string>();
  for (const c of coursSuivis) {
    const ecole = r.cours.get(c);
    if (ecole && !vus.has(ecole)) vus.add(ecole);
  }
  return [...vus];
}

export function cheminFilEcole(slug: string): string {
  return `/ecole/${slug}/fil`;
}
