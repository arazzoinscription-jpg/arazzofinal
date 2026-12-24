import Link from "next/link";
import { LogoEcole } from "./logo-ecole";

export type EcoleMenu = { nom: string; logo_url: string | null; page: string };

/** En haut du menu de l'espace formatrice d'une école : SON logo et SON nom (au lieu d'ARAZZO), vers SA page. */
export function MarqueEcole({ ecole, sous }: { ecole: EcoleMenu; sous: string }) {
  return (
    <Link href={ecole.page} className="nav-center flex items-center gap-2.5 min-w-0">
      <LogoEcole ecole={ecole} className="w-11 h-11 rounded-xl p-1 text-lg" />
      <div className="nav-label min-w-0">
        <div className="font-ecole text-white text-xl leading-tight truncate">{ecole.nom}</div>
        <div className="text-orange-200 text-xs">{sous}</div>
      </div>
    </Link>
  );
}
