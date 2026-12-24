"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { mergeCartOnLogin } from "@/app/actions/cart";
import { confirmAccountByEmail } from "@/app/actions/auth";
import { verifierAvantCompte } from "@/app/actions/verification";
import { CaseAntiRobot, CLE_TURNSTILE } from "@/components/security/case-anti-robot";
import { requestPasswordReset } from "@/app/actions/forgot-password";
import { requestMagicLink } from "@/app/actions/magic-link";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { isRtl, type Lang } from "@/lib/store-i18n";
import { LogoEcole } from "@/components/ecole/logo-ecole";

const T = {
  fr: {
    home: "Accueil Arazzo", title: "Bon retour parmi nous", subtitle: "Connectez-vous à votre espace de couture.",
    emailPh: "E-mail ou numéro de téléphone", pwdPh: "Mot de passe", forgot: "Mot de passe oublié ?",
    signIn: "Se connecter", signingIn: "Connexion…", or: "ou", magic: "Recevoir un lien magique",
    noAccount: "Pas encore de compte ?", register: "S'inscrire",
    errCreds: "Email ou mot de passe incorrect.", errEmail: "Veuillez saisir votre email.",
    otherDevice: "Votre compte vient d'être utilisé sur un autre appareil. Pour votre sécurité, reconnectez-vous ici.",
    sentTitle: "Lien envoyé !", sentBody: "Vérifiez votre boîte mail et cliquez sur le lien pour vous connecter.",
    back: "← Revenir à la connexion", show: "Afficher le mot de passe", hide: "Masquer le mot de passe",
    ecole: { titre: "Se connecter", sous: "Votre e-mail et votre mot de passe, c’est tout.", autre: (n: string) => `Ce navigateur est encore ouvert sur le compte d’une autre école. Entrez l’e-mail et le mot de passe de ${n} : son compte prendra la place.`, deja: "Vous êtes déjà connectée avec", continuer: "Continuer avec ce compte", nouvelle: "Nouvelle élève ?", creer: "Créer mon compte", retour: "← La page de l’école" },
  },
  ar: {
    home: "الصفحة الرئيسية", title: "مرحبًا بعودتك", subtitle: "سجّلي الدخول إلى مساحتك للخياطة.",
    emailPh: "الإيميل ولا رقم الهاتف", pwdPh: "كلمة المرور", forgot: "هل نسيت كلمة المرور؟",
    signIn: "تسجيل الدخول", signingIn: "جارٍ الدخول…", or: "أو", magic: "استلام رابط سحري",
    noAccount: "ليس لديك حساب؟", register: "إنشاء حساب",
    errCreds: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", errEmail: "يرجى إدخال بريدك الإلكتروني.",
    otherDevice: "تم استخدام حسابك على جهاز آخر. لأمانك، يرجى تسجيل الدخول من جديد هنا.",
    sentTitle: "تم إرسال الرابط!", sentBody: "تحقّقي من بريدك واضغطي على الرابط لتسجيل الدخول.",
    back: "← العودة لتسجيل الدخول", show: "إظهار كلمة المرور", hide: "إخفاء كلمة المرور",
    ecole: { titre: "تسجيل الدخول", sous: "بريدك الإلكتروني وكلمة المرور، هذا كل شيء.", autre: (n: string) => `هذا المتصفح ما زال مفتوحًا على حساب مدرسة أخرى. أدخلي البريد الإلكتروني وكلمة المرور الخاصين بـ ${n} وسيحلّ حسابها محلّه.`, deja: "أنتِ متصلة بالفعل بـ", continuer: "المتابعة بهذا الحساب", nouvelle: "طالبة جديدة؟", creer: "إنشاء حسابي", retour: "صفحة المدرسة ←" },
  },
  en: {
    home: "Arazzo home", title: "Welcome back", subtitle: "Sign in to your couture space.",
    emailPh: "Email or phone number", pwdPh: "Password", forgot: "Forgot password?",
    signIn: "Sign in", signingIn: "Signing in…", or: "or", magic: "Get a magic link",
    noAccount: "No account yet?", register: "Sign up",
    errCreds: "Wrong email or password.", errEmail: "Please enter your email.",
    otherDevice: "Your account was just used on another device. For your security, please sign in again here.",
    sentTitle: "Link sent!", sentBody: "Check your inbox and click the link to sign in.",
    back: "← Back to sign in", show: "Show password", hide: "Hide password",
    ecole: { titre: "Sign in", sous: "Your email and password, that’s all.", autre: (n: string) => `This browser is still signed in to another school’s account. Enter the email and password of ${n} to switch to it.`, deja: "You are already signed in as", continuer: "Continue with this account", nouvelle: "New student?", creer: "Create my account", retour: "← The school’s page" },
  },
} as const;

/**
 * 📱 23/11 : les élèves inscrites PAR MESSAGE (Instagram / Facebook) sans e-mail ont un compte au nom de leur
 * numéro (« 0555123456@tel.formation-arazzo.store », créé par l'OS) : elles se connectent en tapant juste leur
 * numéro. Un e-mail reste un e-mail.
 */
export function identifiantVersEmail(saisie: string): string {
  const s = String(saisie ?? "").trim();
  if (s.includes("@")) return s.toLowerCase();
  let chiffres = s.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");
  if (chiffres.startsWith("00213")) chiffres = `0${chiffres.slice(5)}`;
  else if (chiffres.startsWith("213")) chiffres = `0${chiffres.slice(3)}`;
  else if (chiffres.length === 9) chiffres = `0${chiffres}`;
  if (/^0[5-7]\d{8}$/.test(chiffres)) return `${chiffres}@tel.formation-arazzo.store`;
  // 🌍 30/11 : numéro ÉTRANGER (« +974 33217300 », « 0097433217300 ») — compte créé par l'OS au format « +97433217300@… ».
  const inter = chiffres.replace(/^00/, "");
  if ((/^\s*(\+|00)/.test(s) || inter.length >= 10) && inter.length >= 8 && inter.length <= 15 && !inter.startsWith("0")) {
    return `+${inter}@tel.formation-arazzo.store`;
  }
  return s;
}

/** 🔑 24/12 — La connexion d'une école partenaire (/ecole/<nom>/connexion) : son logo, e-mail + mot de passe, rien d'autre. */
export type EcoleConnexion = { nom: string; logo_url: string | null; page: string };

export function LoginForm({ lang = "fr", ecole = null, dejaConnectee = null, autreEcole = false }: {
  lang?: Lang;
  ecole?: EcoleConnexion | null;
  /** Le compte déjà ouvert dans ce navigateur (masqué), quand ce n'est pas celui de l'école. */
  dejaConnectee?: string | null;
  /** Le navigateur est ouvert sur le compte d'une AUTRE école : on ne propose pas de « continuer » avec lui. */
  autreEcole?: boolean;
}) {
  const t = T[lang];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [notice, setNotice] = useState("");
  // La case anti-robots (Cloudflare) : un jeton par tentative de connexion.
  const [jeton, setJeton] = useState("");
  const [remise, setRemise] = useState(0);
  const [casePanne, setCasePanne] = useState(false);

  // Message si l'élève a été déconnecté parce que son compte a été utilisé ailleurs.
  useEffect(() => {
    // Lien de l'e-mail d'accès (« Accéder à ma formation ») : l'e-mail est déjà rempli, il reste le mot de passe.
    const prerempli = (new URLSearchParams(window.location.search).get("email") ?? "").replace(/\s+/g, "").slice(0, 200);
    if (prerempli.includes("@")) setEmail(prerempli);
    const tel = (new URLSearchParams(window.location.search).get("tel") ?? "").replace(/[^\d+]/g, "").slice(0, 20);
    if (tel) setEmail(tel);
    if (new URLSearchParams(window.location.search).get("error") === "autre_appareil") {
      setNotice(t.otherDevice);
    }
  }, [t.otherDevice]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (CLE_TURNSTILE && !jeton && !casePanne) { setError("Cochez la case « Je ne suis pas un robot »."); setLoading(false); return; }
    const humain = await verifierAvantCompte({ jeton, sansCase: casePanne && !jeton }).catch(() => ({ ok: true as const }));
    setRemise((n) => n + 1); // le jeton ne sert qu'une fois
    if (!humain.ok) { setError(humain.erreur); setLoading(false); return; }

    const supabase = createClient();
    const mail = identifiantVersEmail(email);
    let { error } = await supabase.auth.signInWithPassword({ email: mail, password });
    // Mot de passe COLLÉ depuis l'e-mail d'accès : certaines messageries y glissent des espaces ou un retour à la
    // ligne (mot de passe coupé en deux). Refusé tel quel → on réessaie une fois sans ces espaces.
    const sansEspaces = password.replace(/\s+/g, "");
    if (error && sansEspaces !== password && sansEspaces) {
      ({ error } = await supabase.auth.signInWithPassword({ email: mail, password: sansEspaces }));
    }

    // Compte « non confirmé » (ancienne inscription bloquée) → on confirme
    // automatiquement puis on retente. Le mot de passe est revalidé à la 2ᵉ tentative.
    if (error && /confirm/i.test(error.message)) {
      const r = await confirmAccountByEmail(mail);
      if (r.ok) ({ error } = await supabase.auth.signInWithPassword({ email: mail, password }));
    }

    if (error) {
      setError(t.errCreds);
      setLoading(false);
      return;
    }

    fetch("/api/auth/log-login", { method: "POST" }).catch(() => {});
    await mergeCartOnLogin().catch(() => {});

    const redirect = new URLSearchParams(window.location.search).get("redirect");
    // Le premier espace selon le compte : formatrice → espace formateur ; élève → le feed communauté.
    const target = redirect && redirect.startsWith("/") ? redirect : ecole ? "/mon-espace" : "/mon-espace?depuis=connexion";
    // Navigation « dure » (rechargement complet) plutôt que router.push() :
    // garantit que le middleware/serveur reçoivent immédiatement les cookies de
    // session fraîchement posés. Corrige le blocage en PWA où l'app restait figée
    // après la saisie des identifiants jusqu'à une fermeture/réouverture.
    window.location.assign(target);
  }

  async function handleMagicLink() {
    if (!email) {
      setError(t.errEmail);
      return;
    }
    setLoading(true);
    setError("");
    // Envoi via Resend (email personnalisé du site), pas le système Supabase.
    await requestMagicLink(email);
    setMagicSent(true);
    setLoading(false);
  }

  /** Mot de passe oublié : envoi via Resend (pas le système email Supabase, non configuré). */
  async function handleForgotPassword() {
    if (!email) {
      setError(t.errEmail);
      return;
    }
    setLoading(true);
    setError("");
    await requestPasswordReset(email);
    setMagicSent(true);
    setLoading(false);
  }

  const inputCls =
    "w-full ps-10 pe-3 py-2.5 rounded-xl border border-cream-200 bg-cream-50/60 text-sm text-violet-950 placeholder:text-violet-950/35 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-400 transition-all";

  return (
    <div dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen w-full flex items-center justify-center bg-cream-DEFAULT px-4">
      <div aria-hidden className="pointer-events-none fixed inset-0"
        style={{ backgroundImage: "linear-gradient(to right, rgba(91,22,249,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(91,22,249,0.035) 1px, transparent 1px)", backgroundSize: "27px 27px" }} />

      <div className="relative w-full max-w-sm bg-white rounded-3xl ring-1 ring-violet-950/10 shadow-[0_34px_80px_-40px_rgba(43,18,69,0.55)] p-8 flex flex-col items-center text-violet-950">
        {ecole ? (
          <>
            <Link href={ecole.page} className="flex flex-col items-center gap-3 mb-5">
              <LogoEcole ecole={ecole} className="w-20 h-20 rounded-2xl p-2 text-3xl ring-1 ring-violet-950/10" />
              <span className="font-ecole text-2xl leading-tight text-center">{ecole.nom}</span>
            </Link>
            <h1 className="text-lg font-bold mb-1 text-center">{t.ecole.titre}</h1>
            <p className="text-violet-950/60 text-sm mb-6 text-center font-dm">{t.ecole.sous}</p>
          </>
        ) : (
          <>
            <Link href="/" aria-label={t.home}
              className="flex items-center justify-center w-14 h-14 rounded-2xl bg-cream-50 ring-1 ring-violet-950/10 shadow-sm mb-5">
              <img src="/images/arazzo-icon.png" alt="Arazzo" className="w-10 h-10 rounded-xl" />
            </Link>

            <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-orange-600 mb-2">N° 01 · Atelier</span>
            <h1 className="font-playfair text-2xl font-bold mb-1 text-center">{t.title}</h1>
            <p className="text-violet-950/55 text-sm mb-7 text-center font-dm">{t.subtitle}</p>
          </>
        )}

        {ecole && autreEcole && (
          <p role="status" className="w-full mb-4 rounded-xl bg-cream-50 border border-cream-200 px-4 py-3 text-sm text-violet-950/80 font-dm text-center">
            {t.ecole.autre(ecole.nom)}
          </p>
        )}
        {ecole && dejaConnectee && !autreEcole && (
          <div className="w-full mb-4 rounded-xl bg-cream-50 border border-cream-200 px-4 py-3 text-sm text-violet-950/80 font-dm text-center">
            {t.ecole.deja} <b dir="ltr">{dejaConnectee}</b>.{" "}
            <a href="/mon-espace" className="font-semibold text-orange-600 hover:underline">{t.ecole.continuer}</a>
          </div>
        )}

        {notice && (
          <div className="w-full mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800 font-dm text-center">
            {notice}
          </div>
        )}

        {magicSent ? (
          <div className="w-full text-center py-6">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 mb-4">
              <MailCheck size={26} />
            </span>
            <h2 className="font-playfair text-lg font-bold mb-2">{t.sentTitle}</h2>
            <p className="text-violet-950/55 text-sm font-dm">{t.sentBody}</p>
            <button onClick={() => setMagicSent(false)} className="mt-5 text-sm text-orange-600 font-semibold hover:underline">
              {t.back}
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="w-full flex flex-col gap-3">
            <div className="relative">
              <span className="absolute start-3 top-1/2 -translate-y-1/2 text-violet-950/35"><Mail className="w-4 h-4" /></span>
              <input type="text" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                placeholder={t.emailPh} autoComplete="username" autoCapitalize="none" className={inputCls} />
            </div>

            <div className="relative">
              <span className="absolute start-3 top-1/2 -translate-y-1/2 text-violet-950/35"><Lock className="w-4 h-4" /></span>
              <input type={showPwd ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                required placeholder={t.pwdPh} autoComplete="current-password" className={`${inputCls} pe-10`} />
              <button type="button" onClick={() => setShowPwd((v) => !v)}
                aria-label={showPwd ? t.hide : t.show}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-violet-950/40 hover:text-violet-950/70">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <CaseAntiRobot onJeton={setJeton} onPanne={setCasePanne} remise={remise} langue={lang} />
            <div className="flex items-center justify-between min-h-[1.25rem]">
              {error ? <span className="text-sm text-red-500">{error}</span> : <span />}
              <button type="button" onClick={handleForgotPassword} disabled={loading}
                className="text-xs text-violet-950/50 hover:text-orange-600 hover:underline font-medium disabled:opacity-50">
                {t.forgot}
              </button>
            </div>

            <button type="submit" disabled={loading}
              className="group w-full mt-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-DEFAULT to-orange-500 text-white font-bold py-2.5 rounded-xl shadow-glow hover:brightness-105 disabled:opacity-60 transition-all">
              {loading ? t.signingIn : <>{t.signIn} <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform rtl:rotate-180" /></>}
            </button>

            {!ecole && (<>
            <div className="flex items-center w-full my-2">
              <div className="flex-grow border-t border-dashed border-cream-300" />
              <span className="mx-3 text-xs text-violet-950/40 font-dm">{t.or}</span>
              <div className="flex-grow border-t border-dashed border-cream-300" />
            </div>

            <OAuthButtons next="/communaute" />

            <button type="button" onClick={handleMagicLink} disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 border-2 border-cream-200 text-violet-950/80 font-semibold py-2.5 rounded-xl hover:border-violet-400 hover:text-violet-700 transition-colors disabled:opacity-50">
              <Sparkles className="w-4 h-4 text-orange-500" /> {t.magic}
            </button>
            </>)}
          </form>
        )}

        <p className="text-center text-sm text-violet-950/50 mt-6">
          {ecole ? t.ecole.nouvelle : t.noAccount}{" "}
          <Link href="/register" className="text-orange-600 font-semibold hover:underline">{ecole ? t.ecole.creer : t.register}</Link>
        </p>
        {ecole && <Link href={ecole.page} className="mt-3 text-sm text-violet-950/50 hover:underline">{t.ecole.retour}</Link>}
      </div>
    </div>
  );
}
