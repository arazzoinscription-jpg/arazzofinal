import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cheminPageEcole, coursAutorises, limiteeASesEleves, lireEcole, sansCoursDesEcoles, slugEcole, slugValide, voitCetteEleve,
} from "./ecole";

const A = "aaaaaaaa-0000-4000-8000-000000000001";
const B = "aaaaaaaa-0000-4000-8000-000000000002";

test("le nom de la page d'une école : sans accents ni espaces, 48 caractères au plus", () => {
  assert.equal(slugEcole("École Nour d'Oran"), "ecole-nour-d-oran");
  assert.equal(slugEcole("  Atelier   ZORRA  "), "atelier-zorra");
  assert.equal(slugEcole("Couture & Mode — Sétif !"), "couture-mode-setif");
  assert.equal(slugEcole("x".repeat(80)).length, 48);
  assert.equal(slugEcole("a-".repeat(30)).endsWith("-"), false);
  assert.equal(slugValide("ecole-nour"), true);
  for (const mauvais of ["", "-nour", "nour-", "Nour", "nour oran", "admin", "arazzo", "formateur"]) assert.equal(slugValide(mauvais), false, mauvais);
});

test("l'école d'un compte : seulement si app_metadata.ecole est complet et sûr", () => {
  assert.equal(lireEcole(null), null);
  assert.equal(lireEcole({}), null);
  assert.equal(lireEcole({ ecole: "nour" }), null);
  assert.equal(lireEcole({ ecole: { slug: "nour" } }), null, "sans nom");
  assert.equal(lireEcole({ ecole: { slug: "Nour Oran", nom: "Nour" } }), null, "mauvais nom de page");
  assert.equal(lireEcole({ ecole: { slug: "admin", nom: "Admin" } }), null, "nom réservé");
  assert.deepEqual(lireEcole({ ecole: { slug: "nour", nom: "  École Nour ", logo_url: "https://cdn.exemple.test/logo.png", couleur: "#7A3E9D", site: "https://nour.exemple.test/" } }), {
    slug: "nour", nom: "École Nour", logo_url: "https://cdn.exemple.test/logo.png", couleur: "#7A3E9D", couleur2: null, fond: null, encre: null, polices: null, site: "https://nour.exemple.test/",
  });
  // Un logo en http, un script ou une couleur bizarre ne passent pas.
  const e = lireEcole({ ecole: { slug: "nour", nom: "Nour", logo_url: "javascript:alert(1)", couleur: "red", site: "http://nour.test" } });
  assert.deepEqual(e, { slug: "nour", nom: "Nour", logo_url: null, couleur: null, couleur2: null, fond: null, encre: null, polices: null, site: null });
});

test("qui voit quoi : l'équipe Arazzo voit tout, une école ne voit que ses élèves", () => {
  const ecole = lireEcole({ ecole: { slug: "nour", nom: "Nour" } });
  assert.equal(limiteeASesEleves({ estAdmin: false, ecole }), true);
  assert.equal(limiteeASesEleves({ estAdmin: false, ecole: null }), false, "formatrice de l'équipe Arazzo : rien ne change");
  assert.equal(limiteeASesEleves({ estAdmin: true, ecole }), false, "un admin voit toujours tout");
  assert.equal(voitCetteEleve(null, A), true);
  assert.equal(voitCetteEleve(new Set([A]), A), true);
  assert.equal(voitCetteEleve(new Set([A]), B), false);
  assert.equal(voitCetteEleve(new Set([A]), null), false);
  assert.equal(voitCetteEleve(new Set(), A), false, "une école sans élève ne voit personne");
});

test("le catalogue d'Arazzo ne montre pas les cours des écoles (les cours sans formatrice restent)", () => {
  const cours = [
    { id: "1", formateur_id: A }, { id: "2", formateur_id: B }, { id: "3", formateur_id: null }, { id: "4" },
  ];
  assert.deepEqual(sansCoursDesEcoles(cours, new Set([B])).map((c) => c.id), ["1", "3", "4"]);
  assert.deepEqual(sansCoursDesEcoles(cours, new Set()).map((c) => c.id), ["1", "2", "3", "4"]);
});

test("une école ne touche qu'à ses propres cours", () => {
  assert.deepEqual(coursAutorises(["c1", "c2", "c1", ""], null), ["c1", "c2"]);
  assert.deepEqual(coursAutorises(["c1", "c2"], new Set(["c2"])), ["c2"]);
  assert.deepEqual(coursAutorises(["c1"], new Set()), []);
  assert.equal(cheminPageEcole("nour"), "/ecole/nour");
});
