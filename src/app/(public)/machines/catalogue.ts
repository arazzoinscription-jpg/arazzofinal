// 🧵 Catalogue des machines à coudre industrielles DOLLOR vendues par Arazzo.
// Prix en DA (livraison et paiement à la livraison). Photos : /public/machines/dollor/<slug>.webp
// Pour changer un prix ou retirer une machine : modifier CE fichier seulement.

export type Famille =
  | "droite" | "surjeteuse" | "recouvreuse" | "cylindre" | "double" | "boutons" | "astiqueuse" | "coupe";

export type Machine = {
  slug: string;
  modele: string;
  nom: string; // français
  nomAr: string; // darija / arabe
  famille: Famille;
  prix: number;
  accroche: string; // une phrase de vente (arabe)
  pour: string[]; // pour qui / quels travaux (arabe)
  specs: [string, string][]; // caractéristiques (FR, courtes)
  vedette?: boolean;
};

export const FAMILLES: { id: Famille; fr: string; ar: string }[] = [
  { id: "droite", fr: "Point droit", ar: "ماكينة الدروات" },
  { id: "surjeteuse", fr: "Surjeteuses", ar: "السرجيتوز" },
  { id: "recouvreuse", fr: "Recouvreuses & colleretteuses", ar: "الريكوفريز و الكوليريت" },
  { id: "cylindre", fr: "Bras cylindrique & interlock", ar: "الذراع الأسطواني" },
  { id: "double", fr: "Double aiguille & entraînement", ar: "زوج إبر" },
  { id: "boutons", fr: "Boutons, boutonnières, brides", ar: "الأزرار و العروة" },
  { id: "astiqueuse", fr: "Astiqueuses (élastique)", ar: "ماكينة اللاستيك" },
  { id: "coupe", fr: "Coupe", ar: "القص" },
];

const m = (x: Machine) => x;

export const MACHINES: Machine[] = [
  // ——— Point droit
  m({ slug: "b10", modele: "B10", nom: "Machine point droit DOLLOR B10", nomAr: "ماكينة الدروات DOLLOR B10", famille: "droite", prix: 58000, vedette: true,
    accroche: "الماكينة الأولى لكل خياطة: غرزة مستقيمة نقية، قوية و سهلة.",
    pour: ["المبتدئات اللي حابين يبداو بماكينة صناعية", "الخياطة اليومية: قنادر، سراويل، فساتين", "الورشات الصغيرة"],
    specs: [["Type", "Point droit industriel"], ["Moteur", "Servo, silencieux"], ["Tissus", "Légers à moyens"]] }),
  m({ slug: "b10-1", modele: "B10-1", nom: "Machine point droit coupe-fil B10-1", nomAr: "ماكينة الدروات بقاطع الخيط B10-1", famille: "droite", prix: 65000,
    accroche: "نفس قوة الدروات مع قاطع خيط أوتوماتيكي — تربحي الوقت في كل درزة.",
    pour: ["اللي تخيط بزاف و حابة تخدم بسرعة", "الإنتاج الصغير و المتوسط"],
    specs: [["Type", "Point droit"], ["Coupe-fil", "Automatique"], ["Moteur", "Servo"]] }),
  m({ slug: "b1a-4", modele: "B1A-4", nom: "Machine point droit full automatique B1A-4", nomAr: "ماكينة الدروات أوتوماتيك كامل B1A-4", famille: "droite", prix: 90000,
    accroche: "دروات أوتوماتيك كاملة: قص الخيط، الرجوع و رفع الرجل وحدهم.",
    pour: ["الورشات اللي تخدم الكمية", "اللي حابة ماكينة حديثة بلا تعب"],
    specs: [["Type", "Point droit"], ["Automatismes", "Coupe-fil, point arrière, levée du pied"], ["Moteur", "Direct drive"]] }),
  m({ slug: "b1a-4g", modele: "B1A-4G", nom: "Machine point droit tout option B1A-4G", nomAr: "ماكينة الدروات كل الخيارات B1A-4G", famille: "droite", prix: 90000, vedette: true,
    accroche: "كل الخيارات في ماكينة وحدة: الراحة و السرعة تاع المصانع.",
    pour: ["الخياطات اللي حابين يطورو الخدمة", "الورشات"],
    specs: [["Type", "Point droit"], ["Options", "Toutes (automatique)"], ["Moteur", "Direct drive"]] }),
  m({ slug: "y6-20u63d", modele: "Y6-20U63D", nom: "Machine zigzag DOLLOR Y6-20U63D", nomAr: "ماكينة الزيغزاغ DOLLOR Y6-20U63D", famille: "droite", prix: 76000,
    accroche: "غرزة زيغزاغ صناعية للتزيين، اللاستيك و الحواشي.",
    pour: ["اللانجري و الملابس الداخلية", "التزيين و الأبليك", "تركيب اللاستيك"],
    specs: [["Type", "Zigzag industriel"], ["Marque", "DOLLOR"], ["Usage", "Décor, élastique, finitions"]] }),

  // ——— Surjeteuses
  m({ slug: "p2a", modele: "P2A", nom: "Surjeteuse DOLLOR P2A (3, 4 ou 5 fils)", nomAr: "سرجيتوز DOLLOR P2A (3، 4 ولا 5 خيوط)", famille: "surjeteuse", prix: 80000, vedette: true,
    accroche: "السرجيتوز اللي تكمل الدروات: حواشي نقية و ما تنسلش.",
    pour: ["كل خياطة عندها دروات", "الفساتين، القنادر، الملابس اليومية"],
    specs: [["Fils", "3, 4 ou 5 au choix"], ["Vitesse", "+5000 points/min"], ["Type", "Surjeteuse industrielle"]] }),
  m({ slug: "p2a-6", modele: "P2A-6", nom: "Surjeteuse 6 fils P2A-6", nomAr: "سرجيتوز 6 خيوط P2A-6", famille: "surjeteuse", prix: 85000,
    accroche: "6 خيوط: تجمعي و تسرجي في درزة وحدة قوية.",
    pour: ["الأقمشة المتوسطة و الثقيلة", "الإنتاج"],
    specs: [["Fils", "6"], ["Vitesse", "Jusqu’à 5000 points/min"], ["Fonction", "Assemblage + surjet"]] }),
  m({ slug: "p1-3", modele: "P1-3", nom: "Surjeteuse 3 fils P1-3", nomAr: "سرجيتوز 3 خيوط P1-3", famille: "surjeteuse", prix: 84000,
    accroche: "سرجيتوز 3 خيوط بسيطة و سريعة لتشطيب الحواشي.",
    pour: ["تشطيب الأقمشة الخفيفة و المتوسطة"],
    specs: [["Fils", "3"], ["Fonction", "Surfilage des bords"], ["Vitesse", "Haute vitesse"]] }),
  m({ slug: "p1-6", modele: "P1-6", nom: "Surjeteuse 6 fils P1-6", nomAr: "سرجيتوز 6 خيوط P1-6", famille: "surjeteuse", prix: 88000,
    accroche: "درزة متينة للملابس اللي تتحمل بزاف.",
    pour: ["الأقمشة المتوسطة و الثقيلة", "الجينز و الملابس الرياضية"],
    specs: [["Fils", "6"], ["Fonction", "Surjet + assemblage renforcé"], ["Tissus", "Moyens à épais"]] }),
  m({ slug: "p1-4-mj", modele: "P1-4-MJ", nom: "Surjeteuse 4 fils avec guide P1-4-MJ", nomAr: "سرجيتوز 4 خيوط بالدليل P1-4-MJ", famille: "surjeteuse", prix: 125000,
    accroche: "دليل مدمج يخلي الدرزة مستقيمة و منظمة كل مرة.",
    pour: ["الخدمة الدقيقة", "الورشات"],
    specs: [["Fils", "4"], ["Guide", "Intégré"], ["Vitesse", "Haute vitesse"]] }),
  m({ slug: "p1t-4h-d2", modele: "P1T-4H-D2", nom: "Surjeteuse informatisée P1T-4H-D2", nomAr: "سرجيتوز إلكترونية P1T-4H-D2", famille: "surjeteuse", prix: 128000,
    accroche: "تحكم إلكتروني في الغرزة و تزييت أوتوماتيكي — خدمة هادئة لساعات.",
    pour: ["الورشات اللي تخدم بزاف", "الأقمشة الخفيفة و الثقيلة"],
    specs: [["Commande", "Électronique"], ["Lubrification", "Automatique"], ["Fils", "4"]] }),
  m({ slug: "p1-4-mt", modele: "P1-4-MT", nom: "Surjeteuse point coquille P1-4-MT", nomAr: "سرجيتوز غرزة الصدفة P1-4-MT", famille: "surjeteuse", prix: 200000,
    accroche: "حاشية مزخرفة على شكل صدفة، و درزة قوية في نفس الوقت.",
    pour: ["اللانجري", "الفساتين و التشطيبات الرقيقة"],
    specs: [["Fils", "4"], ["Point", "Coquille (décoratif)"], ["Usage", "Lingerie, finitions fines"]] }),
  m({ slug: "b5-01-3g", modele: "B5-01-3G", nom: "Surjeteuse à canon B5-01-3G", nomAr: "سرجيتوز بالكانون B5-01-3G", famille: "surjeteuse", prix: 149000,
    accroche: "سرجيتوز صناعية بنظام الكانون: تشطيب احترافي و إنتاجية عالية.",
    pour: ["المشاغل", "الأقمشة الثقيلة و الخفيفة"],
    specs: [["Système", "Canon"], ["Usage", "Production continue"], ["Réglage", "Tension facile"]] }),

  // ——— Recouvreuses & colleretteuses
  m({ slug: "o3", modele: "O3", nom: "Recouvreuse à canaux O3", nomAr: "ريكوفريز بالقنوات O3", famille: "recouvreuse", prix: 148000, vedette: true,
    accroche: "الكوليريت للحواشي المرنة: الرياضي، التريكو و اللانجري.",
    pour: ["الملابس المرنة", "الحواشي الظاهرة"],
    specs: [["Type", "Recouvreuse (coverstitch)"], ["Effet", "Canaux"], ["Usage", "Stretch, sport, lingerie"]] }),
  m({ slug: "o2-2", modele: "O2-2", nom: "Colleretteuse avec guide O2-2", nomAr: "كوليريت بالدليل O2-2", famille: "recouvreuse", prix: 138000,
    accroche: "تركيب البياي و الحواشي بدليل مدمج — نقي و مستقيم.",
    pour: ["البياي و الحواشي", "من الخفيف للثقيل"],
    specs: [["Fonction", "Pose de biais / bande"], ["Guide", "Intégré"], ["Tissus", "Légers à lourds"]] }),
  m({ slug: "o2-3", modele: "O2-3", nom: "Colleretteuse 3 aiguilles O2-3", nomAr: "كوليريت 3 إبر O2-3", famille: "recouvreuse", prix: 142000,
    accroche: "3 إبر لخدمة ثابتة على الأقمشة الثقيلة.",
    pour: ["الأقمشة الثقيلة", "التشطيبات"],
    specs: [["Aiguilles", "3"], ["Longueur de point", "5 mm"], ["Tissus", "Lourds"]] }),

  // ——— Bras cylindrique & interlock
  m({ slug: "w10", modele: "W10", nom: "Machine à bras cylindrique W10", nomAr: "ماكينة الذراع الأسطواني W10", famille: "cylindre", prix: 210000,
    accroche: "للأكمام و القطع الضيقة: القماش يدور على الذراع بسهولة.",
    pour: ["الأكمام و الحواشي الدائرية", "القطع الضيقة"],
    specs: [["Type", "Bras cylindrique"], ["Usage", "Pièces tubulaires"], ["Tissus", "Légers à moyens"]] }),
  m({ slug: "w10-2", modele: "W10-2", nom: "Machine à bras cylindrique W10-2", nomAr: "ماكينة الذراع الأسطواني W10-2", famille: "cylindre", prix: 250000,
    accroche: "النسخة المطورة للقطع الدائرية و البلايص الصعيبة.",
    pour: ["الأكمام", "الملابس الضيقة"],
    specs: [["Type", "Bras cylindrique"], ["Usage", "Zones difficiles d’accès"], ["Tissus", "Légers à moyens"]] }),
  m({ slug: "o1-1500-d3", modele: "O1-1500-D3", nom: "Interlock cylindre différentiel coupe-fil O1-1500-D3", nomAr: "أنترلوك أسطواني بقاطع الخيط O1-1500-D3", famille: "cylindre", prix: 360000,
    accroche: "أنترلوك بالتحريك التفاضلي و قاطع خيط أوتوماتيكي للمرن.",
    pour: ["الرياضي و اللانجري", "القطع الدائرية"],
    specs: [["Entraînement", "Différentiel complet"], ["Coupe-fil", "Automatique"], ["Type", "Interlock cylindrique"]] }),
  m({ slug: "o1-920t", modele: "O1-920T", nom: "Interlock cylindre haute vitesse O1-920T", nomAr: "أنترلوك أسطواني سريع O1-920T", famille: "cylindre", prix: 450000,
    accroche: "سريعة، هادئة و دقيقة على القطع الدائرية.",
    pour: ["الإنتاج", "الأكمام و المرن"],
    specs: [["Moteur", "Mini servo direct drive"], ["Vitesse", "Haute"], ["Usage", "Stretch, manches"]] }),
  m({ slug: "o4-6-260", modele: "O4-6-260", nom: "Flatlock cylindre 4 aiguilles 6 fils O4-6-260", nomAr: "فلاتلوك 4 إبر 6 خيوط O4-6-260", famille: "cylindre", prix: 720000,
    accroche: "درزة مسطحة بلا زيادة: راحة على الجلد للملابس المرنة.",
    pour: ["الرياضي و اللانجري", "المصانع"],
    specs: [["Aiguilles / fils", "4 / 6"], ["Couture", "Plate (flatlock)"], ["Type", "Bras cylindrique"]] }),

  // ——— Double aiguille & entraînement
  m({ slug: "b5-1-3g", modele: "B5-1-3G", nom: "Point droit double entraînement B5-1-3G", nomAr: "دروات بالجر المزدوج B5-1-3G", famille: "double", prix: 130000,
    accroche: "القماش يمشي من الفوق و التحت — ما يتزحزحش حتى في الثقيل.",
    pour: ["الأقمشة المتوسطة و الثقيلة", "الجلد الخفيف و الجينز"],
    specs: [["Entraînement", "Double (haut + bas)"], ["Point", "Droit"], ["Tissus", "Moyens à épais"]] }),
  m({ slug: "4b-3-pl", modele: "4B-3-PL", nom: "Double aiguille point chaînette 4B-3-PL", nomAr: "زوج إبر غرزة السلسلة 4B-3-PL", famille: "double", prix: 168000,
    accroche: "درزة سلسلة مزدوجة قوية و مرنة للجينز و الجيوب.",
    pour: ["الجينز و السراويل", "الجيوب و الدرزات الظاهرة"],
    specs: [["Aiguilles", "2"], ["Point", "Chaînette"], ["Moteur", "Direct drive"]] }),
  m({ slug: "b8-2-s-petit", modele: "B8-2-S", nom: "Double aiguille petit chariot B8-2-S", nomAr: "زوج إبر عربة صغيرة B8-2-S", famille: "double", prix: 175000,
    accroche: "زوج درزات متوازيات بالضبط، بمحرك سيرفو مدمج.",
    pour: ["القمصان و الجاكيت", "الأقمشة المتوسطة و الثقيلة"],
    specs: [["Aiguilles", "2"], ["Point", "Noué (lockstitch)"], ["Moteur", "Servo direct drive"]] }),
  m({ slug: "b8-2-s-grand", modele: "B8-2-S (grand chariot)", nom: "Double aiguille grand chariot B8-2-S", nomAr: "زوج إبر عربة كبيرة B8-2-S", famille: "double", prix: 182000,
    accroche: "نفس الدقة مع عربة كبيرة للقطع الثقيلة.",
    pour: ["الأقمشة الثقيلة", "الورشات"],
    specs: [["Aiguilles", "2"], ["Transport", "Griffe + aiguille"], ["Lubrification", "Automatique"]] }),

  // ——— Boutons, boutonnières, brides
  m({ slug: "g12", modele: "G12", nom: "Brideuse G12", nomAr: "ماكينة البريد G12", famille: "boutons", prix: 295000,
    accroche: "غرزات التقوية في البلايص اللي تتجبد: الجيوب، الحمالات.",
    pour: ["الجينز و الأونيفورم"],
    specs: [["Fonction", "Brides (bar-tack)"], ["Système", "Automatique"], ["Vitesse", "Haute"]] }),
  m({ slug: "g13", modele: "G13", nom: "Pose-boutons automatique G13", nomAr: "ماكينة تركيب الأزرار G13", famille: "boutons", prix: 370000,
    accroche: "تركيب الأزرار أوتوماتيك، سريع و منظم.",
    pour: ["القمصان و الجاكيت", "الإنتاج"],
    specs: [["Système", "Informatisé"], ["Fonction", "Pose de boutons"], ["Vitesse", "Haute"]] }),
  m({ slug: "g13s", modele: "G13S", nom: "Pose-boutons automatique avec distributeur G13S", nomAr: "تركيب الأزرار بالموزع G13S", famille: "boutons", prix: 560000,
    accroche: "الموزع يحط الزر وحدو — خدمة المصانع.",
    pour: ["المصانع و الورشات الكبار"],
    specs: [["Distributeur", "Automatique"], ["Système", "Informatisé"], ["Fonction", "Pose de boutons"]] }),
  m({ slug: "g1-198", modele: "G1-198", nom: "Pose boutons pression G1-198", nomAr: "تركيب الأزرار الضاغطة G1-198", famille: "boutons", prix: 560000,
    accroche: "شاشة لمس و تغذية أوتوماتيكية للأزرار.",
    pour: ["الإنتاج الكبير"],
    specs: [["Commande", "Écran tactile"], ["Alimentation", "Automatique"], ["Marque", "DOLLOR"]] }),
  m({ slug: "g3b-k", modele: "G3B-K", nom: "Boutonnière électronique G3B-K", nomAr: "ماكينة العروة الإلكترونية G3B-K", famille: "boutons", prix: 440000,
    accroche: "عروات منظمة و متشابهة كل مرة.",
    pour: ["القمصان و الجاكيت و الأونيفورم"],
    specs: [["Type", "Boutonnière électronique"], ["Contrôle", "Électronique"], ["Vitesse", "Haute"]] }),
  m({ slug: "g2-1-kp", modele: "G2-1-KP", nom: "Boutonnière œillet G2-1-KP", nomAr: "عروة العين G2-1-KP", famille: "boutons", prix: 780000,
    accroche: "عروة العين للجاكيت و الجينز، بالطاولة كاملة.",
    pour: ["الجاكيت و المعاطف", "الجينز"],
    specs: [["Vitesse", "2700 tr/min"], ["Système", "Direct drive, informatisé"], ["Livrée avec", "Table + boîtier + accessoires"]] }),

  // ——— Astiqueuses
  m({ slug: "o6-12064p", modele: "O6-12064P", nom: "Astiqueuse avec coupe-fil O6-12064P", nomAr: "ماكينة اللاستيك بقاطع الخيط O6-12064P", famille: "astiqueuse", prix: 370000,
    accroche: "تركيب اللاستيك بسرعة، و الخيط يتقص وحدو.",
    pour: ["اللانجري و الرياضي"],
    specs: [["Coupe-fil", "Automatique"], ["Vitesse", "Jusqu’à 4500–5000 points/min"], ["Fonction", "Pose d’élastique"]] }),
  m({ slug: "o6-v8", modele: "O6-V8", nom: "Astiqueuse O6-V8", nomAr: "ماكينة اللاستيك O6-V8", famille: "astiqueuse", prix: 410000,
    accroche: "درزة منتظمة على اللاستيك حتى في القماش المرن.",
    pour: ["الملابس الداخلية و الرياضية"],
    specs: [["Fonction", "Pose d’élastique"], ["Vitesse", "Haute"], ["Tissus", "Extensibles"]] }),
  m({ slug: "o6-1105p-d", modele: "O6-1105P-D", nom: "Astiqueuse O6-1105P-D", nomAr: "ماكينة اللاستيك O6-1105P-D", famille: "astiqueuse", prix: 450000,
    accroche: "للإنتاج الكثيف تاع اللانجري و الرياضي.",
    pour: ["المصانع"],
    specs: [["Fonction", "Pose d’élastique"], ["Vitesse", "Haute"], ["Usage", "Lingerie, sport"]] }),

  // ——— Coupe
  m({ slug: "y8-2", modele: "Y8-2", nom: "Coupeuse de bandes automatique Y8-2", nomAr: "ماكينة قص البياي Y8-2", famille: "coupe", prix: 165000,
    accroche: "تقص البياي بزاوية 45° وحدها — من 15 حتى 90 ملم.",
    pour: ["الورشات اللي تخدم البياي بزاف"],
    specs: [["Angle", "45°"], ["Largeur", "15 à 90 mm"], ["Arrêt", "Automatique"]] }),
];

export const parSlug = (slug: string) => MACHINES.find((x) => x.slug === slug) ?? null;

// 🎁 Packs « machines + formation » (page /machines/pack) — PROPOSITION à valider : prix pack et cadeau.
export type Pack = {
  id: string; nom: string; pourQui: string; machines: string[]; prix: number; cadeaux: string[]; vedette?: boolean;
};
export const PACKS: Pack[] = [
  {
    id: "debutante", nom: "باك المبتدئة", vedette: true,
    pourQui: "باش تبداي الخياطة في الدار بماكينات صناعية: تخيطي و تسرجي كيما الخياطات المحترفات.",
    machines: ["b10", "p2a"],
    prix: 129000,
    cadeaux: ["🎓 تكوين Arazzo أونلاين — المستوى 1 مجانا", "🎥 فيديو: كيفاه تركبي و تضبطي الماكينتين", "💬 مرافقة في الواتساب أول شهر"],
  },
  {
    id: "atelier", nom: "باك الورشة",
    pourQui: "باش تحلي ورشتك الصغيرة: دروات أوتوماتيك، سرجيتوز و كوليريت للتشطيب النقي.",
    machines: ["b1a-4g", "p2a", "o3"],
    prix: 299000,
    cadeaux: ["🎓 تكوين Arazzo أونلاين — المستوى 1 و 2 مجانا", "🎥 فيديو: الضبط و الصيانة اليومية", "💬 مرافقة في الواتساب أول شهر"],
  },
];
export const prixSepare = (p: Pack) => p.machines.reduce((s, sl) => s + (parSlug(sl)?.prix ?? 0), 0);
// Le nombre est isolé de gauche à droite (U+2066 … U+2069) : en arabe, « 58 000 » ne s'inverse plus en « 000 58 ».
export const nombreDA = (n: number) => `⁦${n.toLocaleString("fr-FR").replace(/[  ]/g, " ")}⁩`;
export const prixDA = (n: number) => `${nombreDA(n)} دج`;
