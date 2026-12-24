/** « zorra@exemple.com » → « zor…@exemple.com » ; un compte au numéro → « 0555…56 ». Rien de lisible en entier à l'écran. */
export function masquerIdentifiant(email: string | null | undefined): string {
  const [nom = "", domaine = ""] = String(email ?? "").split("@");
  if (domaine === "tel.formation-arazzo.store") return `${nom.slice(0, 4)}…${nom.slice(-2)}`;
  return domaine ? `${nom.slice(0, 3)}…@${domaine}` : "votre compte";
}
