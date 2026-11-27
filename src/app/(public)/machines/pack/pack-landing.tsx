"use client";

import { useState } from "react";
import Link from "next/link";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { NavLanding } from "@/components/landing/nav-landing";
import { PACKS, parSlug, prixDA, prixSepare } from "../catalogue";
import { FormulaireCommande } from "../commande";
import { STYLES } from "../styles";

const arabe = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600", "700"], display: "swap" });

const EXTRA = `
.mc-packs{display:grid;gap:16px;margin-top:18px}
@media(min-width:860px){.mc-packs{grid-template-columns:1fr 1fr}}
.mc-pack{position:relative;background:var(--paper);border:2px solid var(--line);border-radius:22px;padding:18px;cursor:pointer;text-align:start;font-family:inherit;color:inherit}
.mc-pack[aria-pressed="true"]{border-color:var(--o);box-shadow:0 24px 50px -30px var(--o)}
.mc-pack h2{margin:4px 0 6px;font-size:1.5rem}
.mc-pack-m{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.mc-pack-m .mc-plaque{padding:8px}
.mc-pack-m small{display:block;text-align:center;font-weight:700;margin-top:4px;font-size:.78rem}
.mc-barre{text-decoration:line-through;color:var(--mut);font-weight:600}
.mc-eco{background:#FFF1E8;color:#B5400A;border-radius:999px;padding:3px 10px;font-weight:700;font-size:.85rem}
.mc-cadeaux{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:6px}
.mc-cadeaux li{border:1px dashed var(--o);border-radius:10px;padding:8px 10px;background:#fff;font-weight:600;font-size:.93rem}
.mc-etapes{display:grid;gap:10px;counter-reset:e;margin-top:10px}
@media(min-width:760px){.mc-etapes{grid-template-columns:repeat(4,1fr)}}
.mc-etapes div{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px;counter-increment:e}
.mc-etapes div::before{content:"0" counter(e);display:block;font-family:ui-monospace,monospace;color:var(--o);font-weight:800;font-size:1.3rem}
`;

export default function PackLanding() {
  const [choix, setChoix] = useState(PACKS.find((p) => p.vedette)?.id ?? PACKS[0].id);
  const pack = PACKS.find((p) => p.id === choix)!;
  const noms = pack.machines.map((s) => parSlug(s)?.modele).filter(Boolean).join(" + ");

  return (
    <div className={`mc ${arabe.className}`} dir="rtl" lang="ar">
      <style dangerouslySetInnerHTML={{ __html: STYLES + EXTRA }} />
      <NavLanding lang="ar" />
      <div className="mc-wrap">
        <header className="mc-hero" style={{ paddingBottom: 10 }}>
          <span className="mc-kicker">🎁 ماكينات <b>DOLLOR</b> + تكوين Arazzo</span>
          <h1 className="mc-h1">ماشي غير ماكينة… <em>ماكينة و تكوين</em> باش تخدمي بيها صح</h1>
          <p className="mc-lead">
            بزاف يشريو ماكينة صناعية و تبقى في الركنة لخاطر ما يعرفوش يبداو. في Arazzo نبعثولك الماكينات،
            و معاها التكوين أونلاين و المرافقة باش تخيطي من الأسبوع الأول.
          </p>
          <div className="mc-garanties">
            <span>🚚 التوصيل لباب الدار</span>
            <span>📍 ولا الاستلام في الجزائر العاصمة</span>
            <span>💵 الدفع عند الاستلام</span>
          </div>
        </header>

        <section className="mc-packs" aria-label="الباكات">
          {PACKS.map((p) => {
            const separe = prixSepare(p);
            return (
              <button key={p.id} type="button" className="mc-pack" aria-pressed={choix === p.id} onClick={() => setChoix(p.id)}>
                {p.vedette ? <span className="mc-vedette">الأكثر طلبا</span> : null}
                <h2>{p.nom}</h2>
                <p className="mc-lead" style={{ fontSize: ".98rem" }}>{p.pourQui}</p>
                <div className="mc-pack-m">
                  {p.machines.map((s) => {
                    const m = parSlug(s);
                    if (!m) return null;
                    return (
                      <div key={s}>
                        <div className="mc-plaque">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/machines/dollor/${s}.webp`} alt={m.nomAr} loading="lazy" width={300} height={300} />
                        </div>
                        <small className="mc-mono">{m.modele}</small>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "1.7rem" }}>{prixDA(p.prix)}</strong>
                  <span className="mc-barre">{prixDA(separe)}</span>
                  <span className="mc-eco">توفري {prixDA(separe - p.prix)}</span>
                </div>
                <ul className="mc-cadeaux">{p.cadeaux.map((c) => <li key={c}>{c}</li>)}</ul>
              </button>
            );
          })}
        </section>

        <section style={{ marginTop: 28 }}>
          <div className="mc-famille"><h2>كيفاه تمشي الأمور؟</h2></div>
          <div className="mc-etapes">
            <div><strong>تطلبي</strong><br />تعمري الاستمارة في دقيقة.</div>
            <div><strong>نعيطولك</strong><br />نأكدو معاك الطلب و التوصيل.</div>
            <div><strong>توصلك الماكينات</strong><br />و تخلصي كي توصلك.</div>
            <div><strong>تبداي التكوين</strong><br />نبعثولك الدخول للتكوين أونلاين.</div>
          </div>
        </section>

        <section className="mc-bloc" id="commande" style={{ marginTop: 26 }}>
          <h2>🛒 نطلب {pack.nom}</h2>
          <p style={{ marginTop: 0, color: "var(--mut)" }} className="mc-mono">{noms}</p>
          <FormulaireCommande key={pack.id} article={`${pack.nom} (${noms})`} code={`pack-${pack.id}`} prix={pack.prix} quantiteMax={1} suivi={`pack-${pack.id}`} />
        </section>

        <p className="mc-pied">
          تحبي ماكينة وحدها؟ <Link href="/machines" style={{ color: "var(--o)", fontWeight: 700 }}>شوفي كل الماكينات</Link>
        </p>
      </div>

      <div className="mc-collant">
        <div><div style={{ fontSize: ".8rem", color: "var(--mut)" }}>{pack.nom}</div><strong>{prixDA(pack.prix)}</strong></div>
        <a href="#commande" className="mc-cta">🛒 نطلبو</a>
      </div>
    </div>
  );
}
