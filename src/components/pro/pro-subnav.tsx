"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { proActiveKey, proActiveItem, sectionsPro, type ProVariant, type Lang } from "./pro-data";

const MotionLink = motion.create(Link);

/** Menu horizontal : onglets des sous-pages de la section active. */
export function ProSubnav({
  variant, lang = "fr", ecole = false,
}: {
  variant: ProVariant; lang?: Lang; ecole?: boolean;
}) {
  const pathname = usePathname();
  const sections = sectionsPro(variant, ecole);
  const key = proActiveKey(sections, pathname);
  const section = sections.find((s) => s.key === key);
  if (!section || section.items.length === 0) return null;

  const activeHref = proActiveItem(section.items, pathname);

  return (
    <div className="border-t border-cream-200 dark:border-white/10 px-4 lg:px-8">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
        {section.items.map((it) => {
          const Icon = it.icon;
          const on = activeHref === it.href;
          return (
            <MotionLink
              key={it.href}
              href={it.href}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                on
                  ? "bg-orange-DEFAULT text-white shadow-sm"
                  : "text-gray-600 dark:text-white/60 hover:bg-cream-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Icon size={16} />
              {it.label[lang]}
            </MotionLink>
          );
        })}
      </div>
    </div>
  );
}
