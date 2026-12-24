import type { Ecole } from "@/lib/ecole";

/** Le logo de l'école sur fond blanc (sa 1re lettre si elle n'en a pas). */
export function LogoEcole({ ecole, className = "w-11 h-11 rounded-xl p-1 text-xl" }: { ecole: Pick<Ecole, "nom" | "logo_url">; className?: string }) {
  return ecole.logo_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={ecole.logo_url} alt={ecole.nom} className={`${className} object-contain bg-white shadow-sm shrink-0`} />
  ) : (
    <span aria-hidden className={`${className} bg-orange-DEFAULT text-white font-bold grid place-items-center shrink-0`}>{ecole.nom.slice(0, 1).toUpperCase()}</span>
  );
}
