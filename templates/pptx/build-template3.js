// يبني القالب رقم 3 (البناء الهندسي / Construction) كملف PowerPoint قابل للتعديل
// الاستخدام:  NODE_PATH=<مجلد node_modules فيه pptxgenjs> PPTX_SKILL=<apply_theme.js اختياري> node templates/pptx/build-template3.js <out.pptx>
// ثم:        python3 templates/pptx/fix_theme_font.py <out.pptx>
const path = require("path");
const pptxgen = require("pptxgenjs");
const OUT = process.argv[2] || "osarh-aa-template3.pptx";
const SKILL = process.env.PPTX_SKILL;
const LOGO = path.join(__dirname, "../../assets/osarh_logo.png");
const LOGO_W = path.join(__dirname, "../../assets/osarh_white.png");

const THEME = {
  name: "OSARH x AA Construction",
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
pres.title = "قالب عصارة رقم 3 — البناء الهندسي";
pres.author = "عبدالله العطاس";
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
    { text: { text: "AA", options: { x: p(mx + 24), y: p(y + 4), w: p(42), h: p(42), fontFace: F, fontSize: 8.5, bold: true, color: K.wht, align: "center", valign: "middle", margin: 0 } } },
    { text: { text: "عبدالله العطاس", options: { x: p(mx - 14 - 220), y: p(y), w: p(220), h: p(26), fontFace: F, fontSize: 9.5, bold: true, color: dark ? K.wht : K.ink, align: "right", rtlMode: true, margin: 0 } } },
    { text: { text: "ABDULLAH ALATTAS", options: { x: p(mx - 14 - 220), y: p(y + 26), w: p(220), h: p(22), fontFace: F, fontSize: 7, charSpacing: 1, color: dark ? "9AA4E0" : K.mut, align: "right", margin: 0 } } },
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
    { text: { text: "إعداد وتصميم", options: { x: p(R - 500), y: p(584), w: p(500), h: p(30), fontFace: F, fontSize: 10, color: K.mut, align: "right", rtlMode: true, margin: 0 } } },
    ph("author", "body", R - 500, 614, 500, 50, { fontSize: 16, bold: true, color: K.ink }, "عبدالله العطاس"),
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

// 01 الغلاف
sec("الافتتاح");
let s = add("G_COVER", "الافتتاح");
guides(s, [["h", 620], ["v", 600], ["c", 600, 620, 700, true], ["c", 600, 620, 760], ["v", 1075, true]]);
circle(s, 600, 620, 560, K.ind, "الدائرة الكبيرة");
square(s, 960, 30, 230, K.gld, "المربع الذهبي");
circle(s, 1160, 880, 60, K.ele, "الدائرة الصغيرة");
cross(s, 600, 620, K.gld);
circle(s, 1013, 318, 7, K.gld, "نقطة");
T(s, "عرض تقديمي", 200, 300, 794, 36, { size: 12, bold: true, color: K.gld, valign: "middle", objectName: "عنوان تمهيدي" });
T(s, "عنوان العرض التقديمي يُكتب هنا", 200, 346, 820, 240, { size: 48, bold: true, color: K.wht, lineSpacingMultiple: 1.05, objectName: "عنوان العرض" });
T(s, "سطر تعريفي مختصر يوضح موضوع العرض والجهة المستهدفة.", 320, 652, 700, 90, { size: 14, color: "C3CBF5", objectName: "سطر تعريفي" });
s.addText("الشهر", { placeholder: "month" });
s.addText("2026", { placeholder: "year" });
s.addText("اسم الجهة / الإدارة", { placeholder: "recipient" });
s.addText("عبدالله العطاس", { placeholder: "author" });
s.addNotes("الغلاف: العنوان مكتوب داخل الدائرة النيلية الكبيرة. الدائرة والمربع الذهبي والدائرة الزرقاء أشكال حرة يمكن تحريكها، وخطوط البناء الخافتة تمر بمركز الدائرة الكبيرة.");

// 02 المحتويات
s = add("G_CONTENT", "الافتتاح");
s.addText("المحتويات / جدول الأعمال", { placeholder: "section" });
guides(s, [["h", 530], ["c", 1670, 530, 160, true], ["v", 1670, true]]);
s.addText("خمسة محاور", { placeholder: "kicker" });
s.addText("ما الذي سنتحدث عنه", { placeholder: "title" });
[["نظرة عامة", "الخلفية والأهداف ونطاق العمل"], ["المنهجية", "دورة العمل وبوابات الاعتماد"], ["المؤشرات", "الأرقام وقراءة البيانات"], ["الخطة الزمنية", "المعالم والتسليمات"], ["الخطوات القادمة", "الأدوار والتواصل"]].forEach(([h, d], i) => {
  const cx = R - 140 - i * 355, on = i === 0, sq = i % 2 === 1;
  if (on) s.addShape(S.OVAL, { x: p(cx - 116), y: p(414), w: p(232), h: p(232), fill: { type: "none" }, line: { color: K.gld, width: 1 }, objectName: "حلقة التمييز" });
  SH(s, sq ? "s" : "o", "0" + (i + 1), cx - 100, 430, 200, 200, on ? K.ind : K.ppr, { size: 32, bold: true, color: on ? K.wht : K.ind, line: on ? { type: "none" } : { color: K.ind, width: 1.5 }, objectName: "رقم المحور" });
  T(s, h, cx - 140, 664, 280, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, d, cx - 140, 712, 280, 70, { size: 12, color: K.mut, align: "center" });
});
s.addNotes("المحتويات: المحور الحالي مملوء بالنيلي وحوله حلقة ذهبية. الأشكال تتناوب بين دائرة ومربع.");

// 03 فاصل قسم
sec("المحتوى");
s = add("G_DIVIDER", "المحتوى");
s.addText("القسم الأول", { placeholder: "section" });
guides(s, [["c", 1520, 350, 330], ["c", 1520, 350, 460, true], ["c", 1520, 350, 600], ["h", 350], ["v", 1520], ["r", 1220, 500, 150, true]], true);
SH(s, "o", "01", 1370, 200, 300, 300, K.gld, { size: 70, bold: true, color: K.ngt, objectName: "رقم القسم" });
square(s, 1220, 500, 150, K.ele);
s.addText("المحور 01 من 05", { placeholder: "kicker" });
s.addText("نظرة عامة على المشروع", { placeholder: "title" });
s.addText("الخلفية والأهداف ونطاق العمل والمخرجات المتوقعة.", { placeholder: "body" });
s.addNotes("فاصل القسم: غيّر الرقم داخل الدائرة الذهبية والعنوان.");

// 04 نص ونقاط
s = add("G_CONTENT", "المحتوى");
s.addText("نظرة عامة / الخلفية", { placeholder: "section" });
guides(s, [["h", 300], ["v", 800], ["c", 200, 300, 250, true], ["v", 200, true]]);
s.addText("لماذا هذا المشروع؟", { placeholder: "kicker" });
s.addText("عنوان الشريحة الرئيسي هنا", { placeholder: "title" });
[["النقطة الأولى", "شرح مختصر للفكرة في سطر أو سطرين على الأكثر."], ["النقطة الثانية", "معلومة داعمة توضح السياق أو التحدي القائم."], ["النقطة الثالثة", "أثر متوقع أو قيمة مضافة قابلة للقياس."], ["النقطة الرابعة", "خطوة عملية أو توصية واضحة للمتلقي."]].forEach(([b, d], i) => {
  const y = 400 + i * 134;
  hline(s, R - 820, R, y, LINE, 1, "فاصل");
  if (i % 2) circle(s, R - 13, y + 46, 13, K.ele, "علامة");
  else square(s, R - 26, y + 33, 26, K.ind, "علامة");
  T(s, b, R - 820, y + 22, 750, 46, { size: 15.5, bold: true, color: K.ink });
  T(s, d, R - 820, y + 70, 750, 50, { size: 12.5, color: K.mut });
});
square(s, 200, 300, 600, K.ind, "مربع الرسالة");
T(s, "”", 270, 360, 460, 110, { size: 100, bold: true, color: K.gld });
T(s, "الرسالة الأهم في هذه الشريحة تُكتب داخل المربع.", 270, 480, 460, 220, { size: 20, bold: true, color: K.wht, lineSpacingMultiple: 1.25 });
T(s, "— ملاحظة / مصدر", 270, 730, 460, 40, { size: 10.5, color: "AAB3E8" });
circle(s, 200, 300, 90, K.gld, "الدائرة الذهبية");
s.addNotes("نص ونقاط: النقاط على اليمين بعلامات تتناوب بين مربع ودائرة، والرسالة الأهم داخل المربع النيلي.");

// 05 صورة ونص
s = add("G_SPLIT", "المحتوى");
s.addText("نظرة عامة / الحل", { placeholder: "section" });
guides(s, [["c", 500, 540, 450], ["c", 500, 540, 520, true], ["h", 540], ["v", 500]]);
SH(s, "o", "ضع الصورة هنا: زر الفأرة الأيمن على الدائرة ← تنسيق الشكل ← تعبئة ← صورة", 110, 150, 780, 780, K.mst, { size: 12, color: K.mut, margin: p(150), objectName: "إطار الصورة" });
SH(s, "s", [{ text: "+85%", options: { fontSize: 24, bold: true, breakLine: true, rtlMode: false } }, { text: "رقم داعم", options: { fontSize: 9 } }], 760, 740, 180, 180, K.gld, { color: K.ngt, objectName: "رقم داعم" });
s.addText("الحل المقترح", { placeholder: "kicker" });
s.addText("عنوان يصف الصورة والفكرة معاً", { placeholder: "title" });
T(s, "فقرة قصيرة تشرح الفكرة المعروضة في الصورة، وتربطها بهدف العرض.", R - 760, 446, 760, 100, { size: 14, color: K.mut, lineSpacingMultiple: 1.3 });
["ميزة أو نتيجة أولى واضحة", "ميزة أو نتيجة ثانية مختصرة", "ميزة أو نتيجة ثالثة قابلة للقياس"].forEach((t, i) => {
  const y = 586 + i * 76;
  hline(s, R - 760, R, y, LINE, 1, "فاصل");
  s.addShape(S.OVAL, { x: p(R - 20), y: p(y + 27), w: p(18), h: p(18), fill: { type: "none" }, line: { color: K.ele, width: 2.5 }, objectName: "علامة" });
  T(s, t, R - 760, y + 14, 720, 46, { size: 14, color: TXT, valign: "middle" });
});
s.addNotes("صورة ونص: ضع الصورة داخل الدائرة الكبيرة من (تنسيق الشكل ← تعبئة ← صورة) ثم احذف نص التعليمات.");

// 06 أرقام — فقاعات بحجم القيمة
s = add("G_CONTENT", "المحتوى");
s.addText("المؤشرات / بالأرقام", { placeholder: "section" });
guides(s, [["h", 700], ["v", 1500, true], ["v", 1010, true], ["v", 620, true], ["v", 300, true]]);
s.addText("بالأرقام", { placeholder: "kicker" });
s.addText("أرقام تختصر القصة", { placeholder: "title" });
const bub = (k, x, y, w, fill, col, n, ns, lab, ls, small, extra = {}) => {
  const runs = [{ text: n, options: { fontSize: ns, bold: true, breakLine: true, rtlMode: false } }, { text: lab, options: { fontSize: ls, bold: true, breakLine: !!small } }];
  if (small) runs.push({ text: small, options: { fontSize: 9.5 } });
  SH(s, k, runs, x, y, w, w, fill, Object.assign({ color: col, lineSpacingMultiple: 1.1, objectName: "فقاعة رقم" }, extra));
};
bub("o", 1280, 480, 440, K.ind, K.wht, "132", 72, "عنصراً منجزاً", 15, "القيمة الأبرز تأخذ الدائرة الأكبر");
bub("o", 840, 530, 340, K.gld, K.ngt, "98%", 54, "نسبة الرضا", 13);
bub("s", 490, 570, 260, K.ele, K.wht, "24", 44, "أسبوع عمل", 12);
bub("o", 200, 600, 200, K.ppr, K.ind, "8", 36, "مجالات", 10.5, null, { line: { color: K.ind, width: 1.5 } });
s.addNotes("أرقام: حجم الشكل يعبّر عن حجم القيمة. غيّر الأرقام داخل الفقاعات مباشرة، وكبّر أو صغّر الفقاعة مع الحفاظ على تناسبها (Shift أثناء السحب).");

// 07 مراحل
s = add("G_CONTENT", "المحتوى");
s.addText("المنهجية / مراحل التنفيذ", { placeholder: "section" });
guides(s, [["h", 440, true], ["h", 610, true]]);
hline(s, 200, 1720, 525, K.ink, 2, "خط المراحل");
s.addText("كيف نعمل", { placeholder: "kicker" });
s.addText("خمس مراحل من الفكرة إلى التسليم", { placeholder: "title" });
[["s", K.ind, K.wht, "التحليل", "فهم الاحتياج وجمع المادة.", "أسبوع 1–2"], ["o", K.ele, K.wht, "التصميم", "بناء التصور والسيناريو.", "أسبوع 3–4"], ["s", K.ind, K.wht, "الإنتاج", "التنفيذ وفق الهوية والمواصفات.", "أسبوع 5–10"], ["o", K.ele, K.wht, "المراجعة", "تدقيق علمي ولغوي وفني.", "أسبوع 11"], ["o", K.gld, K.ngt, "التسليم", "الاعتماد النهائي والتسليم.", "أسبوع 12"]].forEach(([k, f, c, h, d, w], i) => {
  const cx = R - 135 - i * 357.5;
  SH(s, k, "0" + (i + 1), cx - 85, 440, 170, 170, f, { size: 27, bold: true, color: c, objectName: "رقم المرحلة" });
  T(s, h, cx - 140, 642, 280, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, d, cx - 140, 690, 280, 56, { size: 12, color: K.mut, align: "center" });
  T(s, w, cx - 140, 752, 280, 32, { size: 10, bold: true, color: K.ind, align: "center" });
});
s.addNotes("المراحل: كل رقم داخل مربع أو دائرة، والشكل الذهبي للمرحلة الأخيرة أو الأهم فقط.");

// 08 بطاقات مربعة
s = add("G_CONTENT", "المحتوى");
s.addText("المنهجية / محاور العمل", { placeholder: "section" });
const icx = (i) => R - 500 - i * 600 + 375;
guides(s, [["h", 400], ["h", 900], ["c", icx(0), 400, 110, true], ["c", icx(1), 400, 110, true], ["c", icx(2), 400, 110, true]]);
s.addText("ما نقدمه", { placeholder: "kicker" });
s.addText("ثلاثة محاور رئيسية", { placeholder: "title" });
["المحور الأول", "المحور الثاني", "المحور الثالث"].forEach((h, i) => {
  const x = R - 500 - i * 600, f = i === 1, cx = x + 375, cy = 400;
  square(s, x, 400, 500, f ? K.ind : K.wht, f ? "بطاقة مميزة" : "بطاقة");
  T(s, "0" + (i + 1), x + 40, 790, 240, 90, { size: 45, bold: true, color: f ? "2E2EAA" : K.mst, align: "left", rtlMode: false, objectName: "رقم البطاقة" });
  circle(s, cx, cy, 75, f ? K.gld : K.ind, "دائرة الأيقونة");
  const st = f ? K.ngt : K.wht, ln = () => ({ color: st, width: 1.5 });
  if (i === 0) { // شاشة
    s.addShape(S.ROUNDED_RECTANGLE, { x: p(cx - 36), y: p(cy - 30), w: p(72), h: p(50), rectRadius: 0.02, fill: { type: "none" }, line: ln(), objectName: "أيقونة" });
    s.addShape(S.LINE, { x: p(cx - 16), y: p(cy + 34), w: p(32), h: 0, line: ln(), objectName: "أيقونة" });
    s.addShape(S.LINE, { x: p(cx), y: p(cy + 20), w: 0, h: p(14), line: ln(), objectName: "أيقونة" });
  } else if (i === 1) { // هدف
    s.addShape(S.OVAL, { x: p(cx - 32), y: p(cy - 32), w: p(64), h: p(64), fill: { type: "none" }, line: ln(), objectName: "أيقونة" });
    s.addShape(S.OVAL, { x: p(cx - 12), y: p(cy - 12), w: p(24), h: p(24), fill: { type: "none" }, line: ln(), objectName: "أيقونة" });
  } else { // أعمدة
    [[-24, 20], [0, 36], [24, 12]].forEach(([dx, hh]) => s.addShape(S.LINE, { x: p(cx + dx), y: p(cy + 28 - hh * 1.2), w: 0, h: p(hh * 1.2), line: ln(), objectName: "أيقونة" }));
    s.addShape(S.LINE, { x: p(cx - 38), y: p(cy + 28), w: p(76), h: 0, line: ln(), objectName: "أيقونة" });
  }
  T(s, h, x + 50, 552, 400, 56, { size: 20, bold: true, color: f ? K.wht : K.ink });
  T(s, "وصف مختصر للمحور يوضح ما يتضمنه والقيمة التي يقدمها للجهة.", x + 50, 614, 400, 160, { size: 12.5, color: f ? "B9C2F3" : K.mut, lineSpacingMultiple: 1.3 });
});
s.addNotes("بطاقات: المربع الأوسط مميّز بالنيلي. الأيقونات مرسومة بخطوط بسيطة ويمكن استبدالها من (إدراج ← أيقونات) بلون أبيض.");

// 09 مقارنة — دائرتان متقاطعتان
s = add("G_CONTENT", "المحتوى");
s.addText("التحليل / المقارنة", { placeholder: "section" });
guides(s, [["h", 660], ["v", 1230, true], ["v", 670, true], ["v", 960, false, 250, 1080]]);
circle(s, 1230, 660, 360, K.mst, "دائرة الوضع الحالي");
circle(s, 670, 660, 360, K.ind, "دائرة الحل المقترح", { fill: { color: K.ind, transparency: 6 } });
s.addText("قبل وبعد", { placeholder: "kicker" });
s.addText("أين نلتقي وأين نختلف", { placeholder: "title" });
const venn = (x, head, items, dark) => {
  T(s, head, x, 470, 380, 56, { size: 19, bold: true, color: dark ? K.wht : K.ink });
  items.forEach((t, i) => {
    const y = 540 + i * 50;
    if (dark) circle(s, x + 380 - 6, y + 22, 6, K.gld, "علامة"); else square(s, x + 368, y + 16, 12, K.ind, "علامة");
    T(s, t, x, y + 4, 350, 40, { size: 12, color: dark ? "DFE4FF" : TXT, valign: "middle" });
  });
};
venn(1100, "الوضع الحالي", ["مدة تنفيذ 12 شهراً", "قياس محدود", "تكلفة تشغيل مرتفعة"], false);
venn(420, "الحل المقترح", ["مدة تنفيذ 6 أشهر", "لوحة مؤشرات مباشرة", "تكلفة أقل بنسبة 35%"], true);
SH(s, "o", "∩", 925, 560, 70, 70, K.gld, { fontFace: "Arial", size: 18, bold: true, color: K.ngt, objectName: "رمز التقاطع" });
T(s, "الهدف المشترك\nجودة المخرج", 880, 640, 160, 70, { size: 11, bold: true, color: K.wht, align: "center" });
s.addNotes("مقارنة: الدائرة اليمنى للوضع الحالي، واليسرى للحل المقترح، والتقاطع للهدف المشترك.");

// 10 رسالة رئيسية
s = add("G_QUOTE", "المحتوى");
s.addText("رسالة رئيسية", { placeholder: "section" });
guides(s, [["c", 240, 340, 620], ["c", 240, 340, 760, true], ["h", 750]], true);
circle(s, 240, 340, 500, K.ind, "الدائرة الكبيرة");
circle(s, 650, 750, 130, K.gld, "الدائرة الذهبية");
square(s, 180, 780, 160, K.ele, "المربع الأزرق");
T(s, "“", 180, 160, 400, 420, { size: 260, bold: true, color: K.gld, align: "left", rtlMode: false, objectName: "علامة الاقتباس" });
T(s, [{ text: "جملة واحدة قوية تلخّص " }, { text: "جوهر الفكرة", options: { color: K.gld } }, { text: " وتبقى في ذاكرة الجمهور." }], R - 30 - 900, 300, 900, 380, { size: 33, bold: true, color: K.wht, lineSpacingMultiple: 1.2, objectName: "نص الرسالة" });
circle(s, R - 30 - 23, 743, 23, K.gld, "نقطة");
T(s, "اسم القائل", R - 30 - 66 - 600, 718, 600, 40, { size: 14, bold: true, color: K.wht });
T(s, "المسمى الوظيفي / الجهة", R - 30 - 66 - 600, 758, 600, 36, { size: 10.5, color: "9AA4E0" });
s.addNotes("رسالة رئيسية: لوّن الكلمة الأهم فقط بالذهبي.");

// 11 رسم دائري (Donut)
s = add("G_CONTENT", "المحتوى");
s.addText("المؤشرات / قراءة البيانات", { placeholder: "section" });
guides(s, [["h", 610], ["v", 510], ["c", 510, 610, 390, true]]);
s.addText("توزيع المخرجات", { placeholder: "kicker" });
s.addText("أين تركّز العمل هذا العام", { placeholder: "title" });
const CATS = [["الفيديوهات التدريبية", 40, "F5B544", "o"], ["الإنفوجرافيك التعليمي", 40, "1C1C9E", "s"], ["الحالات الدراسية", 24, "254CEF", "o"], ["تقارير المراجعة", 24, "8FA8FF", "s"], ["المنشورات التعريفية", 4, "0B0B3F", "o"]];
s.addChart(pres.charts.DOUGHNUT, [{ name: "العناصر", labels: CATS.map((c) => c[0]), values: CATS.map((c) => c[1]) }], {
  x: p(200), y: p(300), w: p(620), h: p(620), holeSize: 68, firstSliceAng: 0,
  chartColors: CATS.map((c) => c[2]), dataBorder: { pt: 2, color: "F4F3EE" },
  showLegend: false, showTitle: false, showValue: false, showPercent: false, showLabel: false, objectName: "رسم دائري",
});
T(s, "132", 360, 460, 300, 180, { size: 65, bold: true, color: K.ink, align: "center", valign: "bottom", rtlMode: false });
T(s, "عنصراً تدريبياً", 360, 662, 300, 40, { size: 12, color: K.mut, align: "center" });
CATS.forEach(([n, v, c, k], i) => {
  const y = 400 + i * 92;
  hline(s, R - 760, R, y, LINE, 1, "فاصل");
  if (k === "o") circle(s, R - 14, y + 46, 14, c, "مفتاح"); else square(s, R - 28, y + 32, 28, c, "مفتاح");
  T(s, n, R - 760 + 220, y + 20, 490, 52, { size: 14, color: K.ink, valign: "middle" });
  T(s, [{ text: String(v), options: { fontSize: 18, bold: true, color: K.ink } }, { text: "  " + Math.round(v / 132 * 100) + "%", options: { fontSize: 10, color: K.mut } }], R - 760, y + 20, 220, 52, { align: "left", rtlMode: false, valign: "middle" });
});
s.addNotes("رسم دائري: زر الفأرة الأيمن على الرسم ← تحرير البيانات لتغيير القيم، ثم حدّث الرقم في المنتصف والمفتاح على اليمين.");

// 12 خط زمني على قوس
s = add("G_CONTENT", "المحتوى");
s.addText("الخطة الزمنية / المعالم", { placeholder: "section" });
guides(s, [["v", 960, true, 380, 1080], ["c", 960, 1090, 480, true]]);
s.addText("الخطة الزمنية", { placeholder: "kicker" });
s.addText("رحلة المشروع خلال السنة", { placeholder: "title" });
s.addShape(S.CUSTOM_GEOMETRY, { x: p(340), y: p(470), w: p(1240), h: p(620), fill: { type: "none" }, line: { color: K.ink, width: 1 }, objectName: "قوس الزمن",
  points: [{ x: 0, y: p(620) }, { curve: { type: "arc", wR: p(620), hR: p(620), stAng: 180, swAng: 180 } }] });
circle(s, 1522, 828, 34, K.ind, "معلم");
circle(s, 1222, 528, 34, K.ele, "معلم");
square(s, 664, 494, 68, K.gld, "المعلم الحالي");
circle(s, 398, 828, 32, K.ppr, "معلم قادم", { line: { color: K.sky, width: 2.5 } });
const ms = (x, y, w, al, wd, h, d, now) => {
  T(s, wd, x, y, w, 32, { size: 10.5, bold: true, color: now ? "C4850F" : K.ele, align: al });
  T(s, h, x, y + 32, w, 48, { size: 17, bold: true, color: K.ink, align: al });
  T(s, d, x, y + 82, w, 40, { size: 11, color: K.mut, align: al });
};
ms(1580, 790, 230, "right", "يناير – مارس", "الانطلاق", "توقيع العقد وتشكيل الفريق.");
ms(1072, 585, 300, "center", "أبريل – يونيو", "البناء", "النماذج الأولية واعتمادها.");
ms(548, 585, 300, "center", "يوليو – سبتمبر · الآن", "التوسع", "الإنتاج الكمي على دفعات.", true);
ms(110, 790, 240, "right", "أكتوبر – ديسمبر", "الإغلاق", "التسليم النهائي ونقل المعرفة.");
s.addNotes("خط زمني على قوس: المعلم الحالي مربع ذهبي، والقادم دائرة مفرغة. حرّك المعالم على القوس مع نصوصها.");

// 13 الفريق
s = add("G_CONTENT", "المحتوى");
s.addText("الفريق / الأدوار", { placeholder: "section" });
const mcx = (i) => R - 165 - i * 456.7;
guides(s, [["h", 520], ...[0, 1, 2, 3].map((i) => ["c", mcx(i), 520, 175, true])]);
s.addText("من خلف العمل", { placeholder: "kicker" });
s.addText("فريق العمل", { placeholder: "title" });
[["مدير المشروع", "s", K.gld], ["المصمم التعليمي", "o", K.ele], ["المصمم البصري", "s", K.ind], ["مسؤول الجودة", "o", K.gld]].forEach(([role, k, c], i) => {
  const cx = mcx(i);
  SH(s, "o", "صورة", cx - 140, 380, 280, 280, K.mst, { size: 11, color: K.mut, objectName: "صورة العضو" });
  if (k === "o") circle(s, cx - 140 + 35, 605, 35, c, "شكل مميّز"); else square(s, cx - 140, 570, 70, c, "شكل مميّز");
  T(s, "الاسم الكامل", cx - 165, 694, 330, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, role, cx - 165, 740, 330, 36, { size: 11.5, color: K.ele, align: "center" });
  T(s, "نبذة قصيرة عن الدور.", cx - 165, 778, 330, 36, { size: 10.5, color: K.mut, align: "center" });
});
s.addNotes("الفريق: ضع صورة كل عضو داخل الدائرة من (تنسيق الشكل ← تعبئة ← صورة)، ثم احذف كلمة (صورة).");

// 14 الختام
sec("الختام");
s = add("G_CLOSING", "الختام");
guides(s, [["h", 540], ["v", 1460], ["c", 1460, 540, 660, true], ["c", 1460, 540, 720]]);
circle(s, 1460, 540, 580, K.ind, "الدائرة الكبيرة");
square(s, 820, 780, 200, K.gld, "المربع الذهبي");
circle(s, 1660 - 7, 340, 7, K.gld, "نقطة");
T(s, "نهاية العرض", 960, 320, 680, 40, { size: 12, bold: true, color: K.gld, valign: "middle" });
T(s, "شكراً", 960, 370, 700, 200, { size: 85, bold: true, color: K.wht, objectName: "عنوان الختام" });
T(s, "يسعدنا استقبال أسئلتكم وملاحظاتكم.", 960, 590, 700, 60, { size: 15, color: "C3CBF5" });
[["البريد", "name@osarh.com"], ["الموقع", "www.osarh.com"], ["الجوال", "+966 5X XXX XXXX"]].forEach(([a, b], i) => {
  const y = 400 + i * 122;
  hline(s, 110, 670, y, K.ink, 2, "خط");
  T(s, a, 110, y + 16, 560, 30, { size: 10, color: K.mut });
  T(s, b, 110, y + 48, 560, 46, { size: 15, bold: true, color: K.ink, align: "right", rtlMode: false });
});
s.addNotes("الختام: حدّث بيانات التواصل على اليسار.");

// 15 دليل القالب
s = add("G_CONTENT", "الختام");
s.addText("دليل القالب / الاتجاه الثالث", { placeholder: "section" });
s.addText("OSARH × AA · Construction", { placeholder: "kicker" });
s.addText("قواعد «البناء الهندسي»", { placeholder: "title" });
{
  const w = (1700 - 160) / 3, x1 = R - w, x2 = x1 - 80 - w, x3 = 110;
  const head = (t, x) => { square(s, x + w - 16, 372, 16, K.ind, "علامة"); T(s, t, x, 360, w - 30, 40, { size: 13, bold: true, color: K.ink, valign: "middle" }); };
  head("الألوان", x1);
  const sww = (w - 36) / 3;
  [["ليل", "#0B0B3F", K.ngt, K.wht], ["نيلي", "#1C1C9E", K.ind, K.wht], ["كهربائي", "#254CEF", K.ele, K.wht], ["سماوي", "#8FA8FF", K.sky, K.ngt], ["ذهبي AA", "#F5B544", K.gld, K.ngt], ["ورق", "#F4F3EE", K.ppr, K.ngt]].forEach(([n, hx, c, tc], i) => {
    const x = R - (i % 3 + 1) * sww - (i % 3) * 18, y = 420 + Math.floor(i / 3) * (sww + 18);
    SH(s, i % 2 === 0 ? "o" : "s", [{ text: n, options: { breakLine: true } }, { text: hx, options: { fontSize: 7.5, rtlMode: false } }], x, y, sww, sww, c, { size: 9.5, color: tc, line: i === 5 ? { color: LINE, width: 0.75 } : { type: "none" }, objectName: "لون " + n });
  });
  head("المبدأ", x2);
  const k = w / 460, ox = x2, oy = 420, P = (v) => v * k;
  s.addShape(S.LINE, { x: p(ox), y: p(oy + P(200)), w: p(w), h: 0, line: { color: "1C1C9E", width: 0.75, transparency: 84 }, objectName: "خط بناء" });
  s.addShape(S.LINE, { x: p(ox + P(170)), y: p(oy), w: 0, h: p(P(360)), line: { color: "1C1C9E", width: 0.75, transparency: 84 }, objectName: "خط بناء" });
  s.addShape(S.OVAL, { x: p(ox + P(10)), y: p(oy + P(40)), w: p(P(320)), h: p(P(320)), fill: { type: "none" }, line: { color: "1C1C9E", width: 0.75, transparency: 84, dashType: "dash" }, objectName: "دائرة بناء" });
  circle(s, ox + P(170), oy + P(200), P(120), K.ind);
  square(s, ox + P(270), oy + P(40), P(130), K.gld);
  circle(s, ox + P(360), oy + P(280), P(45), K.ele);
  cross(s, ox + P(170), oy + P(200), K.gld);
  T(s, "كل تخطيط = دائرة كبيرة + مربع + دائرة صغيرة، تربطها خطوط بناء تمر بالمراكز.", x2, oy + P(360) + 20, w, 90, { size: 11, color: K.mut, lineSpacingMultiple: 1.3 });
  head("القواعد", x3);
  ["الدائرة والمربع هما الحاويات: المحتوى يوضع داخل الشكل.", "حجم الشكل يعبّر عن أهمية المحتوى أو قيمته.", "خطوط البناء رفيعة وخافتة وتمر بالمراكز.", "الذهبي لشكل واحد فقط في كل شريحة.", "بصمة AA (مربع + دائرة) ثابتة أسفل كل شريحة.", "خلفية الورق الدافئة بدل الأبيض الصافي."].forEach((r, i) => {
    const y = 420 + i * 80;
    hline(s, x3, x3 + w, y, LINE, 1, "فاصل");
    if (i % 2) circle(s, x3 + w - 8, y + 31, 8, K.gld, "علامة"); else square(s, x3 + w - 16, y + 23, 16, K.ind, "علامة");
    T(s, r, x3, y + 12, w - 36, 64, { size: 11.5, color: TXT, valign: "middle", lineSpacingMultiple: 1.2 });
  });
}
s.addNotes("دليل القالب: اقرأ هذه القواعد قبل البدء. الألوان محفوظة في سمة الملف، والتخطيطات في (عرض ← الشريحة الرئيسية).");

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL) { const { applyTheme } = require(SKILL); await applyTheme(OUT, THEME); }
  console.log("wrote", OUT);
})();
