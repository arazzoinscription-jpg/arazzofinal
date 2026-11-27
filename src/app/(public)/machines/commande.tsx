"use client";

import { useState } from "react";
import { submitPresentielLead } from "@/app/actions/presentiel-lead";
import { trackLead } from "@/lib/track-conversion";
import { utmDeLURL } from "@/lib/landing-kit";
import { prixDA } from "./catalogue";

// 🛒 Formulaire de commande commun (machine seule ou pack) → `presentiel_leads` (slug « machines-dollor »),
// rapatrié par l'OS dans « Commandes machines ». Paiement à la livraison, confirmation par appel.
const MODES = [
  { id: "livraison", nom: "🚚 توصيل لباب الدار" },
  { id: "alger", nom: "📍 نستلم في الجزائر العاصمة" },
] as const;

export function FormulaireCommande({ article, code, prix, quantiteMax = 5, suivi }: {
  article: string; // ce qui est commandé, lisible (ex. « Pack Débutante : B10 + P2A »)
  code: string; // machine (slug) ou pack (« pack-debutante »)
  prix: number;
  quantiteMax?: number;
  suivi: string; // nom pour le pixel
}) {
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("livraison");
  const [quantite, setQuantite] = useState(1);
  const [message, setMessage] = useState("");
  const [etat, setEtat] = useState<"" | "envoi" | "ok" | "erreur">("");
  const [erreur, setErreur] = useState("");

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nom.trim().length < 2) { setErreur("اكتبي اسمك."); return; }
    if (tel.replace(/\D/g, "").length < 9) { setErreur("اكتبي رقم الهاتف كامل (10 أرقام)."); return; }
    if (mode === "livraison" && wilaya.trim().length < 2) { setErreur("اكتبي الولاية، البلدية و العنوان للتوصيل."); return; }
    setErreur("");
    setEtat("envoi");
    const modeNom = MODES.find((x) => x.id === mode)!.nom;
    const res = await submitPresentielLead({
      slug: "machines-dollor",
      offer: `🧵 ${article} — ${prix} DA${quantite > 1 ? ` × ${quantite}` : ""}`,
      first_name: nom.trim(),
      phone: tel.trim(),
      city: mode === "livraison" ? wilaya.trim() : "Alger (retrait)",
      formula_id: code,
      message: [article, `الكمية: ${quantite}`, `المجموع: ${prix * quantite} DA`, modeNom, message.trim()].filter(Boolean).join(" — "),
      consent: true,
      lang: "ar",
      utm: utmDeLURL(),
    }).catch(() => ({ ok: false as const, error: "" }));
    if (res.ok) {
      setEtat("ok");
      trackLead({ content_name: suivi, value: prix * quantite });
    } else {
      setEtat("erreur");
      setErreur("ما وصلش الطلب، عاودي بعد لحظة.");
    }
  };

  if (etat === "ok") {
    return (
      <div className="mc-ok">
        ✅ وصلنا طلبك يا {nom.trim()}! نعيطولك في أقرب وقت على <span className="mc-mono">{tel}</span> باش نأكدو الطلب
        و التوصيل. شكرا على ثقتك 🌸
      </div>
    );
  }
  return (
    <form className="mc-form" onSubmit={envoyer}>
      <label>الاسم و اللقب<input value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" /></label>
      <label>رقم الهاتف<input value={tel} onChange={(e) => setTel(e.target.value)} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="05 / 06 / 07 ..." /></label>
      <div>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>كيفاه تحبي تستلمي؟</div>
        <div className="mc-choix">
          {MODES.map((x) => (
            <button key={x.id} type="button" aria-pressed={mode === x.id} onClick={() => setMode(x.id)}>{x.nom}</button>
          ))}
        </div>
      </div>
      {mode === "livraison" ? (
        <label>الولاية، البلدية و العنوان<input value={wilaya} onChange={(e) => setWilaya(e.target.value)} placeholder="مثلا: وهران — بئر الجير، حي ..." /></label>
      ) : (
        <div className="mc-ok" style={{ padding: 12 }}>📍 الاستلام من عنواننا في الجزائر العاصمة — نبعثولك العنوان بالضبط كي نعيطولك نأكدو الطلب.</div>
      )}
      {quantiteMax > 1 ? (
        <label>الكمية
          <select value={quantite} onChange={(e) => setQuantite(Number(e.target.value))}>
            {Array.from({ length: quantiteMax }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      ) : null}
      <label>ملاحظة (اختياري)<textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="سؤال، عدد الخيوط، وقت التوصيل..." /></label>
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
        <span>المجموع</span><span>{prixDA(prix * quantite)}</span>
      </div>
      {erreur ? <div className="mc-erreur">{erreur}</div> : null}
      <button type="submit" className="mc-cta" disabled={etat === "envoi"}>
        {etat === "envoi" ? "⏳ نبعثو الطلب..." : "✅ نأكد الطلب — الدفع عند الاستلام"}
      </button>
      <small style={{ color: "var(--mut)" }}>ما تخلصي والو دروك: نعيطولك نأكدو، و تخلصي كي توصلك.</small>
    </form>
  );
}
