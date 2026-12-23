import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AUCUNE_ECOLE, cheminFilEcole, ecoleDePublication, ecolesDeLEleve, pourLaCour, storiesPourLaCour, trierFil, vaDansLaCour, vaDansLeFilDe,
  type ReperesEcoles,
} from "./fil-ecole";

const NOUR = "aaaaaaaa-0000-4000-8000-0000000000a1";
const ZORRA = "aaaaaaaa-0000-4000-8000-0000000000a2";
const ADMIN_ARAZZO = "aaaaaaaa-0000-4000-8000-0000000000f0";
const ELEVE = "aaaaaaaa-0000-4000-8000-0000000000e1";
const COURS_NOUR = "cccccccc-0000-4000-8000-0000000000a1";
const COURS_ZORRA = "cccccccc-0000-4000-8000-0000000000a2";
const COURS_ARAZZO = "cccccccc-0000-4000-8000-0000000000f0";

const R: ReperesEcoles = {
  comptes: new Set([NOUR, ZORRA]),
  cours: new Map([[COURS_NOUR, NOUR], [COURS_ZORRA, ZORRA]]),
};

test("un Reel publié par le compte d'une école est à cette école, jamais à La Cour", () => {
  assert.equal(ecoleDePublication({ auteurId: NOUR }, R), NOUR);
  assert.equal(vaDansLaCour({ auteurId: NOUR }, R), false);
  assert.equal(vaDansLeFilDe({ auteurId: NOUR }, NOUR, R), true);
  assert.equal(vaDansLeFilDe({ auteurId: NOUR }, ZORRA, R), false, "jamais dans le fil d'une autre école");
});

test("le travail pratique d'une élève dans un cours d'école va dans le fil de l'école", () => {
  assert.equal(ecoleDePublication({ auteurId: ELEVE, coursId: COURS_NOUR }, R), NOUR);
  assert.equal(vaDansLaCour({ auteurId: ELEVE, coursId: COURS_NOUR }, R), false);
  assert.equal(vaDansLeFilDe({ auteurId: ELEVE, coursId: COURS_ZORRA }, ZORRA, R), true);
});

test("ce qui est à Arazzo reste dans La Cour", () => {
  assert.equal(vaDansLaCour({ auteurId: ADMIN_ARAZZO }, R), true);
  assert.equal(vaDansLaCour({ auteurId: ELEVE, coursId: COURS_ARAZZO }, R), true);
  assert.equal(vaDansLaCour({ auteurId: ELEVE }, R), true, "Reel d'une élève sans cours : La Cour, comme avant");
  assert.equal(vaDansLaCour({}, R), true);
  assert.equal(vaDansLeFilDe({ auteurId: ADMIN_ARAZZO }, NOUR, R), false);
});

test("La Cour filtre les publications des écoles, sans rien changer quand il n'y a pas d'école", () => {
  const liste = [
    { id: "1", auteurId: ADMIN_ARAZZO, coursId: null },
    { id: "2", auteurId: NOUR, coursId: null },
    { id: "3", auteurId: ELEVE, coursId: COURS_ZORRA },
    { id: "4", auteurId: ELEVE, coursId: COURS_ARAZZO },
  ];
  assert.deepEqual(pourLaCour(liste, (x) => x, R).map((x) => x.id), ["1", "4"]);
  assert.deepEqual(pourLaCour(liste, (x) => x, AUCUNE_ECOLE).map((x) => x.id), ["1", "2", "3", "4"]);
});

test("les Stories d'une école ne passent jamais dans la barre de La Cour", () => {
  const stories = [{ id: "s1", userId: NOUR }, { id: "s2", userId: ADMIN_ARAZZO }, { id: "s3", userId: ELEVE }, { id: "s4", userId: ZORRA }];
  assert.deepEqual(storiesPourLaCour(stories, R).map((s) => s.id), ["s2", "s3"]);
  assert.deepEqual(storiesPourLaCour(stories, AUCUNE_ECOLE).map((s) => s.id), ["s1", "s2", "s3", "s4"]);
});

test("le fil d'une école : le plus récent d'abord, sans doublon, borné", () => {
  const fil = trierFil([
    { id: "a", createdAt: "2026-12-20T10:00:00Z" },
    { id: "b", createdAt: "2026-12-23T09:00:00Z" },
    { id: "a", createdAt: "2026-12-20T10:00:00Z" },
    { id: "c", createdAt: "2026-12-21T08:00:00Z" },
  ]);
  assert.deepEqual(fil.map((x) => x.id), ["b", "c", "a"]);
  assert.equal(trierFil([{ id: "a", createdAt: "x" }, { id: "b", createdAt: "y" }], 1).length, 1);
  assert.equal(trierFil([{ id: "a", createdAt: "x" }], -3).length, 0);
});

test("les écoles d'une élève : celles de ses cours, une seule fois", () => {
  assert.deepEqual(ecolesDeLEleve([COURS_ARAZZO, COURS_NOUR, COURS_NOUR, COURS_ZORRA], R), [NOUR, ZORRA]);
  assert.deepEqual(ecolesDeLEleve([COURS_ARAZZO], R), []);
  assert.deepEqual(ecolesDeLEleve([], R), []);
});

test("l'adresse du fil d'une école", () => {
  assert.equal(cheminFilEcole("nour"), "/ecole/nour/fil");
});
