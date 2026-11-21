// يصدّر القالب إلى PDF + صور PNG لكل شريحة
// الاستخدام: node templates/render.js [ملف.html] [مجلد_الإخراج]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const src = path.resolve(process.argv[2] || path.join(__dirname, 'osarh-aa-slides.html'));
  const out = path.resolve(process.argv[3] || path.join(__dirname, 'export'));
  const name = path.basename(src, '.html');
  fs.mkdirSync(out, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  await page.pdf({ path: path.join(out, name + '.pdf'), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });

  const slides = await page.$$('section.slide, section.s');
  for (let i = 0; i < slides.length; i++) {
    await slides[i].screenshot({ path: path.join(out, `${name}-${String(i + 1).padStart(2, '0')}.png`) });
  }
  console.log(`exported ${slides.length} slides → ${out}`);
  await browser.close();
})();
