import re, colorsys, sys, os
D = sys.argv[1]

def hsl_map(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255)
    H, L, S = h*360, l, s
    if S < 0.06:
        return r, g, b
    if 205 <= H <= 265 or (S < 0.32 and 190 <= H <= 270):   # blues / navies / slate -> ETEC purple
        nh = 251
        ns = min(S, 0.12) if S < 0.32 else (min(S, 0.42) if L < 0.85 else min(S, 0.45))
    elif 170 <= H < 205:                      # cyan / teal -> ETEC blue-teal
        nh, ns = 200, min(S, 0.62)
    elif 85 <= H < 170:                       # greens -> ETEC green
        nh, ns = 128, min(S, 0.45)
    elif 25 <= H < 60:                        # amber -> ETEC orange
        nh, ns = 28, min(S, 0.88)
    elif H >= 330 or H < 25:                  # reds -> ETEC pink-red
        nh, ns = 351, min(S, 0.75)
    else:
        return r, g, b
    rr, gg, bb = colorsys.hls_to_rgb(nh/360, L, ns)
    return round(rr*255), round(gg*255), round(bb*255)

def fix_hex(m):
    hx = m.group(1)
    if len(hx) == 3: hx = ''.join(c*2 for c in hx)
    if len(hx) not in (6, 8): return m.group(0)
    r, g, b = (int(hx[i:i+2], 16) for i in (0, 2, 4))
    R, G, B = hsl_map(r, g, b)
    return '#%02x%02x%02x' % (R, G, B) + (hx[6:] if len(hx) == 8 else '')

def fix_rgba(m):
    fn, a, b_, c, rest = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4)), m.group(5)
    R, G, B = hsl_map(a, b_, c)
    return f'{fn}({R}, {G}, {B}{rest})'

def recolor(s):
    s = re.sub(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', fix_hex, s)
    s = re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*((?:,\s*[\d.]+\s*)?)\)', fix_rgba, s)
    return s

css = open(f'{D}/styles.css', encoding='utf-8').read()
css = recolor(css)
# exact ETEC tokens for the key variables
for k, v in {'--color-primary': '#4c3d8f', '--color-primary-hover': '#3a2e70', '--color-primary-light': '#ece9f6',
             '--color-navy': '#2a2155', '--color-navy-card': '#3a2e70', '--color-accent': '#40a1da',
             '--color-accent-light': '#e3f2fb', '--color-bg': '#f6f5fb', '--color-border': '#e2dfee',
             '--color-text-main': '#23212f', '--color-text-muted': '#5e5b72', '--color-text-light': '#9a97ad',
             '--color-success': '#2f8a3b', '--color-success-bg': '#eaf6ec', '--color-warning': '#c26a12',
             '--color-warning-bg': '#fdf1e4', '--color-danger': '#d64560', '--color-danger-bg': '#fff0f3'}.items():
    css = re.sub(rf'({re.escape(k)}\s*:\s*)[^;]+;', rf'\g<1>{v};', css, count=1)
css = css.replace("'Tajawal', 'Tahoma', 'Arial', sans-serif", "'IBM Plex Sans Arabic', 'Tahoma', 'Arial', sans-serif")
css = re.sub(r"font-family\s*:\s*'?Tajawal'?", "font-family: 'IBM Plex Sans Arabic'", css)

fontface = ''.join(
    f"@font-face{{font-family:'IBM Plex Sans Arabic';src:url('fonts/plex-arabic-{w}.woff2') format('woff2');font-weight:{w};font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC;}}\n"
    for w in (400, 500, 600, 700)) + ''.join(
    f"@font-face{{font-family:'IBM Plex Sans Arabic';src:url('fonts/plex-latin-{w}.woff2') format('woff2');font-weight:{w};font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212;}}\n"
    for w in (400, 600, 700))
css = css.replace('/* لا تحميل خارجي للخطوط: يستخدم الخط المحلي المثبت أو البدائل */',
                  '/* خط محلي مضمّن داخل المجلد (لا يعتمد على اتصال خارجي) */\n' + fontface)

css += '''
/* ==========================================================================
   طبقة الهوية: هيئة تقويم التعليم والتدريب / الأكاديمية الوطنية للتقويم والقياس والاعتماد
   ========================================================================== */
.header-bar{background:#fff;color:var(--color-text-main);border-bottom:1px solid var(--color-border);box-shadow:0 2px 10px rgba(76,61,143,.07);padding:.7rem 2rem;position:sticky}
.header-bar::after{content:"";position:absolute;right:0;bottom:-4px;height:4px;width:100%;background:linear-gradient(to left,#4c3d8f 0 62%,#ff7186 62% 82%,#70b8ff 82% 100%)}
.header-logo-icon{display:none}
.brand-logos{display:flex;align-items:center;gap:14px;padding-left:18px;margin-left:18px;border-left:1px solid var(--color-border)}
.brand-logos img{height:40px;width:auto;display:block}
.brand-logos .sep{width:1px;height:32px;background:var(--color-border)}
.header-title{color:#4c3d8f}
.header-subtitle{color:var(--color-text-muted)}
.stage-nav-btn{background:#fff;color:#4c3d8f;border:1px solid #d9d4ee}
.stage-nav-btn:hover:not(:disabled){background:#ece9f6;color:#3a2e70}
.stage-nav-btn.active{background:#4c3d8f;color:#fff;border-color:#4c3d8f;box-shadow:0 3px 10px rgba(76,61,143,.25)}
.stage-nav-btn:disabled{background:#f6f5fb;color:#9a97ad}
.progress-bar-bg{background:#ece9f6}
.progress-bar-fill{background:linear-gradient(to left,#4c3d8f,#70b8ff)}
.progress-label{color:#4c3d8f}
.hero-overlay{background:linear-gradient(to top,rgba(42,33,85,.96),rgba(76,61,143,.55))}
.hero-banner{position:relative}
.hero-banner::after{content:"";position:absolute;left:28px;top:26px;width:64px;height:26px;background:#ff7186;transform:skewX(-28deg);opacity:.95}
.hero-banner::before{content:"";position:absolute;left:58px;top:56px;width:64px;height:26px;background:#70b8ff;transform:skewX(-28deg);opacity:.75;z-index:2}
.hero-badge{background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.35)}
.char-avatar{display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;background:#4c3d8f;font-size:1.05rem;transform:skewX(-10deg);border-radius:6px}
.char-avatar span{transform:skewX(10deg)}
.char-card:nth-child(2) .char-avatar{background:#40a1da}.char-card:nth-child(3) .char-avatar{background:#46ae53}
.char-card:nth-child(4) .char-avatar{background:#f5a053}.char-card:nth-child(5) .char-avatar{background:#ff7186}
.conditional-icon,.modal-icon{display:none}
.btn-primary{background:#4c3d8f;border-color:#4c3d8f}
.btn-primary:hover{background:#3a2e70}
.content-card{border-top:4px solid #4c3d8f}
.brand-footer{max-width:inherit;margin:2rem auto 1.5rem;padding:1rem 2rem;display:flex;justify-content:space-between;align-items:center;gap:1rem;color:var(--color-text-muted);font-size:.82rem;border-top:1px solid var(--color-border)}
.brand-footer img{height:30px}
@media (max-width:900px){.brand-logos img{height:30px}.brand-logos{border-left:0;margin-left:0;padding-left:0}}
@media print{.brand-footer{display:none}}
'''
open(f'{D}/styles.css', 'w', encoding='utf-8').write(css)

html = open(f'{D}/index.html', encoding='utf-8').read()
html = recolor(html)
html = html.replace('<meta content="#0e1b34" name="theme-color"/>', '<meta content="#4c3d8f" name="theme-color"/>')
html = html.replace('<div class="header-title-wrap">',
    '<div class="header-title-wrap">\n<div class="brand-logos"><img src="images/etec-logo.png" alt="هيئة تقويم التعليم والتدريب"/><span class="sep"></span><img src="images/academy-logo.png" alt="الأكاديمية الوطنية للتقويم والقياس والاعتماد"/></div>', 1)
# avatars -> initials from the following char-name
def avatar(m):
    name = m.group(2).replace('د. ', '').replace('أ. ', '').strip()
    return f'<div class="char-avatar"><span>{name[0]}</span></div>{m.group(1)}{m.group(2)}'
html = re.sub(r'<div class="char-avatar">[^<]*</div>(\s*<div class="char-info">\s*<h4 class="char-name">)([^<]+)', avatar, html)
# strip decorative emoji (keep ✓ and arrows)
html = re.sub(r'[\U0001F300-\U0001FAFF☀-⛿❓⭐️‍]+\s?', '', html)
html = html.replace('</main>', '</main>\n<footer class="brand-footer"><span>الأكاديمية الوطنية للتقويم والقياس والاعتماد — هيئة تقويم التعليم والتدريب</span><img src="images/academy-logo.png" alt=""/></footer>', 1)
open(f'{D}/index.html', 'w', encoding='utf-8').write(html)

js = open(f'{D}/app.js', encoding='utf-8').read()
open(f'{D}/app.js', 'w', encoding='utf-8').write(recolor(js))
print('ok')
