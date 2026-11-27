import type { Metadata } from "next";
import { canonicalSiteUrl } from "@/lib/site-url";
import PackLanding from "./pack-landing";

// 🎁 Page de vente « pack » : machines DOLLOR + formation Arazzo offerte (page à mettre en publicité).
const TITRE = "باك الماكينات + التكوين — DOLLOR × Arazzo";
const DESCRIPTION = "ماكينة الدروات و السرجيتوز DOLLOR مع تكوين Arazzo أونلاين مجانا و المرافقة. التوصيل لباب الدار أو الاستلام في الجزائر العاصمة، و الدفع عند الاستلام.";

export function generateMetadata(): Metadata {
  const base = canonicalSiteUrl();
  return {
    title: TITRE,
    description: DESCRIPTION,
    alternates: { canonical: `${base}/machines/pack` },
    openGraph: { title: TITRE, description: DESCRIPTION, url: `${base}/machines/pack`, locale: "ar_DZ", type: "website",
      images: [{ url: `${base}/machines/dollor/p2a.webp`, alt: TITRE }] },
  };
}

export default function Page() {
  return <PackLanding />;
}
