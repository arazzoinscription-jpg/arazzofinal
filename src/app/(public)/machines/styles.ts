// Style « fiche technique d'atelier » des pages machines (catalogue + page de vente) — classes `mc-`.
// Papier crème quadrillé, encre violet nuit, orange pour l'action, numéros de planche, codes modèles en mono.
export const STYLES = `
.mc{--bg:#F5F0EB;--paper:#FDFCFB;--ink:#1C0659;--mut:rgba(28,6,89,.62);--line:#D6C9BA;--o:#FE7223;--v:#5B16F9;
  background:var(--bg);color:var(--ink);min-height:100vh;overflow-x:hidden;
  background-image:linear-gradient(to right,rgba(91,22,249,.045) 1px,transparent 1px),linear-gradient(to bottom,rgba(91,22,249,.045) 1px,transparent 1px);
  background-size:28px 28px}
.mc *{box-sizing:border-box}
.mc-wrap{max-width:1180px;margin:0 auto;padding:0 16px}
.mc-mono{font-family:ui-monospace,"Geist Mono","JetBrains Mono",Menlo,monospace;letter-spacing:.02em;direction:ltr;unicode-bidi:isolate}

/* ——— Héro */
.mc-hero{position:relative;padding-top:44px;padding-bottom:30px}
.mc-hero-grid>*{min-width:0}
.mc-hero-grid{display:grid;gap:28px;align-items:center}
@media(min-width:900px){.mc-hero-grid{grid-template-columns:1.1fr .9fr}}
.mc-kicker{display:inline-flex;gap:8px;align-items:center;border:1.5px dashed var(--ink);border-radius:999px;padding:6px 14px;font-weight:700;font-size:.85rem;background:var(--paper)}
.mc-kicker b{color:var(--o)}
.mc-h1{font-size:clamp(2rem,6vw,3.6rem);line-height:1.15;margin:16px 0 12px;font-weight:700;letter-spacing:-.01em}
.mc-h1 em{font-style:normal;color:var(--o);position:relative;white-space:nowrap}
.mc-h1 em::after{content:"";position:absolute;inset-inline:0;bottom:-.06em;height:.16em;background:var(--o);opacity:.28;border-radius:4px}
.mc-lead{font-size:1.08rem;line-height:1.85;color:var(--mut);max-width:58ch;margin:0}
.mc-garanties{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.mc-garanties span{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-weight:600;font-size:.92rem}
.mc-cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--o);color:#fff;border:0;border-radius:14px;
  padding:14px 24px;font-weight:700;font-size:1.08rem;text-decoration:none;cursor:pointer;box-shadow:0 10px 24px -10px var(--o);font-family:inherit;min-height:48px}
.mc-cta:hover{transform:translateY(-1px)}
.mc-cta2{display:inline-flex;align-items:center;gap:8px;border:2px solid var(--ink);color:var(--ink);background:transparent;border-radius:14px;padding:12px 20px;font-weight:700;text-decoration:none;min-height:48px}
.mc-vitrine{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mc-vitrine .mc-plaque:nth-child(2){transform:translateY(26px) rotate(1.2deg)}
.mc-vitrine .mc-plaque:nth-child(1){transform:rotate(-1.2deg)}
.mc-vitrine .mc-plaque:nth-child(3){grid-column:1/-1;max-width:70%;justify-self:center;transform:translateY(8px) rotate(-.6deg)}

/* ——— Plaque (photo d'une machine avec repères de cadrage) */
.mc-plaque{position:relative;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;box-shadow:0 22px 50px -34px rgba(28,6,89,.55)}
.mc-plaque img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain}
.mc-fiche-photo .mc-plaque img{max-width:600px;margin:0 auto} /* photos de 600 px : jamais agrandies au-delà */
.mc-plaque::before,.mc-plaque::after{content:"";position:absolute;width:16px;height:16px;border-color:var(--ink);opacity:.5}
.mc-plaque::before{top:7px;inset-inline-start:7px;border-top:2px solid;border-inline-start:2px solid}
.mc-plaque::after{bottom:7px;inset-inline-end:7px;border-bottom:2px solid;border-inline-end:2px solid}
.mc-no{position:absolute;top:10px;inset-inline-end:12px;font-size:.72rem;font-weight:700;color:var(--mut)}

/* ——— Bandeau de confiance */
.mc-ruban{margin:34px 0 8px;background:var(--ink);color:#fff;border-radius:18px;padding:18px 20px;display:grid;gap:12px}
@media(min-width:760px){.mc-ruban{grid-template-columns:repeat(4,1fr)}}
.mc-ruban div{display:flex;gap:10px;align-items:flex-start;line-height:1.5}
.mc-ruban strong{display:block}
.mc-ruban small{opacity:.75}
.mc-ruban i{font-style:normal;font-size:1.4rem}

/* ——— Filtres */
.mc-filtres{position:sticky;top:calc(env(safe-area-inset-top) + 80px);z-index:20;background:rgba(245,240,235,.94);backdrop-filter:blur(6px);
  border-bottom:1px dashed var(--line);margin:22px -16px 0;padding:10px 16px}
.mc-filtres-l{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.mc-filtres-l::-webkit-scrollbar{display:none}
.mc-chip{flex:none;border:1.5px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;padding:8px 14px;font-weight:600;cursor:pointer;font-family:inherit;font-size:.92rem;min-height:40px}
.mc-chip[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:#fff}
.mc-chip small{opacity:.6;margin-inline-start:4px}

/* ——— Grille */
.mc-famille{margin:30px 0 6px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.mc-famille h2{font-size:1.45rem;margin:0}
.mc-famille span{color:var(--mut);font-size:.9rem}
.mc-grille{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));margin-top:12px}
.mc-carte{display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;
  transition:transform .18s ease,box-shadow .18s ease}
.mc-carte:hover{transform:translateY(-3px);box-shadow:0 24px 44px -30px rgba(28,6,89,.6)}
.mc-carte .mc-plaque{border:0;border-bottom:1px dashed var(--line);border-radius:0;box-shadow:none}
.mc-carte-c{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.mc-modele{font-size:.8rem;font-weight:700;color:var(--v)}
.mc-carte h3{margin:0;font-size:1.05rem;line-height:1.5}
.mc-carte p{margin:0;color:var(--mut);font-size:.9rem;line-height:1.6}
.mc-carte-pied{margin-top:auto;padding-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.mc-prix{font-weight:800;font-size:1.2rem;color:var(--ink)}
.mc-voir{font-weight:700;color:var(--o);font-size:.95rem}
.mc-vedette{position:absolute;top:10px;inset-inline-start:12px;background:var(--o);color:#fff;font-size:.72rem;font-weight:700;border-radius:999px;padding:3px 10px;z-index:1}

/* ——— Page d'une machine */
.mc-fil{font-size:.9rem;color:var(--mut);padding-top:20px}
.mc-fil a{color:inherit}
.mc-fiche{display:grid;gap:26px;padding:18px 0 10px}
@media(min-width:900px){.mc-fiche{grid-template-columns:1fr 1fr;align-items:start}.mc-fiche-photo{position:sticky;top:110px}}
.mc-fiche h1{font-size:clamp(1.6rem,4.6vw,2.5rem);line-height:1.3;margin:8px 0 6px}
.mc-fiche-prix{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:14px 0}
.mc-fiche-prix strong{font-size:2rem}
.mc-fiche-prix span{color:var(--mut)}
.mc-pour{list-style:none;padding:0;margin:14px 0;display:grid;gap:8px}
.mc-pour li{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;gap:8px}
.mc-pour li::before{content:"✂️"}
.mc-specs{width:100%;border-collapse:collapse;margin:8px 0 4px;background:var(--paper);border-radius:12px;overflow:hidden;border:1px solid var(--line)}
.mc-specs th,.mc-specs td{padding:10px 12px;text-align:start;border-bottom:1px dashed var(--line);font-size:.95rem}
.mc-specs th{color:var(--mut);font-weight:600;width:42%}
.mc-specs tr:last-child th,.mc-specs tr:last-child td{border-bottom:0}
.mc-bloc{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:18px;margin-top:18px}
.mc-bloc h2{margin:0 0 10px;font-size:1.2rem}

/* ——— Formulaire de commande */
.mc-form{display:grid;gap:12px}
.mc-form label{display:grid;gap:6px;font-weight:600;font-size:.95rem}
.mc-form input,.mc-form select,.mc-form textarea{width:100%;min-width:0;border:2px solid var(--line);border-radius:12px;padding:12px;font-size:16px;font-family:inherit;background:#fff;color:var(--ink)}
.mc-form input:focus,.mc-form select:focus,.mc-form textarea:focus{outline:none;border-color:var(--v)}
.mc-choix{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.mc-choix button{border:2px solid var(--line);background:#fff;color:var(--ink);border-radius:12px;padding:12px 8px;font-weight:700;cursor:pointer;font-family:inherit;min-height:48px}
.mc-choix button[aria-pressed="true"]{border-color:var(--o);background:#FFF1E8}
.mc-erreur{color:#b42318;font-weight:600;font-size:.92rem}
.mc-ok{background:#fff;border:2px solid var(--o);border-radius:16px;padding:18px;line-height:1.8}
.mc-collant{position:fixed;inset-inline:0;bottom:0;z-index:30;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:rgba(253,252,251,.97);
  border-top:1px solid var(--line);display:flex;gap:10px;align-items:center;justify-content:space-between}
.mc-collant strong{font-size:1.1rem}
@media(min-width:900px){.mc-collant{display:none}}
@media(max-width:639px){.mc-collant{bottom:calc(64px + env(safe-area-inset-bottom))}}
.mc-autres{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));margin-top:12px}
.mc-pied{padding:40px 0 120px;text-align:center;color:var(--mut);font-size:.9rem}
`;
