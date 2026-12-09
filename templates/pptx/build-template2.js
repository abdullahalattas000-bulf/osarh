// يبني القالب رقم 2 (التحريري / الهندسي) كملف PowerPoint قابل للتعديل
// الاستخدام:  NODE_PATH=<مجلد node_modules فيه pptxgenjs> node templates/pptx/build-template2.js <out.pptx>
// كل الأشكال أصلية (Native) وكل النصوص قابلة للتحرير، والإطار الثابت (شريط التوقيع، الرأس، التذييل) في التخطيطات.
const path = require("path");
const pptxgen = require("pptxgenjs");
const OUT = process.argv[2] || "osarh-aa-template2.pptx";
const SKILL = process.env.PPTX_SKILL; // مسار سكربت applyTheme (اختياري)
const LOGO = path.join(__dirname, "../../assets/osarh_logo.png");
const LOGO_W = path.join(__dirname, "../../assets/osarh_white.png");

const THEME = {
  name: "OSARH x AA Editorial",
  headFontFace: "IBM Plex Sans Arabic",
  bodyFontFace: "IBM Plex Sans Arabic",
  colors: {
    dk1: "14142E", lt1: "FFFFFF", dk2: "1C1C9E", lt2: "EEF1FE",
    accent1: "254CEF", accent2: "F5B544", accent3: "8FA8FF", accent4: "0B0B3F",
    accent5: "80849F", accent6: "DFE2EE", hlink: "254CEF", folHlink: "1C1C9E",
  },
};
const F = "IBM Plex Sans Arabic";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 × 7.5 in  ←→  1920 × 1080 px
pres.theme = { headFontFace: F, bodyFontFace: F };
pres.title = "قالب عصارة رقم 2 — التحريري / الهندسي";
pres.author = "عبدالله العطاس";
pres.company = "OSARH x AA";
pres.rtlMode = true;
const C = pres.SchemeColor;
const K = {
  ink: C.text1, ind: C.text2, wht: C.background1, mst: C.background2,
  ele: C.accent1, gld: C.accent2, sky: C.accent3, ngt: C.accent4, mut: C.accent5, line: C.accent6,
};
const S = pres.shapes;
const p = (v) => v / 144;           // px → inch
const pt = (v) => v / 2;            // px → pt
const R = 1714;                     // الحافة اليمنى لمنطقة المحتوى (1920 − 96 − 110)

// ---------- أدوات ----------
function tx(o) {
  return Object.assign({ fontFace: F, rtlMode: true, align: "right", valign: "top", margin: 0, lang: "ar-SA", isTextBox: true }, o);
}
function T(sl, text, x, y, w, h, o = {}) {
  const opt = tx(Object.assign({ x: p(x), y: p(y), w: p(w), h: p(h) }, o));
  if (o.size) { opt.fontSize = o.size; delete opt.size; }
  sl.addText(text, opt);
}
function rect(sl, x, y, w, h, color, name, extra = {}) {
  sl.addShape(S.RECTANGLE, Object.assign({ x: p(x), y: p(y), w: p(w), h: p(h), fill: { color }, line: { type: "none" }, objectName: name }, extra));
}
function hline(sl, x1, x2, y, color, wpx = 1, name = "خط") {
  sl.addShape(S.LINE, { x: p(x1), y: p(y), w: p(x2 - x1), h: 0, line: { color, width: pt(wpx) }, objectName: name });
}
function vline(sl, x, y1, y2, color, wpx = 1, name = "خط") {
  sl.addShape(S.LINE, { x: p(x), y: p(y1), w: 0, h: p(y2 - y1), line: { color, width: pt(wpx) }, objectName: name });
}
// نقطة ذهبية في نهاية العنوان
const dot = (size) => ({ text: ".", options: { color: K.gld, ...(size ? { fontSize: size } : {}) } });
const title = (t) => [{ text: t }, dot()];

// ---------- الأشكال الستة (مشتقة من غيمة عصارة) ----------
// q ربع دائرة · h نصف دائرة · o دائرة · c غيمة بزاوية حادة · s مربع · r حلقة · d نقاط · e فارغ
const SHAPE_NAME = { q: "ربع دائرة", h: "نصف دائرة", o: "دائرة", c: "غيمة", s: "مربع", r: "حلقة", d: "نقاط" };
function shape(sl, kind, x, y, w, h, color, rot = 0, extra = {}) {
  const W = p(w), H = p(h);
  const base = Object.assign({ x: p(x), y: p(y), w: W, h: H, fill: { color }, line: { type: "none" }, rotate: rot * 90, objectName: SHAPE_NAME[kind] || kind }, extra);
  const arc = (wR, hR, stAng, swAng) => ({ curve: { type: "arc", wR, hR, stAng, swAng } });
  switch (kind) {
    case "q": // الزاوية العليا اليسرى دائرية بالكامل
      sl.addShape(S.CUSTOM_GEOMETRY, Object.assign(base, { points: [{ x: W, y: H }, { x: 0, y: H }, arc(W, H, 180, 90), { close: true }] }));
      break;
    case "h":
      sl.addShape(S.CUSTOM_GEOMETRY, Object.assign(base, { points: [{ x: 0, y: H }, arc(W / 2, H, 180, 180), { close: true }] }));
      break;
    case "c":
      sl.addShape(S.CUSTOM_GEOMETRY, Object.assign(base, {
        points: [{ x: 0, y: H }, { x: 0, y: H / 2 }, arc(W / 2, H / 2, 180, 90), arc(W / 2, H / 2, 270, 90), arc(W / 2, H / 2, 0, 90), { close: true }],
      }));
      break;
    case "o": sl.addShape(S.OVAL, base); break;
    case "s": sl.addShape(S.RECTANGLE, base); break;
    case "r": {
      const t = 0.17 * w;
      sl.addShape(S.OVAL, Object.assign(base, { x: p(x + t / 2), y: p(y + t / 2), w: p(w - t), h: p(h - t), fill: { type: "none" }, line: { color, width: pt(t) } }));
      break;
    }
    case "d": {
      const cell = w / 4, dd = cell * 0.32;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
        sl.addShape(S.OVAL, { x: p(x + j * cell + (cell - dd) / 2), y: p(y + i * cell + (cell - dd) / 2), w: p(dd), h: p(dd), fill: { color }, line: { type: "none" }, objectName: "نقطة" });
      break;
    }
  }
}
// شبكة أشكال بالصيغة المختصرة نفسها في ملف HTML: شكل:لون:خلفية:دوران
function geo(sl, x0, y0, u, cols, spec) {
  spec.trim().split(/\s+/).forEach((tok, i) => {
    const [s, c, b, r] = tok.split(":");
    const x = x0 + (i % cols) * u, y = y0 + Math.floor(i / cols) * u;
    if (b) rect(sl, x, y, u, u, K[b], "خلفية خلية");
    if (s !== "e") shape(sl, s, x, y, u, u, K[c], +(r || 0));
  });
}

// ---------- الإطار الثابت: شريط التوقيع ----------
function spine(dark) {
  const bar = dark ? K.gld : K.ind, box = dark ? K.ngt : K.gld;
  const nameCol = dark ? K.ngt : K.wht, dash = dark ? K.ind : K.gld, soft = dark ? "5B5B85" : "A9AEE6";
  return [
    { rect: { x: p(1824), y: 0, w: p(96), h: 7.5, fill: { color: bar }, line: { type: "none" } } },
    { rect: { x: p(1824), y: 0, w: p(96), h: p(96), fill: { color: box }, line: { type: "none" } } },
    { text: { text: "ABDULLAH ALATTAS", options: { x: p(1824), y: p(120), w: p(96), h: p(440), vert: "vert", fontFace: F, fontSize: 9.5, bold: true, charSpacing: 3.5, color: nameCol, align: "center", valign: "middle", margin: 0 } } },
    { rect: { x: p(1869), y: p(585), w: p(6), h: p(28), fill: { color: dash }, line: { type: "none" } } },
    { text: { text: "DESIGN SIGNATURE", options: { x: p(1824), y: p(640), w: p(96), h: p(320), vert: "vert", fontFace: F, fontSize: 9, charSpacing: 3.5, color: soft, align: "center", valign: "middle", margin: 0 } } },
    { line: { x: p(1824), y: p(984), w: p(96), h: 0, line: { color: dark ? "D9A23C" : "3A3AAE", width: 0.5 } } },
    { text: { text: "AA", options: { x: p(1824), y: p(984), w: p(96), h: p(96), fontFace: F, fontSize: 14, bold: true, color: dark ? K.ngt : K.gld, align: "center", valign: "middle", margin: 0 } } },
  ];
}
const slideNo = (dark) => ({ x: p(1824), y: p(28), w: p(96), h: p(40), fontFace: F, fontSize: 15, bold: true, color: dark ? K.gld : K.ngt, align: "center" });

function ph(name, type, x, y, w, h, o, text) {
  return { placeholder: { options: Object.assign({ name, type, x: p(x), y: p(y), w: p(w), h: p(h), fontFace: F, align: "right", valign: "top", margin: 0, rtlMode: true }, o), text } };
}
function header(x1, x2, dark) {
  const lw = Math.min(560, x2 - x1 - 400);
  return [
    ph("section", "body", x2 - lw, 54, lw, 40, { fontSize: 11, bold: true, color: dark ? K.gld : K.ele, valign: "middle" }, "رقم وعنوان القسم / الموضوع"),
    { line: { x: p(x1 + 180), y: p(74), w: p(x2 - lw - 20 - x1 - 180), h: 0, line: { color: dark ? "2C2C6E" : K.line, width: 0.5 } } },
    { image: { path: dark ? LOGO_W : LOGO, x: p(x1), y: p(57), w: p(152), h: p(34) } },
  ];
}
function footer(x1, x2) {
  return [
    { line: { x: p(x1), y: p(994), w: p(x2 - x1), h: 0, line: { color: K.line, width: 0.5 } } },
    { text: { text: "عنوان العرض التقديمي", options: { x: p(x2 - 700), y: p(1004), w: p(700), h: p(30), fontFace: F, fontSize: 9.5, bold: true, color: K.ink, align: "right", rtlMode: true, margin: 0 } } },
    { text: { text: "OSARH × AA", options: { x: p(x1), y: p(1004), w: p(300), h: p(30), fontFace: F, fontSize: 9.5, color: K.mut, align: "left", margin: 0 } } },
  ];
}
const kickerPh = (x, y, w) => ph("kicker", "body", x, y, w, 40, { fontSize: 12, bold: true, color: K.ele }, "عنوان تمهيدي صغير");
const titlePh = (x, y, w, h, size) => ph("title", "title", x, y, w, h, { fontSize: size, bold: true, color: K.ink }, "اكتب عنوان الشريحة هنا");

// ---------- التخطيطات (Layouts) ----------
pres.defineSlideMaster({
  title: "AA_COVER", background: { color: K.wht },
  objects: [
    ...spine(false),
    { image: { path: LOGO, x: p(R - 196), y: p(70), w: p(196), h: p(44) } },
    kickerPh(960, 230, 754),
    titlePh(960, 282, 754, 330, 44),
    ph("subtitle", "body", 960, 630, 754, 130, { fontSize: 15, color: K.mut, lineSpacingMultiple: 1.3 }, "سطر تعريفي مختصر بموضوع العرض"),
    { line: { x: p(960), y: p(890), w: p(754), h: 0, line: { color: K.ink, width: 1 } } },
    { text: { text: "مقدّم إلى", options: { x: p(1357), y: p(908), w: p(357), h: p(30), fontFace: F, fontSize: 10, color: K.mut, align: "right", rtlMode: true, margin: 0 } } },
    { text: { text: "إعداد وتصميم", options: { x: p(960), y: p(908), w: p(357), h: p(30), fontFace: F, fontSize: 10, color: K.mut, align: "right", rtlMode: true, margin: 0 } } },
    ph("recipient", "body", 1357, 940, 357, 50, { fontSize: 15, bold: true, color: K.ink }, "اسم الجهة / الإدارة"),
    ph("author", "body", 960, 940, 357, 50, { fontSize: 15, bold: true, color: K.ink }, "عبدالله العطاس"),
  ],
  slideNumber: slideNo(false),
});
pres.defineSlideMaster({
  title: "AA_CONTENT", background: { color: K.wht },
  objects: [...spine(false), ...header(110, R, false), ...footer(110, R), kickerPh(480, 190, 1234), titlePh(480, 236, 1234, 110, 40)],
  slideNumber: slideNo(false),
});
pres.defineSlideMaster({
  title: "AA_SPLIT", background: { color: K.wht },
  objects: [...spine(false), ...header(110, R, false), ...footer(110, R), kickerPh(994, 200, 720), titlePh(994, 246, 720, 190, 36)],
  slideNumber: slideNo(false),
});
pres.defineSlideMaster({
  title: "AA_IMAGE", background: { color: K.wht },
  objects: [...spine(false), ...header(960, R, false), ...footer(960, R), kickerPh(960, 220, 754), titlePh(960, 266, 754, 200, 37)],
  slideNumber: slideNo(false),
});
pres.defineSlideMaster({
  title: "AA_DIVIDER", background: { color: K.ele },
  objects: [
    ...spine(true),
    ph("number", "body", R - 820, 290, 820, 210, { fontSize: 100, bold: true, color: K.gld }, "01"),
    ph("title", "title", R - 820, 520, 820, 270, { fontSize: 52, bold: true, color: K.wht }, "عنوان القسم"),
    ph("body", "body", R - 820, 800, 820, 100, { fontSize: 15, color: "D4DCFF" }, "وصف مختصر لمحتوى القسم"),
  ],
  slideNumber: slideNo(true),
});
pres.defineSlideMaster({
  title: "AA_QUOTE", background: { color: K.ngt },
  objects: [
    ...spine(true), ...header(110, R, true),
    { text: { text: "”", options: { x: p(R - 200), y: p(230), w: p(200), h: p(170), fontFace: F, fontSize: 130, bold: true, color: K.gld, align: "right", margin: 0 } } },
    ph("quote", "body", 820, 400, 894, 330, { fontSize: 35, bold: true, color: K.wht, lineSpacingMultiple: 1.15 }, "جملة واحدة قوية تلخص جوهر الفكرة"),
    { line: { x: p(820), y: p(770), w: p(894), h: 0, line: { color: "33336B", width: 0.5 } } },
    ph("by", "body", R - 420, 790, 420, 44, { fontSize: 14, bold: true, color: K.wht }, "اسم القائل"),
    ph("role", "body", 820, 796, 470, 40, { fontSize: 11, color: "9AA4E0" }, "المسمى الوظيفي / الجهة"),
  ],
  slideNumber: slideNo(true),
});
pres.defineSlideMaster({
  title: "AA_CLOSING", background: { color: K.wht },
  objects: [
    ...spine(false),
    { image: { path: LOGO, x: p(R - 196), y: p(70), w: p(196), h: p(44) } },
    kickerPh(960, 240, 754),
    ph("title", "title", 960, 286, 754, 200, { fontSize: 85, bold: true, color: K.ink }, "شكراً"),
    ph("subtitle", "body", 960, 500, 754, 60, { fontSize: 15, color: K.mut }, "سطر ختامي قصير"),
  ],
  slideNumber: slideNo(false),
});

// ---------- الشرائح ----------
const sec = (t) => pres.addSection({ title: t });
const add = (m, s) => pres.addSlide({ masterName: m, sectionTitle: s });

// 01 الغلاف
sec("الافتتاح");
let s = add("AA_COVER", "الافتتاح");
geo(s, 0, 0, 216, 4, `q:ind::0 e o:gld::0 h:ele::2  s:ele q:ind:mst:2 r:ind::0 c:ngt::0  h:ind::0 d:sky::0 q:ele::3 o:sky::0  o:ngt c:gld::1 s:ind q:mst:ind:1  q:gld::3 h:ele:mst:2 e q:ind::0`);
s.addText("عرض تقديمي — الشهر والسنة", { placeholder: "kicker" });
s.addText(title("عنوان العرض التقديمي يُكتب هنا"), { placeholder: "title" });
s.addText("سطر تعريفي مختصر يوضح موضوع العرض والجهة المستهدفة والهدف الرئيسي منه.", { placeholder: "subtitle" });
s.addText("اسم الجهة / الإدارة", { placeholder: "recipient" });
s.addText("عبدالله العطاس", { placeholder: "author" });
s.addNotes("الغلاف: غيّر العنوان والسطر التعريفي واسم الجهة. الأشكال على اليسار قابلة للتحريك وتغيير اللون من (تعبئة الشكل) — التزم بألوان الهوية فقط.");

// 02 المحتويات
s = add("AA_CONTENT", "الافتتاح");
s.addText("المحتويات / جدول الأعمال", { placeholder: "section" });
s.addText("خمسة محاور", { placeholder: "kicker" });
s.addText(title("ما الذي سنتحدث عنه"), { placeholder: "title" });
geo(s, 110, 200, 90, 4, "q:ind::0 o:gld h:ele::2 c:sky::0");
hline(s, 110, R, 430, K.ink, 2, "خط افتتاحي");
{
  const items = [["نظرة عامة", "الخلفية والأهداف ونطاق العمل."], ["المنهجية", "دورة العمل وبوابات الاعتماد."], ["المؤشرات", "الأرقام الرئيسية وقراءة البيانات."], ["الخطة الزمنية", "المعالم الرئيسية والتسليمات."], ["الخطوات القادمة", "الأدوار والمسؤوليات والتواصل."]];
  const w = (R - 110) / 5;
  items.forEach(([h, d], i) => {
    const x = R - (i + 1) * w, on = i === 0;
    if (on) rect(s, x, 431, w, 400, K.ind, "المحور الحالي");
    else if (i < 4) vline(s, x, 431, 831, K.line, 1, "فاصل");
    if (i === 0) {} // لا فاصل بعد الخلية الملوّنة
    T(s, "0" + (i + 1), x + 30, 456, w - 60, 120, { size: 55, bold: true, color: on ? K.gld : K.wht, outline: on ? undefined : { color: K.ele, size: 1 } });
    T(s, h, x + 30, 600, w - 60, 50, { size: 16, bold: true, color: on ? K.wht : K.ink });
    T(s, d, x + 30, 654, w - 60, 90, { size: 12.5, color: on ? "B9C2F3" : K.mut, lineSpacingMultiple: 1.2 });
    T(s, "صفحة " + String(3 + i * 4).padStart(2, "0"), x + 30, 770, w - 60, 34, { size: 10, color: on ? K.gld : K.ele });
  });
}
s.addNotes("المحتويات: المحور الحالي مميّز بخلفية نيلية — انقل المستطيل النيلي خلف المحور الذي تتحدث عنه.");

// 03 فاصل قسم
sec("المحتوى");
s = add("AA_DIVIDER", "المحتوى");
geo(s, 0, 0, 270, 3, `q:ind::0 o:wht::0 s:ngt  h:gld::0 q:ngt:ind:2 c:sky::0  r:wht::0 q:ind::1 o:gld::0  s:ind h:ngt:gld:2 q:wht::3`);
s.addText("01", { placeholder: "number" });
s.addText(title("نظرة عامة على المشروع"), { placeholder: "title" });
s.addText("الخلفية والأهداف ونطاق العمل والمخرجات المتوقعة.", { placeholder: "body" });
s.addNotes("فاصل القسم: كرّر هذه الشريحة قبل كل قسم وغيّر الرقم والعنوان.");

// 04 نص ونقاط
s = add("AA_SPLIT", "المحتوى");
s.addText("01 نظرة عامة / الخلفية", { placeholder: "section" });
s.addText("لماذا هذا المشروع؟", { placeholder: "kicker" });
s.addText(title("عنوان الشريحة الرئيسي يُكتب هنا"), { placeholder: "title" });
T(s, "فقرة تمهيدية قصيرة تضع السياق وتشرح لماذا تهم هذه الشريحة الجمهور.", 994, 450, 720, 110, { size: 15, color: K.mut, lineSpacingMultiple: 1.25 });
geo(s, R - 220, 610, 110, 2, "q:ind::0 o:gld q:ele::2 e");
vline(s, 1464, 640, 800, K.gld, 6, "خط ذهبي");
T(s, "الرسالة الأهم في هذه الشريحة تُكتب هنا بسطرين.", 994, 640, 446, 160, { size: 16, bold: true, color: K.ink, valign: "middle", lineSpacingMultiple: 1.25 });
hline(s, 110, 884, 200, K.ink, 2, "خط افتتاحي");
[["النقطة الأولى", "شرح مختصر للفكرة في سطر أو سطرين على الأكثر."], ["النقطة الثانية", "معلومة داعمة توضح السياق أو التحدي القائم."], ["النقطة الثالثة", "أثر متوقع أو قيمة مضافة قابلة للقياس."], ["النقطة الرابعة", "خطوة عملية أو توصية واضحة للمتلقي."]].forEach(([b, d], i) => {
  const y = 200 + i * 170;
  T(s, "0" + (i + 1), 804, y + 30, 80, 40, { size: 13, bold: true, color: K.ele });
  T(s, b, 110, y + 26, 680, 46, { size: 16, bold: true, color: K.ink });
  T(s, d, 110, y + 76, 680, 76, { size: 13, color: K.mut });
  hline(s, 110, 884, y + 170, K.line, 1, "فاصل");
});
s.addNotes("نص ونقاط: أربع نقاط كحد أقصى. لإضافة نقطة انسخ (الرقم + العنوان + الوصف + الخط) معاً.");

// 05 صورة ونص
s = add("AA_IMAGE", "المحتوى");
s.addText("01 نظرة عامة / الحل", { placeholder: "section" });
s.addShape(S.CUSTOM_GEOMETRY, {
  x: 0, y: 0, w: p(860), h: 7.5, fill: { color: K.mst }, line: { type: "none" }, objectName: "إطار الصورة",
  points: [{ x: 0, y: 0 }, { x: p(860), y: 0 }, { x: p(860), y: p(660) }, { curve: { type: "arc", wR: p(420), hR: p(420), stAng: 0, swAng: 90 } }, { x: 0, y: 7.5 }, { close: true }],
});
T(s, "ضع الصورة هنا: زر الفأرة الأيمن على الشكل ← تنسيق الشكل ← تعبئة ← صورة", 140, 480, 580, 80, { size: 12, color: K.mut, align: "center" });
geo(s, 560, 780, 150, 2, "e q:gld::0 q:ind::0 o:ele");
s.addText("الحل المقترح", { placeholder: "kicker" });
s.addText(title("عنوان يصف الصورة والفكرة معاً"), { placeholder: "title" });
T(s, "فقرة قصيرة تشرح الفكرة المعروضة في الصورة، وتربطها بهدف العرض بلغة واضحة ومباشرة.", 960, 486, 754, 130, { size: 14, color: K.mut, lineSpacingMultiple: 1.3 });
hline(s, 960, R, 660, K.ink, 2, "خط افتتاحي");
vline(s, 1337, 660, 840, K.line, 1, "فاصل");
T(s, "+85%", 1367, 686, 347, 100, { size: 38, bold: true, color: K.ind, rtlMode: false });
T(s, "رقم داعم أول", 1367, 790, 347, 40, { size: 11.5, color: K.mut });
T(s, "3x", 960, 686, 340, 100, { size: 38, bold: true, color: K.ind, rtlMode: false });
T(s, "رقم داعم ثانٍ", 960, 790, 340, 40, { size: 11.5, color: K.mut });
s.addNotes("صورة ونص: لإضافة صورة داخل الإطار المنحني: زر الفأرة الأيمن على الإطار ← تنسيق الشكل ← تعبئة ← تعبئة بصورة. احذف نص التعليمات بعدها.");

// 06 أرقام
s = add("AA_CONTENT", "المحتوى");
s.addText("03 المؤشرات / بالأرقام", { placeholder: "section" });
s.addText("بالأرقام", { placeholder: "kicker" });
s.addText(title("أرقام تختصر القصة"), { placeholder: "title" });
geo(s, 110, 170, 110, 3, "h:ele::2 q:gld::1 o:ind h:sky::0 c:ind::0 e");
hline(s, 110, R, 440, K.ink, 2, "خط افتتاحي");
{
  const w = (R - 110) / 4;
  [["132", "", "عنصراً منجزاً"], ["98", "%", "نسبة الرضا"], ["24", "", "أسبوع عمل"], ["08", "", "مجالات متخصصة"]].forEach(([n, u, h], i) => {
    const x = R - (i + 1) * w, pr = i === 0 ? 0 : 40;
    if (i < 3) vline(s, x, 441, 840, K.line, 1, "فاصل");
    const runs = [{ text: n, options: { color: i === 0 ? K.ele : K.ink } }];
    if (u) runs.push({ text: u, options: { color: K.ele, fontSize: 35 } });
    T(s, runs, x + 40, 470, w - 40 - pr, 170, { size: 75, bold: true, rtlMode: false });
    T(s, h, x + 40, 656, w - 40 - pr, 46, { size: 15, bold: true, color: K.ink });
    T(s, "وصف قصير يشرح دلالة هذا الرقم وأهميته.", x + 40, 708, w - 40 - pr, 90, { size: 12, color: K.mut, lineSpacingMultiple: 1.2 });
  });
}
s.addNotes("أرقام: الرقم الأهم بالأزرق الكهربائي، والبقية بالحبر الداكن.");

// 07 مراحل
s = add("AA_CONTENT", "المحتوى");
s.addText("02 المنهجية / مراحل التنفيذ", { placeholder: "section" });
s.addText("كيف نعمل", { placeholder: "kicker" });
s.addText(title("خمس مراحل من الفكرة إلى التسليم"), { placeholder: "title" });
hline(s, 190, R - 80, 480, K.ink, 2, "خط المراحل");
{
  const gap = 40, w = (R - 110 - gap * 4) / 5;
  const st = [["q", "ind", 0, "التحليل", "فهم الاحتياج وجمع المادة وتحديد الأهداف.", "أسبوع 1–2"], ["o", "ele", 0, "التصميم", "بناء التصور والسيناريو واعتماده.", "أسبوع 3–4"], ["c", "ind", 0, "الإنتاج", "التنفيذ وفق الهوية والمواصفات الفنية.", "أسبوع 5–10"], ["q", "ele", 1, "المراجعة", "تدقيق علمي ولغوي وفني مزدوج.", "أسبوع 11"], ["s", "gld", 0, "التسليم", "الاعتماد النهائي وتسليم الملفات.", "أسبوع 12"]];
  st.forEach(([k, c, r, h, d, wk], i) => {
    const xr = R - i * (w + gap), x = xr - w;
    shape(s, k, xr - 160, 400, 160, 160, K[c], r);
    T(s, "0" + (i + 1), xr - 160, 400, 160, 160, { size: 20, bold: true, color: k === "s" ? K.ngt : K.wht, align: "center", valign: "middle" });
    T(s, h, x, 594, w, 46, { size: 16, bold: true, color: K.ink });
    T(s, d, x, 644, w, 100, { size: 12, color: K.mut, lineSpacingMultiple: 1.2 });
    s.addText(wk, tx({ x: p(xr - 170), y: p(760), w: p(170), h: p(36), shape: S.ROUNDED_RECTANGLE, rectRadius: p(18), line: { color: K.ele, width: 0.75 }, fontSize: 10, bold: true, color: K.ele, align: "center", valign: "middle", isTextBox: false, objectName: "وسم المدة" }));
  });
}
s.addNotes("المراحل: كل رقم داخل شكل هندسي مختلف. الشكل الذهبي للمرحلة الأخيرة (أو الأهم) فقط.");

// 08 بطاقات
s = add("AA_CONTENT", "المحتوى");
s.addText("02 المنهجية / محاور العمل", { placeholder: "section" });
s.addText("ما نقدمه", { placeholder: "kicker" });
s.addText(title("ثلاثة محاور رئيسية"), { placeholder: "title" });
hline(s, 110, R, 400, K.ink, 2, "خط افتتاحي");
{
  const w = (R - 110) / 3, icons = ["q:ind::0 o:gld", "h:ele::2 c:ind::0", "o:ind q:ele::1"];
  ["المحور الأول", "المحور الثاني", "المحور الثالث"].forEach((h, i) => {
    const x = R - (i + 1) * w, pr = i === 0 ? 0 : 44, xr = x + w - pr, cw = w - 44 - pr;
    if (i < 2) vline(s, x, 401, 880, K.line, 1, "فاصل");
    geo(s, xr - 140, 444, 70, 2, icons[i]);
    T(s, h, x + 44, 546, cw, 56, { size: 19, bold: true, color: K.ink });
    T(s, "وصف مختصر للمحور يوضح ما يتضمنه والقيمة التي يقدمها.", x + 44, 608, cw, 110, { size: 13, color: K.mut, lineSpacingMultiple: 1.25 });
    ["عنصر فرعي أول", "عنصر فرعي ثانٍ"].forEach((li, j) => {
      const y = 736 + j * 54;
      shape(s, "c", xr - 13, y + 17, 13, 13, K.gld);
      T(s, li, x + 44, y + 8, cw - 30, 36, { size: 11.5, color: K.ink });
      s.addShape(S.LINE, { x: p(x + 44), y: p(y + 52), w: p(cw), h: 0, line: { color: K.line, width: 0.5, dashType: "dash" }, objectName: "فاصل" });
    });
  });
}
s.addNotes("بطاقات: ثلاثة محاور، لكل محور أيقونة من شكلين هندسيين.");

// 09 قبل / بعد
s = add("AA_CONTENT", "المحتوى");
s.addText("02 المنهجية / المقارنة", { placeholder: "section" });
s.addText("قبل وبعد", { placeholder: "kicker" });
s.addText(title("الفرق الذي نصنعه"), { placeholder: "title" });
{
  const w = (R - 110 - 40) / 2;
  const panel = (x, dark, tag, h, rows) => {
    rect(s, x, 400, w, 500, dark ? K.ind : K.mst, dark ? "لوحة بعد" : "لوحة قبل");
    if (dark) shape(s, "q", x, 400, 120, 120, K.ele, 1);
    T(s, tag, x + 50, 440, w - 100, 34, { size: 11, bold: true, color: dark ? K.gld : K.mut });
    T(s, h, x + 50, 476, w - 100, 70, { size: 23, bold: true, color: dark ? K.wht : K.ink });
    const bc = dark ? "3A3AB0" : "D3D8EF";
    const brd = [{ type: "solid", pt: 0.75, color: bc }, { type: "none" }, { type: "none" }, { type: "none" }];
    s.addTable(rows.map(([a, b]) => [
      { text: b, options: { bold: true, color: dark ? K.wht : K.ink, align: "left", border: brd } },
      { text: a, options: { color: dark ? "AEB8EF" : K.mut, align: "right", rtlMode: true, border: brd } },
    ]), { x: p(x + 50), y: p(566), w: p(w - 100), colW: [p(w - 100) / 2, p(w - 100) / 2], rowH: p(70), fontFace: F, fontSize: 12.5, valign: "middle", margin: 0, objectName: "جدول المقارنة" });
  };
  panel(R - w, false, "قبل", "الوضع الحالي", [["مدة التنفيذ", "12 شهراً"], ["التكامل مع الأنظمة", "غير متاح"], ["قابلية القياس", "محدودة"], ["التكلفة التشغيلية", "مرتفعة"]]);
  panel(110, true, "بعد — موصى به", "الحل المقترح", [["مدة التنفيذ", "6 أشهر"], ["التكامل مع الأنظمة", "متكامل بالكامل"], ["قابلية القياس", "لوحة مؤشرات مباشرة"], ["التكلفة التشغيلية", "أقل بنسبة 35%"]]);
}
s.addNotes("قبل وبعد: الجداول قابلة للتعديل مباشرة؛ أضف صفاً من (تخطيط الجدول ← إدراج صف).");

// 10 رسالة رئيسية
s = add("AA_QUOTE", "المحتوى");
s.addText("رسالة رئيسية", { placeholder: "section" });
geo(s, 0, 360, 180, 4, `e e o:gld e  q:ind::0 h:ele::2 e r:sky::0  s:ind q:ele::3 c:ind::0 e  q:ele::1 o:ind h:gld::0 q:ind::0`);
s.addText([{ text: "جملة واحدة قوية تلخّص " }, { text: "جوهر الفكرة", options: { color: K.gld } }, { text: " وتبقى في ذاكرة الجمهور." }], { placeholder: "quote" });
s.addText("اسم القائل", { placeholder: "by" });
s.addText("المسمى الوظيفي / الجهة", { placeholder: "role" });
s.addNotes("رسالة رئيسية: لوّن الكلمة الأهم فقط بالذهبي.");

// 11 رسم بياني
s = add("AA_CONTENT", "المحتوى");
s.addText("03 المؤشرات / قراءة البيانات", { placeholder: "section" });
s.addText("توزيع المخرجات", { placeholder: "kicker" });
s.addText(title("أين تركّز العمل هذا العام"), { placeholder: "title" });
hline(s, 110, 1084, 400, K.ink, 2, "خط افتتاحي");
s.addChart(pres.charts.BAR, [{ name: "العناصر", labels: ["الفيديوهات التدريبية", "الإنفوجرافيك", "الحالات الدراسية", "تقارير المراجعة", "المنشورات التعريفية"], values: [40, 40, 24, 24, 4] }], {
  x: p(110), y: p(412), w: p(974), h: p(470), barDir: "bar", barGapWidthPct: 55,
  chartColors: ["F5B544", "1C1C9E", "254CEF", "254CEF", "1C1C9E"],
  catAxisOrientation: "maxMin", valAxisOrientation: "maxMin", valAxisHidden: true, valAxisMaxVal: 46, valAxisMinVal: 0,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, catAxisLineShow: false,
  catAxisLabelFontFace: F, catAxisLabelFontSize: 12, catAxisLabelColor: "14142E",
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontFace: F, dataLabelFontSize: 14, dataLabelFontBold: true, dataLabelColor: "14142E",
  showLegend: false, showTitle: false, objectName: "رسم بياني",
});
{
  const x = R - 520;
  [["132", K.ele, "إجمالي العناصر التدريبية"], ["61%", K.ink, "من العمل في الفيديو والإنفوجرافيك"], ["5", K.ele, "أنواع من المخرجات"]].forEach(([n, c, d], i) => {
    const y = 400 + i * 160;
    hline(s, x, R, y, i === 0 ? K.ink : K.line, i === 0 ? 2 : 1, "فاصل");
    T(s, n, x, y + 18, 520, 90, { size: 36, bold: true, color: c, rtlMode: false });
    T(s, d, x, y + 108, 520, 40, { size: 11.5, color: K.mut });
  });
}
s.addNotes("رسم بياني: انقر على الرسم بالزر الأيمن ← تحرير البيانات لتغيير الأرقام. اجعل العمود الأهم بالذهبي.");

// 12 خط زمني
s = add("AA_CONTENT", "المحتوى");
s.addText("04 الخطة الزمنية / المعالم", { placeholder: "section" });
s.addText("الخطة الزمنية", { placeholder: "kicker" });
s.addText(title("رحلة المشروع خلال السنة"), { placeholder: "title" });
hline(s, 110, R, 530, K.ink, 2, "خط الزمن");
{
  const w = (R - 110) / 4;
  [["h", "ind", "يناير – مارس", "الانطلاق", "توقيع العقد وتشكيل الفريق واعتماد الخطة."], ["h", "ele", "أبريل – يونيو", "البناء", "تطوير النماذج الأولية واعتمادها."], ["o", "gld", "يوليو – سبتمبر · الآن", "التوسع", "الإنتاج الكمي على دفعات منتظمة."], ["h", "sky", "أكتوبر – ديسمبر", "الإغلاق", "التسليم النهائي ونقل المعرفة."]].forEach(([k, c, wd, h, d], i) => {
    const xr = R - i * w, cw = w - 40, fade = i === 3 ? { transparency: 45 } : {};
    shape(s, k, xr - 120, 410, 120, 120, K[c]);
    T(s, wd, xr - cw, 570, cw, 36, { size: 11, bold: true, color: i === 2 ? "C4850F" : K.ele, ...fade });
    T(s, h, xr - cw, 608, cw, 54, { size: 18, bold: true, color: K.ink, ...fade });
    T(s, d, xr - cw, 666, cw, 90, { size: 12, color: K.mut, lineSpacingMultiple: 1.2, ...fade });
  });
}
s.addNotes("خط زمني: المرحلة الحالية بدائرة ذهبية، والمراحل القادمة باهتة.");

// 13 الفريق
s = add("AA_CONTENT", "المحتوى");
s.addText("05 الخطوات القادمة / الفريق", { placeholder: "section" });
s.addText("من خلف العمل", { placeholder: "kicker" });
s.addText(title("فريق العمل"), { placeholder: "title" });
{
  const gap = 50, w = (R - 110 - gap * 3) / 4;
  [["q", 0, "مدير المشروع"], ["o", 0, "المصمم التعليمي"], ["c", 0, "المصمم البصري"], ["q", 1, "مسؤول الجودة"]].forEach(([k, r, role], i) => {
    const xr = R - i * (w + gap), x = xr - w;
    shape(s, k, xr - 280, 380, 280, 280, K.mst, r, { objectName: "صورة العضو" });
    T(s, "صورة", xr - 280, 380, 280, 280, { size: 11, color: K.mut, align: "center", valign: "middle" });
    T(s, "الاسم الكامل", x, 688, w, 46, { size: 16, bold: true, color: K.ink });
    T(s, role, x, 734, w, 36, { size: 12, color: K.ele });
    hline(s, x, xr, 782, K.line, 1, "فاصل");
    T(s, "نبذة قصيرة عن الخبرة والدور.", x, 794, w, 60, { size: 11, color: K.mut });
  });
}
s.addNotes("الفريق: لوضع صورة العضو: زر الفأرة الأيمن على الشكل ← تنسيق الشكل ← تعبئة ← صورة، ثم احذف كلمة (صورة).");

// 14 الختام
sec("الختام");
s = add("AA_CLOSING", "الختام");
geo(s, 0, 0, 216, 4, `q:ind::1 h:ele::2 e o:gld  c:sky::0 s:ind q:gld::2 e  o:ele q:ngt:mst:0 r:ind::0 h:ind::0  e q:ele::3 o:ind q:mst:ele:0  h:gld::2 s:ngt d:sky::0 q:ind::0`);
s.addText("نهاية العرض", { placeholder: "kicker" });
s.addText([{ text: "شكراً" }, dot()], { placeholder: "title" });
s.addText("يسعدنا استقبال أسئلتكم وملاحظاتكم.", { placeholder: "subtitle" });
{
  const brd = (top) => [{ type: "solid", pt: top ? 1 : 0, color: top ? "14142E" : "DFE2EE" }, { type: "none" }, { type: "solid", pt: 0.5, color: "DFE2EE" }, { type: "none" }];
  s.addTable([["البريد", "name@osarh.com"], ["الموقع", "www.osarh.com"], ["الجوال", "+966 5X XXX XXXX"]].map(([a, b], i) => [
    { text: b, options: { bold: true, color: K.ink, align: "left", border: brd(i === 0) } },
    { text: a, options: { color: K.mut, align: "right", rtlMode: true, border: brd(i === 0) } },
  ]), { x: p(960), y: p(620), w: p(754), colW: [p(754) / 2, p(754) / 2], rowH: p(72), fontFace: F, fontSize: 13, valign: "middle", margin: 0, objectName: "بيانات التواصل" });
}
s.addNotes("الختام: حدّث بيانات التواصل في الجدول.");

// 15 دليل القالب
s = add("AA_CONTENT", "الختام");
s.addText("دليل القالب / الاتجاه الثاني", { placeholder: "section" });
s.addText("OSARH × AA · Editorial", { placeholder: "kicker" });
s.addText(title("قواعد الاتجاه الهندسي"), { placeholder: "title" });
{
  const u = (R - 110 - 140) / 3.1, w1 = 1.1 * u, x1 = R - w1, x2 = x1 - 70 - u, x3 = 110;
  const head = (t, x, w, y) => { hline(s, x, x + w, y, K.ink, 2, "خط افتتاحي"); T(s, t, x, y + 14, w, 40, { size: 13, bold: true, color: K.ink }); };
  head("الألوان", x1, w1, 400);
  const sw = [["ليل", "#0B0B3F", K.ngt, K.wht, "q"], ["نيلي عصارة", "#1C1C9E", K.ind, K.wht, "s"], ["كهربائي", "#254CEF", K.ele, K.wht, "s"], ["سماوي", "#8FA8FF", K.sky, K.ngt, "s"], ["ذهبي AA", "#F5B544", K.gld, K.ngt, "c"], ["ضباب", "#EEF1FE", K.mst, K.ngt, "s"]];
  const sww = (w1 - 28) / 3;
  sw.forEach(([n, hx, c, tc, k], i) => {
    const x = R - (i % 3 + 1) * sww - (i % 3) * 14, y = 462 + Math.floor(i / 3) * 164;
    shape(s, k, x, y, sww, 150, c, 0, { objectName: "لون " + n });
    T(s, [{ text: n, options: { breakLine: true } }, { text: hx, options: { fontSize: 8, rtlMode: false } }], x + 14, y + 80, sww - 28, 62, { size: 10, color: tc, valign: "bottom" });
  });
  head("الأشكال الستة", x1, w1, 800);
  geo(s, R - 6 * 78, 862, 78, 6, "q:ind::0 h:ele::0 o:gld c:ind::0 r:ele::0 s:sky");
  head("الخطوط", x2, u, 400);
  const ty = [[[{ text: "عنوان رئيسي" }, dot()], 30, true, K.ink, "IBM Plex Sans Arabic · Bold · 36–55pt"], ["عنوان فرعي", 17, true, K.ink, "IBM Plex Sans Arabic · Bold · 15–19pt"], ["نص المحتوى الأساسي للشرائح.", 14, false, "3A3C5C", "IBM Plex Sans Arabic · Regular · 12–15pt"], ["132", 36, true, K.ele, "الأرقام · Bold · 36–75pt"]];
  let y = 462;
  ty.forEach(([t, sz, b, c, d]) => {
    const h = Math.round(sz * 2.7) + 10;
    T(s, t, x2, y, u, h, { size: sz, bold: b, color: c, valign: "bottom" });
    T(s, d, x2, y + h + 8, u, 30, { size: 9, color: K.mut });
    hline(s, x2, x2 + u, y + h + 40, K.line, 1, "فاصل");
    y += h + 50;
  });
  head("القواعد", x3, u, 400);
  ["شريط التوقيع العمودي (رقم + اسم + AA) ثابت يمين كل شريحة.", "كل عنوان رئيسي ينتهي بالنقطة الذهبية.", "الأشكال مسطّحة بلا تدرّجات ولا ظلال، وعلى شبكة مربعة.", "خط داكن سميك يفتتح كل جدول أو قائمة أو مجموعة أرقام.", "مساحة بيضاء واسعة، وفكرة واحدة لكل شريحة."].forEach((r, i) => {
    const y0 = 462 + i * 96;
    shape(s, "o", x3 + u - 16, y0 + 18, 16, 16, K.gld);
    T(s, r, x3, y0 + 6, u - 40, 80, { size: 12, color: "3A3C5C", lineSpacingMultiple: 1.2 });
    hline(s, x3, x3 + u, y0 + 92, K.line, 1, "فاصل");
  });
}
s.addNotes("دليل القالب: اقرأ هذه القواعد قبل البدء. الألوان محفوظة في سمة الملف (تصميم ← المتغيرات ← الألوان) والتخطيطات في (عرض ← الشريحة الرئيسية).");

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (SKILL) { const { applyTheme } = require(SKILL); await applyTheme(OUT, THEME); }
  console.log("wrote", OUT);
})();
