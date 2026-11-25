"""Inserts a branded opening screen (ETEC / Academy identity) into a web object's index.html.
Usage: python3 intro.py <index.html> <config-name>   (idempotent: replaces a previous intro)."""
import re, sys

CONFIGS = {
    'guide': dict(
        kicker='دليل', title='البرامج والورش التدريبية',
        sub='الأكاديمية الوطنية للتقويم والقياس والاعتماد',
        facts=[('126', 'برنامجاً وورشة'), ('7', 'محاور تدريبية')],
        btn='ادخل إلى الدليل', resume=None),
    'case': dict(
        kicker='دراسة حالة', title='حين تتكلم الوثائق بصوتين',
        sub='ضعف الحوكمة والقيادة وأثره على الاتساق البرامجي',
        facts=[('8', 'مراحل تطبيقية'), ('7', 'وثائق أدلة'), ('5', 'مقابلات')],
        btn='ابدأ الحالة', resume='متابعة من حيث توقفت'),
}

CSS = '''<style id="intro-css">
#intro{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;background:#4c3d8f;font-family:inherit;transition:opacity .45s ease,visibility .45s;direction:rtl}
#intro.hide{opacity:0;visibility:hidden;pointer-events:none}
#intro .i-top{flex:none;height:clamp(64px,13vh,110px);background:#fff;display:flex;align-items:center;justify-content:flex-start;gap:clamp(14px,2.4vw,34px);padding:0 clamp(20px,4vw,60px);position:relative}
#intro .i-top img{display:block;height:clamp(34px,6.4vh,56px);width:auto}
#intro .i-top img.i-acad{height:clamp(30px,5.6vh,50px)}
#intro .i-top i{width:1px;height:clamp(28px,5vh,46px);background:#e2dfee}
#intro .i-bar{flex:none;display:flex;height:6px}
#intro .i-bar span{display:block;height:100%}
#intro .i-main{flex:1;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center}
#intro .i-pat{position:absolute;inset:0;width:100%;height:100%}
#intro .i-txt{position:relative;z-index:1;text-align:center;color:#fff;padding:0 24px;max-width:900px}
#intro .i-kick{display:inline-block;background:#ff7186;color:#fff;font-weight:700;font-size:clamp(15px,2.4vh,22px);padding:6px 26px;border-radius:8px;margin-bottom:clamp(12px,2.4vh,22px)}
#intro h1{color:#fff;font-size:clamp(30px,7vh,64px);line-height:1.2;font-weight:700;margin:0 0 clamp(8px,1.6vh,14px)}
#intro .i-sub{font-size:clamp(15px,2.8vh,26px);color:#e6e2f7;font-weight:500;margin:0}
#intro .i-facts{display:flex;justify-content:center;gap:clamp(10px,1.6vw,18px);margin:clamp(18px,3.6vh,34px) 0}
#intro .i-facts div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:8px 18px;min-width:110px}
#intro .i-facts b{display:block;font-size:clamp(20px,3.8vh,32px);line-height:1.1}
#intro .i-facts span{font-size:clamp(11px,1.7vh,14px);color:#d9d3f3}
#intro .i-btn{display:inline-flex;align-items:center;gap:12px;background:#fff;color:#4c3d8f;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:clamp(17px,3vh,26px);padding:clamp(10px,1.8vh,16px) clamp(30px,4vw,54px);cursor:pointer;box-shadow:0 10px 28px rgba(20,10,60,.35);transition:transform .2s,box-shadow .2s}
#intro .i-btn:before{content:"";width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent;border-right:13px solid #ff7186;order:2}
#intro .i-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(20,10,60,.45)}
#intro .i-btn:focus-visible{outline:3px solid #70b8ff;outline-offset:3px}
#intro .i-alt{display:block;margin:12px auto 0;background:none;border:0;color:#d9d3f3;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}
#intro .i-foot{flex:none;height:clamp(24px,4vh,40px);background:#3a2e70}
body.intro-open{overflow:hidden!important}
#intro [hidden],#intro[hidden]{display:none!important}
</style>'''

PATTERN = '''<svg class="i-pat" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<g fill="#fff"><polygon points="1270,40 1400,40 1340,160 1210,160" opacity=".06"/><polygon points="1420,40 1550,40 1490,160 1360,160" opacity=".1"/>
<polygon points="1340,190 1470,190 1410,310 1280,310" opacity=".13"/><polygon points="1490,190 1620,190 1560,310 1430,310" opacity=".05"/>
<polygon points="1420,340 1550,340 1490,460 1360,460" opacity=".08"/><polygon points="1270,490 1400,490 1340,610 1210,610" opacity=".05"/>
<polygon points="1420,490 1550,490 1490,610 1360,610" opacity=".11"/><polygon points="160,430 290,430 230,550 100,550" opacity=".07"/>
<polygon points="10,430 140,430 80,550 -50,550" opacity=".12"/><polygon points="90,580 220,580 160,700 30,700" opacity=".05"/><polygon points="90,280 220,280 160,400 30,400" opacity=".05"/></g>
<polygon points="1340,190 1470,190 1410,310 1280,310" fill="#ff7186" opacity=".9"/><polygon points="1420,340 1550,340 1490,460 1360,460" fill="#70b8ff" opacity=".55"/>
<polygon points="160,430 290,430 230,550 100,550" fill="#46ae53" opacity=".5"/><polygon points="240,580 370,580 310,700 180,700" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
<g fill="#fff" opacity=".18"><circle cx="70" cy="70" r="3"/><circle cx="100" cy="70" r="3"/><circle cx="130" cy="70" r="3"/><circle cx="160" cy="70" r="3"/><circle cx="70" cy="100" r="3"/><circle cx="100" cy="100" r="3"/><circle cx="130" cy="100" r="3"/><circle cx="160" cy="100" r="3"/><circle cx="70" cy="130" r="3"/><circle cx="100" cy="130" r="3"/><circle cx="130" cy="130" r="3"/><circle cx="160" cy="130" r="3"/></g>
</svg>'''

def build(cfg):
    facts = ''.join(f'<div><b>{n}</b><span>{t}</span></div>' for n, t in cfg['facts'])
    alt = '<button type="button" class="i-alt" id="intro-restart" hidden>البدء من جديد</button>' if cfg['resume'] else ''
    html = f'''<div id="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
<div class="i-top"><img src="images/etec-logo.png" alt="هيئة تقويم التعليم والتدريب"><i></i><img class="i-acad" src="images/academy-logo.png" alt="الأكاديمية الوطنية للتقويم والقياس والاعتماد"></div>
<div class="i-bar"><span style="width:62%;background:#3a2e70"></span><span style="width:20%;background:#ff7186"></span><span style="width:18%;background:#70b8ff"></span></div>
<div class="i-main">{PATTERN}<div class="i-txt"><span class="i-kick">{cfg['kicker']}</span><h1 id="intro-title">{cfg['title']}</h1><p class="i-sub">{cfg['sub']}</p><div class="i-facts">{facts}</div><button type="button" class="i-btn" id="intro-start">{cfg['btn']}</button>{alt}</div></div>
<div class="i-foot"></div>
</div>'''
    resume_js = ''
    if cfg['resume']:
        resume_js = f'''
  try{{var s=JSON.parse(localStorage.getItem('ofuq-governance-case-v3-answers')||'null');
    if(s&&(s.unlockedStep>1||s.submitted)){{b.textContent='{cfg['resume']}';var r=document.getElementById('intro-restart');r.hidden=false;
      r.addEventListener('click',function(){{if(!confirm('سيتم مسح التقدم والإجابات المحفوظة والبدء من جديد. هل توافق؟'))return;try{{localStorage.removeItem('ofuq-governance-case-v3-answers')}}catch(e){{}}location.reload();}});}}}}catch(e){{}}'''
    js = f'''<script id="intro-js">(function(){{
  var o=document.getElementById('intro'),b=document.getElementById('intro-start');
  document.body.classList.add('intro-open');{resume_js}
  function go(){{o.classList.add('hide');document.body.classList.remove('intro-open');setTimeout(function(){{o.setAttribute('hidden','');}},500);}}
  b.addEventListener('click',go);
  document.addEventListener('keydown',function(e){{if(!o.hidden&&!o.classList.contains('hide')&&(e.key==='Enter')&&document.activeElement===document.body)go();}});
  setTimeout(function(){{b.focus();}},50);
}})();</script>'''
    return html, js

def main(path, name):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<style id="intro-css">.*?</style>', '', s, flags=re.S)
    s = re.sub(r'<!--INTRO-->.*?<!--/INTRO-->', '', s, flags=re.S)
    s = re.sub(r'<script id="intro-js">.*?</script>', '', s, flags=re.S)
    html, js = build(CONFIGS[name])
    s = s.replace('</head>', CSS + '\n</head>', 1)
    s = re.sub(r'(<body[^>]*>)', r'\1\n<!--INTRO-->' + html.replace('\\', '\\\\') + '<!--/INTRO-->', s, count=1)
    s = s.replace('</body>', js + '\n</body>', 1)
    open(path, 'w', encoding='utf-8').write(s)
    print('ok', name)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
