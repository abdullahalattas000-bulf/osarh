// يبني قالب «العرض الفني والمالي لإدارة المشاريع» بنظام القالب 3 (البناء الهندسي) كملف PowerPoint قابل للتعديل
// الاستخدام:  NODE_PATH=<مجلد node_modules فيه pptxgenjs> PPTX_SKILL=<apply_theme.js اختياري> node templates/pptx/build-proposal.js <out.pptx>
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
pres.title = "قالب العرض الفني والمالي — إدارة المشاريع";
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
T(s, "اسم المشروع يُكتب هنا في سطرين", 200, 316, 820, 240, { size: 46, bold: true, color: K.wht, lineSpacingMultiple: 1.05, objectName: "اسم المشروع" });
T(s, "رقم المنافسة: 000000000 · مقدّم إلى: اسم الجهة", 300, 652, 720, 50, { size: 13, color: "C3CBF5", objectName: "رقم المنافسة" });
s.addText("الشهر", { placeholder: "month" });
s.addText("2026", { placeholder: "year" });
s.addText("اسم الجهة / الإدارة", { placeholder: "recipient" });
s.addText("عبدالله العطاس", { placeholder: "author" });
s.addNotes("الغلاف: اكتب اسم المشروع ورقم المنافسة واسم الجهة والتاريخ. لا تغيّر مواقع الدائرة والمربع.");

// 02 المحتويات
s = add("G_CONTENT", "الافتتاح");
s.addText("المحتويات / محاور العرض", { placeholder: "section" });
guides(s, [["h", 530], ["c", 1670, 530, 160, true], ["v", 1670, true]]);
s.addText("محاور العرض", { placeholder: "kicker" });
s.addText("ما الذي يتضمنه هذا العرض", { placeholder: "title" });
[["فهم المشروع", "الخلفية والأهداف والنطاق"], ["المنهجية والخطة", "المراحل والمخرجات والجدول"], ["الحوكمة والفريق", "الهيكل والأدوار والمسؤوليات"], ["المخاطر والجودة", "خطة المخاطر ومؤشرات الأداء"], ["العرض المالي", "الأسعار وجدول الدفعات"]].forEach(([h, d], i) => {
  const cx = R - 140 - i * 355, on = i === 0, sq = i % 2 === 1, gold = i === 4;
  if (on) s.addShape(S.OVAL, { x: p(cx - 116), y: p(414), w: p(232), h: p(232), fill: { type: "none" }, line: { color: K.gld, width: 1 }, objectName: "حلقة التمييز" });
  SH(s, sq ? "s" : "o", "0" + (i + 1), cx - 100, 430, 200, 200, on ? K.ind : gold ? K.gld : K.ppr, { size: 32, bold: true, color: on ? K.wht : gold ? K.ngt : K.ind, line: on || gold ? { type: "none" } : { color: K.ind, width: 1.5 }, objectName: "رقم المحور" });
  T(s, h, cx - 140, 664, 280, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, d, cx - 140, 712, 280, 70, { size: 12, color: K.mut, align: "center" });
});
s.addNotes("المحتويات: المحاور الأربعة الأولى للعرض الفني، والخامس (الذهبي) للعرض المالي.");

// 03 فاصل — العرض الفني
sec("العرض الفني");
s = add("G_DIVIDER", "العرض الفني");
s.addText("الجزء الأول", { placeholder: "section" });
guides(s, [["c", 1520, 350, 330], ["c", 1520, 350, 460, true], ["c", 1520, 350, 600], ["h", 350], ["v", 1520], ["r", 1220, 500, 150, true]], true);
SH(s, "o", "01", 1370, 200, 300, 300, K.gld, { size: 70, bold: true, color: K.ngt, objectName: "رقم الجزء" });
square(s, 1220, 500, 150, K.ele);
s.addText("الجزء الأول", { placeholder: "kicker" });
s.addText("العرض الفني", { placeholder: "title" });
s.addText("فهمنا للمشروع، ومنهجية التنفيذ، والخطة الزمنية، والفريق، وإدارة المخاطر والجودة.", { placeholder: "body" });

// 04 فهم المشروع
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / فهم المشروع", { placeholder: "section" });
guides(s, [["h", 300], ["v", 800], ["c", 200, 300, 250, true], ["v", 200, true]]);
s.addText("فهمنا للمشروع", { placeholder: "kicker" });
s.addText("الخلفية والأهداف", { placeholder: "title" });
[["خلفية المشروع", "وصف مختصر للوضع الحالي لدى الجهة والحاجة التي دعت للمشروع."], ["الهدف العام", "النتيجة النهائية التي تسعى الجهة لتحقيقها من المشروع."], ["الأهداف التفصيلية", "ثلاثة إلى خمسة أهداف محددة وقابلة للقياس."], ["المستفيدون", "الفئات المستفيدة داخل الجهة وخارجها وحجمها التقريبي."]].forEach(([b, d], i) => {
  const y = 400 + i * 134;
  hline(s, R - 820, R, y, LINE, 1, "فاصل");
  if (i % 2) circle(s, R - 13, y + 46, 13, K.ele, "علامة"); else square(s, R - 26, y + 33, 26, K.ind, "علامة");
  T(s, b, R - 820, y + 22, 750, 46, { size: 15.5, bold: true, color: K.ink });
  T(s, d, R - 820, y + 70, 750, 50, { size: 12.5, color: K.mut });
});
square(s, 200, 300, 600, K.ind, "مربع القيمة");
T(s, "القيمة المضافة", 270, 380, 460, 40, { size: 12, bold: true, color: K.gld });
T(s, "جملة واحدة تلخّص القيمة التي سيحققها المشروع للجهة عند اكتماله.", 270, 440, 460, 260, { size: 20, bold: true, color: K.wht, lineSpacingMultiple: 1.25 });
T(s, "— مرجع: وثيقة المنافسة / كراسة الشروط", 270, 730, 460, 40, { size: 10.5, color: "AAB3E8" });
circle(s, 200, 300, 90, K.gld, "الدائرة الذهبية");
s.addNotes("فهم المشروع: استخرج الخلفية والأهداف من كراسة الشروط بصياغة مختصرة، والقيمة المضافة في المربع النيلي.");

// 05 نطاق العمل
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / نطاق العمل", { placeholder: "section" });
const icx = (i) => R - 500 - i * 600 + 375;
guides(s, [["h", 400], ["h", 900], ["c", icx(0), 400, 110, true], ["c", icx(1), 400, 110, true], ["c", icx(2), 400, 110, true]]);
s.addText("نطاق العمل", { placeholder: "kicker" });
s.addText("ثلاثة مسارات للعمل", { placeholder: "title" });
[["المسار الأول", "إدارة المشروع", ["خطة إدارة المشروع", "التقارير الدورية", "إدارة أصحاب المصلحة"]], ["المسار الثاني", "التنفيذ الفني", ["تحليل المتطلبات", "التصميم والتطوير", "الاختبار والقبول"]], ["المسار الثالث", "التشغيل ونقل المعرفة", ["التدريب وورش العمل", "الدعم بعد الإطلاق", "التوثيق والتسليم"]]].forEach(([k, h, items], i) => {
  const x = R - 500 - i * 600, f = i === 1, cx = x + 375;
  square(s, x, 400, 500, f ? K.ind : K.wht, f ? "بطاقة مميزة" : "بطاقة");
  SH(s, "o", "0" + (i + 1), cx - 75, 325, 150, 150, f ? K.gld : K.ind, { size: 30, bold: true, color: f ? K.ngt : K.wht, objectName: "رقم المسار" });
  T(s, k, x + 50, 506, 400, 30, { size: 10.5, bold: true, color: f ? K.gld : K.ele });
  T(s, h, x + 50, 538, 400, 56, { size: 20, bold: true, color: f ? K.wht : K.ink });
  items.forEach((it, j) => {
    const y = 620 + j * 70;
    hline(s, x + 50, x + 450, y, f ? "3A3AB0" : LINE, 1, "فاصل");
    if (j % 2) circle(s, x + 443, y + 35, 7, f ? K.gld : K.ele, "علامة"); else square(s, x + 436, y + 28, 14, f ? K.gld : K.ind, "علامة");
    T(s, it, x + 50, y + 12, 370, 46, { size: 13, color: f ? "DFE4FF" : TXT, valign: "middle" });
  });
});
s.addNotes("نطاق العمل: لكل مسار ثلاثة بنود رئيسية. ما هو خارج النطاق يُذكر في شريحة الشروط والافتراضات.");

// 06 منهجية إدارة المشروع
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / المنهجية", { placeholder: "section" });
guides(s, [["h", 440, true], ["h", 610, true]]);
hline(s, 200, 1720, 525, K.ink, 2, "خط المراحل");
s.addText("منهجية إدارة المشروع", { placeholder: "kicker" });
s.addText("منهجية من خمس مراحل (PMBOK)", { placeholder: "title" });
[["s", K.ind, K.wht, "البدء", "ميثاق المشروع وتحديد أصحاب المصلحة.", "الأسبوع 1–2"], ["o", K.ele, K.wht, "التخطيط", "خطة النطاق والجدول والتكلفة والمخاطر.", "الأسبوع 3–4"], ["s", K.ind, K.wht, "التنفيذ", "تنفيذ الأعمال وإدارة الفريق والموردين.", "الأسبوع 5–18"], ["o", K.ele, K.wht, "المتابعة والرقابة", "قياس الأداء وإدارة التغيير والجودة.", "طوال المشروع"], ["o", K.gld, K.ngt, "الإغلاق", "القبول النهائي ونقل المعرفة والدروس المستفادة.", "الأسبوع 19–20"]].forEach(([k, f, c, h, d, w], i) => {
  const cx = R - 135 - i * 357.5;
  SH(s, k, "0" + (i + 1), cx - 85, 440, 170, 170, f, { size: 27, bold: true, color: c, objectName: "رقم المرحلة" });
  T(s, h, cx - 150, 642, 300, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, d, cx - 150, 690, 300, 80, { size: 12, color: K.mut, align: "center" });
  T(s, w, cx - 150, 776, 300, 32, { size: 10, bold: true, color: K.ind, align: "center" });
});
s.addNotes("المنهجية: عدّل مدد المراحل بما يطابق الجدول الزمني في شريحة الخطة الزمنية.");

// 07 المخرجات
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / المخرجات", { placeholder: "section" });
guides(s, [["v", 200, true], ["c", 200, 300, 90, true]]);
s.addText("المخرجات والتسليمات", { placeholder: "kicker" });
s.addText("ما الذي سنسلّمه ومتى", { placeholder: "title" });
tableRTL(s, ["#", "المخرج", "الوصف", "المرحلة", "موعد التسليم"], [
  ["01", "ميثاق المشروع", "النطاق والأهداف وأصحاب المصلحة", "البدء", "الأسبوع 2"],
  ["02", "خطة إدارة المشروع", "الجدول والتكلفة والمخاطر والاتصال", "التخطيط", "الأسبوع 4"],
  ["03", "وثيقة المتطلبات", "المتطلبات الوظيفية وغير الوظيفية", "التنفيذ", "الأسبوع 7"],
  ["04", "تقارير الإنجاز", "تقرير شهري بالمؤشرات والمخاطر", "المتابعة", "شهرياً"],
  ["05", "تقرير الإغلاق", "محضر القبول النهائي والدروس المستفادة", "الإغلاق", "الأسبوع 20"],
], 110, 380, 1700, [110, 400, 640, 260, 290], { rowH: 72, fontSize: 12.5, colStyle: (j) => (j === 0 ? { bold: true, color: K.ele } : j === 1 ? { bold: true, color: K.ink } : {}), name: "جدول المخرجات" });
s.addNotes("المخرجات: أضف صفاً لكل مخرج من (تخطيط الجدول ← إدراج صف). المخرجات المرتبطة بدفعات مالية تُذكر في جدول الدفعات.");

// 08 الخطة الزمنية (مخطط جانت)
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / الخطة الزمنية", { placeholder: "section" });
s.addText("الخطة الزمنية", { placeholder: "kicker" });
s.addText("الجدول الزمني للمشروع (20 أسبوعاً)", { placeholder: "title" });
{
  const nameW = 380, gx2 = R - nameW - 30, gx1 = 110, months = 5, mw = (gx2 - gx1) / months, top = 380, rh = 66;
  const tasks = [["البدء وإطلاق المشروع", 0, 0.5, K.ind], ["التخطيط التفصيلي", 0.5, 1, K.ind], ["تحليل المتطلبات والتصميم", 1, 2, K.ele], ["التنفيذ والتطوير", 1.75, 4.25, K.ele], ["الاختبار والقبول", 3.75, 4.6, K.sky], ["الإغلاق ونقل المعرفة", 4.5, 5, K.gld]];
  for (let m = 0; m < months; m++) {
    const xr = gx2 - m * mw;
    T(s, "الشهر " + (m + 1), xr - mw, top, mw, 40, { size: 11, bold: true, color: K.ind, align: "center", valign: "middle" });
    s.addShape(S.LINE, { x: p(xr - mw), y: p(top + 50), w: 0, h: p(tasks.length * rh + 10), line: { color: "1C1C9E", width: 0.75, transparency: 84, dashType: "dash" }, objectName: "خط بناء" });
  }
  s.addShape(S.LINE, { x: p(gx2), y: p(top + 50), w: 0, h: p(tasks.length * rh + 10), line: { color: "1C1C9E", width: 0.75, transparency: 84 }, objectName: "خط بناء" });
  hline(s, gx1, R, top + 50, K.ink, 2, "خط افتتاحي");
  tasks.forEach(([n, a, b, c], i) => {
    const y = top + 60 + i * rh;
    T(s, n, R - nameW, y, nameW, rh - 10, { size: 13, bold: true, color: K.ink, valign: "middle" });
    hline(s, gx1, R, y + rh - 4, LINE, 1, "فاصل");
    const x2 = gx2 - a * mw, x1 = gx2 - b * mw;
    s.addShape(S.ROUNDED_RECTANGLE, { x: p(x1), y: p(y + 16), w: p(x2 - x1), h: p(rh - 42), rectRadius: p((rh - 42) / 2), fill: { color: c }, line: { type: "none" }, objectName: "شريط مهمة" });
  });
  // معالم
  [[0.5, "اعتماد الخطة"], [2, "اعتماد التصميم"], [5, "القبول النهائي"]].forEach(([at, lb], i) => {
    const x = gx2 - at * mw, y = top + 60 + tasks.length * rh + 24;
    s.addShape(S.DIAMOND, { x: p(x - 14), y: p(y), w: p(28), h: p(28), fill: { color: K.gld }, line: { type: "none" }, objectName: "معلم" });
    T(s, lb, x - 110, y + 34, 220, 30, { size: 10, bold: true, color: K.ink, align: "center" });
  });
}
s.addNotes("الخطة الزمنية: كل شريط مهمة شكل مستطيل دائري الأطراف؛ اسحب طرفيه لتغيير البداية والنهاية. المعيّنات الذهبية هي معالم الاعتماد.");

// 09 هيكل الحوكمة
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / الحوكمة", { placeholder: "section" });
guides(s, [["v", 960, true], ["h", 470, true], ["h", 650, true], ["h", 840, true]]);
s.addText("الحوكمة", { placeholder: "kicker" });
s.addText("هيكل إدارة المشروع", { placeholder: "title" });
{
  const ln = (x1, y1, x2, y2) => s.addShape(S.LINE, { x: p(Math.min(x1, x2)), y: p(Math.min(y1, y2)), w: p(Math.abs(x2 - x1)), h: p(Math.abs(y2 - y1)), line: { color: K.ink, width: 1 }, objectName: "رابط" });
  ln(960, 490, 960, 540); ln(360, 760, 1500, 760); ln(960, 710, 960, 760);
  [360, 740, 1120, 1500].forEach((x) => ln(x, 760, x, 800));
  SH(s, "s", [{ text: "اللجنة التوجيهية", options: { bold: true, breakLine: true, fontSize: 15 } }, { text: "ممثلو الجهة + عصارة", options: { fontSize: 11 } }], 760, 380, 400, 110, K.ngt, { color: K.wht, objectName: "اللجنة التوجيهية" });
  SH(s, "o", [{ text: "مدير المشروع", options: { bold: true, breakLine: true, fontSize: 14 } }, { text: "PMP", options: { fontSize: 11, rtlMode: false } }], 875, 540, 170, 170, K.gld, { color: K.ngt, margin: 0, objectName: "مدير المشروع" });
  s.addShape(S.LINE, { x: p(1045), y: p(625), w: p(120), h: 0, line: { color: K.ind, width: 1, dashType: "dash" }, objectName: "رابط" });
  T(s, "ممثل الجهة", 1180, 592, 320, 34, { size: 13, bold: true, color: K.ind });
  T(s, "نقطة الاتصال المعتمدة", 1180, 628, 320, 32, { size: 11, color: K.mut });
  [["قائد الفريق الفني", "o", K.ind], ["محلل الأعمال", "s", K.ele], ["مسؤول الجودة", "o", K.ind], ["مسؤول التدريب", "s", K.ele]].forEach(([n, k, c], i) => {
    const cx = [1500, 1120, 740, 360][i];
    SH(s, "s", n, cx - 150, 800, 300, 100, c, { size: 14, bold: true, color: K.wht, objectName: "عضو الفريق", ...(k === "o" ? { shape: S.ROUNDED_RECTANGLE, rectRadius: p(50) } : {}) });
  });
}
s.addNotes("الحوكمة: عدّل المسميات بحسب الفريق المقترح. الخط المتقطع يمثل قناة التواصل مع ممثل الجهة.");

// 10 توزيع المسؤوليات (دائرتان متقاطعتان)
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
venn(1100, "الجهة", ["تعيين ممثل معتمد", "توفير البيانات والوصول", "اعتماد المخرجات"], false);
venn(420, "عصارة", ["إدارة المشروع وتنفيذه", "توفير الفريق والأدوات", "التقارير ونقل المعرفة"], true);
SH(s, "o", "∩", 925, 560, 70, 70, K.gld, { fontFace: "Arial", size: 18, bold: true, color: K.ngt, objectName: "رمز التقاطع" });
T(s, "مسؤولية مشتركة\nالاجتماعات والقبول", 870, 640, 180, 70, { size: 11, bold: true, color: K.wht, align: "center" });
s.addNotes("المسؤوليات: اليمين لالتزامات الجهة، واليسار لالتزامات عصارة، والتقاطع للمسؤوليات المشتركة.");

// 11 الفريق
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / فريق العمل", { placeholder: "section" });
const mcx = (i) => R - 165 - i * 456.7;
guides(s, [["h", 520], ...[0, 1, 2, 3].map((i) => ["c", mcx(i), 520, 175, true])]);
s.addText("الفريق المقترح", { placeholder: "kicker" });
s.addText("فريق إدارة وتنفيذ المشروع", { placeholder: "title" });
[["مدير المشروع", "PMP · 12 سنة خبرة", "s", K.gld], ["قائد الفريق الفني", "10 سنوات خبرة", "o", K.ele], ["محلل الأعمال", "CBAP · 8 سنوات خبرة", "s", K.ind], ["مسؤول الجودة", "ISO 9001 · 7 سنوات خبرة", "o", K.gld]].forEach(([role, cv, k, c], i) => {
  const cx = mcx(i);
  SH(s, "o", "صورة", cx - 140, 380, 280, 280, K.mst, { size: 11, color: K.mut, objectName: "صورة العضو" });
  if (k === "o") circle(s, cx - 140 + 35, 605, 35, c, "شكل مميّز"); else square(s, cx - 140, 570, 70, c, "شكل مميّز");
  T(s, "الاسم الكامل", cx - 165, 694, 330, 46, { size: 16, bold: true, color: K.ink, align: "center" });
  T(s, role, cx - 165, 740, 330, 36, { size: 12, bold: true, color: K.ele, align: "center" });
  T(s, cv, cx - 165, 778, 330, 36, { size: 10.5, color: K.mut, align: "center" });
});
s.addNotes("الفريق: أرفق السير الذاتية الكاملة في ملحق منفصل، واكتب هنا الشهادة وسنوات الخبرة فقط.");

// 12 إدارة المخاطر
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / المخاطر", { placeholder: "section" });
s.addText("إدارة المخاطر", { placeholder: "kicker" });
s.addText("أبرز المخاطر وخطط الاستجابة", { placeholder: "title" });
{
  const gx = 230, gy = 400, c = 150;
  const heat = [["F4F3EE", "E7EAFB", "8FA8FF"], ["E7EAFB", "8FA8FF", "254CEF"], ["8FA8FF", "254CEF", "1C1C9E"]];
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++)
    s.addShape(S.RECTANGLE, { x: p(gx + q * c), y: p(gy + (2 - r) * c), w: p(c), h: p(c), fill: { color: heat[r][q] }, line: { color: "D9D8D0", width: 0.5 }, objectName: "خلية المصفوفة" });
  T(s, "الأثر ←", gx, gy + 3 * c + 10, 3 * c, 30, { size: 10.5, bold: true, color: K.mut, align: "center" });
  T(s, "الاحتمال ←", gx - 160, gy + c, 150, 30, { size: 10.5, bold: true, color: K.mut, align: "center", rotate: 270, x: p(gx - 120), y: p(gy + 1.5 * c - 15), w: p(150) });
  [["1", 2, 2], ["2", 1, 2], ["3", 2, 1], ["4", 0, 1]].forEach(([n, q, r]) => SH(s, "o", n, gx + q * c + 45, gy + (2 - r) * c + 45, 60, 60, K.gld, { size: 14, bold: true, color: K.ngt, objectName: "خطر " + n }));
  tableRTL(s, ["#", "الخطر", "خطة الاستجابة"], [
    ["1", "تأخر اعتماد المخرجات", "جدول اعتماد متفق عليه وتصعيد للجنة التوجيهية"],
    ["2", "تغيّر المتطلبات", "إجراء رسمي لإدارة طلبات التغيير"],
    ["3", "تأخر توفير البيانات", "قائمة متطلبات مبكرة ومتابعة أسبوعية"],
    ["4", "دوران أعضاء الفريق", "بدلاء معتمدون وتوثيق مستمر"],
  ], 830, 400, 980, [70, 330, 580], { rowH: 86, fontSize: 12, colStyle: (j) => (j === 0 ? { bold: true, color: K.ele, align: "center" } : j === 1 ? { bold: true, color: K.ink } : {}), name: "سجل المخاطر" });
}
s.addNotes("المخاطر: حرّك الدوائر الذهبية داخل المصفوفة حسب الاحتمال والأثر، وحدّث أرقامها لتطابق الجدول.");

// 13 مؤشرات الأداء والجودة
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / الجودة", { placeholder: "section" });
guides(s, [["h", 700], ["v", 1500, true], ["v", 1010, true], ["v", 620, true], ["v", 300, true]]);
s.addText("الجودة ومؤشرات الأداء", { placeholder: "kicker" });
s.addText("كيف نقيس نجاح المشروع", { placeholder: "title" });
const bub = (k, x, y, w, fill, col, n, ns, lab, ls, small, extra = {}) => {
  const runs = [{ text: n, options: { fontSize: ns, bold: true, breakLine: true, rtlMode: false } }, { text: lab, options: { fontSize: ls, bold: true, breakLine: !!small } }];
  if (small) runs.push({ text: small, options: { fontSize: 9.5 } });
  SH(s, k, runs, x, y, w, w, fill, Object.assign({ color: col, lineSpacingMultiple: 1.1, objectName: "مؤشر" }, extra));
};
bub("o", 1280, 480, 440, K.ind, K.wht, "100%", 52, "التسليم في الموعد", 15, "للمخرجات المرتبطة بالدفعات");
bub("o", 840, 530, 340, K.gld, K.ngt, "90%+", 38, "رضا الجهة", 13);
bub("s", 490, 570, 260, K.ele, K.wht, "48h", 36, "زمن الاستجابة", 11.5);
bub("o", 200, 600, 200, K.ppr, K.ind, "12", 34, "تقريراً شهرياً", 10, null, { line: { color: K.ind, width: 1.5 } });
s.addNotes("المؤشرات: حجم الشكل يعبّر عن أهمية المؤشر. اكتب المستهدف بالأرقام فقط.");

// 14 الخبرات السابقة
s = add("G_CONTENT", "العرض الفني");
s.addText("العرض الفني / الخبرات السابقة", { placeholder: "section" });
guides(s, [["h", 400], ["h", 900], ["c", icx(0), 400, 110, true], ["c", icx(1), 400, 110, true], ["c", icx(2), 400, 110, true]]);
s.addText("لماذا عصارة", { placeholder: "kicker" });
s.addText("مشاريع مشابهة نفذناها", { placeholder: "title" });
["اسم المشروع الأول", "اسم المشروع الثاني", "اسم المشروع الثالث"].forEach((h, i) => {
  const x = R - 500 - i * 600, f = i === 1, cx = x + 375;
  square(s, x, 400, 500, f ? K.ind : K.wht, f ? "بطاقة مميزة" : "بطاقة");
  SH(s, i === 1 ? "o" : "s", "شعار", cx - 75, 325, 150, 150, f ? K.gld : K.mst, { size: 11, color: f ? K.ngt : K.mut, objectName: "شعار الجهة" });
  T(s, h, x + 50, 520, 400, 56, { size: 19, bold: true, color: f ? K.wht : K.ink });
  T(s, "اسم الجهة · السنة", x + 50, 574, 400, 34, { size: 11.5, bold: true, color: f ? K.gld : K.ele });
  T(s, "وصف مختصر لطبيعة المشروع ونطاقه وأبرز نتائجه.", x + 50, 616, 400, 110, { size: 12.5, color: f ? "B9C2F3" : K.mut, lineSpacingMultiple: 1.3 });
  hline(s, x + 50, x + 450, 760, f ? "3A3AB0" : LINE, 1, "فاصل");
  T(s, [kpi("0,000,000"), { text: " ريال", options: { fontSize: 11 } }], x + 50, 776, 400, 56, { size: 22, bold: true, color: f ? K.wht : K.ind });
  T(s, "قيمة العقد", x + 50, 832, 400, 30, { size: 10, color: f ? "B9C2F3" : K.mut });
});
s.addNotes("الخبرات: ضع شعار الجهة داخل الشكل (تعبئة ← صورة)، واختر مشاريع مشابهة في الطبيعة والحجم.");

// 15 فاصل — العرض المالي
sec("العرض المالي");
s = add("G_DIVIDER", "العرض المالي");
s.addText("الجزء الثاني", { placeholder: "section" });
guides(s, [["c", 1520, 350, 330], ["c", 1520, 350, 460, true], ["c", 1520, 350, 600], ["h", 350], ["v", 1520], ["r", 1220, 500, 150, true]], true);
SH(s, "o", "02", 1370, 200, 300, 300, K.gld, { size: 70, bold: true, color: K.ngt, objectName: "رقم الجزء" });
square(s, 1220, 500, 150, K.ele);
s.addText("الجزء الثاني", { placeholder: "kicker" });
s.addText("العرض المالي", { placeholder: "title" });
s.addText("ملخص التكلفة، وجدول الأسعار التفصيلي، وجدول الدفعات، والشروط.", { placeholder: "body" });

// 16 ملخص العرض المالي
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / الملخص", { placeholder: "section" });
guides(s, [["h", 610], ["v", 510], ["c", 510, 610, 390, true]]);
s.addText("ملخص العرض المالي", { placeholder: "kicker" });
s.addText("إجمالي قيمة العرض", { placeholder: "title" });
const COST = [["الموارد البشرية", 620000, "1C1C9E", "o"], ["الأدوات والتراخيص", 180000, "254CEF", "s"], ["التدريب ونقل المعرفة", 120000, "F5B544", "o"], ["الدعم بعد الإطلاق", 80000, "8FA8FF", "s"], ["المصاريف الإدارية", 50000, "0B0B3F", "o"]];
const SUB = COST.reduce((a, c) => a + c[1], 0), VAT = SUB * 0.15, TOT = SUB + VAT;
const fmt = (n) => Math.round(n).toLocaleString("en-US");
s.addChart(pres.charts.DOUGHNUT, [{ name: "التكلفة", labels: COST.map((c) => c[0]), values: COST.map((c) => c[1]) }], {
  x: p(200), y: p(300), w: p(620), h: p(620), holeSize: 68, firstSliceAng: 0,
  chartColors: COST.map((c) => c[2]), dataBorder: { pt: 2, color: "F4F3EE" },
  showLegend: false, showTitle: false, showValue: false, showPercent: false, showLabel: false, objectName: "توزيع التكلفة",
});
T(s, fmt(TOT), 360, 520, 300, 120, { size: 26, bold: true, color: K.ink, align: "center", valign: "bottom", rtlMode: false });
T(s, "ريال · شامل الضريبة", 330, 642, 360, 40, { size: 12, color: K.mut, align: "center" });
COST.forEach(([n, v, c, k], i) => {
  const y = 380 + i * 80;
  hline(s, R - 760, R, y, LINE, 1, "فاصل");
  if (k === "o") circle(s, R - 14, y + 40, 14, c, "مفتاح"); else square(s, R - 28, y + 26, 28, c, "مفتاح");
  T(s, n, R - 760 + 260, y + 14, 450, 52, { size: 14, color: K.ink, valign: "middle" });
  T(s, [{ text: fmt(v), options: { fontSize: 16, bold: true, color: K.ink } }, { text: "  " + Math.round(v / SUB * 100) + "%", options: { fontSize: 10, color: K.mut } }], R - 760, y + 14, 260, 52, { align: "left", rtlMode: false, valign: "middle" });
});
hline(s, R - 760, R, 780, K.ink, 2, "خط الإجمالي");
[["المجموع قبل الضريبة", fmt(SUB)], ["ضريبة القيمة المضافة 15%", fmt(VAT)]].forEach(([a, b], i) => {
  T(s, a, R - 500, 792 + i * 44, 500, 40, { size: 12, color: K.mut, valign: "middle" });
  T(s, b, R - 760, 792 + i * 44, 260, 40, { size: 13, bold: true, color: K.ink, align: "left", rtlMode: false, valign: "middle" });
});
s.addNotes("ملخص مالي: الأرقام توضيحية. حدّث الرسم من (تحرير البيانات)، ثم حدّث الأرقام في المفتاح والإجمالي في المنتصف بحيث تطابق جدول الأسعار.");

// 17 جدول الأسعار
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / جدول الأسعار", { placeholder: "section" });
s.addText("جدول الأسعار", { placeholder: "kicker" });
s.addText("التكلفة التفصيلية للبنود", { placeholder: "title" });
{
  const items = [["01", "مدير المشروع", "شهر", 5, 55000], ["02", "قائد الفريق الفني", "شهر", 5, 45000], ["03", "محلل الأعمال", "شهر", 4, 30000], ["04", "الأدوات والتراخيص", "مقطوع", 1, 180000], ["05", "التدريب وورش العمل", "ورشة", 6, 20000], ["06", "الدعم بعد الإطلاق", "شهر", 4, 20000], ["07", "المصاريف الإدارية", "مقطوع", 1, 50000]];
  const rows = items.map(([n, b, u, q, pr]) => [n, b, u, String(q), fmt(pr), fmt(q * pr)]);
  const sub = items.reduce((a, r) => a + r[3] * r[4], 0);
  rows.push(["", "المجموع قبل الضريبة", "", "", "", fmt(sub)], ["", "ضريبة القيمة المضافة (15%)", "", "", "", fmt(sub * 0.15)], ["", "الإجمالي شامل الضريبة", "", "", "", fmt(sub * 1.15)]);
  const n = items.length;
  tableRTL(s, ["#", "البند", "الوحدة", "الكمية", "سعر الوحدة (ريال)", "الإجمالي (ريال)"], rows, 110, 370, 1700, [100, 560, 200, 200, 300, 340], {
    rowH: 48, fontSize: 12, name: "جدول الأسعار",
    colStyle: (j) => (j === 0 ? { bold: true, color: K.ele, align: "center" } : j >= 3 ? { align: "center" } : {}),
    rowStyle: (i) => (i === n + 2 ? { bold: true, color: K.ngt, fill: { color: K.gld } } : i >= n ? { bold: true, color: K.ink, fill: { color: K.mst } } : null),
  });
}
s.addNotes("جدول الأسعار: الأرقام توضيحية. احسب (الإجمالي = الكمية × سعر الوحدة) والضريبة 15%، وتأكد أن الإجمالي يطابق ملخص العرض المالي.");

// 18 جدول الدفعات
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / جدول الدفعات", { placeholder: "section" });
guides(s, [["v", 960, true, 380, 1080], ["c", 960, 1090, 480, true]]);
s.addText("جدول الدفعات", { placeholder: "kicker" });
s.addText("الدفعات مرتبطة بالمخرجات", { placeholder: "title" });
s.addShape(S.CUSTOM_GEOMETRY, { x: p(340), y: p(470), w: p(1240), h: p(620), fill: { type: "none" }, line: { color: K.ink, width: 1 }, objectName: "قوس الدفعات",
  points: [{ x: 0, y: p(620) }, { curve: { type: "arc", wR: p(620), hR: p(620), stAng: 180, swAng: 180 } }] });
{
  const pays = [["20%", "الدفعة الأولى", "عند توقيع العقد واعتماد الميثاق", 1522, 828, K.ind, "o"], ["30%", "الدفعة الثانية", "عند اعتماد خطة المشروع والتصميم", 1222, 528, K.ele, "o"], ["30%", "الدفعة الثالثة", "عند اكتمال التنفيذ والاختبار", 698, 528, K.ind, "s"], ["20%", "الدفعة الأخيرة", "عند القبول النهائي والإغلاق", 398, 828, K.gld, "o"]];
  pays.forEach(([pc, h, d, cx, cy, c, k], i) => {
    SH(s, k, pc, cx - 65, cy - 65, 130, 130, c, { size: 18, margin: 0, bold: true, color: c === K.gld ? K.ngt : K.wht, rtlMode: false, objectName: "نسبة الدفعة" });
    const right = i === 0, left = i === 3;
    const x = right ? 1600 : left ? 110 : cx - 170, al = right || left ? "right" : "center", y = right || left ? cy - 40 : cy + 80, w = right ? 210 : left ? 210 : 340;
    T(s, h, x, y, w, 40, { size: 15, bold: true, color: K.ink, align: al });
    T(s, d, x, y + 42, w, 60, { size: 11, color: K.mut, align: al });
  });
  SH(s, "o", [{ text: "100%", options: { fontSize: 24, bold: true, breakLine: true, rtlMode: false } }, { text: "من قيمة العقد", options: { fontSize: 10 } }], 850, 790, 220, 220, K.ppr, { color: K.ind, margin: 0, line: { color: K.ind, width: 1.5 }, objectName: "الإجمالي" });
}
s.addNotes("جدول الدفعات: مجموع النسب يجب أن يساوي 100%، وكل دفعة مرتبطة بمخرج معتمد من جدول المخرجات.");

// 19 الشروط والافتراضات
s = add("G_CONTENT", "العرض المالي");
s.addText("العرض المالي / الشروط", { placeholder: "section" });
guides(s, [["v", 960, true, 380, 1080], ["h", 400]]);
s.addText("الشروط والافتراضات", { placeholder: "kicker" });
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
  col(R - 790, "الشروط", ["صلاحية العرض 90 يوماً من تاريخ تقديمه.", "الأسعار بالريال السعودي وشاملة ضريبة القيمة المضافة.", "مدة التنفيذ 20 أسبوعاً من تاريخ توقيع العقد.", "الدفعات تُصرف خلال 30 يوماً من اعتماد المخرج.", "أي أعمال إضافية تخضع لإجراء طلب التغيير."], "s");
  col(110, "الافتراضات والاستثناءات", ["توفّر الجهة بيئة العمل والبيانات اللازمة.", "اعتماد المخرجات خلال 5 أيام عمل من تسليمها.", "لا يشمل العرض شراء أجهزة أو بنية تحتية.", "لا يشمل العرض الاستضافة بعد فترة الدعم.", "الاجتماعات عن بُعد ما لم يُتفق على غير ذلك."], "o");
}
s.addNotes("الشروط: راجعها مع الإدارة المالية والقانونية قبل الإرسال.");

// 20 الختام
sec("الختام");
s = add("G_CLOSING", "الختام");
guides(s, [["h", 540], ["v", 1460], ["c", 1460, 540, 660, true], ["c", 1460, 540, 720]]);
circle(s, 1460, 540, 580, K.ind, "الدائرة الكبيرة");
square(s, 820, 780, 200, K.gld, "المربع الذهبي");
circle(s, 1660 - 7, 340, 7, K.gld, "نقطة");
T(s, "نتطلع للعمل معكم", 960, 320, 680, 40, { size: 12, bold: true, color: K.gld, valign: "middle" });
T(s, "شكراً", 960, 370, 700, 200, { size: 85, bold: true, color: K.wht, objectName: "عنوان الختام" });
T(s, "هذا العرض صالح لمدة 90 يوماً من تاريخ تقديمه.", 960, 590, 700, 60, { size: 15, color: "C3CBF5" });
[["مدير الحساب", "الاسم الكامل"], ["البريد", "name@osarh.com"], ["الجوال", "+966 5X XXX XXXX"]].forEach(([a, b], i) => {
  const y = 400 + i * 122;
  hline(s, 110, 670, y, K.ink, 2, "خط");
  T(s, a, 110, y + 16, 560, 30, { size: 10, color: K.mut });
  T(s, b, 110, y + 48, 560, 46, { size: 15, bold: true, color: K.ink, align: "right", rtlMode: i === 0 });
});

// 21 دليل القالب
s = add("G_CONTENT", "الختام");
s.addText("دليل القالب / العرض الفني والمالي", { placeholder: "section" });
s.addText("OSARH × AA · Proposal", { placeholder: "kicker" });
s.addText("كيف تستخدم هذا القالب", { placeholder: "title" });
{
  const w = (1700 - 160) / 3, x1 = R - w, x2 = x1 - 80 - w, x3 = 110;
  const head = (t, x) => { square(s, x + w - 16, 372, 16, K.ind, "علامة"); T(s, t, x, 360, w - 30, 40, { size: 13, bold: true, color: K.ink, valign: "middle" }); };
  const list = (x, items) => items.forEach((r, i) => {
    const y = 420 + i * 80;
    hline(s, x, x + w, y, LINE, 1, "فاصل");
    if (i % 2) circle(s, x + w - 8, y + 31, 8, K.gld, "علامة"); else square(s, x + w - 16, y + 23, 16, K.ind, "علامة");
    T(s, r, x, y + 12, w - 36, 64, { size: 11.5, color: TXT, valign: "middle", lineSpacingMultiple: 1.2 });
  });
  head("ترتيب العرض", x1);
  list(x1, ["الغلاف والمحتويات.", "العرض الفني: الفهم، النطاق، المنهجية، المخرجات، الخطة.", "الحوكمة والمسؤوليات والفريق.", "المخاطر والجودة والخبرات السابقة.", "العرض المالي: الملخص، الأسعار، الدفعات، الشروط.", "الختام وبيانات التواصل."]);
  head("قبل الإرسال", x2);
  list(x2, ["طابِق الإجمالي بين الملخص وجدول الأسعار.", "تأكد أن نسب الدفعات مجموعها 100%.", "طابِق مدد المنهجية مع مخطط جانت.", "احذف أي شريحة لا تنطبق على المنافسة.", "صدّر نسخة PDF للإرسال الرسمي."]);
  head("قواعد التصميم", x3);
  list(x3, ["الدائرة والمربع هما الحاويات: المحتوى داخل الشكل.", "الذهبي لشكل واحد فقط في كل شريحة.", "خطوط البناء خافتة وتمر بالمراكز.", "بصمة AA ثابتة أسفل كل شريحة.", "الأرقام المالية بالأرقام الإنجليزية مع الفواصل."]);
}
s.addNotes("دليل القالب: احذف هذه الشريحة قبل إرسال العرض للجهة.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL) { const { applyTheme } = require(SKILL); await applyTheme(OUT, THEME); }
  console.log("wrote", OUT);
})();
