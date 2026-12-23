// Types & helpers communauté SANS dépendance serveur — importables côté client.
// (Le chargement des données vit dans community.ts, qui importe du code server-only.)

export type SourceType = "admin" | "course_teaser" | "practical" | "patron_demo" | "facebook" | "student_reel" | "student_result";

/** Vrai si l'URL pointe vers une vidéo Facebook (facebook.com / fb.watch). */
export function isFacebookVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const h = new URL(url).hostname.toLowerCase();
    return /(^|\.)facebook\.com$/.test(h) || h === "fb.watch" || h.endsWith(".fb.watch");
  } catch {
    return false;
  }
}

/** Construit la source du lecteur Facebook intégré (aucun téléchargement : la vidéo reste chez Facebook). */
export function facebookEmbedSrc(url: string | null | undefined): string {
  const href = encodeURIComponent(url ?? "");
  return `https://www.facebook.com/plugins/video.php?href=${href}&show_text=false&autoplay=false&allowfullscreen=true`;
}

export interface CommunityItem {
  id: string;            // community_media.id
  postId: string;
  sourceType: SourceType;
  mediaKind: "video" | "image";
  videoHls: string | null;   // si vidéo hébergée Bunny
  mediaUrl: string | null;   // si fichier déjà téléversé réutilisé
  thumbnail: string | null;
  caption: string | null;
  createdAt: string;
  author: { id: string; nom: string; avatar_url: string | null; role: string; /** Compte sans formation : pastille « Visiteuse ». */ visiteuse?: boolean };
  likeCount: number;
  liked: boolean;
  commentCount: number;
  cta: { label: string; href: string } | null;
  // Musique de fond optionnelle (bibliothèque interne, servie depuis /feed-music/…).
  music: { url: string; title: string | null } | null;
  /** La vidéo a SON propre son (parole, musique) : pas de musique automatique (migration 107 ; null = non mesuré). */
  sonPropre?: boolean | null;
  /** Participation au défi de la semaine : son titre (migration 103). */
  defi?: string | null;
  /** « J'aimerais apprendre ce modèle » déjà touché par la personne connectée (migration 103). */
  envie?: boolean;
  /** 🎬 23/12 — Le libellé affiché à la place de celui de la source (fil d'une école : son nom, jamais « Arazzo »). */
  etiquette?: string;
}

/** 🎬 23/12 — La marque d'un fil qui n'est pas La Cour (le fil d'une école partenaire). */
export interface MarqueFil {
  /** Le nom affiché en haut du fil et dans les invitations. */
  nom: string;
  /** Où mène le nom (la page de l'école). */
  lien: string;
  /** L'adresse du fil (partage, retour après connexion). */
  fil: string;
}

const SOURCE_LABEL: Record<SourceType, string> = {
  admin: "Arazzo",
  course_teaser: "Formation",
  practical: "Travail d'élève",
  patron_demo: "Patron",
  facebook: "Facebook",
  student_reel: "Reel élève",
  student_result: "Résultat 🎉",
};

export function sourceLabel(s: SourceType): string {
  return SOURCE_LABEL[s] ?? "La Cour";
}
