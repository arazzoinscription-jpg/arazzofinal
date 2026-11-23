"use client";

/**
 * Landing publique d'une formation EN LIGNE — MÊME DESIGN que l'OS et que la
 * landing présentielle (design partagé `@/lib/landing-kit`). Bilingue FR/AR,
 * bandeau serif, carte, CTA orange.
 *
 * Différence assumée (phase 2, choix validé) : le BACK-END reste NATIF au LMS.
 * Le formulaire appelle les actions existantes du LMS —
 *   • `requestEnrollment` (« on me recontacte » → enrollment_requests)
 *   • `submitDeliveryOrder` (« fiche + livraison » → COD)
 * On ne route PAS l'en ligne vers l'OS (pas de preuve CCP/BaridiMob ici, pas de
 * jauge de places : l'accès en ligne est immédiat, sans cohorte à capacité).
 */

import { GaleriePresentiel, VideoEntete } from "@/lib/presentiel-medias";
import { useEffect, useState } from "react";
import { LandingStyles, SeatsBanner, utmDeLURL } from "@/lib/landing-kit";
import { NavLanding } from "@/components/landing/nav-landing";
import LevelTestPopup from "@/lib/level-test-popup";
import { submitDeliveryOrder, submitDeliveryOrderPack } from "@/app/actions/rejoindre";
import { uploadOnlineProof } from "@/lib/upload-online-proof";
import { createOnlineEnrollment, attachOnlineProof } from "@/app/actions/online-enrollment";
import { validateOnlineCoupon } from "@/app/actions/validate-coupon";
import { trackLead, trackPaymentProofSubmitted } from "@/lib/track-conversion";

type CourseView = {
  courseId: string;
  niveau: string;
  name: string;
  name_ar?: string | null;
  tagline?: string | null;
  price_label?: string | null;
  price_amount?: number | null;
  sessions_count?: number | null;
  program_url?: string | null;
  // Pack composé (OS) : formations réunies + prix barré → prix pack.
  is_pack?: boolean;
  pack_courses?: { id: string; title: string; prix: number | null; slug: string | null; program_url?: string | null }[];
  pack_cumul?: number;
  pack_prix?: number;
  pack_eco?: number;
  // Jauge de places du groupe en ligne ouvert : { total, taken, interested, groupe }.
  seats?: { total?: number; taken?: number; interested?: number; groupe?: string | null } | null;
};

const CLE_LANGUE = "arazzo_formation_langue";

const T: Record<"ar" | "fr", any> = {
  ar: {
    dir: "rtl",
    eyebrow: "🎓 تكوين عن بُعد",
    modePlatform: "🖥️ عبر المنصّة", modeRythme: "⏳ بإيقاعك الخاص", modeAcces: "♾️ وصول مدى الحياة",
    sessionsLabel: (n: number) => `📚 ${n} حصة`,
    seatsTitle: "أماكن الدفعة القادمة",
    placesLeft: (n: number) => (n <= 0 ? "اكتمل العدد" : `بقيت ${n} أماكن فقط!`),
    interestedCount: (n: number) => `${n} مهتمة حاليًا`,
    takeSeat: "أحجز مكاني", seatsFull: "اكتمل العدد — قائمة الانتظار",
    sentBadge: "✓ تم إرسال طلبك — أرسلي إثبات الدفع لتأكيد التسجيل.",
    platformLink: "📚 تُقدَّم الدروس على منصّتنا أرازو فورماسيون →",
    presentielTitle: "أفضّل الحضور بسطيف", presentielSub: "تكوين وجهًا لوجه في المركز",
    programBtn: "📋 عرض البرنامج المفصّل", program: "البرنامج",
    packTitle: "محتوى الحزمة (Pack)", packIncludes: "تكوينان في حزمة واحدة",
    packSee: "عرض التكوين", packValue: "القيمة الإجمالية", packEco: (n: string) => `🎁 توفير ${n}`,
    testPhrase: "لا تعرفين من أين تبدئين؟ لديكِ معرفة بسيطة وتريدين تطويرها؟ قومي باختبار المستوى.",
    testBtn: "📝 اختبار المستوى",
    noteInscTitle: "💡 كيف يتم حجز مكانك؟",
    noteInscBody: "لحجز مكانك، يجب إتمام التسجيل بالدفع. بمجرد إرسال الدفع، يصبح تسجيلك فوريًا ويُحجز مكانك مباشرة.",
    formTitle: "أريد التسجيل",
    methodTitle: "كيف تريدين الدفع؟",
    methodDelivery: "📝 أفضّل وثيقة تسجيل", methodDeliverySub: "تصلكِ بالتوصيل · الدفع عند الاستلام",
    methodPaid: "💳 أدفع عبر CCP / BaridiMob", methodPaidSub: "سترسلين إثبات الدفع",
    paidHint: "قومي بالدفع عبر CCP أو BaridiMob، ثم أرفقي صورة الوصل. سنؤكّد الدفع ونفعّل دخولك.",
    fProof: "وصل الدفع (صورة أو PDF)", proofChoose: "اضغطي لإرفاق الوصل (JPG · PNG · PDF)",
    fAmount: "المبلغ المدفوع (دج)", phAmount: "مثال: 4500", fRef: "رقم العملية", phRef: "اختياري", refOptional: "(اختياري)",
    onlineHint: "بعد التأكيد، ستتمكنين من إرفاق إثبات الدفع (صورة أو PDF للوصل).",
    payTitle: "خطوة أخيرة!",
    paySub: (n: string) => `قومي بالدفع مقابل ${n}، ثم أرسلي لنا الإثبات.`,
    iPaid: "لقد قمت بالدفع",
    proofTitle: "إرسال إثبات الدفع",
    uploading: "جارٍ الرفع…", fileJoined: "✓ تم إرفاق الإثبات.", proofSend: "إرسال الإثبات",
    errProof: "يرجى إرفاق وصل الدفع.",
    doneProofTitle: "تم استلام إثبات الدفع 🌸", doneProofBody: "شكرًا لك! نتحقق من الدفع ثم نفعّل دخولك — ستصلك رسالة بمعلومات الاتصال. 🌸",
    fName: "الاسم الكامل", fPhone: "رقم واتساب", fEmail: "البريد الإلكتروني",
    fWilaya: "الولاية", fWilayaOpt: "الولاية (اختياري)", fAddress: "عنوان التوصيل الكامل",
    phName: "الاسم واللقب", phPhone: "0X XX XX XX XX", phEmail: "you@example.com",
    phWilaya: "مثال: سطيف", phAddress: "الشارع، المدينة…",
    deliveryHint: "📦 تصلك وثيقة التسجيل (مع رمز الدخول) عبر شركة التوصيل، وتدفعين عند الاستلام.",
    ficheTitle: "📝 وثيقة التسجيل، كيف تعمل؟",
    ficheIntro: "تفضّلين عدم الدفع عبر الإنترنت؟ نرسل لكِ وثيقة تسجيل ورقية عبر شركة التوصيل. تملئينها، تدفعين عند الاستلام، ثم يُفتح لكِ الوصول.",
    ficheSteps: [
      "تملئين عنوانكِ أدناه.",
      "تُحضر لكِ شركة التوصيل وثيقة التسجيل إلى عنوانكِ.",
      "تدفعين عند الاستلام (الدفع عند التوصيل).",
      "يُفتح لكِ الوصول إلى التكوين بعد الدفع.",
    ],
    ficheDelay: "⏱️ مدة الاستلام: من 3 إلى 5 أيام عمل حسب ولايتكِ.",
    ficheImgLegende: "هكذا تبدو الوثيقة التي ستصلكِ:",
    ficheImgAlt: "نموذج وثيقة التسجيل",
    promoLabel: "كود الهدية / التخفيض", promoPh: "مثال: SARAH500", promoOptional: "(اختياري)",
    consent: "أوافق على أن يتم التواصل معي من طرف Arazzo Formation بخصوص تسجيلي.",
    errConsent: "يرجى الموافقة لكي نتمكن من التواصل معك.",
    errValidation: "يرجى إدخال اسمك وبريدك الإلكتروني.",
    errAddress: "يرجى إدخال عنوان التوصيل.",
    note: "معلوماتك تبقى خاصة وتُستعمل لتسجيلك فقط.",
    cta: "أريد التسجيل", send: "جارٍ الإرسال…",
    doneContactTitle: "شكرًا لك! تم التسجيل", doneContactBody: "تم إرسال طلبك. سنتواصل معك قريبًا لإتمام تسجيلك. 🌸",
    doneDeliveryTitle: "تم تسجيل طلبك 📦", doneDeliveryBody: "نحضّر وثيقة تسجيلك (مع رمز الدخول). تصلك عبر شركة التوصيل — وتدفعين عند الاستلام. 🌸",
    pied: "Arazzo · مدرسة الخياطة", toggle: "Français",
  },
  fr: {
    dir: "ltr",
    eyebrow: "🎓 Formation en ligne",
    modePlatform: "🖥️ Sur la plateforme", modeRythme: "⏳ À votre rythme", modeAcces: "♾️ Accès à vie",
    sessionsLabel: (n: number) => `📚 ${n} séance${n > 1 ? "s" : ""}`,
    seatsTitle: "Places de la prochaine promo",
    placesLeft: (n: number) => (n <= 0 ? "Complet" : `Plus que ${n} place${n > 1 ? "s" : ""} !`),
    interestedCount: (n: number) => `${n} intéressée${n > 1 ? "s" : ""} en ce moment`,
    takeSeat: "Je prends ma place", seatsFull: "Complet — liste d’attente",
    sentBadge: "✓ Votre demande est envoyée — envoyez la preuve pour confirmer.",
    platformLink: "📚 Les cours se déroulent sur notre plateforme Arazzo Formation →",
    presentielTitle: "Je préfère en présentiel", presentielSub: "En groupe, au centre à Sétif",
    programBtn: "📋 Voir le programme détaillé", program: "Le programme",
    packTitle: "Ce que contient le pack", packIncludes: "Deux formations réunies en un pack",
    packSee: "Voir la formation", packValue: "Valeur totale", packEco: (n: string) => `🎁 Vous économisez ${n}`,
    testPhrase: "Vous ne savez pas par où commencer ? Vous avez quelques bases à développer ? Faites le test de niveau.",
    testBtn: "📝 Faire le test de niveau",
    noteInscTitle: "💡 Comment votre place est-elle gardée ?",
    noteInscBody: "Pour garder votre place, il faut terminer l’inscription par le paiement. Dès que le paiement est envoyé, votre inscription est instantanée : votre place est réservée immédiatement.",
    formTitle: "Je veux m’inscrire",
    methodTitle: "Comment souhaitez-vous régler ?",
    methodDelivery: "📝 Je préfère une fiche d’inscription", methodDeliverySub: "Reçue par livraison · paiement à la réception",
    methodPaid: "💳 Je paie avec CCP / BaridiMob", methodPaidSub: "Vous enverrez la preuve de paiement",
    paidHint: "Effectuez votre versement CCP ou BaridiMob, puis joignez le reçu. Nous confirmons le paiement et activons votre accès.",
    fProof: "Reçu de paiement (photo ou PDF)", proofChoose: "Cliquez pour joindre le reçu (JPG · PNG · PDF)",
    fAmount: "Montant versé (DA)", phAmount: "ex. 4500", fRef: "N° de transaction", phRef: "optionnel", refOptional: "(optionnel)",
    onlineHint: "Après avoir validé, vous pourrez joindre votre preuve de paiement (photo ou PDF du reçu).",
    payTitle: "Presque fini !",
    paySub: (n: string) => `Effectuez votre versement pour ${n}, puis envoyez-nous la preuve.`,
    iPaid: "J’ai effectué mon paiement",
    proofTitle: "Envoyer ma preuve",
    uploading: "Envoi du fichier…", fileJoined: "✓ Preuve jointe.", proofSend: "Envoyer ma preuve",
    errProof: "Merci de joindre votre reçu de paiement.",
    doneProofTitle: "Preuve de paiement reçue 🌸", doneProofBody: "Merci ! Nous vérifions le paiement puis activons votre accès — vous recevrez vos identifiants par e-mail. 🌸",
    fName: "Prénom et nom", fPhone: "WhatsApp", fEmail: "E-mail",
    fWilaya: "Wilaya", fWilayaOpt: "Wilaya (optionnel)", fAddress: "Adresse de livraison complète",
    phName: "Votre prénom et nom", phPhone: "0X XX XX XX XX", phEmail: "vous@exemple.com",
    phWilaya: "ex. Sétif", phAddress: "Rue, ville…",
    deliveryHint: "📦 Vous recevrez votre fiche d’inscription (avec votre code d’accès) par la société de livraison, à régler à la réception.",
    ficheTitle: "📝 La fiche d’inscription, comment ça marche ?",
    ficheIntro: "Vous préférez ne pas payer en ligne ? Nous vous envoyons une fiche d’inscription papier par la société de livraison. Vous la remplissez, vous réglez à la réception, et votre accès s’ouvre ensuite.",
    ficheSteps: [
      "Vous remplissez votre adresse ci-dessous.",
      "La société de livraison vous apporte la fiche d’inscription à votre adresse.",
      "Vous réglez à la réception (paiement à la livraison).",
      "Votre accès à la formation s’ouvre après le paiement.",
    ],
    ficheDelay: "⏱️ Délai de réception : 3 à 5 jours ouvrables selon votre wilaya.",
    ficheImgLegende: "Voici à quoi ressemble la fiche que vous recevrez :",
    ficheImgAlt: "Modèle de la fiche d’inscription",
    promoLabel: "Code cadeau / promo", promoPh: "Ex. SARAH500", promoOptional: "(optionnel)",
    consent: "J’accepte d’être recontactée par Arazzo Formation au sujet de mon inscription.",
    errConsent: "Merci de cocher la case pour qu’on puisse vous recontacter.",
    errValidation: "Merci d’indiquer votre prénom et votre e-mail.",
    errAddress: "Merci d’indiquer votre adresse de livraison.",
    note: "Vos informations restent privées et servent à vous inscrire.",
    cta: "Je veux m’inscrire", send: "Envoi…",
    doneContactTitle: "Merci ! C’est bien noté", doneContactBody: "Votre demande est envoyée. Nous vous recontactons très vite pour finaliser votre inscription. 🌸",
    doneDeliveryTitle: "Commande enregistrée 📦", doneDeliveryBody: "Nous préparons votre fiche d’inscription (avec votre code d’accès). La société de livraison vous l’apportera — vous réglez à la réception. 🌸",
    pied: "Arazzo · École de couture", toggle: "العربية",
  },
};

function titreAvecAccent(nom: string) {
  const mots = String(nom ?? "").trim().split(/\s+/);
  if (mots.length < 2) return { debut: "", fin: nom ?? "" };
  return { debut: mots.slice(0, -1).join(" "), fin: mots[mots.length - 1] };
}

const cssVar = (k: string, v: string) => ({ [k]: v }) as React.CSSProperties;

export default function FormationLanding({ data, textes }: {
  data: CourseView;
  textes?: { fr?: Record<string, string>; ar?: Record<string, string> };
}) {
  const [langue, setLangue] = useState<"ar" | "fr">("fr");
  const [valeurs, setValeurs] = useState({ full_name: "", phone: "", email: "", wilaya: "", address: "", amount: "", reference: "" });
  const [methode, setMethode] = useState<"delivery" | "paid">("paid");
  const [preuve, setPreuve] = useState<File | null>(null);
  const [accepte, setAccepte] = useState(false);
  const [coupon, setCoupon] = useState("");
  // Vérification du coupon (moteur OS) : remise + total affichés AVANT de valider.
  const [couponInfo, setCouponInfo] = useState<any>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  // Étape 2 : la demande créée (leadId) + les coordonnées de paiement (CCP/BaridiMob).
  const [leadId, setLeadId] = useState<string | null>(null);
  const [payInfo, setPayInfo] = useState<any>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [fait, setFait] = useState<null | "delivery" | "paid">(null);
  // Comme l'OS : le paiement en ligne se fait en DEUX temps. D'abord 3 champs
  // (prénom, WhatsApp, e-mail) ; puis, après avoir validé, l'étape « preuve »
  // (« J'ai payé » → joindre le reçu). Le formulaire reste ainsi minimal.
  const [etape, setEtape] = useState<"form" | "pay">("form");
  const [aPaye, setAPaye] = useState(false);
  const [showTest, setShowTest] = useState(false);
  // Aperçu du programme d'une formation du pack, en pop-up (sans quitter la page).
  const [apercuProg, setApercuProg] = useState<{ title: string; program_url?: string | null } | null>(null);
  const testSlug = langue === "ar" ? "niveau-couture-ar" : "niveau-couture";

  useEffect(() => {
    try {
      const g = window.localStorage.getItem(CLE_LANGUE);
      if (g === "fr" || g === "ar") setLangue(g);
    } catch { /* stockage indisponible */ }
    // Depuis l'e-mail de paiement : `?req=<id>` ouvre DIRECTEMENT l'étape « joindre
    // le reçu » pour cette demande ; `?methode=fiche` présélectionne la fiche.
    try {
      const p = new URLSearchParams(window.location.search);
      const req = p.get("req");
      if (req) { setLeadId(req); setEtape("pay"); setAPaye(true); }
      if (p.get("methode") === "fiche") setMethode("delivery");
      // 🔗 23/11 : lien envoyé en DM « …?lang=ar&code=FLASH-XXXX » → page en arabe, code déjà écrit ET appliqué
      // (prix remisé affiché) : la personne n'a rien à taper ; on descend directement au formulaire.
      const lang = p.get("lang");
      if (lang === "ar" || lang === "fr") setLangue(lang);
      const code = (p.get("code") ?? "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 40);
      if (code) {
        setCoupon(code);
        verifierCoupon(code);
        window.setTimeout(() => document.getElementById("pl-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 600);
      }
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Prix numérique (pour la remise du coupon et la valeur d'achat).
  const prixNum = data.price_amount ?? data.pack_prix ?? null;
  // Total à payer après remise éventuelle.
  const totalAPayer = (couponInfo?.valid && couponInfo?.discount?.amount_after != null)
    ? Number(couponInfo.discount.amount_after) : prixNum;

  function changerLangue() {
    setLangue((l) => {
      const suite = l === "ar" ? "fr" : "ar";
      try { window.localStorage.setItem(CLE_LANGUE, suite); } catch { /* ignore */ }
      return suite;
    });
  }

  // Textes par défaut + éventuels textes personnalisés dans l'OS (par-dessus).
  const t = { ...T[langue], ...(textes?.[langue] ?? {}) };
  const set = (k: string, v: string) => setValeurs((s) => ({ ...s, [k]: v }));

  // ÉTAPE 1 — le formulaire minimal (prénom · WhatsApp · e-mail + mode de règlement).
  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    if (!accepte) { setErreur(t.errConsent); return; }
    if (methode === "paid") {
      if (!valeurs.full_name.trim() || !valeurs.email.trim()) { setErreur(t.errValidation); return; }
      // En ligne : on CRÉE la demande (sans preuve) → un e-mail part avec les infos
      // de paiement (CCP/BaridiMob) + bouton fiche + bouton confirmer. Puis étape 2.
      setEnvoi(true);
      try {
        const r = await createOnlineEnrollment({
          level: data.niveau,
          course_id: data.courseId,
          full_name: valeurs.full_name.trim(),
          email: valeurs.email.trim(),
          phone: valeurs.phone.trim(),
          wilaya: valeurs.wilaya.trim(),
          amount: totalAPayer ?? null,
          coupon_code: coupon.trim() || "",
          consent: accepte,
          lang: langue,
          utm: utmDeLURL(),
        });
        if (!r.ok) { setErreur(r.error || "Envoi impossible. Réessayez."); setEnvoi(false); return; }
        setLeadId(r.leadId);
        setPayInfo(r.payment ?? null);
        trackLead({ content_name: data.name }); // demande créée → Lead (navigateur).
        setEtape("pay");
        setAPaye(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setErreur("Envoi impossible. Réessayez.");
      } finally { setEnvoi(false); }
      return;
    }
    // Fiche + livraison : demande COD native (paiement à la réception), en un seul temps.
    if (valeurs.address.trim().length < 4) { setErreur(t.errAddress); return; }
    setEnvoi(true);
    try {
      // Pack composé : UNE commande COD au prix du pack, avec toutes les formations
      // membres. Sinon : COD mono-cours classique.
      const r = data.is_pack
        ? await submitDeliveryOrderPack({
          // Le SERVEUR relit le prix et les formations du pack à partir de son slug
          // et revérifie le code promo : rien de financier ne vient du navigateur.
          packSlug: data.niveau,
          full_name: valeurs.full_name.trim(),
          email: valeurs.email.trim(),
          phone: valeurs.phone.trim(),
          wilaya: valeurs.wilaya.trim() || null,
          address: valeurs.address.trim(),
          coupon_code: coupon.trim() || undefined,
        })
        : await submitDeliveryOrder({
          courseId: data.courseId,
          slug: data.niveau,
          full_name: valeurs.full_name.trim(),
          email: valeurs.email.trim(),
          phone: valeurs.phone.trim(),
          wilaya: valeurs.wilaya.trim() || null,
          address: valeurs.address.trim(),
          coupon_code: coupon.trim() || undefined,
        });
      if (r.ok) {
        trackLead({ content_name: data.name }); // Conversion : demande « fiche » envoyée → Lead.
        setFait("delivery");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErreur(r.error || "Envoi impossible. Réessayez.");
      }
    } catch {
      setErreur("Envoi impossible. Réessayez.");
    } finally { setEnvoi(false); }
  }

  // ÉTAPE 2 — la preuve de paiement (« J'ai payé » → joindre le reçu). On téléverse
  // le reçu puis on dépose la demande + la preuve ; Arazzo OS la rapatrie et la valide.
  async function envoyerPreuve() {
    setErreur(null);
    if (!preuve) { setErreur(t.errProof); return; }
    if (!leadId) { setErreur("Session expirée — recommencez l'inscription."); return; }
    setEnvoi(true);
    try {
      const up = await uploadOnlineProof(preuve as File);
      if (!up.ok || !up.path) { setErreur(up.error || "Envoi du reçu échoué."); setEnvoi(false); return; }
      // On ATTACHE la preuve à la demande déjà créée (leadId). Arazzo OS la rapatrie et valide.
      const r = await attachOnlineProof({
        leadId,
        proof_path: up.path,
        amount: valeurs.amount.trim() || totalAPayer || null,
        method: "ccp",
        reference: valeurs.reference.trim() || "",
      });
      if (r.ok) {
        // Conversion : preuve ENVOYÉE (en attente) → PaymentProofSubmitted (pas un achat).
        trackPaymentProofSubmitted({ content_name: data.name, content_category: "formation", value: Number(valeurs.amount) || totalAPayer || undefined });
        setFait("paid"); window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErreur(r.error === "validation_failed" ? "Merci de vérifier vos informations." : (r.error || "Envoi impossible. Réessayez."));
      }
    } catch {
      setErreur("Envoi impossible. Réessayez.");
    } finally { setEnvoi(false); }
  }

  // Vérifie le code promo (moteur OS) et affiche la remise + le total AVANT de valider.
  async function verifierCoupon(codeDuLien?: unknown) {
    const code = (typeof codeDuLien === "string" ? codeDuLien : coupon).trim();
    if (!code) return;
    setCouponBusy(true); setCouponInfo(null);
    try {
      const r = await validateOnlineCoupon({
        code, slug: data.niveau, amount: prixNum ?? null,
        email: valeurs.email.trim() || undefined, phone: valeurs.phone.trim() || undefined,
      });
      setCouponInfo(r.ok ? r.result : { valid: false, message: r.error || "Code invalide." });
    } catch {
      setCouponInfo({ valid: false, message: "Vérification impossible." });
    } finally { setCouponBusy(false); }
  }

  const nomAffiche = (langue === "ar" && data.name_ar) ? data.name_ar : data.name;
  const { debut, fin } = titreAvecAccent(nomAffiche);
  const presentielUrl = `/presentiel/presentiel-${data.niveau}`;

  return (
    <div className="pl" dir={t.dir}>
      <LandingStyles />
      <NavLanding />


      <button type="button" className="pl-langue" onClick={changerLangue} aria-label={t.toggle}>
        🌐 {t.toggle}
      </button>

      {/* ---------------------------------------------------- Bandeau (hero) --- */}
      <header className="pl-hero">
        <div className="pl-hero-in">
          <div className="pl-marque">
            <a href="/offres" style={{ display: "inline-flex", alignItems: "center", gap: 11, textDecoration: "none", color: "inherit" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pl-logo" src="/arazzo-icon.png" alt="Arazzo" width={40} height={40} />
              <span className="pl-marque-nom">Arazzo <em>Formation</em></span>
            </a>
          </div>
          {/* Vidéo d'en-tête du niveau (tableau, coupe, machine) — en premier. */}
          <VideoEntete slug={data.niveau} ar={langue === "ar"} />
          <span className="pl-eyebrow">{t.eyebrow}</span>
          <h1 className="pl-titre">{debut ? <>{debut} </> : null}<em>{fin}</em></h1>
          {data.tagline ? <p className="pl-tagline">{data.tagline}</p> : null}
          <div className="pl-specs">
            {data.price_label ? <span className="pl-spec pl-spec-prix">💳 {data.price_label}</span> : null}
            {data.sessions_count ? <span className="pl-spec">{t.sessionsLabel(data.sessions_count)}</span> : null}
            <span className="pl-spec">{t.modePlatform}</span>
            <span className="pl-spec">{t.modeRythme}</span>
            <span className="pl-spec">{t.modeAcces}</span>
          </div>
          <a className="pl-platform-link" href="/formations" target="_blank" rel="noreferrer">
            {t.platformLink}
          </a>
        </div>
      </header>

      {/* Photos du cours + séquences de 10 s (la formatrice explique). */}
      <GaleriePresentiel slug={data.niveau} ar={langue === "ar"} />

      {/* --------------------------------------------------------- Contenu --- */}
      <div className="pl-wrap">
        <div className="pl-card">
          {fait ? (
            <div className="pl-merci">
              <div className="pl-check" aria-hidden="true">{fait === "delivery" ? "📦" : fait === "paid" ? "💳" : "✓"}</div>
              <h1 className="pl-titre pl-titre-dark">{fait === "delivery" ? t.doneDeliveryTitle : fait === "paid" ? t.doneProofTitle : t.doneContactTitle}</h1>
              <p>{fait === "delivery" ? t.doneDeliveryBody : fait === "paid" ? t.doneProofBody : t.doneContactBody}</p>
            </div>
          ) : etape === "pay" ? (
            /* ÉTAPE 2 (paiement en ligne) : « J'ai payé » → joindre le reçu. */
            <div className="pl-form" style={cssVar("--d", ".05s")}>
              <h2 className="pl-h2">{t.payTitle}</h2>
              <p className="pl-lede" style={{ margin: "0 0 12px" }}>{t.paySub(nomAffiche)}</p>

              {/* Coordonnées de paiement (CCP/BaridiMob) — lues dans le LMS, aussi
                  envoyées par e-mail. Le montant tient compte de la remise. */}
              <div className="pl-fiche" style={{ marginTop: 4, marginBottom: 12 }}>
                <h3 className="pl-h2" style={{ fontSize: "1.05rem", margin: "0 0 8px" }}>
                  {langue === "ar" ? "معلومات الدفع (CCP / BaridiMob)" : "Coordonnées de paiement (CCP / BaridiMob)"}
                </h3>
                {totalAPayer != null ? (
                  <p className="pl-note" style={{ margin: "0 0 8px", fontWeight: 700 }}>
                    {langue === "ar" ? "المبلغ المطلوب" : "Montant à régler"} : {Number(totalAPayer).toLocaleString("fr-FR")} DA
                  </p>
                ) : null}
                {payInfo ? (
                  <div className="pl-fields">
                    {payInfo.beneficiary_name ? <div className="pl-kv"><span>{langue === "ar" ? "المستفيد" : "Bénéficiaire"}</span><strong>{payInfo.beneficiary_name}</strong></div> : null}
                    {payInfo.account_number ? <div className="pl-kv"><span>N° CCP</span><strong style={{ fontFamily: "monospace" }}>{payInfo.account_number}</strong></div> : null}
                    {payInfo.account_key ? <div className="pl-kv"><span>{langue === "ar" ? "المفتاح" : "Clé"}</span><strong style={{ fontFamily: "monospace" }}>{payInfo.account_key}</strong></div> : null}
                    {payInfo.rip ? <div className="pl-kv"><span>RIP (BaridiMob)</span><strong style={{ fontFamily: "monospace" }}>{payInfo.rip}</strong></div> : null}
                  </div>
                ) : (
                  <p className="pl-note" style={{ margin: 0 }}>{t.paidHint}</p>
                )}
                <p className="pl-note" style={{ margin: "8px 0 0", color: "var(--ink-3)" }}>
                  📧 {langue === "ar" ? "أرسلنا لك هذه المعلومات بالبريد الإلكتروني أيضًا." : "Nous vous avons aussi envoyé ces informations par e-mail."}
                </p>
              </div>

              {!aPaye ? (
                <button type="button" className="pl-cta" onClick={() => { setErreur(null); setAPaye(true); }}>
                  {t.iPaid}
                </button>
              ) : (
                <>
                  <h3 className="pl-h2" style={{ fontSize: "1.05rem", margin: "14px 0 4px" }}>{t.proofTitle}</h3>
                  <div className="pl-fields">
                    <label className="pl-field pl-field-full">
                      <span>{t.fProof}</span>
                      <input type="file" accept="image/jpeg,image/png,application/pdf"
                        onChange={(e) => setPreuve(e.target.files?.[0] ?? null)} />
                      <small style={{ color: "var(--ink-3)" }}>{preuve ? preuve.name : t.proofChoose}</small>
                    </label>
                    <label className="pl-field pl-field-full">
                      <span>{t.fAmount} <em>{t.refOptional}</em></span>
                      <input type="number" inputMode="numeric" min={0} value={valeurs.amount} placeholder={t.phAmount}
                        onChange={(e) => set("amount", e.target.value)} />
                    </label>
                  </div>
                  <button type="button" className="pl-cta" disabled={envoi || !preuve} onClick={envoyerPreuve}>
                    {envoi ? t.send : t.proofSend}
                  </button>
                </>
              )}
              {erreur ? <div className="pl-erreur">{erreur}</div> : null}
              <button type="button" className="pl-lien-retour"
                onClick={() => { setEtape("form"); setAPaye(false); setErreur(null); }}>
                ← {t.formTitle}
              </button>
            </div>
          ) : (
            <>
              {/* Jauge de places (poussée par l'OS) : « prise » = inscription validée,
                  « intéressée » = en cours. Même bloc que la landing OS. */}
              {data.seats ? (
                <SeatsBanner
                  seats={data.seats as any}
                  t={t}
                  groupInfo={data.seats.groupe ?? null}
                  onTake={() => { const el = document.getElementById("pl-form"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }}
                />
              ) : null}

              {/* Bloc PACK : les formations réunies côte à côte + prix barré → prix pack. */}
              {data.is_pack ? (
                <section className="pl-section pl-packbox" style={cssVar("--d", ".03s")}>
                  <h2 className="pl-h2">🎁 {t.packTitle}</h2>
                  <p className="pl-lede" style={{ margin: "0 0 14px" }}>{t.packIncludes}</p>
                  <div className="pl-pack-duo">
                    {(data.pack_courses ?? []).map((c: any, i: number) => (
                      <div className="pl-pack-carte" key={c.id || i}>
                        <span className="pl-pack-carte-num">{i + 1}</span>
                        <span className="pl-pack-carte-t">{c.title}</span>
                        {c.prix != null ? <span className="pl-pack-carte-prix">{Number(c.prix).toLocaleString("fr-FR")} DA</span> : null}
                        <button type="button" className="pl-pack-carte-lien"
                          style={{ border: 0, background: "none", cursor: "pointer", font: "inherit" }}
                          onClick={() => setApercuProg({ title: c.title, program_url: c.program_url })}>
                          {t.packSee} →
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="pl-pack-offre">
                    {(data.pack_eco ?? 0) > 0 ? (
                      <div className="pl-pack-prix">
                        <span className="pl-pack-val">{t.packValue}</span>
                        <span className="pl-pack-cumul">{Number(data.pack_cumul ?? 0).toLocaleString("fr-FR")} DA</span>
                        <span className="pl-pack-fleche" aria-hidden="true">→</span>
                        <span className="pl-pack-net">{Number(data.pack_prix ?? 0).toLocaleString("fr-FR")} DA</span>
                      </div>
                    ) : (
                      <div className="pl-pack-prix"><span className="pl-pack-net">{Number(data.pack_prix ?? 0).toLocaleString("fr-FR")} DA</span></div>
                    )}
                    {(data.pack_eco ?? 0) > 0 ? <div className="pl-pack-eco">{t.packEco(`${Number(data.pack_eco ?? 0).toLocaleString("fr-FR")} DA`)}</div> : null}
                  </div>
                </section>
              ) : null}

              {/* Deux accès côte à côte : présentiel + programme (pas pour un pack). */}
              {!data.is_pack ? (
              <div className="pl-actions" style={{ ...cssVar("--d", ".1s"), gridTemplateColumns: data.program_url ? "1fr 1fr" : "1fr" }}>
                <a className="pl-ghost pl-ghost-alt" href={presentielUrl}>
                  <span className="pl-ghost-ico">🏫</span>
                  <span>
                    <strong>{t.presentielTitle}</strong>
                    <small>{t.presentielSub}</small>
                  </span>
                </a>
                {data.program_url ? (
                  <a className="pl-ghost" href={data.program_url} target="_blank" rel="noreferrer">
                    <span className="pl-ghost-ico">📋</span>
                    <span>
                      <strong>{t.programBtn}</strong>
                      <small>{t.program}</small>
                    </span>
                  </a>
                ) : null}
              </div>
              ) : null}

              {/* Invitation au test de niveau — pas pour un pack (plusieurs formations). */}
              {!data.is_pack ? (
              <div className="pl-testbox" style={cssVar("--d", ".16s")}>
                <p>{t.testPhrase}</p>
                <button type="button" className="pl-testbtn" onClick={() => setShowTest(true)}>{t.testBtn}</button>
              </div>
              ) : null}

              {/* Note « comment votre place est gardée » — propre à l'en ligne. */}
              <details className="pl-acc" style={cssVar("--d", ".18s")}>
                <summary>{t.noteInscTitle}</summary>
                <div className="pl-acc-body"><p>{t.noteInscBody}</p></div>
              </details>

              {/* Formulaire minimal (back natif LMS) : prénom · WhatsApp · e-mail,
                  puis le choix ENCADRÉ du mode de règlement — comme l'OS. */}
              <form id="pl-form" className="pl-form" onSubmit={envoyer} style={cssVar("--d", ".25s")}>
                <h2 className="pl-h2">{t.formTitle}</h2>

                {/* Seulement 3 champs à remplir. */}
                <div className="pl-fields">
                  <label className="pl-field pl-field-full">
                    <span>{t.fName}</span>
                    <input value={valeurs.full_name} required placeholder={t.phName}
                      onChange={(e) => set("full_name", e.target.value)} />
                  </label>
                  <label className="pl-field">
                    <span>{t.fPhone}</span>
                    <input type="tel" value={valeurs.phone} required placeholder={t.phPhone}
                      onChange={(e) => set("phone", e.target.value)} />
                  </label>
                  <label className="pl-field">
                    <span>{t.fEmail}</span>
                    <input type="email" value={valeurs.email} required placeholder={t.phEmail}
                      onChange={(e) => set("email", e.target.value)} />
                  </label>
                </div>

                {/* Choix ENCADRÉ du mode de règlement — bien visible : la personne
                    comprend qu'elle doit choisir. */}
                <fieldset className="pl-methodes">
                  <legend>{t.methodTitle}</legend>
                  <div className="pl-methodes-grid">
                    <button type="button" className="pl-methode" data-on={methode === "paid"}
                      onClick={() => setMethode("paid")}>
                      <strong>{t.methodPaid}</strong>
                      <small>{t.methodPaidSub}</small>
                    </button>
                    <button type="button" className="pl-methode" data-on={methode === "delivery"}
                      onClick={() => setMethode("delivery")}>
                      <strong>{t.methodDelivery}</strong>
                      <small>{t.methodDeliverySub}</small>
                    </button>
                  </div>
                </fieldset>

                {/* En ligne : un simple rappel (la preuve se joint à l'étape suivante). */}
                {methode === "paid" ? (
                  <p className="pl-note" style={{ marginTop: 8 }}>📤 {t.onlineHint}</p>
                ) : null}

                {/* Fiche + livraison : l'explication + le modèle + l'adresse, JUSTE
                    sous le cadre « Je préfère une fiche d'inscription ». */}
                {methode === "delivery" ? (
                  <div className="pl-fiche" style={{ marginTop: 12 }}>
                    <h3 className="pl-h2" style={{ fontSize: "1.05rem", margin: "0 0 6px" }}>{t.ficheTitle}</h3>
                    <p className="pl-lede" style={{ margin: "0 0 10px" }}>{t.ficheIntro}</p>
                    <ol className="pl-fiche-steps">
                      {t.ficheSteps.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ol>
                    <p className="pl-note" style={{ margin: "8px 0 12px", fontWeight: 600 }}>{t.ficheDelay}</p>
                    <p className="pl-note" style={{ margin: "0 0 6px" }}>{t.ficheImgLegende}</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="pl-fiche-img" src="/fiche-inscription-modele.png" alt={t.ficheImgAlt}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                    <div className="pl-fields" style={{ marginTop: 12 }}>
                      <label className="pl-field pl-field-full">
                        <span>{t.fAddress}</span>
                        <input value={valeurs.address} required placeholder={t.phAddress}
                          onChange={(e) => set("address", e.target.value)} />
                      </label>
                      <label className="pl-field pl-field-full">
                        <span>{t.fWilaya}</span>
                        <input value={valeurs.wilaya} placeholder={t.phWilaya}
                          onChange={(e) => set("wilaya", e.target.value)} />
                      </label>
                    </div>
                  </div>
                ) : null}

                {/* Code cadeau / promo (Live) — VÉRIFIÉ (moteur OS) : la remise et
                    le total à payer s'affichent AVANT de valider l'inscription. */}
                <label className="pl-field pl-field-full" style={{ marginTop: 14 }}>
                  <span>🎁 {t.promoLabel} <em>{t.promoOptional}</em></span>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <input value={coupon} placeholder={t.promoPh}
                      style={{ textTransform: "uppercase", flex: 1, minWidth: 150 }}
                      onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setCouponInfo(null); }} />
                    <button type="button" className="pl-cta" style={{ width: "auto", margin: 0, padding: "0 18px" }}
                      onClick={verifierCoupon} disabled={couponBusy || !coupon.trim()}>
                      {couponBusy ? "…" : (langue === "ar" ? "تطبيق" : "Appliquer")}
                    </button>
                  </div>
                </label>
                {couponInfo ? (
                  couponInfo.valid ? (
                    <div className="pl-erreur" style={{ background: "#ecfdf5", color: "#065f46", borderColor: "#6ee7b7" }}>
                      {couponInfo.discount && couponInfo.discount.amount_after != null
                        ? (langue === "ar"
                          ? `✅ تخفيض ${Number(couponInfo.discount.discount).toLocaleString("fr-FR")} دج — تدفعين ${Number(couponInfo.discount.amount_after).toLocaleString("fr-FR")} دج`
                          : `✅ Remise de ${Number(couponInfo.discount.discount).toLocaleString("fr-FR")} DA — vous payez ${Number(couponInfo.discount.amount_after).toLocaleString("fr-FR")} DA`)
                        : (langue === "ar" ? "✅ الكود صالح" : "✅ Code valide")}
                    </div>
                  ) : (
                    <div className="pl-erreur">{couponInfo.message || (langue === "ar" ? "الكود غير صالح" : "Code invalide")}</div>
                  )
                ) : null}

                <label className="pl-consent">
                  <input type="checkbox" checked={accepte} onChange={(e) => setAccepte(e.target.checked)} />
                  <span>{t.consent}</span>
                </label>
                {erreur ? <div className="pl-erreur">{erreur}</div> : null}
                <button type="submit" className="pl-cta" disabled={envoi}>
                  {envoi ? t.send : t.cta}
                </button>
                <p className="pl-note">{t.note}</p>
              </form>
            </>
          )}

          <p className="pl-pied">{t.pied}</p>
        </div>
      </div>

      {showTest ? (
        <LevelTestPopup slug={testSlug} langue={langue} utm={utmDeLURL()}
          onClose={() => setShowTest(false)}
          onSubscribe={() => { const el = document.getElementById("pl-form"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }} />
      ) : null}

      {/* Pop-up « programme d'une formation du pack » : reste sur la page. */}
      {apercuProg ? (
        <div className="pl-modal" role="dialog" aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setApercuProg(null); }}>
          <div className="pl-modal-box" dir={t.dir}>
            <div className="pl-modal-tete">
              <h2 className="pl-h2" style={{ margin: 0 }}>{apercuProg.title}</h2>
              <button type="button" className="pl-modal-x" onClick={() => setApercuProg(null)} aria-label="Fermer">✕</button>
            </div>
            {apercuProg.program_url ? (
              <>
                <p className="pl-lede" style={{ margin: "0 0 14px" }}>
                  {langue === "ar"
                    ? "اطّلعي على البرنامج المفصّل لهذا المستوى (وحدة بوحدة) في صفحة مستقلّة."
                    : "Découvrez le programme détaillé de ce niveau (module par module) sur sa page dédiée."}
                </p>
                <a className="pl-cta" href={apercuProg.program_url} target="_blank" rel="noreferrer"
                  style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
                  {langue === "ar" ? "عرض البرنامج المفصّل ↗" : "Voir le programme détaillé ↗"}
                </a>
              </>
            ) : (
              <p className="pl-lede" style={{ margin: 0 }}>{langue === "ar" ? "البرنامج المفصّل قريبًا." : "Le programme détaillé arrive bientôt."}</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
