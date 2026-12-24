// 🎨 24/12 — L'identité visuelle d'une école (couleurs et polices de son kit, réglées dans l'OS) habille SA page, SA
// connexion et SON espace formatrice, à la place des couleurs d'Arazzo.
//
// Tout le site est écrit avec les couleurs « violet », « orange » et « cream » de Tailwind : elles sont devenues des
// variables CSS (tailwind.config.ts + globals.css, valeurs d'Arazzo par défaut). Ici on calcule celles de l'école :
//   orange     sa couleur principale (boutons, liens, menu) ;
//   violet     sa 2e couleur (icônes, étiquettes) — sinon la principale ;
//   violet-950 son encre (les titres) ;
//   cream      son fond.
// Un texte blanc doit rester lisible sur un bouton : une couleur trop claire est foncée juste ce qu'il faut.
//
// Module PUR (aucun import serveur) : testé dans identite-ecole.test.ts.
import type { Ecole } from "./ecole";

type Rvb = readonly [number, number, number];
const BLANC: Rvb = [255, 255, 255];
const NOIR: Rvb = [0, 0, 0];

const rvb = (hex: string): Rvb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rvb;
/** `part` de a, le reste de b. */
const mele = (a: Rvb, b: Rvb, part: number): Rvb => a.map((v, i) => Math.round(v * part + b[i] * (1 - part))) as unknown as Rvb;

function luminance(c: Rvb): number {
  const [r, v, b] = c.map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}
/** Le contraste WCAG entre deux couleurs (1 = illisible, 21 = noir sur blanc). */
export function contraste(a: Rvb, b: Rvb): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Fonce une couleur jusqu'à ce qu'elle se lise sur `contre`. */
function lisible(c: Rvb, contre: Rvb, minimum: number): Rvb {
  let x = c;
  for (let i = 0; i < 60 && contraste(x, contre) < minimum; i += 1) x = mele(x, NOIR, 0.95);
  return x;
}

/** Du plus clair au plus foncé, autour de la couleur de base (500). */
function gamme(base: Rvb): Record<number, Rvb> {
  return {
    50: mele(base, BLANC, 0.08), 100: mele(base, BLANC, 0.17), 200: mele(base, BLANC, 0.34), 300: mele(base, BLANC, 0.58), 400: mele(base, BLANC, 0.82),
    500: base, 600: mele(base, NOIR, 0.87), 700: mele(base, NOIR, 0.7), 800: mele(base, NOIR, 0.5), 900: mele(base, NOIR, 0.34),
  };
}

/** Les variables CSS de l'école ({} si elle n'a pas choisi de couleur : le site garde les siennes). */
export function couleursEcole(ecole: Ecole): Record<string, string> {
  if (!ecole.couleur) return {};
  const principale = lisible(rvb(ecole.couleur), BLANC, 4.5);
  const seconde = ecole.couleur2 ? lisible(rvb(ecole.couleur2), BLANC, 4.5) : principale;
  // Un fond foncé rendrait les textes gris illisibles : on garde alors un blanc cassé neutre.
  const fond = ecole.fond && luminance(rvb(ecole.fond)) > 0.75 ? rvb(ecole.fond) : ([250, 249, 247] as const);
  const encre = lisible(ecole.encre ? rvb(ecole.encre) : mele(principale, NOIR, 0.3), fond, 9);
  const v: Record<string, string> = {};
  const poser = (nom: string, c: Rvb) => { v[`--c-${nom}`] = c.join(" "); };
  for (const [n, c] of Object.entries(gamme(principale))) poser(`orange-${n}`, c);
  for (const [n, c] of Object.entries(gamme(seconde))) poser(`violet-${n}`, c);
  poser("violet-950", encre);
  poser("cream-50", mele(fond, BLANC, 0.45));
  poser("cream-100", fond);
  poser("cream-200", mele(fond, encre, 0.92));
  poser("cream-300", mele(fond, encre, 0.82));
  return v;
}

const cite = (police: string) => `'${police}'`;

/** Les polices : un titre « écrit à la main » reste pour le nom de l'école ; en petit, il serait illisible. */
export function policesEcole(ecole: Ecole): Record<string, string> {
  const p = ecole.polices;
  if (!p || (!p.titre && !p.texte && !p.arabe)) return {};
  const arabe = p.arabe ? [cite(p.arabe)] : [];
  const suite = (noms: (string | null)[], generique: string) => [...noms.filter((n): n is string => Boolean(n)).map(cite), ...arabe, generique].join(", ");
  const v: Record<string, string> = {};
  if (p.texte || p.arabe) v["--font-dm"] = suite([p.texte], "sans-serif");
  if (p.titre) v["--font-ecole"] = suite([p.titre], p.manuscrite ? "cursive" : "serif");
  const petitsTitres = p.titre && !p.manuscrite ? p.titre : p.texte;
  if (petitsTitres) v["--font-playfair"] = suite([petitsTitres], "sans-serif");
  return v;
}

/** « 169 78 44 » → « 16 59% 42% » (l'écriture des boutons shadcn : --primary, --secondary). */
function enHsl(triplet: string): string {
  const [r, v, b] = triplet.split(" ").map((x) => Number(x) / 255);
  const [max, min] = [Math.max(r, v, b), Math.min(r, v, b)];
  const [l, d] = [(max + min) / 2, max - min];
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const t = d === 0 ? 0 : max === r ? ((v - b) / d + 6) % 6 : max === v ? (b - r) / d + 2 : (r - v) / d + 4;
  return `${Math.round(t * 60)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/** Les quelques autres noms de couleurs du site (dégradés, barre de défilement, boutons shadcn). */
function autresNoms(c: Record<string, string>): Record<string, string> {
  if (!c["--c-orange-500"]) return {};
  const de = (nom: string) => `rgb(${c[`--c-${nom}`]})`;
  return {
    "--violet": de("violet-500"), "--violet-clair": de("violet-400"), "--rose-vif": de("orange-400"), "--orange": de("orange-500"),
    "--violet-msg": de("orange-500"), "--violet-msg-fonce": de("orange-600"),
    "--cream": de("cream-100"), "--blush": de("orange-200"), "--rose": de("orange-100"), "--gold": de("violet-300"),
    "--primary": enHsl(c["--c-orange-500"]), "--ring": enHsl(c["--c-orange-500"]), "--secondary": enHsl(c["--c-violet-500"]),
  };
}

/** La feuille de style de l'école (aucun texte libre : des nombres calculés et des noms de police contrôlés). */
export function cssEcole(ecole: Ecole): string {
  const couleurs = couleursEcole(ecole);
  const lignes = Object.entries({ ...couleurs, ...autresNoms(couleurs), ...policesEcole(ecole) }).map(([k, x]) => `${k}:${x}`);
  return lignes.length ? `html:root{${lignes.join(";")}}` : "";
}

/** La feuille Google Fonts des polices de l'école (null : rien à charger). */
export function lienPolices(ecole: Ecole): string | null {
  const p = ecole.polices;
  if (!p) return null;
  const familles = [...new Set([p.titre, p.texte, p.arabe].filter((n): n is string => Boolean(n)))];
  if (!familles.length) return null;
  // Une police « à la main » n'a qu'une graisse : demander 700 ferait échouer toute la feuille.
  const morceaux = familles.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}${f === p.titre && p.manuscrite ? "" : ":wght@400;700"}`);
  return `https://fonts.googleapis.com/css2?${morceaux.join("&")}&display=swap`;
}
