import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { canonicalSiteUrl } from "@/lib/site-url";
import { MACHINES, parSlug, prixDA } from "../catalogue";
import MachineLanding from "./machine-landing";

// 🧵 Page de vente d'UNE machine DOLLOR : photo, prix, « pour qui », caractéristiques, commande (paiement à la livraison).
export function generateStaticParams() {
  return MACHINES.map((m) => ({ slug: m.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const m = parSlug(params.slug);
  if (!m) return {};
  const base = canonicalSiteUrl();
  const titre = `${m.nomAr} — ${prixDA(m.prix)} | Arazzo`;
  return {
    title: titre,
    description: `${m.accroche} ${m.nom}. التوصيل لكل الولايات و الدفع عند الاستلام.`,
    alternates: { canonical: `${base}/machines/${m.slug}` },
    openGraph: {
      title: titre, description: m.accroche, url: `${base}/machines/${m.slug}`, locale: "ar_DZ", type: "website",
      images: [{ url: `${base}/machines/dollor/${m.slug}.webp`, alt: m.nomAr }],
    },
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  const m = parSlug(params.slug);
  if (!m) notFound();
  const base = canonicalSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: m.nom,
    model: m.modele,
    brand: { "@type": "Brand", name: "DOLLOR" },
    image: `${base}/machines/dollor/${m.slug}.webp`,
    description: m.accroche,
    offers: { "@type": "Offer", price: m.prix, priceCurrency: "DZD", availability: "https://schema.org/InStock", url: `${base}/machines/${m.slug}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MachineLanding slug={m.slug} />
    </>
  );
}
