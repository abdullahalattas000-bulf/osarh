# -*- coding: utf-8 -*-
"""ملف المستندات الحكومية والاعتمادات لشركة عصارة العالمية — بالقالب رقم 3.
الاستخدام: python3 decks/reef-govdocs/build.py ثم node templates/render.js decks/reef-govdocs/osarh-govdocs.html decks/reef-govdocs/export
"""
import os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("deck", os.path.join(os.path.dirname(HERE), "reef-content", "build.py"))
deck = importlib.util.module_from_spec(spec); spec.loader.exec_module(deck)
S, ttl, doc = deck.S, deck.ttl, deck.doc
deck.REEF = "../reef-content/img/reef_h.png"

DOCS = [
 ("وزارة التجارة", "شهادة السجل التجاري", "شهادة تسجيل الشركة", ["img/cr.jpg"]),
 ("غرفة الرياض", "شهادة اشتراك الغرفة التجارية", "عضوية الغرفة التجارية الصناعية", ["img/chamber.jpg"]),
 ("هيئة الزكاة والضريبة والجمارك", "شهادة الزكاة", "شهادة سداد الزكاة", ["img/zakat.jpg"]),
 ("هيئة الزكاة والضريبة والجمارك", "شهادة ضريبة القيمة المضافة", "شهادة التسجيل وقائمة فروع المكلف", ["img/vat.jpg", "img/vat_branches.jpg"]),
 ("المؤسسة العامة للتأمينات الاجتماعية", "شهادة التأمينات الاجتماعية", "شهادة الالتزام تجاه التأمينات", ["img/gosi.jpg"]),
 ("وزارة الموارد البشرية والتنمية الاجتماعية", "شهادة التوطين", "تحقيق نسبة التوطين المطلوبة", ["img/tawteen.jpg"]),
 ("بلدي · أمانة منطقة الرياض", "رخصة النشاط التجاري", "رخصة البلدية", ["img/balady.jpg"]),
 ("المركز الوطني للتعليم الإلكتروني", "مقدم خدمة معتمد: مطور محتوى", "اعتماد تطوير المحتوى الإلكتروني", ["img/nelc_dev.jpg"]),
 ("المركز الوطني للتعليم الإلكتروني", "مقدم خدمة معتمد: منصات تعليمية", "اعتماد المنصات التعليمية", ["img/nelc_plat.jpg"]),
]

EXTRA = """
.frame{left:110px;top:150px;width:1150px;height:800px;background:#fff;display:flex;gap:24px;align-items:center;justify-content:center;padding:26px;box-shadow:0 0 0 1px var(--line)}
.frame img{max-height:100%;max-width:100%;object-fit:contain;flex:1;min-width:0}
.frame:after{content:"";position:absolute;top:-14px;left:-14px;width:28px;height:28px;background:var(--gold);border-radius:50%}
.side{right:110px;top:330px;width:500px}
.side .num{font-family:"IBM Plex Sans Arabic";font-weight:700;font-size:120px;color:var(--mist);line-height:1}
.side h2{font-size:54px;margin-top:6px}
.side p{font-size:26px;color:var(--muted);margin-top:14px}
.side .cr{margin-top:34px;border-top:2px solid var(--ink);padding-top:16px;font-size:22px;color:var(--muted)}
.side .cr b{display:block;font-family:"IBM Plex Sans Arabic";font-size:30px;color:var(--ink);font-weight:600}
.idx{right:110px;left:110px;top:340px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px 50px}
.idx div{display:grid;grid-template-columns:64px 1fr;align-items:center;border-top:1px solid var(--line);padding:16px 0}
.idx b{font-family:"IBM Plex Sans Arabic";font-size:30px;color:var(--indigo)}
.idx span{font-family:"IBM Plex Sans Arabic";font-size:25px;color:var(--ink);font-weight:600;line-height:1.35}
.idx small{display:block;font-size:19px;color:var(--muted);font-weight:400}
"""

def cover():
    return deck.cover("المستندات النظامية", "السجلات والشهادات النظامية والاعتمادات", "مرفق العرض المقدم لأكاديمية ريف السعودية — اتفاقية إطارية لتطوير المحتوى التعليمي.")

def index():
    cells = "".join(f'<div><b class="n">{i:02d}</b><span>{t}<small>{iss}</small></span></div>' for i, (iss, t, sub, imgs) in enumerate(DOCS, 1))
    deco = '<line class="cl" x1="0" y1="300" x2="1920" y2="300"/><circle class="cl d" cx="1600" cy="300" r="160"/>'
    return S("المستندات النظامية", "الفهرس", ttl("شركة عصارة العالمية · س.ت 1010632011", "فهرس المستندات") + f'<div class="idx">{cells}</div>', deco)

def page(i, iss, t, sub, imgs):
    im = "".join(f'<img src="{p}">' for p in imgs)
    deco = '<line class="cl" x1="0" y1="550" x2="1920" y2="550"/><line class="cl d" x1="1310" y1="0" x2="1310" y2="1080"/><circle class="cl d" cx="685" cy="550" r="470"/>'
    side = f'<div class="side"><div class="num">{i:02d}</div><div class="k">{iss}</div><h2>{t}</h2><p>{sub}</p><div class="cr">الجهة المستفيدة<b>شركة عصارة العالمية</b></div></div>'
    return S("المستندات النظامية", t, f'<div class="frame">{im}</div>' + side, deco)

slides = [cover(), index()] + [page(i, *d) for i, d in enumerate(DOCS, 1)]
slides.append(deck.ending("السجلات والشهادات النظامية لشركة عصارة العالمية."))
html = doc("المستندات النظامية — شركة عصارة العالمية", slides).replace("</style>", EXTRA + "</style>", 1)
html = html.replace("img/reef_h.png", "../reef-content/img/reef_h.png")
open(os.path.join(HERE, "osarh-govdocs.html"), "w", encoding="utf-8").write(html)
print(len(slides))
