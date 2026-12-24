"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Ce que la feuille de style ne peut pas faire seule, tant qu'on est chez une école :
 *  - le mode clair (le mode sombre du site est violet, aux couleurs d'Arazzo) — le choix d'avant revient en sortant ;
 *  - le nom de l'école dans l'onglet du navigateur, à la place d'« Arazzo Formation ».
 */
export function AmbianceEcole({ nom }: { nom: string }) {
  const chemin = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    let sombre = false; try { const t = localStorage.getItem("theme"); sombre = t === "dark" || (!t && localStorage.getItem("arazzo-dash") === "1"); } catch { /* stockage refusé */ }
    html.classList.remove("dark");
    return () => { if (sombre) html.classList.add("dark"); };
  }, []);

  useEffect(() => {
    const nommer = () => {
      const voulu = document.title.replace(/Arazzo Formation|Arazzo$/g, nom);
      if (voulu !== document.title) document.title = voulu;
    };
    nommer();
    const guetteur = new MutationObserver(nommer);
    guetteur.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => guetteur.disconnect();
  }, [chemin, nom]);

  return null;
}
