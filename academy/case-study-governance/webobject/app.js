/**
 * حالة دراسية: حين تتكلم الوثائق بصوتين
 * الإصدار التطويري - حفظ تقدم محلي، تحقّق من المدخلات، إظهار الحلول بعد التسليم فقط.
 * أسئلة التحليل الكتابية لا تُمنح درجة تلقائية لأنها تتطلب حكما بشريا وروبرك.
 */
(() => {
  'use strict';
  const STORAGE_KEY = 'ofuq-governance-case-v2-answers';
  const TOTAL_STEPS = 8;
  const $ = (sel, node = document) => node.querySelector(sel);
  const $$ = (sel, node = document) => [...node.querySelectorAll(sel)];
  const initialState = () => ({ currentStep:1, unlockedStep:1, submitted:false, evidenceReviewed:[], selectedVerdict:'', values:{} });
  let state = initialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        state = { ...initialState(), ...data, values: data.values && typeof data.values === 'object' ? data.values : {}, evidenceReviewed: Array.isArray(data.evidenceReviewed) ? data.evidenceReviewed : [] };
      }
    }
  } catch (err) { console.warn('Local save unavailable', err); }
  state.unlockedStep = Math.max(1, Math.min(TOTAL_STEPS, Number(state.unlockedStep) || 1));
  state.currentStep = Math.max(1, Math.min(state.unlockedStep, Number(state.currentStep) || 1));
  if (!state.submitted && state.currentStep === 8) state.currentStep = 7;
  const saveIndicator = $('#save-status');
  const progress = $('#progress-bar-fill');
  const progressLabel = $('#progress-label');
  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if(saveIndicator)saveIndicator.textContent='✓ تم حفظ تقدمك وإجاباتك محليا على هذا المتصفح.';
    } catch (_) { if(saveIndicator)saveIndicator.textContent='تنبيه: المتصفح لا يسمح بالحفظ المحلي؛ احفظ مخرجاتك قبل الخروج.'; }
  }
  function get(id) { const el=document.getElementById(id); return el ? (el.value || '').trim() : ''; }
  function fieldText(selector) { const el=$(selector); return el ? (el.value || '').trim() : ''; }
  function write(el, txt) { if(el)el.textContent=txt || 'لم تُقدّم إجابة.'; }
  function status(message, selector='#validation-summary') {
    const alert=$(selector);
    if(alert) { alert.hidden=false; alert.textContent=message; alert.scrollIntoView({behavior:'smooth', block:'center'}); }
    else window.alert(message);
  }
  function scrollStart() { window.scrollTo({top:0, behavior:'instant'}); }
  function goto(step) {
    step = Number(step);
    if (!Number.isInteger(step) || step < 1 || step > TOTAL_STEPS) return false;
    if (step > state.unlockedStep || (step === 8 && !state.submitted)) {
      status('أكمل متطلبات المرحلة الحالية قبل الانتقال إلى هذه الشاشة.', '#save-status');
      return false;
    }
    $$('.screen-view').forEach(el=>el.classList.toggle('active', el.id === `screen-${step}`));
    state.currentStep = step;
    $$('.stage-nav-btn').forEach(el=>{
      const n=Number(el.dataset.step);
      el.classList.toggle('active', n===step);
      el.disabled=n>state.unlockedStep || (n===8 && !state.submitted);
      el.setAttribute('aria-current',n===step ? 'step' : 'false');
    });
    const percent=Math.round(100 * step/TOTAL_STEPS);
    if(progress)progress.style.width=`${percent}%`;
    if(progressLabel)progressLabel.textContent=`${percent}%`;
    persist(); scrollStart(); return true;
  }
  function unlockNext(step) {state.unlockedStep=Math.max(state.unlockedStep,step);return goto(step);}
  function errorsMissing(inputs,min=12) {
    return inputs.filter(el=>(el.value||'').trim().length < min);
  }
  function requireInputs(inputs, label, min=12) {
    const missing=errorsMissing(inputs,min);
    if(missing.length) {
      status(`لا يمكن الانتقال بعد: أكمل ${label} (${missing.length} حقل/حقول ناقصة). الحد الأدنى ${min} أحرف لكل إجابة.`, '#save-status');
      missing[0].focus(); return false;
    }
    return true;
  }
  function bind(id,handler) { const b=document.getElementById(id); if(b)b.addEventListener('click', handler); }
  // Repeatable data collection. Values are never injected as HTML.
  $$('.custom-textarea, .custom-input, .sort-select').forEach(el=>{
    const key=el.id || el.dataset.field || (el.matches('.sort-select') ? `sort-${el.dataset.doc}` : '');
    if (!key || el.readOnly) return;
    if(Object.prototype.hasOwnProperty.call(state.values,key))el.value=state.values[key];
    el.addEventListener('input',()=>{state.values[key]=el.value;persist();});
    el.addEventListener('change',()=>{state.values[key]=el.value;persist();});
  });
  // All section tabs are review/navigation only; never bypass the learning gates.
  $$('.stage-nav-btn').forEach(el=>el.addEventListener('click',()=>goto(Number(el.dataset.step))));
  bind('btn-to-interviews',()=>unlockNext(2));
  bind('btn-back-to-screen1',()=>goto(1));
  bind('btn-to-evidence',()=>unlockNext(3));
  bind('btn-back-to-interviews',()=>goto(2));
  bind('btn-back-to-evidence',()=>goto(3));
  bind('btn-back-to-conflict',()=>goto(4));
  bind('btn-back-to-whys',()=>goto(5));
  bind('btn-back-to-notes',()=>goto(6));
  // Interviews: reveal one statement only after learner selection; support keyboard access.
  $$('.char-card').forEach((card, i)=>{
    card.tabIndex=0;
    card.setAttribute('role','button');
    card.setAttribute('aria-expanded','false');
    const quote=$('.char-quote',card);
    if(quote){quote.id=`character-quote-${i+1}`;card.setAttribute('aria-controls',quote.id);}
    const show=()=>{
      $$('.char-card').forEach(c=>{
        c.classList.remove('active');
        c.setAttribute('aria-expanded','false');
      });
      card.classList.add('active');
      card.setAttribute('aria-expanded','true');
      const tip=$('#interview-tip');
      if(tip)tip.textContent=`تم عرض إفادة ${$('.char-name',card)?.textContent.trim() || 'الشخصية المختارة'}. اختر شخصية أخرى لقراءتها.`;
    };
    card.addEventListener('click',show);
    card.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();show();}});
  });
  // Evidence accordion; only reading each appendix updates count.
  const reviewed = new Set(state.evidenceReviewed.map(Number));
  function syncEvidence() {
    const count=reviewed.size;
    write($('#evidence-counter'),`${count} من 6`);
    $$('.accordion-item').forEach(item=>item.classList.toggle('read',reviewed.has(Number(item.dataset.evidence))));
    const btn=$('#btn-to-task-conflict');
    if(btn) btn.disabled=count<6;
  }
  $$('.accordion-item').forEach(item=>{
    const head=$('.accordion-header',item);
    const body=$('.accordion-body',item);
    if(!head || !body)return;
    head.addEventListener('click',()=>{
      const open=item.classList.contains('active');
      $$('.accordion-item').forEach(other=>{
        other.classList.remove('active');
        const inner=$('.accordion-body',other);if(inner)inner.style.maxHeight=null;
      });
      if(!open) {
        item.classList.add('active'); body.style.maxHeight=body.scrollHeight+'px';
        reviewed.add(Number(item.dataset.evidence));
        state.evidenceReviewed=[...reviewed];persist();syncEvidence();
      }
    });
  });
  syncEvidence();
  bind('btn-to-task-conflict',()=>{
    if(reviewed.size<6) return status('افتح الملاحق الستة أولا.', '#save-status');
    unlockNext(4);
  });
  // 3 distinct contradiction cards with evidence references.
  const conflictRoot=$('#conflict-entries');
  if(conflictRoot) {
    for(let i=1;i<=3;i++) {
      const card=document.createElement('article'); card.className='learner-card conflict-card';
      card.innerHTML=`<div class="learner-card-heading"><span class="mini-counter">${i}</span><strong>التضارب ${i}: الادعاء / الدليل الناقض / رقم الملحق</strong></div><div class="conflict-grid"><label>الادعاء المؤسسي<textarea id="conflict-${i}-claim" class="custom-textarea learner-input" rows="2" placeholder="اشرح الادعاء في 10 كلمات على الأقل..." aria-describedby="count-conflict-${i}-claim"></textarea><span id="count-conflict-${i}-claim" class="field-word-counter" aria-live="polite">0 من 10 كلمات</span></label><label>الدليل الناقض<textarea id="conflict-${i}-proof" class="custom-textarea learner-input" rows="2" placeholder="اشرح الدليل الناقض في 10 كلمات على الأقل..." aria-describedby="count-conflict-${i}-proof"></textarea><span id="count-conflict-${i}-proof" class="field-word-counter" aria-live="polite">0 من 10 كلمات</span></label><label>رقم الملحق<input id="conflict-${i}-appendix" class="custom-input learner-input" inputmode="numeric" maxlength="1" pattern="[1-6]" placeholder="مثال: 4" aria-describedby="help-conflict-${i}-appendix"><span id="help-conflict-${i}-appendix" class="field-word-counter">أدخل رقما من 1 إلى 6</span></label></div>`;
      conflictRoot.appendChild(card);
    }
    $$('.learner-input',conflictRoot).forEach(el=>{
      if(state.values[el.id])el.value=state.values[el.id];
      el.addEventListener('input',()=>{state.values[el.id]=el.value;persist();});
    });
  }
  // Verdict selection; not the score, just user's opinion.
  $$('.checklist-card').forEach(card=>{
    if(card.dataset.verdict===state.selectedVerdict)card.classList.add('selected');
    card.addEventListener('click',()=>{
      $$('.checklist-card').forEach(c=>c.classList.remove('selected'));
      card.classList.add('selected');state.selectedVerdict=card.dataset.verdict;
      const area=$('#cond-justification-area');if(area)area.style.display='block';
      write($('#cond-verdict-title'), 'موقفك المختار: '+($('.card-content h4',card)?.textContent||''));
      persist();
    });
  });
  if(state.selectedVerdict) {
    const area=$('#cond-justification-area');if(area)area.style.display='block';
  }
  // Word-based completion rule: at least 10 meaningful whitespace-separated words per answer.
  const MIN_WORDS=10;
  const words=s=>(s||'').trim().split(/\s+/u).filter(Boolean).length;
  const appendixOK=s=>/^[1-6]$/.test((s||'').trim());
  const reason=$('#txt-conflict-reasoning');
  const conflictBtn=$('#btn-to-task-whys');
  function syncConflictGate(){
    for(let i=1;i<=3;i++){
      for(const suffix of ['claim','proof']){
        const el=document.getElementById(`conflict-${i}-${suffix}`);
        const count=document.getElementById(`count-conflict-${i}-${suffix}`);
        const n=words(el?.value);
        if(count){count.textContent=`${n} من ${MIN_WORDS} كلمات`;count.classList.toggle('complete',n>=MIN_WORDS);}
      }
    }
    const n=words(reason?.value);
    const reasonCount=$('#word-count-conflict');
    if(reasonCount)reasonCount.textContent=n;
    $('#reason-minimum-note')?.classList.toggle('complete',n>=MIN_WORDS);
    const complete=$$('.sort-select').every(el=>!!el.value)
      && [1,2,3].every(i=>words(get(`conflict-${i}-claim`))>=MIN_WORDS
        && words(get(`conflict-${i}-proof`))>=MIN_WORDS
        && appendixOK(get(`conflict-${i}-appendix`)))
      && !!state.selectedVerdict && n>=MIN_WORDS;
    if(conflictBtn){
      conflictBtn.disabled=!complete;
      conflictBtn.setAttribute('aria-disabled',String(!complete));
      conflictBtn.title=complete?'الانتقال إلى تحليل السبب الجذري':'أكمل فرز الملاحق والتضاربات الثلاثة والاختيار والتبرير (10 كلمات على الأقل لكل إجابة)';
    }
  }
  $$('#screen-4 textarea, #screen-4 input, .sort-select').forEach(el=>{
    el.addEventListener('input',syncConflictGate);
    el.addEventListener('change',syncConflictGate);
  });
  $$('.checklist-card').forEach(c=>c.addEventListener('click',syncConflictGate));
  syncConflictGate(); // Includes restored local answers.
  bind('btn-to-task-whys',()=>{
    syncConflictGate();
    if(conflictBtn?.disabled)return;
    unlockNext(5);
  });
  bind('btn-to-task-notes',()=>{
    if(!requireInputs($$('#screen-5 .learner-input'),'الأسباب الخمسة في سلسلة لماذا',22))return;
    unlockNext(6);
  });
  bind('btn-to-task-actionplan',()=>{
    if(!requireInputs($$('#screen-6 input[id]'),'المحكات والأدلة والأثر والتوصيات للملاحظتين',12))return;
    unlockNext(7);
  });
  // Submit validates all essential fields, including the final roleplay.
  const modal=$('#submit-modal');
  function validateFinal() {
    if(reviewed.size<6)return 'لم تتم مراجعة جميع الملاحق الستة.';
    if($$('.sort-select').some(x=>!x.value))return 'لم يتم فرز جميع الملاحق.';
    if(!state.selectedVerdict)return 'لم يتم تحديد الحكم المهني.';
    if([1,2,3].some(i=>words(get(`conflict-${i}-claim`))<MIN_WORDS || words(get(`conflict-${i}-proof`))<MIN_WORDS || !appendixOK(get(`conflict-${i}-appendix`))))return 'أكمل التضاربات الثلاثة: 10 كلمات على الأقل لكل ادعاء ودليل، ورقم ملحق صحيح من 1 إلى 6.';
    if(words(get('txt-conflict-reasoning'))<MIN_WORDS)return 'أضف تبريرا مهنيا من 10 كلمات على الأقل للحكم.';
    if(errorsMissing($$('#screen-5 .learner-input'),22).length)return 'أكمل الأسباب الخمسة.';
    if(errorsMissing($$('#screen-6 input[id]'),12).length)return 'أكمل الملاحظتين المؤسسية والبرامجية.';
    for(let i=1;i<=4;i++) {
      if(fieldText(`[data-field="plan-${i}-action"]`).length<12 ||
        ['owner','date','kpi','target'].some(k=>fieldText(`[data-field="plan-${i}-${k}"]`).length<3)) return `أكمل بطاقة خطة التحسين رقم ${i}، بما فيها الإجراء والمسؤول والموعد والمؤشر والمستهدف.`;
    }
    for(let i=1;i<=6;i++) if(get(`discussion-${i}`).length<12)return `أكمل سؤال النقاش رقم ${i}.`;
    if(get('roleplay-reply').length<35)return 'اكتب ردا مهنيا متكاملا على اعتراض د. فيصل.';
    return '';
  }
  bind('btn-submit-simulation',()=>{
    const err=validateFinal();
    if(err){status(err);return;}
    if(modal)modal.classList.add('active');
  });
  bind('btn-modal-cancel',()=>modal?.classList.remove('active'));
  bind('btn-modal-confirm',()=>{
    const err=validateFinal();if(err){modal?.classList.remove('active');status(err);return;}
    modal?.classList.remove('active');
    state.submitted=true;state.unlockedStep=8;
    populateComparison();unlockNext(8);
  });
  function populateComparison() {
    const verdictCard=$(`.checklist-card[data-verdict="${state.selectedVerdict}"]`);
    write($('#disp-user-verdict'),$('.card-content h4',verdictCard)?.textContent||'لم تحدد موقفا.');
    let evidence=`تبرير الحكم: ${get('txt-conflict-reasoning')}\n`;
    for(let i=1;i<=3;i++) evidence+=`\nالتضارب ${i}: ${get(`conflict-${i}-claim`)}\nالدليل: ${get(`conflict-${i}-proof`)} — الملحق ${get(`conflict-${i}-appendix`)}\n`;
    write($('#disp-user-evidence'),evidence);
    write($('#disp-user-recs'),`مؤسسية: ${get('input-inst-rec')}\nبرامجية: ${get('input-prog-rec')}`);
    write($('#disp-user-whys'),[1,2,3,4,5].map(i=>`لماذا ${i}: ${get(`why-${i}`)}`).join('\n\n'));
    write($('#disp-user-plan'),[1,2,3,4].map(i=>`إجراء ${i}: ${fieldText(`[data-field="plan-${i}-action"]`)}\nالمسؤول: ${fieldText(`[data-field="plan-${i}-owner"]`)} | الموعد: ${fieldText(`[data-field="plan-${i}-date"]`)}\nالمؤشر: ${fieldText(`[data-field="plan-${i}-kpi"]`)} | المستهدف: ${fieldText(`[data-field="plan-${i}-target"]`)}`).join('\n\n'));
    write($('#disp-user-notes'),`الملاحظة المؤسسية\nالمحكات: ${get('input-inst-criterion')}\nالدليل: ${get('input-inst-evidence')}\nالأثر: ${get('input-inst-impact')}\nالتوصية: ${get('input-inst-rec')}\n\nالملاحظة البرامجية\nالمحك: ${get('input-prog-criterion')}\nالدليل: ${get('input-prog-evidence')}\nالأثر: ${get('input-prog-impact')}\nالتوصية: ${get('input-prog-rec')}`);
    write($('#disp-user-discussions'),[1,2,3,4,5,6].map(i=>`السؤال ${i}: ${get(`discussion-${i}`)}`).join('\n\n'));
    write($('#disp-user-roleplay'),get('roleplay-reply'));
  }
  bind('btn-print-case-report',()=>window.print());
  bind('btn-restart-sim',()=>{
    if(!window.confirm('إعادة البدء ستمسح كل الإجابات والتقدم المحفوظ محليا. هل توافق؟'))return;
    state=initialState(); reviewed.clear();
    try{localStorage.removeItem(STORAGE_KEY);}catch(_){}
    $$('.custom-textarea, .custom-input, .sort-select').forEach(el=>{if(!el.readOnly)el.value='';});
    $$('.checklist-card').forEach(c=>c.classList.remove('selected'));
    const area=$('#cond-justification-area');if(area)area.style.display='none';
    const alert=$('#validation-summary');if(alert)alert.hidden=true;
    $$('.accordion-item').forEach(item=>{
      item.classList.remove('active','read');const b=$('.accordion-body',item);if(b)b.style.maxHeight=null;
    });
    const tip=$('#interview-tip');if(tip)tip.textContent='اختر شخصية من البطاقات الخمس لقراءة إفادتها. يمكنك التنقل بين الشخصيات.';
    $$('.char-card').forEach(c=>{c.classList.remove('active');c.setAttribute('aria-expanded','false');});
    syncConflictGate();syncEvidence();goto(1);
  });
  // Expose a safe completion flag for OPTIONAL Storyline tracking integration. No automatic LMS claims.
  window.GovernanceCase = Object.freeze({ get completed(){return state.submitted;}, get currentStep(){return state.currentStep;}, reset:()=>$('#btn-restart-sim')?.click() });
  if(state.submitted)populateComparison();
  goto(state.currentStep);
})();
