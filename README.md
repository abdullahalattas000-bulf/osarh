# OSARH — عصارة

وثائق ومستندات عصارة.

## ETEC / الأكاديمية الوطنية للتقويم والقياس والاعتماد
- `Osarh-Methodology.pdf` — منهجية تنفيذ وإنجاز المخرجات التدريبية المساندة (7 صفحات، A4)
- `methodology.html` — المصدر القابل للتعديل (يُصدَّر إلى PDF عبر Chromium/Playwright)
- `assets/` — الشعارات (عصارة، الهيئة، الأكاديمية)
- `fonts/` — خط عصارة IBM Plex Arabic Text (مع IBM Plex Sans Arabic كاحتياطي)

## قوالب العروض التقديمية — هوية عصارة ببصمة عبدالله العطاس
- `templates/osarh-aa-slides.html` — 15 قالب شريحة (16:9، 1920×1080): غلاف، محتويات، فاصل قسم، نص ونقاط، صورة ونص، أرقام، مراحل، بطاقات، مقارنة، رسالة رئيسية، رسم بياني، خط زمني، فريق، ختام، دليل الهوية
- `templates/aa-slides.css` — نظام التصميم المشترك (الألوان، الخطوط، البصمة AA، ضربة التوقيع الذهبية)
- `templates/render.js` — التصدير إلى PDF وصور PNG: `node templates/render.js templates/<ملف>.html templates/export`
- `templates/export/osarh-aa-slides.pdf` — النسخة المصدّرة

### الاتجاه الثاني — تحريري / هندسي (Direction B)
- `templates/osarh-aa-editorial.html` — 15 قالباً بأسلوب فاتح ومسطّح: أشكال هندسية مشتقة من غيمة عصارة (ربع دائرة، نصف دائرة، دائرة، حلقة، مربع، غيمة)، شريط توقيع عمودي ثابت (رقم الشريحة + ABDULLAH ALATTAS + AA)، ونقطة ذهبية في نهاية كل عنوان
- `templates/fonts-aa.css` — تعريف الخطوط المشترك
- `templates/export/osarh-aa-editorial.pdf` — النسخة المصدّرة
