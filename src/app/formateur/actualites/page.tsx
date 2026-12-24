import { redirect } from "next/navigation";
import { loadFeed } from "@/lib/feed";
import { Feed } from "@/components/feed/Feed";
import { porteeFormatrice } from "@/lib/ecole-serveur";

export const metadata = { title: "Actualités — Arazzo Formation" };
export const dynamic = "force-dynamic";

export default async function FormateurActualitesPage() {
  // 🎓 24/12 — ces actualités sont celles d'Arazzo et de toutes ses élèves : une école va à SON fil.
  const portee = await porteeFormatrice();
  if (portee?.cours) redirect("/formateur/communaute");
  const { me, posts } = await loadFeed(null);
  if (!me) redirect("/login");

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-playfair text-3xl font-bold text-gray-900">Actualités</h1>
        <p className="text-gray-500 mt-1 font-dm">Le fil partagé avec vos étudiantes.</p>
      </div>
      <Feed posts={posts} me={me} />
    </div>
  );
}
