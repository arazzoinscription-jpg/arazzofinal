import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cheminConnexionEcole, deNom, lireEcole, type Ecole } from "./ecole";
import { contraste, couleursEcole, cssEcole, lienPolices, policesEcole } from "./identite-ecole";
import { masquerIdentifiant } from "./identifiant-masque";
import { marqueDiplome } from "./marque-diplome";
import { sectionsPro } from "../components/pro/pro-data";

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fiche = (plus: Record<string, unknown> = {}): Ecole => lireEcole({
  ecole: {
    slug: "atelier-nour", nom: "Atelier Nour", couleur: "#a94e2c", couleur2: "#5f7246", fond: "#f8f1e7", encre: "#3a2a20",
    polices: { titre: "Great Vibes", texte: "Nunito", arabe: "Amiri", manuscrite: true }, ...plus,
  },
}) as Ecole;
const rvb = (v: string) => v.split(" ").map(Number) as unknown as readonly [number, number, number];
const BLANC = [255, 255, 255] as const;

test("l'identité d'une école : ses couleurs partout, un texte toujours lisible", () => {
  for (const couleur of ["#a94e2c", "#ffd54f", "#ffffff", "#000000", "#d9a55b", "#5010e0"]) {
    const v = couleursEcole(fiche({ couleur, couleur2: couleur }));
    assert.ok(contraste(rvb(v["--c-orange-500"]), BLANC) >= 4.5, `texte blanc sur le bouton ${couleur}`);
    assert.ok(contraste(rvb(v["--c-orange-800"]), BLANC) >= 7, `texte blanc sur le menu ${couleur}`);
    assert.ok(contraste(rvb(v["--c-violet-950"]), rvb(v["--c-cream-100"])) >= 7, `titres ${couleur}`);
    for (const x of Object.values(v)) assert.match(x, /^\d{1,3} \d{1,3} \d{1,3}$/);
  }
  // Une couleur déjà lisible n'est pas touchée : c'est exactement la sienne.
  assert.equal(couleursEcole(fiche())["--c-orange-500"], "169 78 44");
  assert.equal(couleursEcole(fiche())["--c-cream-100"], "248 241 231");
  // Un fond foncé rendrait la page illisible : blanc cassé.
  assert.equal(couleursEcole(fiche({ fond: "#1a1030" }))["--c-cream-100"], "250 249 247");
});

test("les mêmes noms de couleurs que le site : rien n'est oublié ni inventé", () => {
  const css = lire("../app/globals.css");
  const noms = [...css.matchAll(/^ {2}(--c-[a-z]+-\d+):/gm)].map((m) => m[1]).sort();
  assert.deepEqual(Object.keys(couleursEcole(fiche())).sort(), noms);
  const tailwind = lire("../../tailwind.config.ts");
  for (const n of noms) assert.ok(tailwind.includes(`var(${n})`), n);
});

test("les autres noms de couleurs (dégradés, défilement, boutons) suivent aussi ; Arazzo garde les siens", () => {
  const css = cssEcole(fiche());
  assert.match(css, /--orange:rgb\(169 78 44\)/);
  assert.match(css, /--primary:16 59% 42%/);
  const arazzo = lire("../app/globals.css");
  for (const n of [...css.matchAll(/(--(?!c-|font-)[a-z-]+):/g)].map((m) => m[1])) assert.ok(arazzo.includes(`  ${n}: `), n);
  assert.match(arazzo, /--violet: #4b3bc7;/); assert.match(arazzo, /--orange: #e07840;/); assert.match(arazzo, /--cream: #f5f0eb;/);
});

test("sans couleur ni police : le site garde les siennes", () => {
  const nue = lireEcole({ ecole: { slug: "nue", nom: "Nue" } }) as Ecole;
  assert.equal(cssEcole(nue), "");
  assert.equal(lienPolices(nue), null);
});

test("les polices : l'écriture à la main reste pour le nom de l'école", () => {
  const p = policesEcole(fiche());
  assert.equal(p["--font-ecole"], "'Great Vibes', 'Amiri', cursive");
  assert.equal(p["--font-playfair"], "'Nunito', 'Amiri', sans-serif");
  assert.equal(lienPolices(fiche()), "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Nunito:wght@400;700&family=Amiri:wght@400;700&display=swap");
  const droite = policesEcole(fiche({ polices: { titre: "Lora", texte: "Inter" } }));
  assert.equal(droite["--font-playfair"], "'Lora', sans-serif");
});

test("rien de dangereux n'entre dans la feuille de style", () => {
  const e = fiche({ couleur: "red;}body{display:none", couleur2: "#zzz", polices: { titre: "X'; } body { color: red", texte: "<style>", arabe: "a".repeat(80) } });
  assert.equal(e.couleur, null); assert.equal(e.couleur2, null); assert.equal(e.polices, null);
  assert.equal(cssEcole(e), "");
});

test("la connexion de l'école : son adresse, un compte jamais montré en entier", () => {
  assert.equal(cheminConnexionEcole("zorra"), "/ecole/zorra/connexion");
  assert.deepEqual([deNom("Atelier Nour"), deNom("École Sara"), deNom("Zorra")], ["d’Atelier Nour", "d’École Sara", "de Zorra"]);
  assert.equal(masquerIdentifiant("sarah@exemple.com"), "sar…@exemple.com");
  assert.equal(masquerIdentifiant("0555123456@tel.formation-arazzo.store"), "0555…56");
  assert.equal(masquerIdentifiant(null), "votre compte");
});

test("la connexion d'une école ne propose jamais de continuer avec le compte d'une autre école", () => {
  const page = lire("../app/ecole/[slug]/connexion/page.tsx");
  // Son propre compte : directement son espace. Une autre école : le message, sans l'adresse de l'autre.
  assert.match(page, /if \(sienne\?\.slug === params\.slug\) redirect\("\/formateur"\);/);
  assert.match(page, /autreEcole=\{Boolean\(sienne\)\}/);
  assert.match(page, /dejaConnectee=\{user && !sienne \? masquerIdentifiant\(user\.email\) : null\}/);
  const form = lire("../app/(auth)/login/login-form.tsx");
  assert.match(form, /dejaConnectee && !autreEcole && \(/);
  assert.equal(form.match(/autre: \(n: string\) => /g)?.length, 3, "français, arabe, anglais");
});

test("une école n'a pas d'espace élève : ni lien, ni page, et la déconnexion la ramène chez elle", () => {
  const dash = lire("../app/dashboard/layout.tsx");
  assert.ok(dash.indexOf("SuspendedScreen status") < dash.indexOf('redirect("/formateur")'), "un compte bloqué voit d'abord son écran");
  assert.match(dash, /limiteeASesEleves\(\{ estAdmin: isAdmin\(qui\), ecole \}\)\) redirect\("\/formateur"\)/);
  for (const f of ["../components/pro/pro-sidebar.tsx", "../components/pro/pro-nav-full.tsx"]) {
    assert.match(lire(f), /href=\{ecole \? "\/formateur\/compte" : "\/dashboard"\}/, f);
  }
  const page = lire("../app/ecole/[slug]/page.tsx");
  assert.doesNotMatch(page, /espace élève|Navbar|\/register/);
  assert.match(page, /cheminConnexionEcole\(ecole\.slug\)/);
  assert.match(lire("../app/api/auth/signout/route.ts"), /cheminConnexionEcole/);
});

test("le menu d'une école : rien d'Arazzo (La Cour, Actualités, Studio) ; celui d'Arazzo ne change pas", () => {
  const liens = (ecole: boolean) => sectionsPro("formateur", ecole).flatMap((x) => [x.home, ...x.items.map((i) => i.href)]);
  const noms = JSON.stringify(sectionsPro("formateur", true).map((x) => [x.label, x.items.map((i) => i.label)]));
  assert.doesNotMatch(noms, /La Cour|الساحة|Courtyard|Actualités/);
  assert.ok(!liens(true).includes("/studio") && !liens(true).includes("/formateur/boutique") && !liens(true).includes("/formateur/actualites"));
  for (const h of ["/formateur/cours", "/formateur/etudiants", "/formateur/communaute", "/formateur/gains"]) assert.ok(liens(true).includes(h), h);
  assert.ok(liens(false).includes("/studio") && liens(false).includes("/formateur/actualites"));
  assert.equal(sectionsPro("admin", true), sectionsPro("admin"));
});

test("le diplôme d'une école : son nom, ses couleurs, pas « couture » ; celui d'Arazzo reste le même", () => {
  const m = marqueDiplome(fiche());
  assert.equal(m.nom, "Atelier Nour"); assert.equal(m.titre, "DIPLÔME"); assert.equal(m.prefixe, "ATE");
  assert.doesNotMatch(JSON.stringify(m).replace("formation-arazzo.store", ""), /ARAZZO|COUTURE/i);
  assert.equal(marqueDiplome({ ...fiche(), nom: "مدرسة نور" }).nom, "ATELIER NOUR");
  assert.equal(marqueDiplome({ ...fiche(), nom: "A <b> & co" }).nomMail, "A &#60;b&#62; &#38; co");
  const a = marqueDiplome(null);
  assert.deepEqual([a.nom, a.titre, a.prefixe, a.principale, a.seconde], ["✂ ARAZZO", "DIPLÔME DE COUTURE", "ARZ", [75, 59, 199], [224, 120, 64]]);
});
