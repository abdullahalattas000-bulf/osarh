# القوالب بصيغة PowerPoint (للمتدربين)

الملفات الجاهزة (كل ملف فيه 15 شريحة قابلة للتعديل بالكامل):
- القالب 2 (التحريري): `templates/export/osarh-aa-template2.pptx`، بالتخطيطات AA_*
- القالب 3 (البناء الهندسي): `templates/export/osarh-aa-template3.pptx`، بالتخطيطات G_COVER وG_CONTENT وG_SPLIT وG_DIVIDER وG_QUOTE وG_CLOSING. خطوط البناء الخافتة أشكال عادية باسم «خط بناء» و«دائرة بناء».
- **قالب العرض الفني والمالي لإدارة المشاريع** (بنظام القالب 3): `templates/export/osarh-aa-proposal.pptx`، وفيه 21 شريحة: الفهم، النطاق، المنهجية، المخرجات، مخطط جانت، الحوكمة، المسؤوليات، الفريق، المخاطر، المؤشرات، الخبرات، ثم الملخص المالي وجدول الأسعار والدفعات والشروط. الأرقام المالية فيه توضيحية لكنها مترابطة: الإجمالي في الملخص يساوي الإجمالي في جدول الأسعار.

## قبل الفتح
ثبّت الخطوط الموجودة في `templates/pptx/fonts/`، وهي IBM Plex Sans Arabic بأوزانها Regular وMedium وSemiBold وBold (رخصة OFL)، ثم أعد تشغيل PowerPoint. إذا ما ثبّتها يستبدلها PowerPoint بخط آخر ويختلف شكل التصميم.

## طريقة العمل
- **الإطار الثابت** موجود في التخطيطات: شريط التوقيع ورقم الشريحة والرأس والشعار والتذييل. تعدّله من: عرض ← الشريحة الرئيسية.
- **لإضافة شريحة جديدة:** الصفحة الرئيسية ← شريحة جديدة ← اختر التخطيط.
- **الأشكال الهندسية** كلها أشكال أصلية، تقدر تحرّكها وتغيّر حجمها ولونها. استخدم ألوان السمة فقط (أول صف في لوحة الألوان).
- **الصور:** زر الفأرة الأيمن على الشكل ← تنسيق الشكل ← تعبئة ← صورة.
- **الرسم البياني:** زر الفأرة الأيمن ← تحرير البيانات.
- في ملاحظات كل شريحة إرشادات تخصها.

## إعادة البناء من الكود
```bash
npm install pptxgenjs
NODE_PATH=./node_modules node templates/pptx/build-template2.js templates/export/osarh-aa-template2.pptx
python3 templates/pptx/fix_theme_font.py templates/export/osarh-aa-template2.pptx
NODE_PATH=./node_modules node templates/pptx/build-template3.js templates/export/osarh-aa-template3.pptx
python3 templates/pptx/fix_theme_font.py templates/export/osarh-aa-template3.pptx
NODE_PATH=./node_modules node templates/pptx/build-proposal.js templates/export/osarh-aa-proposal.pptx
python3 templates/pptx/fix_theme_font.py templates/export/osarh-aa-proposal.pptx
```
