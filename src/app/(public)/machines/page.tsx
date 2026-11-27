import type { Metadata } from "next";
import { canonicalSiteUrl } from "@/lib/site-url";
import CatalogueMachines from "./catalogue-client";
import { MACHINES } from "./catalogue";

// 🧵 Catalogue des machines à coudre industrielles DOLLOR (Arazzo). Contenu fixe : ./catalogue.ts
const TITRE = "ماكينات الخياطة الصناعية DOLLOR — Arazzo | Machines à coudre industrielles";
const DESCRIPTION =
  "ماكينات خياطة صناعية DOLLOR: الدروات، السرجيتوز، الكوليريت، الذراع الأسطواني و ماكينات الورشات. التوصيل لكل الولايات و الدفع عند الاستلام — مع Arazzo.";

export function generateMetadata(): Metadata {
  const base = canonicalSiteUrl();
  return {
    title: TITRE,
    description: DESCRIPTION,
    keywords: ["ماكينة خياطة صناعية", "DOLLOR", "سرجيتوز", "ماكينة الدروات", "كوليريت", "machine à coudre industrielle Algérie", "surjeteuse", "recouvreuse", "Arazzo"],
    alternates: { canonical: `${base}/machines` },
    openGraph: {
      title: TITRE, description: DESCRIPTION, url: `${base}/machines`, locale: "ar_DZ", type: "website",
      images: [{ url: `${base}/machines/dollor/b10.webp`, alt: "ماكينات DOLLOR — Arazzo" }],
    },
  };
}

export default function Page() {
  const base = canonicalSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: MACHINES.map((m, i) => ({
      "@type": "ListItem", position: i + 1, url: `${base}/machines/${m.slug}`, name: m.nomAr,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CatalogueMachines />
    </>
  );
}
