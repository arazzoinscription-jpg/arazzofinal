"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { UserRound } from "lucide-react";
import { proActiveKey, PRO_UI, sectionsPro, type ProVariant, type Lang } from "./pro-data";

const MotionLink = motion.create(Link);
const hover = { whileHover: { x: -4 }, transition: { duration: 0.2 } };

/** Menu vertical : grandes sections de l'espace pro (le détail va dans le menu horizontal). */
export function ProSidebar({
  variant, lang = "fr", ecole = false,
}: {
  variant: ProVariant; lang?: Lang;
  /** 🎓 24/12 — une école partenaire : « Mon compte » à la place de « Mon espace élève » (elle n'en a pas). */
  ecole?: boolean;
}) {
  const pathname = usePathname();
  const sections = sectionsPro(variant, ecole);
  const active = proActiveKey(sections, pathname);
  const ui = PRO_UI[lang];

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
      <p className="nav-label px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">{ui.navigation}</p>

      {sections.map((s) => {
        const Icon = s.icon;
        const on = active === s.key;
        return (
          <MotionLink
            key={s.key}
            href={s.home}
            title={s.label[lang]}
            {...hover}
            className={`nav-center flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-medium transition-colors ${
              on ? "bg-orange-DEFAULT text-white shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon size={20} className="flex-shrink-0" />
            <span className="nav-label truncate">{s.label[lang]}</span>
          </MotionLink>
        );
      })}

      {/* Lien « espace élève » masqué dans l'espace admin (admin isolé) */}
      {variant !== "admin" && (
        <div className="pt-4 mt-3 border-t border-white/10">
          <MotionLink
            href={ecole ? "/formateur/compte" : "/dashboard"}
            {...hover}
            title={ecole ? ui.monCompte : ui.studentSpace}
            className="nav-center flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-medium text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <UserRound size={20} className="flex-shrink-0" /> <span className="nav-label truncate">{ecole ? ui.monCompte : ui.studentSpace}</span>
          </MotionLink>
        </div>
      )}
    </nav>
  );
}
