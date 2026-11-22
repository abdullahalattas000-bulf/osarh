import re
src=open('methodology.html',encoding='utf-8').read()
body=open('methodology-v2.body.html',encoding='utf-8').read()
head=src[:src.index('<body>')+len('<body>')]
head=head.replace('<title>منهجية تنفيذ المخرجات التدريبية</title>','<title>منهجية تنفيذ الأعمال المساندة</title>')
bgs=re.findall(r'<div class="bg"[^>]*><svg viewBox="0 0 210 297">.*?</svg></div>',src,re.S)
cover_bg,A,B=bgs[0],bgs[1],bgs[2]
pattern=re.search(r'<svg class="pat".*?</svg>',src,re.S).group(0)
logos='<div class="logos"><img class="osa" src="assets/osarh_logo.png"><span class="sep"></span><img src="assets/academy_logo.png"></div>'
css='''<style>
.para{text-align:justify;margin-bottom:2.2mm;font-size:9.3pt}
.dom{display:grid;grid-template-columns:repeat(4,1fr);gap:2.2mm}
.dom div{background:#fff;border:1px solid var(--line);border-radius:4px;padding:2.2mm 2.6mm;font-size:8.3pt;font-weight:500;color:var(--ink);display:flex;gap:2mm;align-items:center;line-height:1.35}
.dom b{flex:none;width:6mm;height:6mm;display:grid;place-items:center;background:var(--p);color:#fff;border-radius:3px;font-size:8pt;transform:skewX(-10deg)}
.note2{font-size:8.5pt;color:var(--muted);margin-top:2.5mm}
.org{display:flex;flex-direction:column;align-items:center;gap:4mm}
.org .pm{background:var(--p);color:#fff;font-weight:700;padding:2.5mm 10mm;border-radius:5px;text-align:center;font-size:10.5pt;position:relative}
.org .pm small{display:block;font-weight:400;font-size:7.8pt;color:#d9d3f3}
.org .pm:after{content:"";position:absolute;bottom:-4mm;left:50%;width:1px;height:4mm;background:var(--line)}
.tracks{display:grid;grid-template-columns:repeat(3,1fr);gap:3.5mm;width:100%;border-top:1px solid var(--line);padding-top:4mm}
.trk{background:#fff;border:1px solid var(--line);border-top:3px solid var(--c);border-radius:0 0 5px 5px;padding:3mm 3.5mm}
.trk h5{font-size:9.6pt;color:var(--ink);margin-bottom:1.5mm;line-height:1.35}
.trk ul{padding-right:4mm;font-size:8.4pt;color:var(--txt)}
.trk li{margin-bottom:.6mm}
.life{display:grid;grid-template-columns:repeat(5,1fr);gap:2.5mm;margin-top:1mm}
.ph{background:#fff;border:1px solid var(--line);border-radius:5px;padding:3mm;position:relative;display:flex;flex-direction:column}
.ph:before{content:"";position:absolute;top:0;right:0;left:0;height:3px;background:var(--c);border-radius:5px 5px 0 0}
.ph em{font-style:normal;width:7mm;height:7mm;display:grid;place-items:center;background:var(--c);color:#fff;font-weight:700;border-radius:50%;font-size:9pt;margin-bottom:1.5mm}
.ph h5{font-size:9.6pt;color:var(--ink);margin-bottom:1.2mm;line-height:1.3}
.ph p{font-size:8pt;line-height:1.55;color:var(--txt);flex:1}
.ph .out{display:block;margin-top:2mm;font-size:7.6pt;font-weight:600;color:var(--p);background:var(--pll);border-radius:3px;padding:1.2mm 1.8mm;line-height:1.4}
.spec3{display:grid;grid-template-columns:1.1fr .9fr 1.2fr;border-top:1px dashed var(--line);margin:0 4mm;padding:2.4mm 0 3mm;gap:3mm;font-size:7.9pt;line-height:1.55;color:var(--txt)}
.spec3 b{display:block;color:var(--p);font-size:8pt;margin-bottom:.4mm}
.dv .step p{font-size:8.2pt}
.rv{display:grid;grid-template-columns:repeat(4,1fr);gap:2.2mm}
.rv div{background:#fff;border:1px solid var(--line);border-right:3px solid var(--p);border-radius:4px;padding:2.2mm 2.8mm}
.rv div:nth-child(even){border-right-color:var(--pink)}
.rv b{display:block;font-size:8.6pt;color:var(--ink);line-height:1.35}
.rv span{font-size:7.6pt;color:var(--muted)}
.prep2{display:flex;align-items:flex-end;gap:7mm}
.prep2 span{display:block;font-size:8pt;color:var(--muted);margin-bottom:2.5mm}
.prep2 .vsep{display:block;width:1px;height:14mm;background:var(--line)}
.gantt th{font-size:6.9pt;line-height:1.3;height:9mm}
table.risk td:first-child{width:44mm}
</style>'''
head=head.replace('</head>',css+'\n</head>')
ftr='<div class="ftr"><span>منهجية تنفيذ الأعمال التدريبية المساندة</span><span class="pg"><b><span>{n}</span></b></span></div>'
body=body.replace('<!--BG_A-->',A).replace('<!--BG_B-->',B).replace('<!--BG_COVER-->',cover_bg).replace('<!--PATTERN-->',pattern).replace('<!--LOGOS-->',logos)
for n in range(2,9): body=body.replace(f'<!--FTR-{n}-->',ftr.format(n=n))
script='''<script>
const gb=document.getElementById('gb');
for(let i=0;i<7;i++){let h=`<tr><td class="lb">الدفعة ${['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة'][i]}</td><td class="cnt">${i<6?19:18} عنصراً</td>`;
 for(let c=0;c<8;c++) h+= c===i?'<td class="bar"><div class="seg"><span style="background:var(--orange)"></span><span style="background:var(--indigo);flex:1.6"></span><span style="background:var(--green)"></span></div></td>':'<td></td>';
 gb.insertAdjacentHTML('beforeend',h+'</tr>');}
let f='<tr><td class="lb">التسليم النهائي</td><td class="cnt">132</td>';for(let c=0;c<7;c++)f+='<td></td>';
f+='<td class="bar"><div class="fin">اعتماد نهائي</div></td></tr>';gb.insertAdjacentHTML('beforeend',f);
</script>'''
open('methodology-v2.html','w',encoding='utf-8').write(head+'\n'+body+'\n'+script+'\n</body>\n</html>\n')
print(len(bgs))
