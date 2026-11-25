# -*- coding: utf-8 -*-
"""يبني العرضين الفني والمالي لأكاديمية ريف (تطوير المحتوى التعليمي) بالقالب رقم 3 «البناء الهندسي».
الاستخدام: python3 decks/reef-content/build.py  ثم  node templates/render.js <ملف.html> decks/reef-content/export
"""
import os, re, json
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

# ---------------------------------------------------------------- الأسعار
# (رقم، الخدمة، الوصف، الوحدة، دقائق المثال، سعر الدقيقة قبل الضريبة)
ITEMS = [
 # (رقم، فئة الخدمة — نص الكراسة، الوصف — نص الكراسة، الوحدة — نص الكراسة، الحد بالدقائق للأمثلة، سعر الدقيقة، السعر كتابةً)
 ("01","وحدة رقمية أساسية: تنظيم وتحرير وتصميم شاشات ونصوص ورسوم ثابتة ووسائط متاحة من الأكاديمية، وتعليق صوتي أساسي وتقييم ختامي وتغليف وتتبع.","حتى 30 دقيقة تعلم مرجعية","وحدة تعليمية رقمية",30,90,"تسعون ريالاً"),
 ("02","وحدة تفاعلية: متطلبات الرقمنة، وحتى نشاطين مستقلين في كل دقيقة مرجعية، مع تغذية راجعة؛ ولا يعد التنقل نشاطاً.","حتى 30 دقيقة مرجعية، وبما لا يتجاوز نشاطين مستقلين لكل دقيقة مرجعية.","وحدة تعليمية تفاعلية",30,110,"مائة وعشرة ريالات"),
 ("03","وحدة سيناريوهات متفرعة ومحاكاة: حتى نقطة قرار لكل دقيقة مرجعية، وثلاثة بدائل لكل قرار ومستويين من التفرع؛ مع جميع الفروع والنتائج.","حتى 15 دقيقة مرجعية، وحتى نقطة قرار لكل دقيقة مرجعية، وثلاثة بدائل لكل قرار، ومستويان من التفرع.","سيناريو محاكاة",15,140,"مائة وأربعون ريالاً"),
 ("04","وحدة تكيفية: تصميم وتشخيص وتقييم وتهيئة بالمحرك: لكل 60 دقيقة حتى 10 مفاهيم و40 سؤالاً و10 موارد علاجية أو إثرائية، شاملة الفروع.","حتى 60 دقيقة مرجعية، وحتى 10 مفاهيم و40 سؤالاً و10 موارد علاجية أو إثرائية.","وحدة تعليمية تكيفية",60,189,"مائة وتسعة وثمانون ريالاً"),
 ("05","تحديث محتوى رقمي قائم: تحرير النصوص أو التصميم أو الوسائط بالجزء المحدد، مع اختبار وتسليم المصادر.","حتى 10 شاشات معدّلة أو 5 دقائق وسائط معدّلة ضمن وحدة واحدة، دون إعادة تصميمها.","تقرير",5,70,"سبعون ريالاً"),
 ("06","فيديو تصوير داخلي: متحدث أو عرض عملي في موقع واحد داخل المملكة لكل أمر، مع التجهيزات والانتقال والتصوير والمونتاج والعناوين والترجمة النصية.","حتى 5 دقائق منتجة، في موقع واحد داخل المملكة لكل أمر.","فيديو",5,300,"ثلاثمائة ريال"),
 ("07","فيديو ميداني: تطبيق زراعي أو ريفي في موقع واحد داخل المملكة لكل أمر، شاملاً الفريق والمعدات والسفر والإقامة والتصاريح والمونتاج والترجمة النصية.","حتى 5 دقائق منتجة، في موقع واحد داخل المملكة لكل أمر.","فيديو",5,620,"ستمائة وعشرون ريالاً"),
 ("08","فيديو تسجيل شاشة تعليمي: سيناريو وتعليق صوتي عربي وتسجيل ومونتاج وإبراز الخطوات وعناوين وترجمة نصية.","حتى 5 دقائق منتجة.","فيديو",5,180,"مائة وثمانون ريالاً"),
 ("09","فيديو رسوم متحركة ثنائية الأبعاد: سيناريو ورسوم أصلية وتحريك وتعليق صوتي ومؤثرات وعناوين وترجمة نصية.","حتى 3 دقائق منتجة.","فيديو",3,370,"ثلاثمائة وسبعون ريالاً"),
 ("10","تسجيل صوتي تعليمي عربي مستقل: تحرير نص وتسجيل احترافي ومعالجة ومونتاج وتفريغ نصي وملف نهائي ومصدر.","حتى 10 دقائق منتجة.","تسجيل صوتي",10,150,"مائة وخمسون ريالاً"),
 ("11","وحدة تفاعلية متقدمة: متطلبات البند 02، وبما يزيد على نشاطين وحتى أربعة أنشطة مستقلة لكل دقيقة مرجعية.","حتى 30 دقيقة مرجعية، وبما يزيد على نشاطين وحتى أربعة أنشطة مستقلة لكل دقيقة مرجعية.","وحدة تفاعلية متقدمة",30,170,"مائة وسبعون ريالاً"),
 ("12","سيناريوهات ومحاكاة متقدمة: ما يتجاوز البند 03، وحتى نقطتي قرار لكل دقيقة وخمسة بدائل لكل قرار وأربعة مستويات تفرع، شاملة جميع النتائج.","حتى 15 دقيقة مرجعية، وحتى نقطتي قرار لكل دقيقة، وخمسة بدائل لكل قرار، وأربعة مستويات تفرع.","سيناريو محاكاة متقدم",15,220,"مائتان وعشرون ريالاً"),
 ("13","وحدة تكيفية متقدمة: ما يتجاوز البند 04، وحتى 20 مفهوماً و100 سؤال و20 مورداً علاجياً أو إثرائياً لكل 60 دقيقة، مع التهيئة والاختبار.","حتى 60 دقيقة مرجعية، وحتى 20 مفهوماً و100 سؤال و20 مورداً علاجياً أو إثرائياً.","وحدة تكيفية متقدمة",60,290,"مائتان وتسعون ريالاً"),
]
VAT = 0.15
SUB = sum(i[5] for i in ITEMS); TAX = SUB * VAT; TOT = SUB + TAX
W_SUB = "ألفان وثمانمائة وتسعة وتسعون ريالاً"
W_TAX = "أربعمائة وأربعة وثلاثون ريالاً وخمس وثمانون هللة"
W_TOT = "ثلاثة آلاف وثلاثمائة وثلاثة وثلاثون ريالاً وخمس وثمانون هللة"

CAPACITY = [
 ("رقمنة المحتوى والتعلم التفاعلي","01 · 02 · 11","600","دقيقة تعلم","5 أيام للتحليل وكشف الدقائق"),
 ("المحاكاة والسيناريوهات المتفرعة","03 · 12","120","دقيقة تعلم","5 أيام للتحليل وكشف الدقائق"),
 ("التعلم التكيفي","04 · 13","180","دقيقة تعلم","5 أيام للتحليل وخريطة المفاهيم"),
 ("تحديث المحتوى القائم","05","150","دقيقة محدَّثة","3 أيام عمل لبدء التنفيذ"),
 ("الفيديو بالتصوير (داخلي وميداني)","06 · 07","60","دقيقة منتجة","10 أيام عمل من اعتماد السيناريو والموقع"),
 ("تسجيل الشاشة والرسوم المتحركة","08 · 09","120","دقيقة منتجة","10 أيام عمل للنموذج الأولي"),
 ("التسجيل الصوتي","10","300","دقيقة منتجة","5 أيام عمل من اعتماد النص"),
]

TEAM = [
 ("عبدالله العطاس","مدير المشروع","ماجستير إدارة أعمال · PMP",10,10),
 ("علي العسيري","مصمم محتوى تعليمي","دكتوراه في اللغة العربية · ماجستير تصميم تقنيات التعليم",14,14),
 ("عهد الدوسري","مصمم محتوى تعليمي","ماجستير تقنيات التعليم · eLXD · eLQA",3,3),
 ("منار الرويلي","مصمم محتوى تعليمي","ماجستير تقنيات التعليم · OOT · eLXD · eLQA",2,2),
 ("محمد العلي","مصمم محتوى تعليمي","ماجستير الصحافة الإلكترونية · OOT · eLXD · eLQA",18,14),
 ("د. حسام شرهاوي","مصمم محتوى تعليمي","دكتوراه إدارة أعمال",6,6),
 ("لمى العتيبي","مصمم محتوى تعليمي","بكالوريوس وسائط متعددة",14,14),
 ("مهره النفاعي","مدقق لغوي","بكالوريوس الصحافة والنشر الإلكتروني",6,6),
 ("عماد العشملي","مدقق لغوي","ماجستير الصحافة",6,6),
 ("وليد العبداللطيف","مصمم جرافيك","دبلوم فنون مرئية",4,4),
 ("أمل العميري","مصمم جرافيك","بكالوريوس تصميم جرافيك",2,2),
 ("وسام باهميم","مصمم جرافيك","بكالوريوس فنون مرئية وتصميم التواصل المرئي",5,1),
 ("ابتسام المدني","مصمم جرافيك","بكالوريوس إعلام",4,4),
 ("هديل المطيري","مصمم جرافيك","بكالوريوس إدارة أعمال",3,2),
 ("محمد عبدالوهاب","مصمم رسوم متحركة","بكالوريوس تصميم جرافيك",11,9),
 ("معتز العنزي","مصمم رسوم متحركة","بكالوريوس لغة عربية",22,10),
 ("مشاري الشهري","مصمم رسوم متحركة","بكالوريوس إعلان واتصال تسويقي",10,10),
 ("إيناس الدوسري","مصمم رسوم متحركة","بكالوريوس علاقات عامة",14,14),
 ("خالد الشهراني","محرر فيديو","بكالوريوس اللغة الإنجليزية",12,6),
 ("ريان الرحيمي","محرر فيديو","بكالوريوس العلاقات العامة",5,5),
 ("ماجد بن رجساء","محرر فيديو","بكالوريوس صحافة",18,14),
 ("خالد النزهه","محرر فيديو","بكالوريوس العلاقات العامة",6,6),
 ("عبدالرحمن الدوسري","محرر فيديو","بكالوريوس العلوم في الأفلام السينمائية",14,14),
 ("محمد الموسى","محرر صوتيات","بكالوريوس إنتاج سينمائي",6,6),
 ("عبدالكريم باحليوة","محرر صوتيات","بكالوريوس تصميم وسائط متعددة",6,6),
 ("معاذ البريكي","محرر صوتيات","بكالوريوس إعلان واتصال تسويقي",4,4),
 ("محمد السيف","مطور","بكالوريوس هندسة برمجيات",4,4),
 ("يوسف أبو فايد","مسؤول إدارة المواقع","بكالوريوس تقنية معلومات",7,7),
]

L = json.load(open(os.path.join(HERE, "links.json")))
def link(p, i): return L[str(p)][i][2]

def fmt(x):
    s = f"{x:,.2f}"
    return s[:-3] if s.endswith(".00") else s

# ---------------------------------------------------------------- الأنماط
tpl = open(os.path.join(ROOT, "templates/osarh-aa-geometric.html"), encoding="utf-8").read()
BASE = re.search(r"<style>(.*?)</style>", tpl, re.S).group(1)
EXTRA = """
/* إضافات العرض — بنفس نظام القالب */
.hd .lg{display:flex;align-items:center;gap:22px}
.hd .lg i{width:2px;height:34px;background:var(--line)}
.hd .lg img.rf{height:50px}
.lead{font-size:30px;color:var(--text);line-height:1.75}
.lead b{color:var(--ink);font-family:"IBM Plex Sans Arabic";font-weight:600}
.tb{right:110px;left:110px;top:340px}
.tb table{width:100%;border-collapse:collapse;font-size:23px;line-height:1.5}
.tb th{font-family:"IBM Plex Sans Arabic";font-weight:600;font-size:21px;color:var(--indigo);text-align:right;padding:0 18px 14px;border-bottom:3px solid var(--ink);vertical-align:bottom}
.tb td{padding:15px 18px;border-bottom:1px solid var(--line);vertical-align:middle;color:var(--text)}
.tb td.h{font-family:"IBM Plex Sans Arabic";font-weight:600;color:var(--ink)}
.tb td.c,.tb th.c{text-align:center}
.tb td small{display:block;font-size:18px;color:var(--muted);line-height:1.45}
.tb tr.tot td{background:var(--indigo);color:#fff;font-family:"IBM Plex Sans Arabic";font-weight:700;border:0}
.tb tr.tot2 td{background:#fff;color:var(--ink);font-family:"IBM Plex Sans Arabic";font-weight:600}
.tb .mk{display:inline-block;width:16px;height:16px;background:var(--indigo);margin-left:12px;vertical-align:middle}
.tb .mk.o{border-radius:50%;background:var(--electric)}
.tb .mk.g{border-radius:50%;background:var(--gold)}
.tb.sm table{font-size:20px}.tb.sm td{padding:9px 16px}
.tb.xs table{font-size:18px;line-height:1.35}.tb.xs td{padding:6px 14px}.tb.xs th{font-size:18px;padding-bottom:8px}
.tb.gt table{table-layout:fixed}.tb.gt td{padding:11px 4px}.tb.gt td.h{padding-right:16px}.tb.gt th{padding:0 4px 12px}
.tb .bar{height:26px;background:var(--indigo)}
.tb .bar.e{background:var(--electric);border-radius:13px}
.tb .bar.g{background:var(--gold)}
.tb .bar.sk{background:var(--sky)}
.gal{right:110px;left:110px;top:330px;display:grid;gap:34px}
.gi{background:#fff;padding:14px 14px 18px;position:relative;display:block;text-decoration:none;color:inherit}
.gi img{width:100%;display:block;object-fit:contain;background:#fff}
.gi h4{font-size:24px;margin-top:14px;line-height:1.35}
.gi span{font-family:"IBM Plex Sans Arabic";font-size:18px;font-weight:600;color:var(--electric)}
.gi:after{content:"";position:absolute;top:-12px;left:-12px;width:24px;height:24px;background:var(--gold);border-radius:50%}
.gi.sq:after{border-radius:0;background:var(--indigo)}
.doc{background:#fff;padding:18px;display:flex;flex-direction:column;align-items:center}
.doc img{max-width:100%;max-height:100%;object-fit:contain}
.doc b{font-family:"IBM Plex Sans Arabic";font-size:22px;color:var(--ink);margin-top:10px;font-weight:600}
.pr.six>div{width:230px}.pr.six .sh{width:150px;height:150px;font-size:46px}.pr.six h4{font-size:28px}.pr.six p{font-size:21px}
.pr.three>div{width:420px}.pr.three .sh{font-size:42px}
.ph.lk{text-decoration:none}
.letter{right:110px;left:110px;top:300px}
.letter p{font-size:29px;line-height:1.85;color:var(--text);margin-bottom:22px}
.letter p b{font-family:"IBM Plex Sans Arabic";color:var(--ink);font-weight:600}
.stamp{left:150px;top:720px;width:230px;opacity:.95}
"""

FONTS = "../../templates/fonts-aa.css"
LOGO = "../../assets/osarh_logo.png"; LOGOW = "../../assets/osarh_white.png"; REEF = "img/reef_h.png"

SCRIPT = """
const LOGO='%s', LOGOW='%s', REEF='%s';
const SIG=`<svg viewBox="0 0 70 48"><rect x="24" y="4" width="42" height="42" fill="#1c1c9e"/><circle cx="17" cy="25" r="15" fill="#f5b544"/></svg><div><b>شركة عصارة العالمية</b><small>OSARH INTERNATIONAL</small></div>`;
const CROSS=c=>`<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M11 0v22M0 11h22" stroke="${c}" stroke-width="2"/></svg>`;
document.querySelectorAll('.sig').forEach(e=>e.innerHTML=SIG);
const all=[...document.querySelectorAll('section.s')]; const total=all.length;
all.forEach((s,i)=>{
  if(s.hasAttribute('data-nochrome'))return;
  const dk=s.classList.contains('dk'); const n=String(i+1).padStart(2,'0');
  const lg = dk ? `<img src="${LOGOW}" alt="عصارة">` : `<span class="lg"><img class="rf" src="${REEF}" alt="أكاديمية ريف السعودية"><i></i><img src="${LOGO}" alt="عصارة"></span>`;
  s.insertAdjacentHTML('beforeend',
   `<div class="hd"><span class="sec">${CROSS(dk?'#f5b544':'#1c1c9e')}${s.dataset.sec||''}${s.dataset.sub?' <em>/ '+s.dataset.sub+'</em>':''}</span>${lg}</div>
    <div class="ft"><span class="cnt"><b>${n}</b>من ${String(total).padStart(2,'0')}</span><div class="sig">${SIG}</div></div>`);
});
""" % (LOGO, LOGOW, REEF)

def doc(title, slides):
    return f"""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="{FONTS}"><style>{BASE}{EXTRA}</style></head>
<body>
{''.join(slides)}
<script>{SCRIPT}</script>
</body></html>"""

# ---------------------------------------------------------------- مكونات التخطيطات
def S(sec, sub, inner, deco, cls=""):
    return f'<section class="s {cls}" data-sec="{sec}" data-sub="{sub}"><div class="deco"><svg viewBox="0 0 1920 1080">{deco}</svg></div>{inner}</section>\n'

def ttl(k, t, size=None, top=None):
    st = f' style="font-size:{size}px"' if size else ""
    tp = f' style="top:{top}px"' if top else ""
    return f'<div class="ttl"{tp}><div class="k">{k}</div><h2 class="t"{st}>{t}</h2></div>'

D_LINE = '<line class="cl" x1="0" y1="300" x2="1920" y2="300"/><line class="cl d" x1="1810" y1="0" x2="1810" y2="1080"/>'

def cover(kind, title, sub):
    return f'''<section class="s cv" data-nochrome>
  <div class="deco"><svg viewBox="0 0 1920 1080">
    <line class="cl" x1="0" y1="620" x2="1920" y2="620"/><line class="cl" x1="600" y1="0" x2="600" y2="1080"/>
    <circle class="cl d" cx="600" cy="620" r="700"/><circle class="cl" cx="600" cy="620" r="760"/>
    <line class="cl d" x1="1075" y1="0" x2="1075" y2="1080"/>
  </svg></div>
  <div class="big"></div><div class="gsq"></div><div class="ec"></div>
  <div class="deco" style="z-index:2"><svg viewBox="0 0 1920 1080"><g class="cx" style="stroke:#f5b544"><line x1="585" y1="620" x2="615" y2="620"/><line x1="600" y1="605" x2="600" y2="635"/></g></svg></div>
  <div class="tt" style="z-index:3;top:270px">
    <div class="k" style="color:var(--gold)">{kind}</div>
    <h1 style="font-size:84px">{title}</h1>
    <p>{sub}</p>
  </div>
  <img src="{LOGO}" alt="عصارة" style="right:110px;top:70px;height:44px">
  <div class="date">نوفمبر<span class="n">2026</span></div>
  <div class="meta" style="top:400px">
    <div><small>مقدّم إلى</small><img src="{REEF}" alt="أكاديمية ريف السعودية" style="height:92px;margin-top:10px"></div>
    <div><small>مقدّم من</small><b>شركة عصارة العالمية</b></div>
  </div>
  <div class="ft" style="left:auto"><div class="sig"></div></div>
</section>
'''

def agenda(sec, k, t, items, on=0):
    cells = ""
    for i, (h, p) in enumerate(items):
        cls = "on" if i == on else ("sq" if i % 2 else "")
        cells += f'<div class="{cls}"><div class="o">{i+1:02d}</div><h4>{h}</h4><p>{p}</p></div>'
    deco = '<line class="cl" x1="0" y1="530" x2="1920" y2="530"/><circle class="cl d" cx="1600" cy="530" r="160"/><line class="cl d" x1="1600" y1="0" x2="1600" y2="1080"/>'
    return S(sec, "جدول الأعمال", ttl(k, t) + f'<div class="ag">{cells}</div>', deco)

def divider(n, total, t, p):
    return f'''<section class="s dk dv" data-sec="المحور {n:02d}">
  <div class="deco"><svg viewBox="0 0 1920 1080">
    <circle class="cl" cx="1520" cy="350" r="330"/><circle class="cl d" cx="1520" cy="350" r="460"/><circle class="cl" cx="1520" cy="350" r="600"/>
    <line class="cl" x1="0" y1="350" x2="1920" y2="350"/><line class="cl" x1="1520" y1="0" x2="1520" y2="1080"/>
    <rect class="cl d" x="1220" y="500" width="150" height="150"/>
  </svg></div>
  <div class="gc">{n:02d}</div><div class="sq"></div>
  <div class="tx"><div class="k">المحور {n:02d} من {total:02d}</div><h2 style="font-size:96px">{t}</h2><p>{p}</p></div>
</section>
'''

def textq(sec, sub, k, t, bullets, quote, qsrc="", tsize=64):
    lis = "".join(f'<li><div><b>{a}</b><span>{b}</span></div></li>' for a, b in bullets)
    deco = '<line class="cl" x1="0" y1="300" x2="1920" y2="300"/><line class="cl" x1="800" y1="0" x2="800" y2="1080"/><circle class="cl d" cx="200" cy="300" r="250"/><line class="cl d" x1="200" y1="0" x2="200" y2="1080"/>'
    top = 360 if len(bullets) <= 4 else 330
    q = f'<div class="qsq"><div class="mk">"</div><p style="font-size:36px">{quote}</p><small>{qsrc}</small></div><div class="qgc"></div>'
    st = "" if len(bullets) <= 4 else ' style="padding:16px 0;font-size:25px"'
    lis = lis.replace("<li>", f"<li{st}>")
    return S(sec, sub, ttl(k, t, tsize) + f'<div class="c4l" style="top:{top}px;width:880px"><ul class="bl">{lis}</ul></div>' + q, deco)

def stages(sec, sub, k, t, items, cls=""):
    cells = ""
    for i, (n, h, p, em) in enumerate(items):
        c = ["", "c", "", "c", "", "c"][i % 6]
        if i == len(items) - 1: c = "g"
        cells += f'<div class="{c}"><div class="sh">{n}</div><h4>{h}</h4><p>{p}</p>' + (f'<em>{em}</em>' if em else "") + '</div>'
    deco = '<line x1="200" y1="525" x2="1720" y2="525" stroke="#14142e" stroke-width="2"/><line class="cl d" x1="0" y1="440" x2="1920" y2="440"/><line class="cl d" x1="0" y1="610" x2="1920" y2="610"/>'
    if "six" in cls:
        deco = deco.replace('y1="525" x2="1720" y2="525"', 'y1="515" x2="1720" y2="515"')
    return S(sec, sub, ttl(k, t) + f'<div class="pr {cls}">{cells}</div>', deco)

ICONS = {
 "screen": '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8M12 17v4"/>',
 "target": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
 "chart": '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
 "shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 "lock": '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 018 0v4"/>',
 "doc": '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
 "check": '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 "layers": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 "people": '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.3 1.6 5 4.5"/>',
 "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 "leaf": '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/>',
 "spark": '<path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4"/>',
}
def squares(sec, sub, k, t, items, featured=1, psize=24):
    cells = ""
    for i, (ic, h, p) in enumerate(items):
        f = " f" if i == featured else ""
        cells += f'<div class="sqx{f}"><div class="ic"><svg viewBox="0 0 24 24">{ICONS[ic]}</svg></div><h3>{h}</h3><p style="font-size:{psize}px">{p}</p><div class="nm">{i+1:02d}</div></div>'
    deco = '<line class="cl" x1="0" y1="400" x2="1920" y2="400"/><line class="cl" x1="0" y1="900" x2="1920" y2="900"/><circle class="cl d" cx="1735" cy="400" r="110"/><circle class="cl d" cx="1205" cy="400" r="110"/><circle class="cl d" cx="675" cy="400" r="110"/>'
    return S(sec, sub, ttl(k, t) + f'<div class="sqs">{cells}</div>', deco)

def table(sec, sub, k, t, head, rows, cls="", tsize=None, top=None, note="", deco=D_LINE):
    th = "".join(f'<th{(" class=" + chr(34) + c + chr(34)) if c else ""}{(" style=" + chr(34) + "width:" + w + chr(34)) if w else ""}>{h}</th>' for h, c, w in head)
    tr = ""
    for r in rows:
        rc = ""
        if isinstance(r, dict): rc, r = r["cls"], r["cells"]
        tds = ""
        for j, cell in enumerate(r):
            c = head[j][1] if j < len(head) else ""
            klass = (" class=\"h\"" if j == 0 and not c else (f" class=\"{c}\"" if c else ""))
            if isinstance(cell, tuple): cell, span = cell; tds += f'<td{klass} colspan="{span}">{cell}</td>'
            else: tds += f'<td{klass}>{cell}</td>'
        tr += f'<tr class="{rc}">{tds}</tr>'
    tp = f' style="top:{top}px"' if top else ""
    n = f'<p style="font-size:21px;color:var(--muted);margin-top:18px;line-height:1.6">{note}</p>' if note else ""
    return S(sec, sub, ttl(k, t, tsize) + f'<div class="tb {cls}"{tp}><table><tr>{th}</tr>{tr}</table>{n}</div>', deco)

def imgtext(sec, sub, k, t, img, big, bigs, lead, checks, href=None, tsize=58):
    ph = f'<img src="{img}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' if img else '<div class="ph"><span>[ ضع رابط العينة التكيفية هنا ]</span></div>'
    if href: ph = f'<a href="{href}">{ph}</a>'
    lis = "".join(f'<li><i></i>{c}</li>' for c in checks)
    deco = '<circle class="cl" cx="500" cy="540" r="450"/><circle class="cl d" cx="500" cy="540" r="520"/><line class="cl" x1="0" y1="540" x2="980" y2="540"/><line class="cl" x1="500" y1="0" x2="500" y2="1080"/>'
    return S(sec, sub, f'<div class="imc">{ph}</div><div class="ims" style="width:200px;height:200px;left:750px"><div><b class="n" style="font-size:44px">{big}</b><span>{bigs}</span></div></div>'
             f'<div class="tx5" style="top:200px;width:800px"><div class="k">{k}</div><h2 class="t" style="font-size:{tsize}px">{t}</h2><p class="ld" style="font-size:26px">{lead}</p><ul class="chk" style="margin-top:28px">{lis}</ul></div>', deco)

def project(sec, sub, k, t, big_img, big_pos, small_img, big, bigs, lead, checks, big_is_logo=False):
    deco = '<circle class="cl" cx="480" cy="520" r="360"/><circle class="cl d" cx="480" cy="520" r="420"/><line class="cl" x1="0" y1="520" x2="900" y2="520"/><line class="cl" x1="480" y1="0" x2="480" y2="1080"/>'
    if big_is_logo:
        bigc = f'<div class="circ" style="left:180px;top:220px;width:600px;height:600px;background:#fff;display:grid;place-items:center;overflow:hidden"><img src="{big_img}" style="width:74%;height:74%;object-fit:contain"></div>'
    else:
        bigc = f'<div class="circ" style="left:180px;top:220px;width:600px;height:600px;overflow:hidden;background:var(--mist)"><img src="{big_img}" style="width:100%;height:100%;object-fit:cover;object-position:{big_pos}"></div>'
    smallc = ""
    if small_img:
        fit = "contain;padding:34px;background:#fff" if not big_is_logo else f"cover;object-position:{big_pos}"
        smallc = f'<div class="circ" style="left:640px;top:610px;width:250px;height:250px;overflow:hidden;background:#fff;box-shadow:0 0 0 10px var(--paper)"><img src="{small_img}" style="width:100%;height:100%;object-fit:{fit}"></div>'
    sq = f'<div class="ims" style="left:110px;top:700px;width:190px;height:190px;z-index:2"><div><b class="n" style="font-size:44px">{big}</b><span>{bigs}</span></div></div>'
    lis = "".join(f'<li><i></i>{c}</li>' for c in checks)
    tx = f'<div class="tx5" style="top:220px;width:760px"><div class="k">{k}</div><h2 class="t" style="font-size:58px">{t}</h2><p class="ld" style="font-size:26px">{lead}</p><ul class="chk" style="margin-top:28px">{lis}</ul></div>'
    return S(sec, sub, bigc + smallc + sq + tx, deco)

def gallery(sec, sub, k, t, items, cols=3, h=250, top=330, w=None):
    cells = ""
    for i, (img, cap, href, lab) in enumerate(items):
        sq = " sq" if i % 2 else ""
        tag = "a" if href else "div"
        hr = f' href="{href}"' if href else ""
        cells += f'<{tag} class="gi{sq}"{hr}><img src="{img}" style="height:{h}px"><h4>{cap}</h4>' + (f'<span>{lab} ↗</span>' if href else "") + f'</{tag}>'
    deco = '<line class="cl" x1="0" y1="300" x2="1920" y2="300"/><line class="cl d" x1="0" y1="960" x2="1920" y2="960"/>'
    side = f"left:{(1920-w)//2}px;right:{(1920-w)//2}px;" if w else ""
    return S(sec, sub, ttl(k, t) + f'<div class="gal" style="grid-template-columns:repeat({cols},1fr);top:{top}px;{side}">{cells}</div>', deco)

def docs(sec, sub, k, t, items, h=560, top=320):
    cells = "".join(f'<div class="doc" style="height:{h}px"><div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%"><img src="{img}"></div><b>{cap}</b></div>' for img, cap in items)
    deco = '<line class="cl" x1="0" y1="300" x2="1920" y2="300"/>'
    return S(sec, sub, ttl(k, t) + f'<div class="gal" style="grid-template-columns:repeat({len(items)},1fr);top:{top}px">{cells}</div>', deco)

def bubbles(sec, sub, k, t, bs, fs=None):
    deco = '<line class="cl" x1="0" y1="700" x2="1920" y2="700"/><line class="cl d" x1="1500" y1="0" x2="1500" y2="1080"/><line class="cl d" x1="1010" y1="0" x2="1010" y2="1080"/><line class="cl d" x1="620" y1="0" x2="620" y2="1080"/><line class="cl d" x1="300" y1="0" x2="300" y2="1080"/>'
    st = [
     ("left:1280px;top:450px;width:460px;height:460px;background:var(--indigo);color:#fff", 130, 30),
     ("left:830px;top:520px;width:350px;height:350px;background:var(--gold);color:var(--night)", 100, 26),
     ("left:480px;top:560px;width:270px;height:270px;background:var(--electric);color:#fff;border-radius:0", 76, 23),
     ("left:180px;top:590px;width:220px;height:220px;border:3px solid var(--indigo);color:var(--indigo)", 60, 21),
    ]
    if fs: st = [(a, f, b) for (a, _, b), f in zip(st, fs)]
    cells = "".join(f'<div class="bb" style="{s}"><b style="font-size:{fs}px">{a}</b><span style="font-size:{ss}px">{b}</span>' + (f'<small>{c}</small>' if c else "") + '</div>' for (s, fs, ss), (a, b, c) in zip(st, bs))
    return S(sec, sub, ttl(k, t) + f'<div class="bub">{cells}</div>', deco)

def venn(sec, sub, k, t, a, b, mid):
    deco = '<line class="cl" x1="0" y1="660" x2="1920" y2="660"/><line class="cl d" x1="1230" y1="0" x2="1230" y2="1080"/><line class="cl d" x1="670" y1="0" x2="670" y2="1080"/><line class="cl" x1="960" y1="250" x2="960" y2="1080"/>'
    la = "".join(f"<li>{x}</li>" for x in a[1]); lb = "".join(f"<li>{x}</li>" for x in b[1])
    return S(sec, sub, ttl(k, t) + f'<div class="vn"><div class="vc a"></div><div class="vc b"></div><div class="vt a" style="top:430px"><h4>{a[0]}</h4><ul>{la}</ul></div><div class="vt b" style="top:430px"><h4>{b[0]}</h4><ul>{lb}</ul></div><div class="vm"><b>∩</b>{mid}</div></div>', deco)

def donut(sec, sub, k, t, parts, center, centers):
    C = 2 * 3.14159265 * 250
    tot = sum(p[1] for p in parts); off = 0; arcs = ""
    for name, v, col, sq, desc in parts:
        ln = C * v / tot
        arcs += f'<circle cx="310" cy="310" r="250" fill="none" stroke="{col}" stroke-width="90" stroke-dasharray="{ln-4:.1f} {C:.1f}" stroke-dashoffset="{-off:.1f}"/>'
        off += ln
    lg = "".join(f'<div style="grid-template-columns:50px 1fr 110px;padding:16px 0"><i class="{"sq" if sq else ""}" style="background:{col}"></i><span style="font-size:26px">{name}<small style="display:block;font-size:19px;color:var(--muted);font-weight:400;line-height:1.45">{desc}</small></span><b class="n" style="text-align:left">{v}%</b></div>' for name, v, col, sq, desc in parts)
    deco = '<line class="cl" x1="0" y1="610" x2="1920" y2="610"/><line class="cl" x1="510" y1="0" x2="510" y2="1080"/><circle class="cl d" cx="510" cy="610" r="390"/>'
    return S(sec, sub, ttl(k, t) + f'<div class="dn"><svg viewBox="0 0 620 620" style="width:620px;height:620px;transform:rotate(-90deg)"><circle cx="310" cy="310" r="250" fill="none" stroke="#e7eafb" stroke-width="90"/>{arcs}</svg><div class="ctr"><b class="n">{center}</b><span>{centers}</span></div></div><div class="lgd" style="top:330px;width:840px">{lg}</div>', deco)

def arc(sec, sub, k, t, ms):
    deco = '''<line class="cl" x1="0" y1="1090" x2="1920" y2="1090"/><line class="cl d" x1="960" y1="380" x2="960" y2="1080"/>
    <circle class="cl d" cx="960" cy="1090" r="480"/>
    <path d="M340,1090 A620,620 0 0 1 1580,1090" fill="none" stroke="#14142e" stroke-width="2"/>
    <circle cx="1522" cy="828" r="34" fill="#1c1c9e"/><circle cx="1222" cy="528" r="34" fill="#254cef"/>
    <rect x="664" y="494" width="68" height="68" fill="#f5b544"/><circle cx="398" cy="828" r="34" fill="#f4f3ee" stroke="#8fa8ff" stroke-width="5"/>
    <circle cx="960" cy="1090" r="8" fill="#1c1c9e"/>'''
    pos = ["left:1580px;top:740px;width:250px;text-align:right", "left:1050px;top:560px;width:340px", "left:530px;top:560px;width:340px", "left:90px;top:740px;width:260px;text-align:right"]
    cells = "".join(f'<div class="ms" style="{p}"><div class="w">{w}</div><h4>{h}</h4><p>{d}</p></div>' for p, (w, h, d) in zip(pos, ms))
    return S(sec, sub, ttl(k, t) + cells, deco)

def team4(sec, sub, k, t, members):
    cells = ""
    for name, role, note, ini in members:
        cells += f'<div class="mb"><div class="wrap"><i></i><div class="av" style="background:var(--mist);display:grid;place-items:center"><span style="font-family:IBM Plex Sans Arabic;font-weight:700;font-size:96px;color:var(--indigo)">{ini}</span></div></div><h4>{name}</h4><p>{role}</p><small>{note}</small></div>'
    deco = '<line class="cl" x1="0" y1="520" x2="1920" y2="520"/><circle class="cl d" cx="1640" cy="520" r="175"/><circle class="cl d" cx="1187" cy="520" r="175"/><circle class="cl d" cx="733" cy="520" r="175"/><circle class="cl d" cx="280" cy="520" r="175"/>'
    return S(sec, sub, ttl(k, t) + f'<div class="tm">{cells}</div>', deco)

def message(sec, text, by, role):
    return f'''<section class="s dk qt" data-sec="{sec}">
  <div class="deco"><svg viewBox="0 0 1920 1080"><circle class="cl" cx="240" cy="340" r="620"/><circle class="cl d" cx="240" cy="340" r="760"/><line class="cl" x1="0" y1="750" x2="1920" y2="750"/></svg></div>
  <div class="ring"></div><div class="gc"></div><div class="es"></div><div class="mk">"</div>
  <div class="tx" style="width:950px"><p style="font-size:58px">{text}</p><div class="by"><i></i><div><b>{by}</b><span>{role}</span></div></div></div>
</section>
'''

def ending(note):
    return f'''<section class="s end" data-nochrome>
  <div class="deco"><svg viewBox="0 0 1920 1080"><line class="cl" x1="0" y1="540" x2="1920" y2="540"/><line class="cl" x1="1460" y1="0" x2="1460" y2="1080"/><circle class="cl d" cx="1460" cy="540" r="660"/><circle class="cl" cx="1460" cy="540" r="720"/></svg></div>
  <div class="big"></div><div class="gsq"></div>
  <div class="tx"><div class="k" style="color:var(--gold)">نهاية العرض</div><h2>شكراً</h2><p>{note}</p></div>
  <img src="{LOGO}" alt="عصارة" style="left:110px;top:70px;height:44px">
  <div class="ct">
    <div><small>مقدّم إلى</small><img src="{REEF}" alt="أكاديمية ريف السعودية" style="height:86px;margin-top:8px"></div>
    <div><small>المشروع</small><b>اتفاقية إطارية لتطوير المحتوى التعليمي</b></div>
    <div><small>مقدّم من</small><b>شركة عصارة العالمية</b></div>
  </div>
  <div class="ft" style="right:auto"><div class="sig"></div></div>
</section>
'''

# ================================================================ العرض الفني
T = []
T.append(cover("العرض الفني", "اتفاقية إطارية لتطوير المحتوى التعليمي", "تحويل المواد المعتمدة إلى محتوى رقمي وتفاعلي وتكيفي، وإنتاج الوسائط التعليمية المرتبطة به."))
T.append(agenda("المحتويات", "ستة محاور", "محاور العرض الفني", [
 ("من نحن", "نبذة عن عصارة والملخص التنفيذي"),
 ("فهمنا للمشروع", "الاتفاقية وفئات الخدمة الخمس"),
 ("المنهجية", "دورة أمر العمل والتعلم التكيفي"),
 ("الجودة والمطابقة", "المعايير والقدرة والجدول"),
 ("الفريق والخبرات", "الفريق وسابقة الأعمال"),
 ("الاعتمادات", "الشهادات والسجلات النظامية"),
]))
# ---- 01
T.append(divider(1, 6, "من نحن", "شركة سعودية متخصصة في تصميم وتشغيل حلول التعلم والتطوير المهني منذ عام 2020."))
T.append(textq("من نحن", "نبذة عنا", "شركة عصارة العالمية", "منظومة تعلم رقمي متكاملة", [
 ("ترخيص الأكاديميات", "تمكين الجهات من اعتماد المركز الوطني للتعليم الإلكتروني كمزود معتمد."),
 ("تطوير المحتوى", "تصميم وإنتاج محتوى تعليمي رقمي وتفاعلي ووسائط احترافية."),
 ("تشغيل المنصات", "تصميم وتشغيل تجارب تعليمية قابلة للنمو ومدعومة بالتقنيات الحديثة."),
 ("تحليلات الأداء", "تحويل المعرفة إلى أثر عملي مستدام قابل للقياس."),
], "لا نقدّم مجرد محتوى أو منصة، بل نبني منظومة تعلّم متكاملة.", "— عصارة، منذ 2020"))
T.append(bubbles("من نحن", "بالأرقام", "أعمال منجزة", "أرقام من سابقة أعمالنا", [
 ("1000", "دورة موشن جرافيك", "المركز الوطني للتعليم الإلكتروني"),
 ("250+", "دورة تعريفية", "منصة هاوي"),
 ("80", "حقيبة تعليمية", "معهد الإدارة العامة"),
 ("67", "دورة تكيفية", "شركة دان"),
]))
T.append(textq("من نحن", "الملخص التنفيذي", "الملخص التنفيذي", "ما نقدّمه لأكاديمية ريف", [
 ("تكيف فعلي قابل للفحص", "خرائط مفاهيم وتشخيص وقواعد إتقان ومسارات علاجية وإثرائية، لا مجرد حزمة SCORM."),
 ("تسعير شفاف بالدقيقة", "سعر ثابت لكل دقيقة مقبولة في 13 بنداً، وكشف دقائق قبل الإنتاج."),
 ("تكامل عبر xAPI", "كل وحدة ترسل بيانات التعلم والإتقان والإكمال إلى البوابة."),
 ("قدرة شهرية ملزمة", "فريق داخلي من 28 متخصصاً، ونموذج أولي خلال 10 أيام عمل."),
], "نحوّل معرفة الريف السعودي إلى تعلّم رقمي يتكيف مع كل متعلم.", "— هدف العرض"))
# ---- 02
T.append(divider(2, 6, "فهمنا للمشروع", "اتفاقية إطارية مدتها 12 شهراً تُفعَّل بأوامر عمل مكتوبة تصدرها الأكاديمية."))
T.append(textq("فهمنا للمشروع", "طبيعة الاتفاقية", "اتفاقية إطارية", "كيف تعمل الاتفاقية", [
 ("أوامر عمل مكتوبة", "لا يبدأ أي عمل إلا بأمر يحدد الفئة والكميات والمخرجات."),
 ("وحدة القياس: الدقيقة", "60 ثانية من المخرج النهائي المقبول، مقرّبة لمنزلتين عشريتين."),
 ("أسعار ثابتة", "لا بنود ولا رسوم خارج الجدول طوال مدة الاتفاقية."),
 ("تنفيذ متوازٍ", "أكثر من أمر عمل في الوقت نفسه دون المساس بالجودة أو المدد."),
], "الاستحقاق = الدقائق المقبولة × سعر الدقيقة المعتمد للبند.", "— آلية الاستحقاق"))
T.append(venn("فهمنا للمشروع", "الأدوار", "توزيع المسؤوليات", "ما توفره الأكاديمية وما نقدّمه",
 ("أكاديمية ريف توفر", ["المادة المرجعية وحقوقها", "الخبير أو المرجع المعتمد", "الهوية البصرية والقوالب", "البوابة وتشغيلها والنشر"]),
 ("عصارة تقدّم", ["التحليل والسيناريو والتصميم", "التحرير العربي والإنتاج", "الاختبار وتهيئة xAPI", "ملفات المصدر والضمان"]),
 "مخرج معتمد<br>جاهز للنشر"))
T.append(stages("فهمنا للمشروع", "فئات الخدمة", "خمس فئات", "فئات الخدمة التي نغطيها", [
 ("01", "رقمنة المحتوى", "وحدات وشاشات ووسائط مصممة وفق أهداف التعلم.", "البند 01"),
 ("02", "التعلم التفاعلي", "أنشطة وقرارات وسيناريوهات ومحاكاة.", "البنود 02 · 03 · 11 · 12"),
 ("03", "التعلم التكيفي", "خرائط مفاهيم وقواعد إتقان ومسارات علاجية.", "البنود 04 · 13"),
 ("04", "الوسائط التعليمية", "تصوير داخلي وميداني وموشن وتسجيل شاشة وصوت.", "البنود 06 – 10"),
 ("05", "تحديث المحتوى", "تعديل جزء من وحدة قائمة دون إعادة تصميمها.", "البند 05"),
]))
T.append(textq("فهمنا للمشروع", "ما تشمله الخدمة", "ضمن سعر الدقيقة", "ما يشمله كل أمر عمل", [
 ("التحليل", "الفئة والمعرفة السابقة والهدف، ومراجعة المادة وسجل المصادر والفجوات."),
 ("السيناريو والنموذج", "خريطة الوحدات والوسائط وأسلوب التفاعل، ونموذج أولي للاعتماد."),
 ("الإنتاج", "التحرير العربي والتصميم والتجميع والتقييمات والتغذية الراجعة."),
 ("التسليم", "ملفات نهائية ومصدرية، وحقوق موثقة، وأدلة تشغيل."),
 ("التهيئة", "النشر والتنسيق مع مورد البوابة لاختبار التشغيل والتتبع."),
], "جولتا مراجعة في كل مرحلة ضمن السعر، مع إصلاح جميع العيوب حتى القبول.", "— دون تكلفة إضافية"))
# ---- 03
T.append(divider(3, 6, "المنهجية", "دورة أمر العمل من الاستلام إلى الضمان، ونموذجنا للتعلم التكيفي."))
T.append(stages("المنهجية", "مراحل أمر العمل", "كيف نعمل", "ست مراحل لكل أمر عمل", [
 ("01", "الاستلام والتحليل", "فهم المادة والفئة والهدف.", "يومان"),
 ("02", "خطة التحويل", "السيناريو وكشف الدقائق.", "خلال 5 أيام"),
 ("03", "النموذج الأولي", "تصميم وتفاعل وتتبع.", "10 أيام عمل"),
 ("04", "الإنتاج الكامل", "المحتوى والوسائط.", "حسب الأمر"),
 ("05", "الجودة والتهيئة", "فحص شامل و xAPI.", "قبل التسليم"),
 ("06", "التسليم والضمان", "القبول وكشف الدقائق.", "ضمان 90 يوماً"),
], cls="six"))
T.append(squares("المنهجية", "التفاصيل 1–3", "قبل الإنتاج", "من الطلب إلى الاعتماد", [
 ("doc", "الاستلام والتحليل", "اجتماع انطلاق خلال يومي عمل، وتحليل الفئة والسياق الزراعي والريفي، وسجل المصادر والفجوات."),
 ("layers", "خطة التحويل", "خلال 5 أيام ودون رسوم: توزيع المادة على الفئات، والسيناريو الأولي، وكشف الدقائق والتكلفة والجدول."),
 ("screen", "النموذج الأولي", "خلال 10 أيام عمل من اعتماد السيناريو، ولا ننتقل للإنتاج الكمي إلا بعد اعتماد مكتوب."),
], psize=23))
T.append(squares("المنهجية", "التفاصيل 4–6", "بعد الاعتماد", "من الإنتاج إلى القبول", [
 ("leaf", "الإنتاج الكامل", "تحرير فصيح، وتصوير داخلي وميداني، وموشن، وتعليق صوتي بمعلّق سعودي، وشخصيات تعكس الريف السعودي."),
 ("check", "الجودة والتهيئة", "فحص علمي ولغوي وتعليمي وفني وإتاحة، وتغليف xAPI واختبار التتبع على البوابة مع مورد البوابة."),
 ("shield", "التسليم والضمان", "ملف قبول كامل لكل دفعة، وكشف دقائق نهائي، وضمان 90 يوماً: العيب المانع بمعالجة مؤقتة فورية وإصلاح نهائي خلال 3 أيام عمل."),
], psize=23))
T.append(arc("المنهجية", "المدد الزمنية", "المدد الملزمة", "دورة أمر العمل بالأيام", [
 ("خلال 5 أيام", "خطة التحويل", "السيناريو الأولي وكشف الدقائق دون رسوم."),
 ("10 أيام عمل", "النموذج الأولي", "من اعتماد السيناريو."),
 ("5 أيام عمل", "مراجعة الأكاديمية", "جولتا مراجعة ضمن السعر."),
 ("90 يوماً", "الضمان", "من قبول كل أمر عمل."),
]))
T.append(stages("المنهجية", "التعلم التكيفي", "نموذج التكيف", "كيف يتكيف المحتوى مع المتعلم", [
 ("01", "خريطة المفاهيم", "مفاهيم ومتطلبات سابقة وعلاقات.", ""),
 ("02", "التشخيص القبلي", "أسئلة مصنفة لكل مفهوم.", ""),
 ("03", "قواعد الإتقان", "حد إتقان (80%) وقواعد الاختيار.", ""),
 ("04", "المسار المناسب", "تخطٍّ، أو علاج، أو إثراء.", ""),
 ("05", "إعادة القياس", "أسئلة بديلة من بنك مصنف.", ""),
 ("06", "تحديث الملف", "إرسال الإتقان للبوابة عبر xAPI.", ""),
], cls="six"))
T.append(table("المنهجية", "مكونات الوحدة التكيفية", "حدود البنود", "مكونات الوحدة التكيفية", [("المكوّن", "", "44%"), ("البند 04 · لكل 60 دقيقة", "c", ""), ("البند 13 · لكل 60 دقيقة", "c", "")], [
 ["المفاهيم في خريطة الإتقان", "حتى 10", "حتى 20"],
 ["أسئلة مصنفة (مفهوم · مستوى · صعوبة)", "حتى 40", "حتى 100"],
 ["موارد علاجية أو إثرائية", "حتى 10", "حتى 20"],
 ["قواعد الاختيار وحدود الإتقان", ("ملف قواعد موثق وقابل للتهيئة بمحرك البوابة", 2)],
 ["التهيئة والاختبار", ("اختبار 3 ملفات متعلمين بمسارات مختلفة قبل التسليم", 2)],
 ["بيانات التعلم", ("عبارات xAPI: experienced · answered · mastered · completed · passed/failed", 2)],
], note="تُقاس حدود المفاهيم والأسئلة والموارد بنسبة دقائق الوحدة إلى 60 مع تقريب السقف للأعلى. نحلل ملاءمة المحتوى للبوابة، ومورد البوابة يطوّر الربط، ونختبر التتبع معه على بيئة القبول."))
DAN1 = "https://superlative-choux-6e7908.netlify.app/"
DAN2 = "https://comforting-griffin-062242.netlify.app/"
T.append(gallery("المنهجية", "العينات التكيفية", "إثبات القدرة على التكيف · مشروع دان · جرّبوها بأنفسكم", "دورتان تكيفيتان منفذتان فعلياً", [
 ("img/dan_sop1.jpg", "إجراءات التشغيل القياسية (SOP) — دورة تكيفية لموظفي المنتجعات", DAN1, "تجربة الدورة"),
 ("img/dan_sop2.jpg", "كيفية صيانة معدات الطوارئ — دورة تكيفية لموظفي المنتجعات", DAN2, "تجربة الدورة"),
], cols=2, h=420, top=330))
T.append(table("المنهجية", "احتساب الدقائق", "آلية القياس", "كيف تُحتسب الدقائق", [("نوع المخرج", "", "24%"), ("طريقة الاحتساب المعتمدة", "", "")], [
 ["فيديو أو صوت مستقل", "مدة المخرج النهائي المقبول كاملة، بما فيها اللقطات المساندة (B-roll) والعناوين والرسوم المدمجة. ولا يُستبعد إلا اللقطات الخام غير المستخدمة في المونتاج، والصمت غير التعليمي، والتكرار."],
 ["وحدة رقمية أو تفاعلية", "زمن المسار الأول المعتمد: مدة التعليق الصوتي والوسائط الفعلية (أو القراءة بمعدل 150 كلمة/دقيقة للنص غير المسموع) + زمن الأنشطة بوسيط تجربة 3 مستخدمين."],
 ["وحدة متفرعة أو تكيفية", "زمن مسار مرجعي واحد قبل الإنتاج، ويشمل السعر جميع الفروع والبدائل والموارد ضمن حدود البند."],
 ["تحديث وحدة قائمة", "مدة الجزء الذي تغيّر فعلاً وفق مقارنة النسختين المعتمدتين."],
 ["الكشف الأولي", "يُعتمد قبل الإنتاج مع خطة التحويل خلال 5 أيام، ويُبنى عليه التنفيذ، ولا تقل الكمية بسبب سرعة المستخدم."],
 ["الكشف النهائي", "على الملفات والسيناريو المقبولين، ويُطابَق مع الكشف الأولي بمحضر مشترك. الوسائط المفوترة مستقلة لا تُدمج مرة ثانية ضمن دقائق الوحدة."],
]))
# ---- 04
T.append(divider(4, 6, "الجودة والمطابقة", "مطابقة معايير التقييم والقبول، والقدرة الشهرية الملزمة، والجدول الزمني والمخاطر."))
T.append(donut("الجودة والمطابقة", "معايير التقييم", "أوزان التقييم الفني", "كيف يغطي عرضنا كل معيار", [
 ("الخبرة في تطوير المحتوى", 30, "#1c1c9e", True, "أكثر من 1,400 دورة وحقيبة، منها 67 دورة تكيفية لشركة دان"),
 ("إثبات القدرة على التكيف", 25, "#f5b544", False, "عينة تكيفية بثلاثة مستويات وتقرير اختبار"),
 ("جودة التصميم والتفاعل", 20, "#254cef", False, "نماذج تفاعلية قابلة للمشاهدة بالروابط"),
 ("الفريق والقدرة الإنتاجية", 15, "#8fa8ff", True, "28 متخصصاً وقدرة شهرية معلنة"),
 ("السجلات والختم وفصل العروض", 10, "#0b0b3f", False, "كراسة مختومة وسجلات سارية وعرضان منفصلان"),
], "100", "درجة التقييم الفني"))
T.append(table("الجودة والمطابقة", "معايير القبول", "مصفوفة المطابقة", "التزامنا بمعايير القبول", [("معيار القبول", "", "22%"), ("الالتزام والدليل المسلَّم", "", "")], [
 ["الدقة والأهداف", "مطابقة المصدر المعتمد، وإغلاق الملاحظات العلمية واللغوية، وتتبع كل هدف إلى محتوى ونشاط وتقييم."],
 ["الرقمنة والتفاعل", "سلامة الهوية والعربية والوسائط، وأنشطة ذات معنى وتغذية راجعة صحيحة ضمن الفئة المطلوبة."],
 ["التكيف الفعلي", "خريطة وقواعد وأسئلة وموارد مترابطة، واختبار ثلاثة ملفات متعلمين يُظهر اختلاف المسار."],
 ["التشغيل والتتبع", "نجاح التشغيل والنشر والتتبع والنتائج عبر xAPI على البيئة المحددة، ومحضر يثبت إغلاق العيوب."],
 ["التسليم والحقوق", "ملفات نهائية ومصادر قابلة للتحرير، وحقوق وأدلة تشغيل، وكشف دقائق خالٍ من الازدواج."],
], note="لا نصف أي محتوى بأنه تكيفي لمجرد استخدام SCORM أو xAPI؛ التكيف يُثبت بقواعد واختبار ملفات متعلمين."))
T.append(textq("الجودة والمطابقة", "الجودة واللغة والهوية", "معايير الجودة", "الجودة واللغة والهوية", [
 ("العربية الفصحى", "ترميز Unicode، واتجاه من اليمين لليسار، وتدقيق لغوي مزدوج."),
 ("الهوية البصرية", "الالتزام بهوية الأكاديمية وتحديث القوالب ضمن سعر البند."),
 ("الإتاحة والجوال", "تباين وبدائل نصية وتنقل بلوحة المفاتيح، واختبار على الجوال وقارئ الشاشة."),
 ("الأشخاص والمواقع", "لا صور ولا بيانات لأشخاص حقيقيين دون إذن، واعتماد المواقع قبل التصوير."),
], "لا ننشر أي مادة مولّدة بالذكاء الاصطناعي دون مراجعة بشرية، ولا نرفع مواد سرية لخدمات خارجية.", "— ضوابط الذكاء الاصطناعي"))
T.append(table("الجودة والمطابقة", "القدرة الإنتاجية", "التزام ملزم", "القدرة الإنتاجية الشهرية", [("فئة الخدمة", "", "34%"), ("البنود", "c", ""), ("القدرة / شهر", "c", ""), ("الوحدة", "c", ""), ("مهلة الاستجابة", "c", "")],
 [[a, b, f'<b class="n" style="font-size:28px;color:var(--ink)">{c}</b>', d, e] for a, b, c, d, e in CAPACITY],
 note="القدرة قابلة للتشغيل بالتوازي بين الفئات، ونُشعر الأكاديمية مسبقاً بأي احتياج يتجاوزها مع خطة معالجة قبل التنفيذ."))
T.append(squares("الجودة والمطابقة", "الحقوق والضمان", "الحقوق والسرية", "الملكية والسرية والضمان", [
 ("doc", "الملكية للأكاديمية", "جميع المخرجات المطورة خصيصاً: السيناريوهات والرسوم والتسجيلات والأسئلة والخرائط وملفات المصدر."),
 ("lock", "السرية", "لا إعادة نشر ولا تسويق ولا تدريب لنماذج خارجية، وحفظ المصادر في مساحة تعتمدها الأكاديمية."),
 ("shield", "ضمان 90 يوماً", "إصلاح العيوب دون مقابل: العيب المانع بمعالجة مؤقتة خلال يوم عمل وإصلاح نهائي خلال 3 أيام عمل، وغيره خلال 5 أيام عمل."),
], psize=23))
T.append(arc("الجودة والمطابقة", "الخطة الزمنية", "12 شهراً ميلادياً", "رحلة الاتفاقية خلال عام", [
 ("الشهر 1 – 3", "الانطلاق", "اعتماد القوالب، واختبار xAPI، وأوامر العمل الأولى، وتقييم الأشهر الثلاثة."),
 ("الشهر 4 – 6", "التشغيل المنتظم", "أوامر عمل متوازية ومراجعة ربعية."),
 ("الشهر 7 – 9", "التوسع", "رفع الطاقة حسب احتياج الأكاديمية."),
 ("الشهر 10 – 12", "الإغلاق", "تسليم ملف الاتفاقية والمصادر."),
]))
def gantt_rows():
    rows = [("التعاقد واعتماد القوالب والهوية", 1, 1, ""), ("اختبار التكامل xAPI ووحدة تجريبية", 1, 2, "e"),
            ("أوامر العمل الأولى", 2, 4, ""), ("تقييم الأشهر الثلاثة الأولى", 3, 3, "g"),
            ("التنفيذ المستمر بالتوازي", 4, 12, ""), ("مراجعات الأداء الربعية", 0, 0, "q"),
            ("فترات الضمان المتتالية", 4, 12, "sk"), ("الإغلاق والتسليم النهائي", 12, 12, "g")]
    out = []
    for t, a, b, c in rows:
        cells = []
        for m in range(1, 13):
            on = (a <= m <= b) if c != "q" else m in (3, 6, 9, 12)
            cl = "e" if c == "q" else c
            cells.append(f'<div class="bar {cl}"></div>' if on else "")
        out.append([t] + cells)
    return out
T.append(table("الجودة والمطابقة", "الجدول التفصيلي", "مسارات العمل", "الجدول الزمني التفصيلي", [("مسار العمل", "", "30%")] + [(f"ش{m}", "c", "") for m in range(1, 13)], gantt_rows(), cls="sm gt",
 note="مكان التنفيذ: الرياض، والتصوير الميداني في أي موقع داخل المملكة. تتحدد مدد كل أمر عمل في الأمر نفسه وفق الكميات والقدرة الشهرية المعلنة."))
T.append(stages("الجودة والمطابقة", "إدارة المخاطر", "خطة إدارة المخاطر", "خمس خطوات لإدارة المخاطر", [
 ("01", "التحديد", "حصر المخاطر في التحليل والإنتاج والتصوير والتكامل.", ""),
 ("02", "التقييم", "مصفوفة احتمالية وتأثير لتحديد الأولويات.", ""),
 ("03", "الاستراتيجية", "تخفيف أو نقل أو تجنب أو قبول مشروط.", ""),
 ("04", "التنفيذ", "مسؤوليات وموارد محددة لكل إجراء.", ""),
 ("05", "المتابعة", "مراجعة دورية وتحديث السجل.", ""),
]))
LV = {"عالٍ": "", "متوسط": "o", "منخفض": "g"}
T.append(table("الجودة والمطابقة", "سجل المخاطر", "سجل المخاطر", "المخاطر المتوقعة وخطة التخفيف", [("الخطر المحتمل", "", "34%"), ("المستوى", "c", "12%"), ("إجراء التخفيف", "", "")], [
 [r[0], f'<span class="mk {LV[r[1]]}"></span>{r[1]}', r[2]] for r in [
 ("تأخر اعتماد السيناريو أو المادة", "متوسط", "مهل مراجعة محددة، ومتابعة أسبوعية، وتقرير تبعيات خلال 3 أيام عمل."),
 ("عدم توافق التتبع xAPI مع البوابة", "عالٍ", "وحدة تجريبية في الشهر الأول لاختبار التكامل مع مورد البوابة قبل الإنتاج الكمي."),
 ("اختلاف كشف الدقائق الأولي والنهائي", "متوسط", "قياس موحد وفق الكراسة، واختبار 3 مستخدمين، ومحضر مشترك."),
 ("تعذر التصوير الميداني", "متوسط", "تخطيط مع الموسم الزراعي، وموقع بديل معتمد، وتصاريح مبكرة."),
 ("تزامن عدة أوامر عمل", "عالٍ", "فرق إنتاج متوازية، وقدرة معلنة، وإشعار مبكر عند التجاوز."),
 ("ملاحظات علمية متكررة", "منخفض", "مراجعة الخبير في مرحلة السيناريو، وسجل ملاحظات وإغلاق لكل دفعة."),
]]))
# ---- 05
T.append(divider(5, 6, "الفريق والخبرات", "فريق داخلي من 28 متخصصاً، وسابقة أعمال مع جهات حكومية وخاصة."))
T.append(team4("الفريق والخبرات", "القيادة", "من خلف العمل", "قيادة المشروع", [
 ("مدير المشروع", "إدارة الاتفاقية", "ماجستير إدارة أعمال · PMP · 10 سنوات", "م"),
 ("علي العسيري", "قائد التصميم التعليمي", "دكتوراه لغة عربية · 14 سنة", "ع"),
 ("معتز العنزي", "قائد الرسوم المتحركة", "22 سنة خبرة", "م"),
 ("ماجد بن رجساء", "قائد إنتاج الفيديو", "18 سنة خبرة", "م"),
]))
head = [("الاسم", "", "22%"), ("الوظيفة", "", "20%"), ("المؤهل العلمي", "", ""), ("الخبرة", "c", "9%"), ("في مشاريع مشابهة", "c", "13%")]
T.append(table("الفريق والخبرات", "فريق العمل 1/2", "فريق العمل", "الفريق المقترح", head, [[a, b, c, d, e] for a, b, c, d, e in TEAM[:14]], cls="xs", top=290, tsize=60))
T.append(table("الفريق والخبرات", "فريق العمل 2/2", "فريق العمل", "الفريق المقترح", head, [[a, b, c, d, e] for a, b, c, d, e in TEAM[14:]], cls="xs", top=290, tsize=60,
 note="المراجع متاحة عند الترسية. فريق داخلي لا يعتمد على الإسناد الخارجي للمخرجات الجوهرية."))
T.append(project("الفريق والخبرات", "سابقة الأعمال", "شركة دان · إحدى شركات صندوق الاستثمارات العامة", "مشروع دان: تعلم تكيفي", "img/p_dan.jpg", "50% 22%", "img/dan_logo.jpg", "67", "دورة تكيفية",
 "دورات تدريبية تكيفية لتأهيل الموظفين العاملين في قطاع المزارع والمنتجعات السياحية الريفية، وفق معايير السياحة الريفية والبيئية.",
 ["67 دورة تكيفية تتغير حسب مستوى المتدرب", "تخدم موظفي المزارع والمنتجعات الريفية", "أربع لغات مدبلجة ومترجمة", "نظام تعليم إلكتروني ومتابعة المتدربين"]))
T.append(project("الفريق والخبرات", "سابقة الأعمال", "معهد الإدارة العامة", "مشروع إثرائي", "img/p_ith.jpg", "50% 30%", "img/ith_logo.jpg", "80", "حقيبة تعليمية",
 "إعداد وإنتاج الحقائب والبرامج التعليمية والفيديوهات لمعهد الإدارة العامة.",
 ["80 حقيبة تعليمية متخصصة", "أكثر من 16 مجالاً", "إنتاج فيديو بمقدمين سعوديين"]))
T.append(project("الفريق والخبرات", "سابقة الأعمال", "برنامج جودة الحياة", "مشروع هاوي", "img/hawi_logo.jpg", "50% 35%", "img/p_hawi.jpg", "250+", "دورة تعريفية",
 "كتابة وإنتاج وإخراج المحتوى والفيديوهات للبوابة الوطنية للهوايات «هاوي».",
 ["أكثر من 250 دورة تعريفية", "كتابة وإخراج وإنتاج كامل", "نشر على بوابة وطنية"], big_is_logo=True))
T.append(project("الفريق والخبرات", "سابقة الأعمال", "المركز الوطني للتعليم الإلكتروني", "رحلات تعليمية تدريبية", "img/nelc_logo.jpg", "50% 50%", None, "1000", "دورة موشن",
 "مشروع إنتاج رحلات تعليمية تدريبية بالموشن جرافيك للمركز الوطني للتعليم الإلكتروني.",
 ["1000 دورة موشن جرافيك", "التزام بالمعايير الوطنية للتعلم الإلكتروني", "مطور محتوى ومزود منصات معتمد"], big_is_logo=True))
T.append(gallery("الفريق والخبرات", "نماذج أعمالنا", "شاهد بنفسك", "فيديو تعريفي وبرنامج تفاعلي", [
 ("img/showreel.jpg", "الفيديو التعريفي (Showreel)", link(27, 0), "مشاهدة الفيديو"),
 ("img/elearn.jpg", "برنامج تعليمي إلكتروني: الانتماء والولاء", link(28, 0), "تجربة البرنامج"),
], cols=2, h=430))
T.append(gallery("الفريق والخبرات", "نماذج أعمالنا", "الموشن جرافيك", "نماذج من الموشن جرافيك", [
 ("img/m1.jpg", "موشن جرافيك 1", link(29, 2), "مشاهدة"), ("img/m2.jpg", "موشن جرافيك 2", link(29, 1), "مشاهدة"), ("img/m3.jpg", "موشن جرافيك 3", link(29, 0), "مشاهدة"),
 ("img/m4.jpg", "موشن جرافيك 4", link(30, 2), "مشاهدة"), ("img/m5.jpg", "موشن جرافيك 5", link(30, 1), "مشاهدة"), ("img/m6.jpg", "موشن جرافيك 6", link(30, 0), "مشاهدة"),
], h=185, top=345, w=1180))
T.append(gallery("الفريق والخبرات", "نماذج أعمالنا", "الدورات التدريبية", "دورات مصوّرة بمقدمين", [
 ("img/c1.jpg", "دورة تدريبية 1", link(31, 0), "مشاهدة"), ("img/c2.jpg", "دورة تدريبية 2", link(31, 1), "مشاهدة"), ("img/c3.jpg", "دورة تدريبية 3", link(31, 2), "مشاهدة"),
 ("img/c4.jpg", "دورة تدريبية 4", link(31, 5), "مشاهدة"), ("img/c5.jpg", "دورة تدريبية 5", link(31, 4), "مشاهدة"), ("img/c6.jpg", "دورة تدريبية 6", link(31, 3), "مشاهدة"),
], h=185, top=345, w=1180))
T.append(gallery("الفريق والخبرات", "نماذج أعمالنا", "التلعيب والحقائب", "التلعيب والحقائب التعليمية", [
 ("img/g1.jpg", "التلعيب: تهيئة الموظفين الجدد", link(32, 0), "تجربة"), ("img/g2.jpg", "التلعيب: المسار نحو النجاح", link(32, 1), "تجربة"), ("img/g3.jpg", "التلعيب: خدمة العملاء", link(32, 2), "تجربة"),
 ("img/b1.jpg", "حقيبة أساسيات التحول الرقمي", link(33, 0), "عرض الحقيبة"), ("img/b2.jpg", "حقيبة اشتراطات الحلاقة", link(33, 4), "عرض الحقيبة"), ("img/b3.jpg", "حقيبة الأمن السيبراني", link(33, 2), "عرض الحقيبة"),
], h=185, top=345, w=1180))
T.append(gallery("الفريق والخبرات", "نماذج أعمالنا", "منصات عملائنا", "مواقع وأكاديميات عملائنا", [
 ("img/w1.jpg", "Lean", link(34, 1), "زيارة الموقع"), ("img/w2.jpg", "UNESCO · RCQE", link(34, 0), "زيارة الموقع"),
 ("img/w3.jpg", "أكاديمية سلة", link(35, 1), "زيارة الموقع"), ("img/w4.jpg", "سلوكيرا", link(35, 0), "زيارة الموقع"),
], cols=4, h=430))
T.append(squares("الفريق والخبرات", "لماذا عصارة", "لماذا عصارة", "ثلاثة أسباب لاختيارنا", [
 ("screen", "تخصص في التعلم الرقمي", "مجالنا الأساسي لا خدمة إضافية: تصميم المحتوى وتشغيل المنصات وتحليلات الأداء بكوادر داخلية."),
 ("leaf", "خبرة في القطاع الريفي", "67 دورة تكيفية لموظفي المزارع والمنتجعات الريفية (مشروع دان)، وتصوير ميداني داخل المملكة."),
 ("check", "خبرة الامتثال الوطني", "مطور محتوى ومزود منصات معتمد من المركز الوطني للتعليم الإلكتروني، و1000 دورة للمركز."),
], psize=23))
T.append(message("رسالة رئيسية", "شريككم في تحويل <em>معرفة الريف</em> إلى تعلّم رقمي يصنع الأثر.", "شركة عصارة العالمية", "لأكاديمية ريف السعودية"))
# ---- الاعتمادات
T.append(divider(6, 6, "الاعتمادات والسجلات", "الاعتمادات المهنية والسجلات النظامية السارية."))
T.append(docs("الاعتمادات", "المركز الوطني للتعليم الإلكتروني", "اعتمادات مهنية", "مقدم خدمة معتمد", [("img/cert_dev.jpg", "مطور محتوى"), ("img/cert_plat.jpg", "مزود منصات")], h=600))
T.append(docs("الاعتمادات", "السجلات النظامية", "السجلات", "السجل التجاري والغرفة التجارية", [("img/cr.jpg", "السجل التجاري"), ("img/chamber.jpg", "شهادة اشتراك الغرفة التجارية")], h=600))
T.append(docs("الاعتمادات", "الشهادات النظامية", "الشهادات", "الزكاة والضريبة", [("img/zakat.jpg", "شهادة الزكاة"), ("img/vat1.jpg", "شهادة الضريبة"), ("img/vat2.jpg", "شهادة التسجيل في ضريبة القيمة المضافة")], h=600))
T.append(docs("الاعتمادات", "الشهادات النظامية", "الشهادات", "التأمينات والسعودة والبلدية", [("img/gosi.jpg", "شهادة التأمينات الاجتماعية"), ("img/saudization.jpg", "شهادة السعودة"), ("img/municipal.jpg", "رخصة البلدية")], h=600))
T.append(docs("الاعتمادات", "العملاء", "ثقة الجهات", "أبرز عملائنا", [("img/clients.jpg", "جهات حكومية وشبه حكومية وخاصة")], h=560, top=330))
T.append(docs("الاعتمادات", "الشراكات", "الاعتمادات والشراكات", "شراكات استراتيجية واعتمادات", [("img/p_tl.jpg", "شراكات استراتيجية"), ("img/p_bl.jpg", "فعاليات وشراكات"), ("img/a_tr.jpg", "الموارد البشرية والتنمية الاجتماعية"), ("img/a_br.jpg", "المركز الوطني للتعليم الإلكتروني")], h=330, top=380))
T.append(docs("الاعتمادات", "الدعم الحكومي", "الدعم والاعتراف الحكومي", "مختارة ومدعومة من مبادرات وطنية", [("img/gov.jpg", "منشآت · الكراج · وزارة السياحة · مركز ذكاء")], h=520, top=350))
T.append(ending("يسعدنا تقديم العينة التكيفية والإجابة عن استفساراتكم."))

# ================================================================ العرض المالي
F = []
F.append(cover("العرض المالي", "اتفاقية إطارية لتطوير المحتوى التعليمي", "جدول الكميات والأسعار بسعر ثابت للدقيقة المقبولة طوال مدة الاتفاقية."))
F.append(agenda("المحتويات", "خمسة محاور", "محاور العرض المالي", [
 ("الخطاب", "خطاب تقديم العرض المالي"), ("جدول الكميات والأسعار", "13 بنداً بسعر الدقيقة"), ("المقارنة المالية", "الإجمالي والضريبة"),
 ("جدول الدفعات", "المستخلصات لكل أمر عمل"), ("الشروط", "ما يشمله السعر والحقوق"),
]))
F.append(S("العرض المالي", "الخطاب", ttl("خطاب العرض المالي", "السادة / أكاديمية ريف السعودية   سلمهم الله", 50) + f'''
<div class="letter"><p>السلام عليكم ورحمة الله وبركاته، وبعد،</p>
<p>بالإشارة إلى طلب تقديم العروض الخاص بمشروع <b>(اتفاقية إطارية لتطوير المحتوى التعليمي)</b>، يسعدنا نحن في <b>شركة عصارة العالمية</b> أن نرفق لكم طيه عرضنا المالي، ونؤكد التزامنا التام بإنجاز كافة المتطلبات بحسب شروط الكراسة وجدول الكميات والأسعار المعتمد دون أي تعديل أو تحفظ.</p>
<p>وقد سُعّرت جميع البنود من 01 إلى 13 بسعر ثابت للدقيقة المقبولة طوال مدة الاتفاقية، ويبلغ إجمالي أسعار بنود المقارنة <b>({fmt(TOT)} ريال) {W_TOT}</b> شاملاً ضريبة القيمة المضافة، وتُحتسب المستحقات الفعلية بضرب الدقائق المقبولة في سعر الدقيقة لكل بند وفق أوامر العمل المنفذة والمقبولة.</p>
<p>ويسري هذا العرض لمدة (90) تسعين يوماً من التاريخ المحدد لفتح العروض. آملين أن ينال عرضنا استحسانكم، وتقبلوا فائق التحية والتقدير.</p></div>
<img class="stamp" src="img/stamp.png" alt="ختم عصارة">''', D_LINE))
ph = [("#", "c", "5%"), ("فئة الخدمة", "", "34%"), ("الوصف", "", "22%"), ("الوحدة", "c", "12%"), ("الكمية", "c", "7%"), ("سعر الوحدة", "c", "20%")]
def prow(i): return [i[0], i[1], i[2], i[3], "1", f'<b class="n" style="font-size:26px;color:var(--ink)">{fmt(i[5])}</b><small>ريال للدقيقة<br>{i[6]}</small>']
NOTE_MIN = "الأسعار في عمود «سعر الوحدة» هي سعر الدقيقة الواحدة المقبولة، بالريال قبل الضريبة وثابتة طوال الاتفاقية، ويُحتسب إجمالي كل بند بضرب الكمية المقبولة في سعر الدقيقة المعتمد للبند."
F.append(table("العرض المالي", "جدول الكميات والأسعار 1/3", "جدول الكميات والأسعار", "البنود 01 – 04", ph, [prow(i) for i in ITEMS[:4]], cls="sm", top=300, tsize=56, note=NOTE_MIN))
F.append(table("العرض المالي", "جدول الكميات والأسعار 2/3", "جدول الكميات والأسعار", "البنود 05 – 09", ph, [prow(i) for i in ITEMS[4:9]], cls="sm", top=300, tsize=56, note=NOTE_MIN))
F.append(table("العرض المالي", "جدول الكميات والأسعار 3/3", "جدول الكميات والأسعار", "البنود 10 – 13", ph, [prow(i) for i in ITEMS[9:]], cls="sm", top=300, tsize=56, note=NOTE_MIN))
F.append(table("العرض المالي", "ملخص المقارنة المالية", "ملخص المقارنة المالية", "ملخص المقارنة المالية", [("البيان", "", "46%"), ("القيمة بالريال", "c", "")], [
 ["إجمالي أسعار البنود من 01 إلى 13 لكميات المقارنة", f'<b class="n" style="font-size:30px;color:var(--ink)">{fmt(SUB)}</b><small>{W_SUB}</small>'],
 ["ضريبة القيمة المضافة 15%", f'<b class="n" style="font-size:30px;color:var(--ink)">{fmt(TAX)}</b><small>{W_TAX}</small>'],
 {"cls": "tot", "cells": ["الإجمالي شامل الضريبة", f'<span class="n" style="font-size:32px">{fmt(TOT)}</span><br><span style="font-size:19px;font-weight:400">{W_TOT}</span>']},
], top=360, note="يشمل سعر الدقيقة كامل تكاليف تنفيذ البند وتجهيزه مهما كانت كمية أمر العمل، ويُحتسب إجمالي كل بند بضرب الكمية المقبولة في سعر الدقيقة المعتمد للبند، ويستند الاستحقاق المالي حصراً إلى أوامر العمل المنفذة والمقبولة."))
F.append(table("العرض المالي", "أمثلة توضيحية", "قيمة الوحدة عند حدها المرجعي", "أمثلة لقيمة وحدة كاملة", [("البند", "", ""), ("الدقائق", "c", "14%"), ("سعر الدقيقة", "c", "16%"), ("قيمة الوحدة قبل الضريبة", "c", "24%")],
 [[f"{n} — {u}", m, fmt(p), f'<b class="n" style="font-size:28px;color:var(--ink)">{fmt(m*p)}</b>'] for n, s, d, u, m, p, w in [ITEMS[i] for i in (0, 1, 3, 6, 8)]] +
 [{"cls": "tot", "cells": [("يُحتسب إجمالي كل بند بضرب الكمية المقبولة في سعر الدقيقة المعتمد للبند", 4)]}],
 note="أمثلة للإيضاح فقط؛ يستند الاستحقاق المالي حصرياً إلى الدقائق المقبولة في أوامر العمل المنفذة."))
F.append(stages("العرض المالي", "جدول الدفعات", "لكل أمر عمل", "جدول الدفعات", [
 ("25%", "المستخلص الأول", "اعتماد خطة التحويل والسيناريو والنموذج الأولي.", ""),
 ("37.5%", "المستخلص الثاني", "قبول 50% من دقائق أمر العمل.", ""),
 ("37.5%", "المستخلص الثالث", "تسليم كامل المخرجات واعتمادها وكشف الدقائق النهائي.", ""),
], cls="three"))
F.append(textq("العرض المالي", "حقوق الحفظ والنشر", "حقوق الملكية الفكرية", "حقوق الحفظ والنشر", [
 ("احترام الحقوق", "نلتزم بحقوق الملكية الفكرية في كل ما ننتجه أو ننشره."),
 ("تعهد المدربين", "توقيع تعهد بإعداد محتوى يحترم قوانين الملكية والنشر في المملكة."),
 ("توثيق المراجع", "الإشارة إلى جميع المراجع والمصادر المستخدمة في المحتوى."),
 ("المصادر المفتوحة", "احترام رخص الموارد مفتوحة المصدر عند استخدامها."),
], "جميع المخرجات المطورة خصيصاً ملك لأكاديمية ريف السعودية.", "— الملكية"))
F.append(ending("نتطلع إلى شراكة ممتدة مع أكاديمية ريف السعودية."))

if __name__ == "__main__":
    open(os.path.join(HERE, "reef-technical.html"), "w", encoding="utf-8").write(doc("العرض الفني — أكاديمية ريف السعودية", T))
    open(os.path.join(HERE, "reef-financial.html"), "w", encoding="utf-8").write(doc("العرض المالي — أكاديمية ريف السعودية", F))
    print(len(T), len(F), SUB, TAX, TOT)
