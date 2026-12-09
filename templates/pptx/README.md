# القالب رقم 2 بصيغة PowerPoint (للمتدربين)

الملف الجاهز: `templates/export/osarh-aa-template2.pptx`، وفيه 15 شريحة قابلة للتعديل بالكامل.

## قبل الفتح
ثبّت الخطوط الموجودة في `templates/pptx/fonts/`، وهي IBM Plex Sans Arabic بأوزانها Regular وMedium وSemiBold وBold (رخصة OFL)، ثم أعد تشغيل PowerPoint. إذا ما ثبّتها يستبدلها PowerPoint بخط آخر ويختلف شكل التصميم.

## طريقة العمل
- **الإطار الثابت** موجود في التخطيطات: شريط التوقيع ورقم الشريحة والرأس والشعار والتذييل. تعدّله من: عرض ← الشريحة الرئيسية.
- **التخطيطات المتاحة:** AA_COVER، AA_CONTENT، AA_SPLIT، AA_IMAGE، AA_DIVIDER، AA_QUOTE، AA_CLOSING. لإضافة شريحة جديدة: الصفحة الرئيسية ← شريحة جديدة ← اختر التخطيط.
- **الأشكال الهندسية** كلها أشكال أصلية، تقدر تحرّكها وتغيّر حجمها ولونها. استخدم ألوان السمة فقط (أول صف في لوحة الألوان).
- **الصور:** زر الفأرة الأيمن على الشكل ← تنسيق الشكل ← تعبئة ← صورة.
- **الرسم البياني:** زر الفأرة الأيمن ← تحرير البيانات.
- في ملاحظات كل شريحة إرشادات تخصها.

## إعادة البناء من الكود
```bash
npm install pptxgenjs
NODE_PATH=./node_modules node templates/pptx/build-template2.js templates/export/osarh-aa-template2.pptx
python3 templates/pptx/fix_theme_font.py templates/export/osarh-aa-template2.pptx
```
