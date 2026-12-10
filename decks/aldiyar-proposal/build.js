// العرض الفني والمالي لشركة الديار العربية — مبني على قالب العرض الفني والمالي (templates/pptx/build-proposal.js، نظام القالب 3)
// الاستخدام:  NODE_PATH=<مجلد node_modules فيه pptxgenjs> PPTX_SKILL=<apply_theme.js اختياري> node decks/aldiyar-proposal/build.js <out.pptx>
// ثم:        python3 templates/pptx/fix_theme_font.py <out.pptx>
const path = require("path");
const pptxgen = require("pptxgenjs");
const OUT = process.argv[2] || "osarh-aa-proposal.pptx";
const SKILL = process.env.PPTX_SKILL;
const LOGO = path.join(__dirname, "../../assets/osarh_logo.png");
const LOGO_W = path.join(__dirname, "../../assets/osarh_white.png");

const THEME = {
  name: "OSARH x AA Proposal",
  headFontFace: "IBM Plex Sans Arabic",
  bodyFontFace: "IBM Plex Sans Arabic",
  colors: {
    dk1: "14142E", lt1: "FFFFFF", dk2: "1C1C9E", lt2: "F4F3EE",
    accent1: "254CEF", accent2: "F5B544", accent3: "8FA8FF", accent4: "0B0B3F",
    accent5: "7D8099", accent6: "E7EAFB", hlink: "254CEF", folHlink: "1C1C9E",
  },
};
const F = "IBM Plex Sans Arabic";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: F, bodyFontFace: F };
pres.title = "العرض الفني والمالي — شركة الديار العربية";
pres.author = "OSARH For Education";
pres.company = "OSARH x AA";
pres.rtlMode = true;
const C = pres.SchemeColor;
const K = {
  ink: C.text1, ind: C.text2, wht: C.background1, ppr: C.background2,
  ele: C.accent1, gld: C.accent2, sky: C.accent3, ngt: C.accent4, mut: C.accent5, mst: C.accent6,
};
const TXT = "3A3C5C", LINE = "D9D8D0";
const S = pres.shapes;
const p = (v) => v / 144;   // px → inch (1920px = 13.333in)
const pt = (v) => v / 2;    // px → pt
const R = 1810;             // الحافة اليمنى للمحتوى

// ---------- أدوات ----------
function tx(o) {
  return Object.assign({ fontFace: F, rtlMode: true, align: "right", valign: "top", margin: 0, lang: "ar-SA", isTextBox: true }, o);
}
function T(sl, text, x, y, w, h, o = {}) {
  const opt = tx(Object.assign({ x: p(x), y: p(y), w: p(w), h: p(h) }, o));
  if (o.size) { opt.fontSize = o.size; delete opt.size; }
  sl.addText(text, opt);
}
// شكل يحمل نصاً بداخله (قابل للتحرير مباشرة)
function SH(sl, kind, text, x, y, w, h, fill, o = {}) {
  const opt = tx(Object.assign({ shape: kind === "o" ? S.OVAL : S.RECTANGLE, x: p(x), y: p(y), w: p(w), h: p(h), fill: { color: fill }, line: { type: "none" }, align: "center", valign: "middle", isTextBox: false }, o));
  if (o.size) { opt.fontSize = o.size; delete opt.size; }
  sl.addText(text, opt);
}
const circle = (sl, cx, cy, r, color, name = "دائرة", extra = {}) =>
  sl.addShape(S.OVAL, Object.assign({ x: p(cx - r), y: p(cy - r), w: p(2 * r), h: p(2 * r), fill: { color }, line: { type: "none" }, objectName: name }, extra));
const square = (sl, x, y, w, color, name = "مربع", extra = {}) =>
  sl.addShape(S.RECTANGLE, Object.assign({ x: p(x), y: p(y), w: p(w), h: p(w), fill: { color }, line: { type: "none" }, objectName: name }, extra));
const hline = (sl, x1, x2, y, color, wpx = 1, name = "خط") =>
  sl.addShape(S.LINE, { x: p(x1), y: p(y), w: p(x2 - x1), h: 0, line: { color, width: pt(wpx) }, objectName: name });

// خطوط البناء: رفيعة وخافتة وتمر بمراكز الأشكال
function guides(sl, list, dark) {
  const col = dark ? "FFFFFF" : "1C1C9E";
  const ln = (d) => ({ color: col, width: 0.75, transparency: dark ? 86 : 84, ...(d ? { dashType: "dash" } : {}) });
  list.forEach((g) => {
    const [k, ...a] = g;
    if (k === "h") sl.addShape(S.LINE, { x: 0, y: p(a[0]), w: 13.333, h: 0, line: ln(a[1]), objectName: "خط بناء" });
    if (k === "v") sl.addShape(S.LINE, { x: p(a[0]), y: p(a[2] || 0), w: 0, h: p((a[3] || 1080) - (a[2] || 0)), line: ln(a[1]), objectName: "خط بناء" });
    if (k === "c") sl.addShape(S.OVAL, { x: p(a[0] - a[2]), y: p(a[1] - a[2]), w: p(2 * a[2]), h: p(2 * a[2]), fill: { type: "none" }, line: ln(a[3]), objectName: "دائرة بناء" });
    if (k === "r") sl.addShape(S.RECTANGLE, { x: p(a[0]), y: p(a[1]), w: p(a[2]), h: p(a[2]), fill: { type: "none" }, line: ln(a[3]), objectName: "مربع بناء" });
  });
}
// علامة المركز (+) الذهبية
function cross(sl, cx, cy, color) {
  sl.addShape(S.LINE, { x: p(cx - 15), y: p(cy), w: p(30), h: 0, line: { color, width: 1 }, objectName: "علامة مركز" });
  sl.addShape(S.LINE, { x: p(cx), y: p(cy - 15), w: 0, h: p(30), line: { color, width: 1 }, objectName: "علامة مركز" });
}

// ---------- الإطار الثابت (في التخطيطات) ----------
// بصمة AA: مربع نيلي + دائرة ذهبية + الاسم
function sig(xRight, dark) {
  const mx = xRight - 70, y = 977;
  return [
    { rect: { x: p(mx + 24), y: p(y + 4), w: p(42), h: p(42), fill: { color: K.ind }, line: { type: "none" } } },
    { text: { text: "", options: { shape: pres.shapes.OVAL, x: p(mx + 2), y: p(y + 10), w: p(30), h: p(30), fill: { color: K.gld }, line: { type: "none" } } } },
        { text: { text: "عصارة للتعليم", options: { x: p(mx - 14 - 220), y: p(y), w: p(220), h: p(26), fontFace: F, fontSize: 9.5, bold: true, color: dark ? K.wht : K.ink, align: "right", rtlMode: true, margin: 0 } } },
    { text: { text: "OSARH FOR EDUCATION", options: { x: p(mx - 14 - 220), y: p(y + 26), w: p(220), h: p(22), fontFace: F, fontSize: 7, charSpacing: 1, color: dark ? "9AA4E0" : K.mut, align: "right", margin: 0 } } },
  ];
}
function ph(name, type, x, y, w, h, o, text) {
  return { placeholder: { options: Object.assign({ name, type, x: p(x), y: p(y), w: p(w), h: p(h), fontFace: F, align: "right", valign: "top", margin: 0, rtlMode: true }, o), text } };
}
function header(dark) {
  const c = dark ? K.gld : K.ind;
  return [
    { text: { text: "", options: { shape: pres.shapes.OVAL, x: p(R - 20), y: p(64), w: p(18), h: p(18), fill: { type: "none" }, line: { color: c, width: 1 } } } },
    { line: { x: p(R - 22), y: p(73), w: p(22), h: 0, line: { color: c, width: 1 } } },
    { line: { x: p(R - 11), y: p(62), w: 0, h: p(22), line: { color: c, width: 1 } } },
    ph("section", "body", R - 34 - 700, 56, 700, 36, { fontSize: 11, bold: true, color: dark ? K.wht : K.ind, valign: "middle" }, "القسم / الموضوع"),
    { image: { path: dark ? LOGO_W : LOGO, x: p(110), y: p(56), w: p(161), h: p(36) } },
  ];
}
function footer(dark) {
  return [
    { text: { text: "", options: { shape: pres.shapes.OVAL, x: p(R - 58), y: p(972), w: p(58), h: p(58), fill: { type: "none" }, line: { color: dark ? K.gld : K.ind, width: 1 } } } },
    ...sig(110 + 70 + 14 + 220, dark),
  ];
}
const slideNo = (dark) => ({ x: p(R - 58), y: p(987), w: p(58), h: p(28), fontFace: F, fontSize: 10.5, bold: true, color: dark ? K.gld : K.ind, align: "center" });
const kicker = (x, y, w, color, dotX) => [
  { text: { text: "", options: { shape: pres.shapes.OVAL, x: p(dotX), y: p(y + 13), w: p(14), h: p(14), fill: { color: K.gld }, line: { type: "none" } } } },
  ph("kicker", "body", x, y, w, 40, { fontSize: 12, bold: true, color, valign: "middle" }, "عنوان تمهيدي صغير"),
];

// ---------- التخطيطات ----------
pres.defineSlideMaster({
  title: "G_COVER", background: { color: K.ppr },
  objects: [
    { image: { path: LOGO, x: p(R - 196), y: p(70), w: p(196), h: p(44) } },
    ph("month", "body", R - 500, 180, 500, 40, { fontSize: 12, bold: true, color: K.ele }, "الشهر"),
    ph("year", "body", R - 500, 220, 500, 100, { fontSize: 42, bold: true, color: K.ink }, "السنة"),
    { line: { x: p(R - 500), y: p(430), w: p(500), h: 0, line: { color: K.ink, width: 1 } } },
    { text: { text: "مقدّم إلى", options: { x: p(R - 500), y: p(448), w: p(500), h: p(30), fontFace: F, fontSize: 10, color: K.mut, align: "right", rtlMode: true, margin: 0 } } },
    ph("recipient", "body", R - 500, 478, 500, 50, { fontSize: 16, bold: true, color: K.ink }, "اسم الجهة / الإدارة"),
    { line: { x: p(R - 500), y: p(566), w: p(500), h: 0, line: { color: K.ink, width: 1 } } },
    { text: { text: "مقدّم من", options: { x: p(R - 500), y: p(584), w: p(500), h: p(30), fontFace: F, fontSize: 10, color: K.mut, align: "right", rtlMode: true, margin: 0 } } },
    ph("author", "body", R - 500, 614, 500, 50, { fontSize: 16, bold: true, color: K.ink }, "عصارة للتعليم"),
    ...sig(R, false),
  ],
});
pres.defineSlideMaster({
  title: "G_CONTENT", background: { color: K.ppr },
  objects: [...header(false), ...footer(false), ...kicker(R - 1126, 170, 1100, K.ele, R - 14), ph("title", "title", R - 1100, 218, 1100, 110, { fontSize: 38, bold: true, color: K.ink }, "اكتب عنوان الشريحة هنا")],
  slideNumber: slideNo(false),
});
pres.defineSlideMaster({
  title: "G_SPLIT", background: { color: K.ppr },
  objects: [...header(false), ...footer(false), ...kicker(R - 760 + 26 - 26, 220, 734, K.ele, R - 14), ph("title", "title", R - 760, 266, 760, 170, { fontSize: 31, bold: true, color: K.ink }, "اكتب عنوان الشريحة هنا")],
  slideNumber: slideNo(false),
});
pres.defineSlideMaster({
  title: "G_DIVIDER", background: { color: K.ngt },
  objects: [
    ...header(true), ...footer(true),
    ...kicker(200, 360, 874, K.gld, 1086),
    ph("title", "title", 200, 410, 900, 270, { fontSize: 55, bold: true, color: K.wht }, "عنوان القسم"),
    ph("body", "body", 200, 690, 900, 90, { fontSize: 15, color: "AAB3E8" }, "وصف مختصر لمحتوى القسم"),
  ],
  slideNumber: slideNo(true),
});
pres.defineSlideMaster({
  title: "G_QUOTE", background: { color: K.ngt },
  objects: [...header(true), ...footer(true)],
  slideNumber: slideNo(true),
});
pres.defineSlideMaster({
  title: "G_CLOSING", background: { color: K.ppr },
  objects: [
    { image: { path: LOGO, x: p(110), y: p(70), w: p(196), h: p(44) } },
    ...sig(110 + 70 + 14 + 220, false),
  ],
});

// ---------- الشرائح ----------
const sec = (t) => pres.addSection({ title: t });
const add = (m, s) => pres.addSlide({ masterName: m, sectionTitle: s });

// ======================================================================
//  قالب العرض الفني والمالي — إدارة المشاريع (بنظام القالب 3: البناء الهندسي)
// ======================================================================
// جدول RTL: الأعمدة تُعطى من اليمين إلى اليسار وتُعكس لأن جداول PowerPoint تُرسم من اليسار
function tableRTL(sl, head, rows, x, y, w, colW, o = {}) {
  const rh = o.rowH || 58, fs = o.fontSize || 11.5;
  const cell = (t, opt) => ({ text: String(t), options: Object.assign({ rtlMode: true, align: "right", valign: "middle", margin: [0, p(18), 0, p(18)] }, opt) });
  const data = [head.map((h) => cell(h, { bold: true, color: K.wht, fill: { color: K.ind } }))];
  rows.forEach((r, i) => {
    const st = (o.rowStyle && o.rowStyle(i, r)) || {};
    data.push(r.map((c, j) => cell(c, Object.assign({ color: TXT, fill: { color: i % 2 ? K.ppr : K.wht } }, (o.colStyle && o.colStyle(j)) || {}, st))));
  });
  sl.addTable(data.map((r) => r.slice().reverse()), {
    x: p(x), y: p(y), w: p(w), colW: colW.slice().reverse().map(p), rowH: p(rh), fontFace: F, fontSize: fs,
    border: { type: "solid", pt: 0.5, color: LINE }, objectName: o.name || "جدول",
  });
}
const kpi = (t) => ({ text: t, options: { rtlMode: false } });
const fmt = (n) => Math.round(n).toLocaleString("en-US");

// ---------- البنود المالية (مصدر واحد للجدول والملخص) ----------
// [#, البند, الوحدة, الكمية, سعر الوحدة, فئة الملخص]
const ITEMS = [
  ["01", "اشتراك المنصة الشهري — TJ-Starter Plan (دون مكتبة الدورات)", "مستخدم / شهر", 2500, 14, "plat"],
  ["02", "إعداد وتصوير وإنتاج دورة تدريبية مدتها ساعة", "دورة", 1, 7500, "cont"],
  ["03", "تصميم الواجهات (UI Design)", "مقطوع", 1, 2900, "ui"],
  ["04", "ترجمة الملفات النصية المرافقة", "مقطوع", 1, 500, "cont"],
  ["05", "إنتاج فيديو توعوي قصير (حتى 5 دقائق)", "فيديو", 1, 6900, "cont"],
  ["06", "تصميم هوية التطبيق وواجهاته (White Label)", "مقطوع", 1, 14500, "app"],
  ["07", "تطوير تطبيق Android وربطه بمنصة الأكاديمية", "تطبيق", 1, 31500, "app"],
  ["08", "تطوير تطبيق iOS وربطه بمنصة الأكاديمية", "تطبيق", 1, 33500, "app"],
  ["09", "تكامل الدفع الإلكتروني والإشعارات في التطبيقين", "مقطوع", 1, 11800, "app"],
  ["10", "الاختبار والنشر والإطلاق على المتجرين", "مقطوع", 1, 7900, "app"],
  ["11", "حملة تسويقية لإطلاق التطبيق والتعريف به", "حملة", 1, 30000, "mkt"],
];
const SUBT = ITEMS.reduce((a, r) => a + r[3] * r[4], 0), VATT = SUBT * 0.15, TOTT = SUBT + VATT;
const sumCat = (c) => ITEMS.filter((r) => r[5] === c).reduce((a, r) => a + r[3] * r[4], 0);

// ======================================================================
// 01 الغلاف
sec("الافتتاح");
let s = add("G_COVER", "الافتتاح");
guides(s, [["h", 620], ["v", 600], ["c", 600, 620, 700, true], ["c", 600, 620, 760], ["v", 1075, true]]);
circle(s, 600, 620, 560, K.ind, "الدائرة الكبيرة");
square(s, 960, 30, 230, K.gld, "المربع الذهبي");
circle(s, 1160, 880, 60, K.ele, "الدائرة الصغيرة");
cross(s, 600, 620, K.gld);
circle(s, 1013, 288, 7, K.gld, "نقطة");
T(s, "العرض الفني والمالي", 200, 270, 794, 36, { size: 12, bold: true, color: K.gld, valign: "middle", objectName: "نوع العرض" });
T(s, "منصة أكاديمية الديار العربية وتطبيقها الذكي", 200, 316, 820, 240, { size: 44, bold: true, color: K.wht, lineSpacingMultiple: 1.05, objectName: "اسم المشروع" });
T(s, "عرض محدّث لعرض السعر QT-000694 · مقدّم إلى: شركة الديار العربية", 230, 652, 790, 50, { size: 13, color: "C3CBF5", objectName: "رقم المنافسة" });
s.addText("ديسمبر", { placeholder: "month" });
s.addText("2026", { placeholder: "year" });
s.addText("شركة الديار العربية", { placeholder: "recipient" });
s.addText("عصارة للتعليم", { placeholder: "author" });

// 02 المحتويات
s = add("G_CONTENT", "الافتتاح");
s.addText("المحتويات / محاور العرض", { placeholder: "section" });
guides(s, [["h", 530], ["c", 1670, 530, 160, true], ["v", 1670, true]]);
s.addText("محاور العرض", { placeholder: "kicker" });
s.addText("ما الذي يتضمنه هذا العرض", { placeholder: "title" });
[["نطاق العمل", "المنصة والمحتوى والواجهات"], ["المنهجية وآلية العمل", "المراحل والمسارات والمخرجات"], ["التطبيق الذكي", "تطبيق White Label وخصائصه"], ["النشر والتسويق", "الإطلاق على المتاجر والترويج"], ["العرض المالي", "الأسعار والشروط والدفع"]].forEach(([h, d], i) => {
  const cx = R - 140 - i * 355, on = i === 0, sq = i % 2 === 1, gold = i === 4;
  if (on) s.addShape(S.OVAL, { x: p(cx - 116), y: p(414), w: p(232), h: p(232), fill: { type: "none" }, line: { color: K.gld, width: 1 }, objectName: "حلقة التمييز" });
  SH(s, sq ? "s" : "o", "0" + (i + 1), cx - 100, 430, 200, 200, on ? K.ind : gold ? K.gld : K.ppr, { size: 32, bold: true, color: on ? K.wht : gold ? K.ngt : K.ind, line: on || gold ? { type: "none" } : { color: K.ind, width: 1.5 }, objectName: "رقم المحور" });
  T(s, h, cx - 140, 664, 280, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, d, cx - 140, 712, 280, 70, { size: 12, color: K.mut, align: "center" });
});

// 03 فاصل — العرض الفني
sec("العرض الفني");
s = add("G_DIVIDER", "العرض الفني");
s.addText("الجزء الأول", { placeholder: "section" });
guides(s, [["c", 1520, 350, 330], ["c", 1520, 350, 460, true], ["c", 1520, 350, 600], ["h", 350], ["v", 1520], ["r", 1220, 500, 150, true]], true);
SH(s, "o", "01", 1370, 200, 300, 300, K.gld, { size: 70, bold: true, color: K.ngt, objectName: "رقم الجزء" });
square(s, 1220, 500, 150, K.ele);
s.addText("الجزء الأول", { placeholder: "kicker" });
s.addText("العرض الفني", { placeholder: "title" });
s.addText("نطاق العمل، ومنهجية التنفيذ والمخرجات، والتطبيق الذكي ونشره على المتاجر.", { placeholder: "body" });

// شريحة «صفوف + مربع قيمة» (تخطيط فهم المشروع)
function rowsSlide(section, kick, title, rows, valHead, valText, valRef) {
  const sl = add("G_CONTENT", "العرض الفني");
  sl.addText(section, { placeholder: "section" });
  guides(sl, [["h", 300], ["v", 800], ["c", 200, 300, 250, true], ["v", 200, true]]);
  sl.addText(kick, { placeholder: "kicker" });
  sl.addText(title, { placeholder: "title" });
  rows.forEach(([b, d], i) => {
    const y = 400 + i * 134;
    hline(sl, R - 820, R, y, LINE, 1, "فاصل");
    if (i % 2) circle(sl, R - 13, y + 46, 13, K.ele, "علامة"); else square(sl, R - 26, y + 33, 26, K.ind, "علامة");
    T(sl, b, R - 820, y + 22, 750, 46, { size: 15.5, bold: true, color: K.ink });
    T(sl, d, R - 820, y + 70, 750, 50, { size: 12.5, color: K.mut });
  });
  square(sl, 200, 300, 600, K.ind, "مربع القيمة");
  T(sl, valHead, 270, 380, 460, 40, { size: 12, bold: true, color: K.gld });
  T(sl, valText, 270, 440, 460, 260, { size: 20, bold: true, color: K.wht, lineSpacingMultiple: 1.25 });
  T(sl, valRef, 270, 730, 460, 40, { size: 10.5, color: "AAB3E8" });
  circle(sl, 200, 300, 90, K.gld, "الدائرة الذهبية");
  return sl;
}

// 04 فهم المشروع
rowsSlide("العرض الفني / فهم المشروع", "فهمنا للمشروع", "منصة ومحتوى وتطبيق بهوية واحدة", [
  ["خلفية العرض", "تحديث لعرض السعر QT-000694 بالبنود نفسها، بناءً على ملاحظات الديار العربية واستفساراتها."],
  ["الهدف العام", "قناة رقمية متكاملة تصل المتدربين بخدمات الأكاديمية وبرامجها التعليمية والتدريبية."],
  ["مكونات العرض", "اشتراك المنصة، وإنتاج المحتوى، وتصميم الواجهات، والترجمة، والتطبيق الذكي."],
  ["المستفيدون", "منسوبو الديار العربية والمتدربون: 2,500 مستخدم في الباقة، مع إمكانية الزيادة."],
], "القيمة المضافة", "تجربة تعليمية واحدة بهوية الديار العربية، على المنصة والتطبيق معاً.", "— مرجع: عرض السعر QT-000694");

// 05 نطاق العمل
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / نطاق العمل", { placeholder: "section" });
const icx = (i) => R - 500 - i * 600 + 375;
guides(s, [["h", 400], ["h", 900], ["c", icx(0), 400, 110, true], ["c", icx(1), 400, 110, true], ["c", icx(2), 400, 110, true]]);
s.addText("نطاق العمل", { placeholder: "kicker" });
s.addText("ثلاثة مسارات للمنصة والمحتوى", { placeholder: "title" });
function cards3(sl, data, y0) {
  data.forEach(([k, h, items], i) => {
    const x = R - 500 - i * 600, f = i === 1, cx = x + 375;
    square(sl, x, 400, 500, f ? K.ind : K.wht, f ? "بطاقة مميزة" : "بطاقة");
    SH(sl, "o", "0" + (i + 1), cx - 75, 325, 150, 150, f ? K.gld : K.ind, { size: 30, bold: true, color: f ? K.ngt : K.wht, objectName: "رقم المسار" });
    T(sl, k, x + 50, 506, 400, 30, { size: 10.5, bold: true, color: f ? K.gld : K.ele });
    T(sl, h, x + 50, 538, 400, 56, { size: 20, bold: true, color: f ? K.wht : K.ink });
    items.forEach((it, j) => {
      const y = y0 + j * 70;
      hline(sl, x + 50, x + 450, y, f ? "3A3AB0" : LINE, 1, "فاصل");
      if (j % 2) circle(sl, x + 443, y + 35, 7, f ? K.gld : K.ele, "علامة"); else square(sl, x + 436, y + 28, 14, f ? K.gld : K.ind, "علامة");
      T(sl, it, x + 50, y + 12, 370, 46, { size: 13, color: f ? "DFE4FF" : TXT, valign: "middle" });
    });
  });
}
cards3(s, [
  ["المسار الأول", "اشتراك المنصة", ["باقة TJ-Starter · 2,500 مستخدم", "دون قيود على الدورات أو المساحة", "الدعم والصيانة طوال الاشتراك"]],
  ["المسار الثاني", "إنتاج المحتوى", ["دورة تدريبية مدتها ساعة", "فيديو توعوي حتى 5 دقائق", "ترجمة الملفات النصية المرافقة"]],
  ["المسار الثالث", "تصميم الواجهات", ["واجهات جديدة لكامل الأكاديمية", "تصميم مرئي (UI) · 3 تعديلات", "تسليم الملفات المصدرية"]],
], 620);

// 06 اشتراك المنصة بالأرقام
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / اشتراك المنصة", { placeholder: "section" });
guides(s, [["h", 650], ["v", 1500, true], ["v", 1010, true], ["v", 620, true], ["v", 300, true]]);
s.addText("باقة TJ-Starter · منصة عصارة دون مكتبة الدورات", { placeholder: "kicker" });
s.addText("اشتراك المنصة بالأرقام", { placeholder: "title" });
const bub = (k, x, y, w, fill, col, n, ns, lab, ls, small, extra = {}) => {
  const runs = [{ text: n, options: { fontSize: ns, bold: true, breakLine: true, rtlMode: false } }, { text: lab, options: { fontSize: ls, bold: true, breakLine: !!small } }];
  if (small) runs.push({ text: small, options: { fontSize: 9.5 } });
  SH(s, k, runs, x, y, w, w, fill, Object.assign({ color: col, lineSpacingMultiple: 1.1, objectName: "مؤشر" }, extra));
};
bub("o", 1280, 430, 440, K.ind, K.wht, "14", 60, "ريالاً لكل مستخدم شهرياً", 15, "سعر ثابت، والمستخدم الإضافي بالسعر نفسه");
bub("o", 840, 480, 340, K.gld, K.ngt, "2,500", 38, "مستخدم في الباقة", 13);
bub("s", 490, 520, 260, K.ele, K.wht, "200+", 36, "سعر تفضيلي عند الزيادة", 11);
bub("o", 200, 550, 200, K.ppr, K.ind, "0", 34, "قيود على المحتوى", 10, null, { line: { color: K.ind, width: 1.5 } });
T(s, "استثناء مكتبة دورات عصارة لا يؤثر على رفع محتوى الأكاديمية الخاص وإدارته ونشره، دون قيود على عدد الدورات أو المساحة.", 200, 900, 1520, 44, { size: 12, color: K.mut, align: "center", valign: "middle", objectName: "ملاحظة" });

// 07 منهجية التنفيذ
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / المنهجية", { placeholder: "section" });
guides(s, [["h", 440, true], ["h", 610, true]]);
hline(s, 200, 1720, 525, K.ink, 2, "خط المراحل");
s.addText("منهجية التنفيذ", { placeholder: "kicker" });
s.addText("خمس مراحل من التعاقد إلى التسليم", { placeholder: "title" });
function stages(sl, list) {
  list.forEach(([k, f, c, h, d, w], i) => {
    const cx = R - 135 - i * 357.5;
    SH(sl, k, "0" + (i + 1), cx - 85, 440, 170, 170, f, { size: 27, bold: true, color: c, objectName: "رقم المرحلة" });
    T(sl, h, cx - 150, 642, 300, 46, { size: 16, bold: true, color: K.ink, align: "center" });
    T(sl, d, cx - 150, 690, 300, 80, { size: 12, color: K.mut, align: "center" });
    T(sl, w, cx - 150, 776, 300, 32, { size: 10, bold: true, color: K.ind, align: "center" });
  });
}
stages(s, [
  ["s", K.ind, K.wht, "التعاقد", "توقيع العقد واستلام المبلغ، ثم بدء العمل.", "عند التوقيع"],
  ["o", K.ele, K.wht, "إتاحة المنصة", "تفعيل اشتراك المنصة للمستخدمين مباشرة.", "بعد التعاقد والدفع"],
  ["s", K.ind, K.wht, "إعداد المحتوى", "استلام المواضيع وإعداد المحتوى والملفات المساعدة.", "بعد استلام المواضيع"],
  ["o", K.ele, K.wht, "الإنتاج والمراجعة", "الإنتاج والإخراج وتصميم الواجهات، مع 3 تعديلات.", "الواجهات خلال 15 يوماً"],
  ["o", K.gld, K.ngt, "التسليم", "تسليم النسخ النهائية والملفات المصدرية.", "وفق الجدول المعتمد"],
]);
T(s, "تلتزم إدارة المشروع بخطة العمل والجدول الزمني المتفق عليه، ويُبنى الجدول على مواعيد تسليم المواضيع والاعتمادات من الأكاديمية.", 200, 860, 1520, 44, { size: 12.5, bold: true, color: K.ind, align: "center", valign: "middle", objectName: "التزام" });

// ---------- آلية العمل: مسار لكل مخرج (الوسم أسفل كل مرحلة = الجهة المسؤولة) ----------
function flowSlide(section, kick, title, list, note) {
  const sl = add("G_CONTENT", "العرض الفني");
  sl.addText(section, { placeholder: "section" });
  guides(sl, [["h", 440, true], ["h", 610, true]]);
  hline(sl, 200, 1720, 525, K.ink, 2, "خط المراحل");
  sl.addText(kick, { placeholder: "kicker" });
  sl.addText(title, { placeholder: "title" });
  stages(sl, list);
  T(sl, note, 200, 860, 1520, 44, { size: 12.5, bold: true, color: K.ind, align: "center", valign: "middle", objectName: "ملاحظة" });
  return sl;
}
const DY = "الديار العربية", OS = "عصارة", BOTH = "مشترك";
flowSlide("العرض الفني / آلية العمل · المحتوى", "آلية العمل — الدورة التدريبية والفيديو التوعوي", "كيف ننتج المحتوى خطوة بخطوة", [
  ["s", K.ind, K.wht, "استلام المواضيع", "تسليم المواضيع المطلوبة والمواد المتوفرة لدى الأكاديمية.", DY],
  ["o", K.ele, K.wht, "الإعداد والسيناريو", "إعداد المادة والسيناريو والملفات المساعدة واعتمادها.", OS],
  ["s", K.ind, K.wht, "التصوير والإنتاج", "التصوير والإنتاج والإخراج وفق هوية الأكاديمية.", OS],
  ["o", K.ele, K.wht, "المراجعة والتعديل", "ملاحظات الأكاديمية وتنفيذها، بحد أقصى 3 تعديلات.", BOTH],
  ["o", K.gld, K.ngt, "التسليم", "تسليم النسخ النهائية مع ترجمة الملفات المرافقة.", OS],
], "الوسم أسفل كل مرحلة يوضح الجهة المسؤولة عنها، وتبدأ كل مرحلة بعد اعتماد ما قبلها.");

flowSlide("العرض الفني / آلية العمل · الواجهات", "آلية العمل — تصميم الواجهات", "من الهوية إلى الواجهات المعتمدة", [
  ["s", K.ind, K.wht, "استلام الهوية", "دليل الهوية البصرية والتوجه العام للديار العربية.", DY],
  ["o", K.ele, K.wht, "التصميم الأولي", "تصميم واجهات جديدة لكامل الأكاديمية وفق الهوية.", OS],
  ["s", K.ind, K.wht, "العرض والملاحظات", "عرض التصاميم على الأكاديمية وجمع ملاحظاتها.", BOTH],
  ["o", K.ele, K.wht, "التعديلات", "تنفيذ الملاحظات في ثلاث جولات تعديل كحد أقصى.", OS],
  ["o", K.gld, K.ngt, "الاعتماد والتسليم", "اعتماد الديار العربية للواجهات، ثم تسليم الملفات المصدرية.", "الاعتماد: " + DY],
], "تكتمل دورة التصميم خلال 15 يوماً كحد أقصى من استلام دليل الهوية، دون احتساب مدة مراجعة الأكاديمية.");

flowSlide("العرض الفني / آلية العمل · التطبيق", "آلية العمل — التطبيق الذكي", "كيف نبني التطبيق حتى يصل للمتاجر", [
  ["s", K.ind, K.wht, "تخصيص الهوية", "الشعار والألوان والخطوط والأيقونات وواجهات التطبيق.", OS],
  ["o", K.ele, K.wht, "التطوير والربط", "تطوير تطبيقي Android و iOS وربطهما بمنصة الأكاديمية.", OS],
  ["s", K.ind, K.wht, "الدفع والإشعارات", "تفعيل بوابات الدفع المعتمدة وإعداد الإشعارات.", OS],
  ["o", K.ele, K.wht, "التجربة والاعتماد", "تجربة الديار العربية للتطبيق واعتماده قبل النشر.", DY],
  ["o", K.gld, K.ngt, "الإطلاق والتسويق", "النشر على المتاجر ثم حملة تسويقية تعرّف بالتطبيق.", OS],
], "تفاصيل النشر على المتاجر وحملة الإطلاق موضحة في شريحة مستقلة لاحقاً.");

// التواصل والاعتماد
rowsSlide("العرض الفني / آلية العمل · التواصل", "آلية العمل — التواصل والاعتماد", "كيف نتواصل ونعتمد المخرجات", [
  ["نقطة اتصال من الديار العربية", "ممثل معتمد لتسليم المواضيع والملاحظات واعتماد المخرجات."],
  ["مدير مشروع من عصارة", "يتابع خطة العمل وينسّق الفرق ويُطلع الأكاديمية على سير التنفيذ."],
  ["اعتماد كل مرحلة قبل التالية", "لا يُنتقل إلى المرحلة التالية إلا بعد اعتماد مخرج المرحلة السابقة."],
  ["ملاحظات مجمّعة في كل جولة", "تُرسل الملاحظات مجمّعة في كل جولة من جولات التعديل الثلاث."],
], "التزامنا", "التزام بخطة العمل والجدول الزمني المتفق عليه، ومتابعة مستمرة لسير التنفيذ.", "— إدارة المشروع في عصارة");

// 08 تصميم الواجهات
rowsSlide("العرض الفني / تصميم الواجهات", "تصميم الواجهات (UI Design)", "واجهات جديدة بهوية الديار العربية", [
  ["النطاق: كامل واجهات الأكاديمية", "تصميم جديد بناءً على الهوية البصرية والتوجه العام للشركة، وليس تحسيناً للواجهات الحالية."],
  ["طبيعة العمل: التصميم المرئي (UI)", "تصميم واجهات الاستخدام المرئية وعناصرها وفق هوية الأكاديمية."],
  ["التعديلات: ثلاث مرات", "ثلاث جولات تعديل مشمولة ضمن السعر، وأي تعديل إضافي يُسعّر بشكل منفصل."],
  ["الملفات المصدرية: تُسلَّم كاملة", "تسليم ملفات التصميم بصيغتها المصدرية بحسب طريقة إنتاجها."],
], "التزام بالهوية", "يُنص في العقد صراحةً على تنفيذ التصميم وفق دليل الهوية البصرية للديار العربية.", "— يُضمَّن في العقد عند البدء");

// 09 المخرجات
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / المخرجات", { placeholder: "section" });
guides(s, [["v", 200, true], ["c", 200, 300, 90, true]]);
s.addText("المخرجات والتسليمات", { placeholder: "kicker" });
s.addText("ما الذي سنسلّمه ومتى", { placeholder: "title" });
tableRTL(s, ["#", "المخرج", "الوصف", "التعديلات", "موعد التسليم"], [
  ["01", "اشتراك المنصة", "2,500 مستخدم دون قيود على الدورات أو المساحة", "—", "بعد التعاقد والدفع"],
  ["02", "تصميم الواجهات", "واجهات جديدة لكامل الأكاديمية مع الملفات المصدرية", "3 تعديلات", "خلال 15 يوماً من استلام الهوية"],
  ["03", "الدورة التدريبية", "دورة مدتها ساعة: إعداد وسيناريو وتصوير وإنتاج", "3 تعديلات", "بعد استلام المواضيع"],
  ["04", "الفيديو التوعوي", "فيديو توعوي قصير حتى 5 دقائق", "3 تعديلات", "بعد استلام المواضيع"],
  ["05", "ترجمة الملفات", "ترجمة الملفات النصية المرافقة للمحتوى", "—", "مع تسليم المحتوى"],
  ["06", "التطبيق الذكي", "تطبيقا Android و iOS منشوران على المتاجر", "—", "وفق خطة العمل المعتمدة"],
  ["07", "حملة الإطلاق", "حملة تسويقية تعرّف المستفيدين بالتطبيق", "—", "مع إطلاق التطبيق"],
], 110, 370, 1700, [110, 330, 690, 220, 350], { rowH: 66, fontSize: 12.5, colStyle: (j) => (j === 0 ? { bold: true, color: K.ele } : j === 1 ? { bold: true, color: K.ink } : {}), name: "جدول المخرجات" });

// 10 توزيع المسؤوليات
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / المسؤوليات", { placeholder: "section" });
guides(s, [["h", 660], ["v", 1230, true], ["v", 670, true], ["v", 960, false, 250, 1080]]);
circle(s, 1230, 660, 360, K.mst, "دائرة مسؤوليات الجهة");
circle(s, 670, 660, 360, K.ind, "دائرة مسؤوليات عصارة", { fill: { color: K.ind, transparency: 6 } });
s.addText("توزيع المسؤوليات", { placeholder: "kicker" });
s.addText("من يتولى ماذا", { placeholder: "title" });
const venn = (x, head, items, dark) => {
  T(s, head, x, 470, 380, 56, { size: 19, bold: true, color: dark ? K.wht : K.ink });
  items.forEach((t, i) => {
    const y = 540 + i * 50;
    if (dark) circle(s, x + 380 - 6, y + 22, 6, K.gld, "علامة"); else square(s, x + 368, y + 16, 12, K.ind, "علامة");
    T(s, t, x, y + 4, 350, 40, { size: 12, color: dark ? "DFE4FF" : TXT, valign: "middle" });
  });
};
venn(1100, "الديار العربية", ["تسليم المواضيع المطلوبة", "توفير دليل الهوية البصرية", "اعتماد المخرجات والتعديلات"], false);
venn(420, "عصارة", ["إتاحة المنصة والدعم الفني", "الإنتاج والتصميم والترجمة", "بناء التطبيق وتسويقه"], true);
SH(s, "o", "∩", 925, 560, 70, 70, K.gld, { fontFace: "Arial", size: 18, bold: true, color: K.ngt, objectName: "رمز التقاطع" });
T(s, "مسؤولية مشتركة\nخطة العمل", 875, 640, 160, 70, { size: 10, bold: true, color: K.wht, align: "center" });

// 11 التطبيق الذكي — الفكرة
rowsSlide("العرض الفني / التطبيق الذكي", "White Label Application", "تطبيق يحمل علامة الأكاديمية", [
  ["تطبيق مرتبط مباشرة بالمنصة", "تتولى عصارة تصميم التطبيق وتجهيزه وإطلاقه للهواتف المحمولة."],
  ["هوية بصرية مستقلة", "الشعار والألوان والخطوط والأيقونات وواجهات الاستخدام بعلامة الأكاديمية."],
  ["قناة رقمية متكاملة", "وصول المتدربين والمستخدمين لخدمات الأكاديمية وبرامجها."],
  ["تجربة سهلة ومرنة", "تجربة رقمية متناسقة مع الهوية المؤسسية للأكاديمية."],
], "المخرجات المتوقعة", "تطبيق متكامل يحمل علامة الأكاديمية، ويمنح المستفيدين قناة مباشرة لكل خدماتها.", "— متكامل مع المنصة التعليمية");

// 12 خصائص التطبيق
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / خصائص التطبيق", { placeholder: "section" });
guides(s, [["h", 400], ["h", 900], ["c", icx(0), 400, 110, true], ["c", icx(1), 400, 110, true], ["c", icx(2), 400, 110, true]]);
s.addText("الوظائف والخصائص الرئيسية", { placeholder: "kicker" });
s.addText("12 خاصية في ثلاثة محاور", { placeholder: "title" });
cards3(s, [
  ["المحور الأول", "المحتوى التعليمي", ["الدورات وتفاصيلها ومدربوها", "المسارات التعليمية ومراحلها", "الفعاليات والورش والتسجيل", "مشاهدة الدروس والمحاضرات"]],
  ["المحور الثاني", "حساب المتدرب", ["إنشاء الحساب وتسجيل الدخول", "الالتحاق بالدورات والبرامج", "الملف الشخصي والسجل التعليمي", "استعراض الشهادات وتحميلها"]],
  ["المحور الثالث", "الخدمات والتواصل", ["الدفع الإلكتروني المعتمد", "الإشعارات والتنبيهات", "الدعم والاستفسارات والشكاوى", "البحث والتصنيف"]],
], 610);

// 13 النشر والإطلاق
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / النشر والإطلاق", { placeholder: "section" });
guides(s, [["h", 440, true], ["h", 610, true]]);
hline(s, 200, 1720, 525, K.ink, 2, "خط المراحل");
s.addText("النشر والتسويق", { placeholder: "kicker" });
s.addText("من المتاجر إلى أيدي المستفيدين", { placeholder: "title" });
stages(s, [
  ["s", K.ind, K.wht, "ملفات النشر", "تجهيز تطبيقي Android و iOS ومتطلبات النشر الفنية.", "Android · iOS"],
  ["o", K.ele, K.wht, "مواد المتاجر", "بيانات التطبيق والصور والأيقونات والمواد التعريفية.", "صفحة المتجر"],
  ["s", K.ind, K.wht, "الرفع والنشر", "إدارة الرفع ومتابعة ملاحظات المتاجر ضمن نطاق المشروع.", "Google Play · App Store"],
  ["o", K.ele, K.wht, "المحتوى التسويقي", "إعداد المواد الإعلانية والتعريفية للتطبيق.", "حملة الإطلاق"],
  ["o", K.gld, K.ngt, "التسويق والانتشار", "حملة تعرّف منسوبي الأكاديمية بالتطبيق وتحفّز تحميله.", "تسويق"],
]);

// 14 فاصل — العرض المالي
sec("العرض المالي");
s = add("G_DIVIDER", "العرض المالي");
s.addText("الجزء الثاني", { placeholder: "section" });
guides(s, [["c", 1520, 350, 330], ["c", 1520, 350, 460, true], ["c", 1520, 350, 600], ["h", 350], ["v", 1520], ["r", 1220, 500, 150, true]], true);
SH(s, "o", "02", 1370, 200, 300, 300, K.gld, { size: 70, bold: true, color: K.ngt, objectName: "رقم الجزء" });
square(s, 1220, 500, 150, K.ele);
s.addText("الجزء الثاني", { placeholder: "kicker" });
s.addText("العرض المالي", { placeholder: "title" });
s.addText("ملخص التكلفة، وجدول الأسعار التفصيلي، وشروط الدفع والتعاقد.", { placeholder: "body" });

// 15 ملخص العرض المالي
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / الملخص", { placeholder: "section" });
guides(s, [["h", 610], ["v", 510], ["c", 510, 610, 390, true]]);
s.addText("ملخص العرض المالي", { placeholder: "kicker" });
s.addText("إجمالي قيمة العرض", { placeholder: "title" });
const COST = [["اشتراك المنصة (شهر واحد)", sumCat("plat"), "1C1C9E", "o"], ["التطبيق الذكي", sumCat("app"), "254CEF", "s"], ["تسويق التطبيق", sumCat("mkt"), "0B0B3F", "o"], ["إنتاج المحتوى والترجمة", sumCat("cont"), "F5B544", "o"], ["تصميم الواجهات", sumCat("ui"), "8FA8FF", "s"]];
s.addChart(pres.charts.DOUGHNUT, [{ name: "التكلفة", labels: COST.map((c) => c[0]), values: COST.map((c) => c[1]) }], {
  x: p(200), y: p(300), w: p(620), h: p(620), holeSize: 68, firstSliceAng: 0,
  chartColors: COST.map((c) => c[2]), dataBorder: { pt: 2, color: "F4F3EE" },
  showLegend: false, showTitle: false, showValue: false, showPercent: false, showLabel: false, objectName: "توزيع التكلفة",
});
T(s, fmt(TOTT), 360, 520, 300, 120, { size: 26, bold: true, color: K.ink, align: "center", valign: "bottom", rtlMode: false });
T(s, "ريال · شامل الضريبة", 330, 642, 360, 40, { size: 12, color: K.mut, align: "center" });
T(s, "يشمل الإجمالي اشتراك شهر واحد، ويُفوتر الاشتراك شهرياً.", R - 760, 905, 760, 40, { size: 10.5, bold: true, color: K.ind, valign: "middle", objectName: "ملاحظة الاشتراك" });
COST.forEach(([n, v, c, k], i) => {
  const y = 370 + i * 76;
  hline(s, R - 760, R, y, LINE, 1, "فاصل");
  if (k === "o") circle(s, R - 14, y + 38, 14, c, "مفتاح"); else square(s, R - 28, y + 24, 28, c, "مفتاح");
  T(s, n, R - 760 + 260, y + 12, 450, 52, { size: 14, color: K.ink, valign: "middle" });
  T(s, [{ text: fmt(v), options: { fontSize: 16, bold: true, color: K.ink } }, { text: "  " + Math.round(v / SUBT * 100) + "%", options: { fontSize: 10, color: K.mut } }], R - 760, y + 12, 260, 52, { align: "left", rtlMode: false, valign: "middle" });
});
hline(s, R - 760, R, 760, K.ink, 2, "خط الإجمالي");
[["المجموع قبل الضريبة", fmt(SUBT)], ["ضريبة القيمة المضافة 15%", fmt(VATT)], ["الإجمالي شامل الضريبة", fmt(TOTT)]].forEach(([a, b], i) => {
  const last = i === 2;
  T(s, a, R - 500, 772 + i * 44, 500, 40, { size: last ? 13 : 12, bold: last, color: last ? K.ink : K.mut, valign: "middle" });
  T(s, b, R - 760, 772 + i * 44, 260, 40, { size: last ? 15 : 13, bold: true, color: last ? K.ele : K.ink, align: "left", rtlMode: false, valign: "middle" });
});

// 16 جدول الأسعار
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / جدول الأسعار", { placeholder: "section" });
s.addText("جدول الأسعار · بالريال السعودي", { placeholder: "kicker" });
s.addText("التكلفة التفصيلية للبنود", { placeholder: "title" });
{
  const rows = ITEMS.map(([n, b, u, q, pr]) => [n, b, u, fmt(q), fmt(pr), fmt(q * pr)]);
  rows.push(["", "المجموع قبل الضريبة", "", "", "", fmt(SUBT)], ["", "ضريبة القيمة المضافة (15%)", "", "", "", fmt(VATT)], ["", "الإجمالي شامل الضريبة", "", "", "", fmt(TOTT)]);
  const n = ITEMS.length;
  tableRTL(s, ["#", "البند", "الوحدة", "الكمية", "سعر الوحدة (ريال)", "الإجمالي (ريال)"], rows, 110, 345, 1700, [90, 680, 220, 170, 250, 290], {
    rowH: 40, fontSize: 11, name: "جدول الأسعار",
    colStyle: (j) => (j === 0 ? { bold: true, color: K.ele, align: "center" } : j >= 2 ? { align: "center" } : {}),
    rowStyle: (i) => (i === n + 2 ? { bold: true, color: K.ngt, fill: { color: K.gld } } : i >= n ? { bold: true, color: K.ink, fill: { color: K.mst } } : i >= 5 ? { color: K.ind } : null),
  });
}

// 17 الشروط
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / الدفع والتعاقد", { placeholder: "section" });
guides(s, [["v", 960, true, 380, 1080], ["h", 400]]);
s.addText("الشروط والالتزامات", { placeholder: "kicker" });
s.addText("أساس هذا العرض", { placeholder: "title" });
{
  const col = (x, head, items, mk) => {
    SH(s, mk, "", x + 790 - 40, 408, 40, 40, mk === "o" ? K.gld : K.ind, { objectName: "علامة" });
    T(s, head, x, 400, 730, 56, { size: 18, bold: true, color: K.ink, valign: "middle" });
    items.forEach((t, i) => {
      const y = 476 + i * 76;
      hline(s, x, x + 790, y, LINE, 1, "فاصل");
      T(s, String(i + 1).padStart(2, "0"), x + 730, y + 18, 60, 40, { size: 12, bold: true, color: K.ele, rtlMode: false });
      T(s, t, x, y + 12, 710, 56, { size: 12.5, color: TXT, valign: "middle" });
    });
  };
  col(R - 790, "الدفع والتعاقد", ["الأسعار بالريال السعودي، وتُضاف ضريبة القيمة المضافة 15%.", "يبدأ العمل بعد توقيع العقد واستلام المبلغ.", "الاشتراك يُفوتر شهرياً بسعر ثابت لكل مستخدم.", "مدة العقد بحسب خطة الاشتراك المتفق عليها.", "صلاحية هذا العرض 30 يوماً من تاريخ تقديمه."], "s");
  col(110, "الافتراضات والاستثناءات", ["أي تعديل بعد الجولات الثلاث يُسعّر بشكل منفصل.", "تأخر المواضيع أو الاعتمادات يمدّد الجدول بالمدة نفسها.", "رسوم بوابات الدفع وحسابات المتاجر على الأكاديمية.", "حملة الإطلاق لا تشمل ميزانية الإعلانات المدفوعة.", "أي خاصية خارج النطاق الموضح تُسعّر بشكل منفصل."], "o");
}

// 18 الختام
sec("الختام");
s = add("G_CLOSING", "الختام");
guides(s, [["h", 540], ["v", 1460], ["c", 1460, 540, 660, true], ["c", 1460, 540, 720]]);
circle(s, 1460, 540, 580, K.ind, "الدائرة الكبيرة");
square(s, 820, 780, 200, K.gld, "المربع الذهبي");
circle(s, 1660 - 7, 340, 7, K.gld, "نقطة");
T(s, "نتطلع للعمل معكم", 960, 320, 680, 40, { size: 12, bold: true, color: K.gld, valign: "middle" });
T(s, "شكراً", 960, 370, 700, 200, { size: 85, bold: true, color: K.wht, objectName: "عنوان الختام" });
T(s, "يسعدنا الإجابة عن استفساراتكم ومناقشة تفاصيل العرض.", 960, 590, 700, 60, { size: 15, color: "C3CBF5" });
[["رقم الحساب — بنك الرياض", "2651886479940"], ["رقم الآيبان", "SA53 2000 0002 6518 8647 9940"], ["البريد", "bills@osarh.com"]].forEach(([a, b], i) => {
  const y = 400 + i * 122;
  hline(s, 110, 670, y, K.ink, 2, "خط");
  T(s, a, 110, y + 16, 560, 30, { size: 10, color: K.mut });
  T(s, b, 110, y + 48, 560, 46, { size: 15, bold: true, color: K.ink, align: "right", rtlMode: false });
});

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL) { const { applyTheme } = require(SKILL); await applyTheme(OUT, THEME); }
  console.log("wrote", OUT, "| subtotal", fmt(SUBT), "vat", fmt(VATT), "total", fmt(TOTT));
})();
