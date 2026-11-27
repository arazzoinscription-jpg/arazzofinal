"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { NavLanding } from "@/components/landing/nav-landing";
import { FAMILLES, MACHINES, prixDA, type Famille, type Machine } from "./catalogue";
import { STYLES } from "./styles";

const arabe = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600", "700"], display: "swap" });

export function CarteMachine({ m, n }: { m: Machine; n: number }) {
  return (
    <Link href={`/machines/${m.slug}`} className="mc-carte">
      <div className="mc-plaque" style={{ position: "relative" }}>
        {m.vedette ? <span className="mc-vedette">الأكثر طلبا</span> : null}
        <span className="mc-no mc-mono">N° {String(n).padStart(2, "0")}</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/machines/dollor/${m.slug}.webp`} alt={m.nomAr} loading="lazy" width={400} height={400} />
      </div>
      <div className="mc-carte-c">
        <span className="mc-modele mc-mono">DOLLOR · {m.modele}</span>
        <h3>{m.nomAr}</h3>
        <p>{m.accroche}</p>
        <div className="mc-carte-pied">
          <span className="mc-prix">{prixDA(m.prix)}</span>
          <span className="mc-voir">نطلبها ←</span>
        </div>
      </div>
    </Link>
  );
}

export default function CatalogueMachines() {
  const [famille, setFamille] = useState<Famille | "toutes">("toutes");
  const vedettes = MACHINES.filter((m) => m.vedette).slice(0, 3);
  const groupes = useMemo(
    () => FAMILLES.filter((f) => famille === "toutes" || f.id === famille)
      .map((f) => ({ ...f, machines: MACHINES.filter((m) => m.famille === f.id) }))
      .filter((g) => g.machines.length),
    [famille],
  );
  const numero = (m: Machine) => MACHINES.indexOf(m) + 1;

  return (
    <div className={`mc ${arabe.className}`} dir="rtl" lang="ar">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <NavLanding lang="ar" />

      <header className="mc-wrap mc-hero">
        <div className="mc-hero-grid">
          <div>
            <span className="mc-kicker">🧵 ماكينات صناعية <b>DOLLOR</b> · مع Arazzo</span>
            <h1 className="mc-h1">ماكينتك الصناعية، <em>من عند الخياطة</em> اللي تعرف الماكينات</h1>
            <p className="mc-lead">
              اخترنا لك ماكينات DOLLOR الصناعية: الدروات، السرجيتوز، الكوليريت و ماكينات الورشات.
              نوصلوها لباب الدار و تخلصي كي توصلك، و نوريولك كيفاه تخدمي بيها.
            </p>
            <div className="mc-garanties">
              <span>🚚 التوصيل لكل الولايات</span>
              <span>💵 الدفع عند الاستلام</span>
              <span>🎓 شرح الماكينة من Arazzo</span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
              <Link href="/machines/pack" className="mc-cta">🎁 باك الماكينات + التكوين</Link>
              <a href="#catalogue" className="mc-cta2">شوفي الماكينات ↓</a>
            </div>
          </div>
          <div className="mc-vitrine" aria-hidden>
            {vedettes.map((m) => (
              <div className="mc-plaque" key={m.slug}>
                <span className="mc-no mc-mono">{m.modele}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/machines/dollor/${m.slug}.webp`} alt="" width={400} height={400} />
              </div>
            ))}
          </div>
        </div>

        <div className="mc-ruban">
          <div><i>🏭</i><span><strong>ماركة DOLLOR</strong><small>ماكينات صناعية للورشات و الخياطات</small></span></div>
          <div><i>🎓</i><span><strong>Arazzo تكونت عندهم</strong><small>نعرفو الماكينة و نشرحوها لك</small></span></div>
          <div><i>🚚</i><span><strong>58 ولاية</strong><small>توصيل حتى لباب الدار</small></span></div>
          <div><i>💬</i><span><strong>نجاوبوك قبل ما تشري</strong><small>نختارو معاك الماكينة المناسبة</small></span></div>
        </div>
      </header>

      <main className="mc-wrap" id="catalogue">
        <nav className="mc-filtres" aria-label="أنواع الماكينات">
          <div className="mc-filtres-l">
            <button type="button" className="mc-chip" aria-pressed={famille === "toutes"} onClick={() => setFamille("toutes")}>
              الكل <small>{MACHINES.length}</small>
            </button>
            {FAMILLES.map((f) => {
              const n = MACHINES.filter((m) => m.famille === f.id).length;
              if (!n) return null;
              return (
                <button key={f.id} type="button" className="mc-chip" aria-pressed={famille === f.id} onClick={() => setFamille(f.id)}>
                  {f.ar} <small>{n}</small>
                </button>
              );
            })}
          </div>
        </nav>

        {groupes.map((g) => (
          <section key={g.id}>
            <div className="mc-famille">
              <h2>{g.ar}</h2>
              <span className="mc-mono">{g.fr}</span>
            </div>
            <div className="mc-grille">
              {g.machines.map((m) => <CarteMachine key={m.slug} m={m} n={numero(m)} />)}
            </div>
          </section>
        ))}

        <p className="mc-pied">ما لقيتيش الماكينة اللي تحوسي عليها؟ اختاري أي ماكينة و كتبيلنا في الملاحظة — نجاوبوك.</p>
      </main>
    </div>
  );
}
