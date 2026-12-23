/** 🤖 GEO — les fiches lisibles par Google et les IA : seulement des faits de la page, rien qui casse la balise. */
import test from "node:test";
import assert from "node:assert/strict";
import { auCatalogue, ficheAccueil, ficheCours, ficheListe, jsonLd } from "./geo";

const BASE = "https://www.formation-arazzo.store";

test("une formation : Course, prix en DA, en ligne, durée, avis, fil d'Ariane, questions", () => {
  const f = ficheCours({ slug: "niveau-1", titre: "Niveau 1", description: "Les bases.", prixDzd: 8000, niveau: "Débutant", lecons: 24, minutes: 300, note: 4.84, avis: 12 }, BASE);
  const [org, cours, fil, faq] = f["@graph"] as any[];
  assert.equal(org["@type"], "EducationalOrganization");
  assert.equal(cours["@type"], "Course");
  assert.equal(cours.url, `${BASE}/formations/niveau-1`);
  assert.deepEqual(cours.offers[0], { "@type": "Offer", category: "Paid", price: 8000, priceCurrency: "DZD", availability: "https://schema.org/InStock", url: `${BASE}/formations/niveau-1` });
  assert.deepEqual(cours.hasCourseInstance[0], { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT300M" });
  assert.deepEqual(cours.aggregateRating, { "@type": "AggregateRating", ratingValue: 4.8, reviewCount: 12, bestRating: 5 });
  assert.equal(fil.itemListElement[2].name, "Niveau 1");
  assert.match(faq.mainEntity[0].acceptedAnswer.text, /^8[\s\u202f\u00a0]000 DA, payables par CCP, BaridiMob ou Stripe\.$/);
  assert.match(faq.mainEntity[1].acceptedAnswer.text, /24 leçons vidéo HD, avec un accès à vie/);
});

test("sans avis ni prix : pas de note inventée, une offre gratuite", () => {
  const cours = (ficheCours({ slug: "x", titre: "X", lecons: 0, minutes: 0, avis: 0 }, BASE)["@graph"] as any[])[1];
  assert.equal(cours.aggregateRating, undefined);
  assert.equal(cours.offers[0].category, "Free");
  assert.equal(cours.hasCourseInstance[0].courseWorkload, undefined);
});

test("jsonLd ne peut jamais refermer la balise <script> ; liste et accueil", () => {
  const s = jsonLd({ texte: "</script><script>alert(1)</script>" });
  assert.ok(!s.includes("</script"));
  assert.deepEqual(JSON.parse(s), { texte: "</script><script>alert(1)</script>" });
  assert.equal(ficheListe([{ slug: "a b", titre: "A" }], BASE).itemListElement[0].url, `${BASE}/formations/a%20b`);
  assert.equal((ficheAccueil(BASE)["@graph"] as any[])[1]["@type"], "WebSite");
});

test("auCatalogue : seulement les formations rangées dans une catégorie", () => {
  const cours = [{ id: "a", slug: "a" }, { id: "b", slug: "b" }, { id: null, slug: "c" }];
  const liens = [{ course_id: "a" }, { course_id: "a" }, { course_id: "z" }];
  assert.deepEqual(auCatalogue(cours, liens).map((c) => c.slug), ["a"]);
});
