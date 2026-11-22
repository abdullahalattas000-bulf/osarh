"""Post-build UX fixes for stage 4 counters. Run after apply.py (idempotent)."""
W='webobject/'
j=open(W+'app.js',encoding='utf-8').read()
old="""        if(count){count.textContent=`${n} من ${MIN_WORDS} كلمات`;count.classList.toggle('complete',n>=MIN_WORDS);}
      }
    }"""
new="""        if(count){count.textContent= n>=MIN_WORDS ? `✓ ${n} كلمات — مكتمل` : `${n} من ${MIN_WORDS} كلمات (الحد الأدنى ${MIN_WORDS})`;count.classList.toggle('complete',n>=MIN_WORDS);}
      }
      const ap=document.getElementById(`conflict-${i}-appendix`), help=document.getElementById(`help-conflict-${i}-appendix`);
      if(help){const v=(ap?.value||'').trim(); const ok=appendixOK(v);
        help.textContent= ok ? `✓ الملحق ${toLatin(v)}` : (v ? 'رقم غير صحيح: أدخل رقماً من 1 إلى 7' : 'أدخل رقماً من 1 إلى 7');
        help.classList.toggle('complete',ok); help.classList.toggle('invalid',!!v&&!ok);}
    }"""
if old in j: j=j.replace(old,new)
old2="    const box=$('#conflict-missing');\n    if(box){ box.hidden=false;"
new2="    $('#screen-4')?.classList.add('show-errors');\n    const box=$('#conflict-missing');\n    if(box){ box.hidden=false;"
if 'show-errors' not in j: j=j.replace(old2,new2)
open(W+'app.js','w',encoding='utf-8').write(j)
c=open(W+'styles.css',encoding='utf-8').read()
if '/* counters: neutral until attempt */' not in c:
    c+='''
/* counters: neutral until attempt */
.field-word-counter,#reason-minimum-note{color:#76738a!important}
.field-word-counter.complete,#reason-minimum-note.complete{color:#25622d!important}
.field-word-counter.invalid{color:#b0283f!important}
.show-errors .field-word-counter:not(.complete),.show-errors #reason-minimum-note:not(.complete){color:#b0283f!important}
'''
open(W+'styles.css','w',encoding='utf-8').write(c)
print('ok', 'show-errors' in j, 'الملحق ${toLatin(v)}' in j)
