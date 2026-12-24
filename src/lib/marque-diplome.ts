// 🎓 24/12 — Le nom et les couleurs d'un diplôme : ceux d'Arazzo, ou ceux de l'école à qui est le cours.
import type { Ecole } from "@/lib/ecole";
import { couleursEcole } from "@/lib/identite-ecole";

type Rvb = [number, number, number];
export type MarqueDiplome = {
  nom: string; titre: string; pied: string; prefixe: string; principale: Rvb; seconde: Rvb;
  nomMail: string; couleurMail: string; fondMail: string;
};

const ARAZZO: MarqueDiplome = {
  nom: "✂ ARAZZO", titre: "DIPLÔME DE COUTURE", pied: "arazzo.formation", prefixe: "ARZ", principale: [75, 59, 199], seconde: [224, 120, 64],
  nomMail: "✂ ARAZZO", couleurMail: "#4B3BC7", fondMail: "linear-gradient(135deg,#4B3BC7,#2B2180)",
};

const enHtml = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const enRvb = (v: string | undefined, sinon: Rvb): Rvb => {
  const n = String(v ?? "").split(" ").map(Number);
  return n.length === 3 && n.every((x) => Number.isInteger(x) && x >= 0 && x <= 255) ? [n[0], n[1], n[2]] : sinon;
};

export function marqueDiplome(ecole: Ecole | null): MarqueDiplome {
  if (!ecole) return ARAZZO;
  const c = couleursEcole(ecole) as Record<string, string | undefined>;
  const principale = enRvb(c["--c-orange-600"], [60, 60, 60]);
  const seconde = enRvb(c["--c-violet-500"], [120, 120, 120]);
  // La police du PDF n'a que les lettres latines : un nom en arabe y serait illisible, on prend l'adresse de l'école.
  const latin = /^[\u0020-\u00ff]+$/.test(ecole.nom) ? ecole.nom : ecole.slug.replace(/-/g, " ").toUpperCase();
  const rgb = `rgb(${principale.join(",")})`;
  return {
    nom: latin, titre: "DIPLÔME", pied: `formation-arazzo.store/ecole/${ecole.slug}`,
    prefixe: ecole.slug.replace(/[^a-z0-9]/g, "").slice(0, 3).toUpperCase() || "ECO",
    principale, seconde, nomMail: enHtml(ecole.nom), couleurMail: rgb, fondMail: rgb,
  };
}
