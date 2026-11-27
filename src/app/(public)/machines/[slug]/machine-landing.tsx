"use client";

import Link from "next/link";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { NavLanding } from "@/components/landing/nav-landing";
import { FAMILLES, MACHINES, parSlug, prixDA } from "../catalogue";
import { CarteMachine } from "../catalogue-client";
import { STYLES } from "../styles";
import { FormulaireCommande } from "../commande";

const arabe = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600", "700"], display: "swap" });

export default function MachineLanding({ slug }: { slug: string }) {
  const m = parSlug(slug)!;
  const famille = FAMILLES.find((f) => f.id === m.famille);
  const autres = MACHINES.filter((x) => x.famille === m.famille && x.slug !== m.slug).slice(0, 4);

  return (
    <div className={`mc ${arabe.className}`} dir="rtl" lang="ar">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <NavLanding lang="ar" />
      <div className="mc-wrap">
        <div className="mc-fil">
          <Link href="/machines">الماكينات</Link> / {famille?.ar} / <span className="mc-mono">{m.modele}</span>
        </div>

        <section className="mc-fiche">
          <div className="mc-fiche-photo">
            <div className="mc-plaque">
              <span className="mc-no mc-mono">DOLLOR · {m.modele}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/machines/dollor/${m.slug}.webp`} alt={m.nomAr} width={800} height={800} />
            </div>
          </div>

          <div>
            <span className="mc-kicker">🏭 <b>DOLLOR</b> · {famille?.ar}</span>
            <h1>{m.nomAr}</h1>
            <div className="mc-mono" style={{ color: "var(--mut)" }}>{m.nom}</div>
            <p className="mc-lead" style={{ marginTop: 12 }}>{m.accroche}</p>

            <div className="mc-fiche-prix">
              <strong>{prixDA(m.prix)}</strong>
              <span>💵 تخلصي كي توصلك الماكينة</span>
            </div>
            <a href="#commande" className="mc-cta" style={{ width: "100%" }}>🛒 نطلب هذي الماكينة</a>

            <div className="mc-bloc">
              <h2>مناسبة لـ</h2>
              <ul className="mc-pour">{m.pour.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>

            <div className="mc-bloc">
              <h2>المميزات التقنية</h2>
              <table className="mc-specs" dir="ltr">
                <tbody>
                  <tr><th>Modèle</th><td className="mc-mono">{m.modele}</td></tr>
                  <tr><th>Marque</th><td>DOLLOR</td></tr>
                  {m.specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
                </tbody>
              </table>
            </div>

            <div className="mc-bloc">
              <h2>علاش تشريها من Arazzo؟</h2>
              <ul className="mc-pour">
                <li>Arazzo تكونت عند DOLLOR — نعرفو الماكينة و نشرحوها لك</li>
                <li>نختارو معاك الماكينة المناسبة لخدمتك قبل ما تشري</li>
                <li>التوصيل لكل الولايات، و الدفع عند الاستلام</li>
              </ul>
            </div>

            <div className="mc-bloc" id="commande">
              <h2>🛒 الطلب</h2>
              <FormulaireCommande article={`${m.nomAr} (DOLLOR ${m.modele})`} code={m.slug} prix={m.prix} suivi={`machine-${m.slug}`} />
            </div>
          </div>
        </section>

        {autres.length ? (
          <section style={{ marginTop: 30 }}>
            <div className="mc-famille"><h2>ماكينات أخرى من نفس النوع</h2></div>
            <div className="mc-autres">
              {autres.map((x) => <CarteMachine key={x.slug} m={x} n={MACHINES.indexOf(x) + 1} />)}
            </div>
            <p style={{ textAlign: "center", marginTop: 18 }}><Link href="/machines" className="mc-cta2">كل الماكينات</Link></p>
          </section>
        ) : null}
        <div className="mc-pied" />
      </div>

      <div className="mc-collant">
        <div><div className="mc-mono" style={{ fontSize: ".8rem", color: "var(--mut)" }}>{m.modele}</div><strong>{prixDA(m.prix)}</strong></div>
        <a href="#commande" className="mc-cta">🛒 نطلبها</a>
      </div>
    </div>
  );
}
