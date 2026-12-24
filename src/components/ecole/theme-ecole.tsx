// 🎨 24/12 — Pose l'identité d'une école sur toute la page (menus et fenêtres compris) : ses couleurs, ses polices.
// À mettre une fois, en haut d'une page ou d'un gabarit de l'école. Quitter la page rend ses couleurs à Arazzo.
import type { Ecole } from "@/lib/ecole";
import { cssEcole, lienPolices } from "@/lib/identite-ecole";
import { AmbianceEcole } from "./ambiance-ecole";

export function ThemeEcole({ ecole }: { ecole: Ecole }) {
  const css = cssEcole(ecole);
  const polices = lienPolices(ecole);
  return (
    <>
      {polices && (
        <>
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          {/* eslint-disable-next-line @next/next/no-page-custom-font */}
          <link rel="stylesheet" href={polices} />
        </>
      )}
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      {/* Avant l'affichage : pas d'éclair sombre. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.remove('dark')" }} />
      <AmbianceEcole nom={ecole.nom} />
    </>
  );
}
