/** 🤖 GEO — les fiches lisibles par Google et les IA : seulement des faits de la page, rien qui casse la balise. */
import test from "node:test";
import assert from "node:assert/strict";
import { auCatalogue, descriptionCourte, faqDuGuide, ficheAccueil, ficheCours, ficheFormations, ficheListe, jsonLd, titreCourt } from "./geo";
import { STORE } from "./store-i18n";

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

test("🔎 /formations : l'école, la liste affichée et les questions du guide (texte de la page)", () => {
  const base = "https://www.formation-arazzo.store";
  const faq = faqDuGuide(STORE.fr.guide, "fr");
  assert.equal(faq.length, 4);
  // Chaque réponse reprend le texte du guide affiché sur la page, rien de plus.
  assert.equal(faq[1][1], STORE.fr.guide.steps[1].desc);
  assert.match(faq[1][1], /CCP, BaridiMob ou virement/);
  assert.equal(faq[2][1], STORE.fr.guide.steps[2].desc);
  for (const f of STORE.fr.guide.features) assert.ok(faq[3][1].includes(f.desc));
  assert.equal(faqDuGuide(STORE.ar.guide, "ar")[1][1], STORE.ar.guide.steps[1].desc);

  const racine = ficheFormations({ faq }, base);
  const types = racine["@graph"].map((n: any) => n["@type"]);
  assert.deepEqual(types, ["EducationalOrganization", "CollectionPage", "FAQPage"]);
  const categorie = ficheFormations({ url: `${base}/formations?cat=couture`, cours: [{ slug: "a", titre: "A" }] }, base);
  assert.deepEqual(categorie["@graph"].map((n: any) => n["@type"]), ["EducationalOrganization", "CollectionPage", "ItemList"]);
  assert.equal((categorie["@graph"][1] as any).url, `${base}/formations?cat=couture`);
  assert.ok(!jsonLd(categorie).includes('"@context":null'));
  assert.equal(JSON.parse(jsonLd(categorie))["@graph"][2]["@context"], undefined);
});

test("🔎 titres et descriptions que Google ne coupe pas", () => {
  const long = "niveau 3 -Master Class Robes de Soirée : De la Construction du Corset à la Création Haute Couture";
  const t = titreCourt(long);
  assert.ok(t.length <= 65, t);
  assert.ok(t.endsWith("… — Arazzo"), t);
  assert.ok(!/\s…/.test(t), "pas d'espace avant les points de suspension");
  assert.equal(titreCourt("Couture débutante"), "Couture débutante — Arazzo");
  assert.equal(titreCourt(""), "Formation — Arazzo");
  const d = descriptionCourte("x ".repeat(500));
  assert.ok(d.length <= 160);
  assert.equal(descriptionCourte("  Une   phrase courte. "), "Une phrase courte.");
});
