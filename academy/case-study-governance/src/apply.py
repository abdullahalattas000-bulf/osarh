"""Build step: splices src/screens-1-4.html into the restyled web object and patches
screens 5-8 + app.js. Run from academy/case-study-governance after restyle.py."""
import re
W = 'webobject/'
DOCS = 7
s = open(W + 'index.html', encoding='utf-8').read()
new = open('src/screens-1-4.html', encoding='utf-8').read()
sort = ''.join(
    f'<div class="sort-item"><span class="sort-label">الملحق {i}:</span><select class="sort-select" data-doc="{i}"><option value="">اختر التصنيف</option><option value="support">يدعم السرد المؤسسي</option><option value="refute">ينقض السرد المؤسسي</option><option value="neutral">محايد / غير كافٍ وحده</option></select><select class="sort-select strength" id="strength-{i}" data-doc="{i}" aria-label="قوة الدليل في الملحق {i}"><option value="">قوة الدليل</option><option value="direct-doc">مباشر موثّق</option><option value="indirect-doc">غير مباشر موثّق</option><option value="direct-oral">مباشر شفهي</option><option value="indirect-oral">غير مباشر شفهي</option></select><div class="sort-feedback" id="sort-fb-{i}" hidden></div></div>\n'
    for i in range(1, DOCS + 1))
new = new.replace('<!--SORT-->', sort)
a = s.index('<section class="screen-view" id="screen-1">')
b = s.rfind('<!--', a, s.index('<section class="screen-view" id="screen-5">'))
s = s[:a] + new + '\n' + s[b:]

missing = []
def rep(o, n):
    global s
    if o not in s: missing.append(o[:70]); return
    s = s.replace(o, n)
def sub(pat, n):
    global s
    s2, k = re.subn(pat, n, s, count=1, flags=re.S)
    if not k: missing.append('RE:' + pat[:60])
    s = s2

# screen 5 (whys) – neutral wording
rep('لماذا لم يكتشف القسم هذا التباين الكبير طوال الفصل الدراسي؟', 'لماذا لم يُكتشف هذا التباين على مستوى القسم؟')
rep('لماذا استمر عمل لجان الكلية والأقسام بهذا التراخي لسنوات دون تصحيح؟', 'لماذا استمر ذلك سنوات دون تصحيح؟')
rep('لماذا لم تتدخل الإدارة العليا ووكالة التطوير والجودة لمعالجة ذلك؟', 'لماذا لم تتدخل الإدارة العليا لمعالجة ذلك؟')
rep('تتبّع المشكلة خطوة بخطوة من العرَض داخل قاعة الدرس في عال 321 وصولاً إلى الخلل الجذري في الإدارة العليا.',
    'تتبّع الملاحظة من العرَض البرامجي في عال 321 حتى المحك المؤسسي، مستنداً إلى دليل في كل خطوة.')
rep('المراجع المتميز لا يتوقف عند السطح. رتّب أو أجب عن تساؤلات السلسلة السببية للوصول إلى المحكات المؤسسية المؤثرة:',
    'أجب عن كل سؤال بسبب مدعوم بدليل محدد (رقم الملحق أو المقابلة) وصولاً إلى المحكات المؤسسية المؤثرة:')
# screen 6 (notes) – source asks for a proposed rating out of 5
rep('المحك النظامي المنتهك:', 'المحك ذو العلاقة:')
rep('الأثر المترتب على الجامعة:', 'الأثر:')
rep('الأثر التعليمي على الخريجات:', 'الأثر على الطلبة والمؤهل:')
rep('صياغة ملاحظة مكتملة الأركان الأربعة: (1. المحك، 2. الدليل، 3. الأثر، 4. التوصية).',
    'صياغة ملاحظة مكتملة الأركان الأربعة: (1. المحك، 2. الدليل، 3. الأثر، 4. التوصية)، مع اقتراح تقييم من 5 لكل محك في خانة التوصية.')
# screen 7 (discussion) – appendix numbers
rep('1. الدرجات متقاربة في الموقعين (الملحق 3). لماذا لا يكفي هذا دليلا على الاتساق؟', '1. الدرجات متقاربة في الموقعين (الملحق 4). لماذا لا يكفي هذا دليلاً على الاتساق؟')
rep('2. تقول الدراسة الذاتية إن 100% من التوصيفات محدثة. ما الفرق بين وجود الوثيقة وتطبيقها؟', '2. تقول الدراسة الذاتية إن 100% من التوصيفات محدّثة (الملحق 1). ما الفرق بين وجود الوثيقة وتطبيقها؟')
rep('5. هل السبب نقص المعامل في مقر الطالبات أم غياب الحوكمة التي كانت ستكشفه؟ برر إجابتك.', '5. هل سبب التباين نقص المعامل في مقر الطالبات (الملحق 3)، أم غياب الحوكمة التي كانت ستكشف نقص المعامل؟ برّر إجابتك.')
# final simulation – written institutional response (reviewer comment 2)
sub(r'<h3 class="task-title">المحاكاة الختامية: الرد المهني على اعتراض د\. فيصل</h3><blockquote>.*?</blockquote><label class="input-label" for="roleplay-reply">.*?</label><textarea class="custom-textarea learner-input" id="roleplay-reply" placeholder="[^"]*"',
    '<h3 class="task-title">المحاكاة الختامية: الرد على ملاحظة الجامعة على مسودة التقرير</h3><p class="task-desc">بعد إرسال مسودة التقرير للتحقق من دقة الوقائع، وردت من وكالة الجامعة للتطوير والجودة الملاحظة المكتوبة التالية على الملاحظة البرامجية:</p><blockquote>«ترى الجامعة أن اختلاف توزيع أوزان التقويم في مقرر عال 321 يندرج ضمن المرونة الممنوحة لعضو هيئة التدريس في تطبيق التوصيف، وأن تقارب متوسطات الدرجات ونسب النجاح بين المقرين يدل على تكافؤ مخرجات البرنامج، وعليه تطلب الجامعة إعادة النظر في الملاحظة.»</blockquote><label class="input-label" for="roleplay-reply">أنت عضو فريق المراجعة: اكتب رداً مكتوباً يوضح موقف الفريق، مستنداً إلى أدلة محددة بأرقام الملاحق، بلغة مهنية تحافظ على استقلالية الحكم دون صدام.</label><textarea class="custom-textarea learner-input" id="roleplay-reply" placeholder="وضّح الفرق بين تقارب الدرجات وتحقق نواتج التعلم، وبين الحرية الأكاديمية وتغيير أوزان معتمدة، واستشهد بالأدلة..."')
rep('اكتب ردا مهنيا متكاملا على اعتراض د. فيصل.', 'اكتب رداً مهنياً متكاملاً على ملاحظة الجامعة.')
rep('تأكيد اعتماد تقرير مراجعة جامعة الأفق', 'تأكيد تسليم مخرجات المراجعة')
# screen 8 (facilitator guide) – aligned with the source's دليل المدرب
sub(r'<strong>التباين في عال 321 هو عرَض.*?</em>\s*</p>',
    '<strong>التباين في عال 321 عرَض، والسبب غياب حلقة المتابعة والمساءلة من القسم حتى الإدارة العليا.</strong> المتدرب المتميز لا يقبل حجة «الدرجات متساوية» (الملحق 4) لأن ناتج التعلم 3.1 (العمل ضمن فريق) لم يُقَس أصلاً في مقر الطالبات (الملحقان 3 و4)، ويتتبع ذلك إلى لجنة خطط لا تراجع التقارير (الملحق 7) وإدارة عليا لا تبني على التقارير (الملحقان 5 و6).\n</p>')
rep('موقفك من حجة وكيل الجامعة (د. فيصل):', 'حكمك المبدئي:')
rep('الأدلة الناقضة التي استخرجتها:', 'التضاربات التي استخرجتها:')
rep('ردك على اعتراض د. فيصل', 'ردك على ملاحظة الجامعة')
sub(r'<strong>المحكات:</strong> 2-1-4.*?بمهلة محددة\.',
    '<strong>المحكات:</strong> 2-1-4 و2-4-2 و2-4-5 (المعيار المؤسسي الثاني).<br/>\n<strong>الدليل:</strong> لا تطبّق الجامعة أداة تقييم أداء المجالس واللجان رغم اعتمادها منذ 1443هـ، و6 لجان فقط من 23 أعدّت تقرير أداء (الملحق 5)؛ ولا تبني قراراتها على تقارير البرامج: تغذية راجعة مكتوبة لـ 5 من 48 تقريراً في 1446هـ بمتوسط 138 يوماً، وقرار واحد (الملحق 6)، بخلاف التقويم الذاتي 4 من 5.<br/>\n<strong>الأثر:</strong> تطبيق غير متسق للسياسات بين الوحدات، ومن شواهده تباين تنفيذ برنامج علوم الحاسب بين مقريه.<br/>\n<strong>التوصية:</strong> تفعيل تقييم سنوي للجان وربطه بتجديد تشكيلها، واعتماد مسار موثّق للرد على تقارير البرامج بمهلة محددة.')
sub(r'<strong>المحك:</strong> 2-2-7.*?<strong>2 من 5</strong>\.',
    '<strong>المحك:</strong> 2-2-7 (المعيار البرامجي الثاني: التعليم والتعلم).<br/>\n<strong>الدليل:</strong> يُطبّق توصيف عال 321 بأوزان تقويم مختلفة عن المعتمد في الموقعين (المشروع 50% و10% مقابل 40% معتمدة) دون قرار معتمد (الملحقان 2 و3)، ولا يُقاس ناتج التعلم 3.1 في مقر الطالبات، وتقييم بند العمل الجماعي 2.6 مقابل 4.3 (الملحق 4)؛ ولجنة الخطط من مقر واحد ولا تراجع التقارير (الملحق 7)، بخلاف التقويم الذاتي 4 من 5 (الملحق 1).<br/>\n<strong>الأثر:</strong> لا يمكن الجزم بتكافؤ مخرجات التعلم للمؤهل نفسه.<br/>\n<strong>التوصية:</strong> تمثيل الموقعين في لجنة الخطط، وإعداد تقرير مقرر موحّد يقارن الموقعين، ومراجعة جميع مقررات الخطة لا عال 321 وحده. التقييم المقترح: <strong>2 من 5</strong>.')
sub(r'✓ <strong>معالجة العرض:</strong>.*?وفحص تحقق المخرجات\.',
    '✓ <strong>معالجة العرَض:</strong> التوصية بتوحيد الأوزان في عال 321 فقط، فيبقى الخلل في بقية المقررات.<br/>\n✓ <strong>لوم الأفراد:</strong> نسبة المشكلة إلى أستاذ أو إلى مقر الطالبات، والملحق 7 يبيّن أن المقر مُستبعَد من القرار.<br/>\n✓ <strong>قبول المتوسطات:</strong> الاكتفاء بتقارب الدرجات (78.4 مقابل 79.1) بدل فحص تحقق النواتج.<br/>\n✓ <strong>الخلط مع الحرية الأكاديمية:</strong> الحرية تشمل أساليب التدريس، لا تغيير أوزان معتمدة أو إسقاط ناتج تعلم.<br/>\n✓ <strong>المبالغة في التعميم:</strong> الحكم بانهيار الحوكمة كلها، مع أن الهيكل واللوائح موجودة والخلل في التفعيل والمتابعة.')
sub(r'<ol class="benchmark-list"><li>اختلاف تطبيق التوصيف.*?</ol>',
    '<ol class="benchmark-list"><li>لماذا اختلف التقويم؟ لأن كل موقع طبّق التوصيف باجتهاده، مع قيد المعمل في مقر الطالبات (الملحقان 2 و3).</li><li>لماذا لم يُكتشف ذلك؟ لأن تقارير المقررات تُعدّ منفصلة ولا تُقارَن، والمؤشرات تُعرض مجمّعة (الملحقان 1 و4، مقابلة منسقة الجودة).</li><li>لماذا لا تُقارَن؟ لأن لجنة الخطط لا تضم ممثلات مقر الطالبات ولا تراجع التقارير (الملحق 7).</li><li>لماذا استمر ذلك سنوات؟ لأن أداء اللجان لا يُقيَّم (المحك 2-1-4، الملحق 5).</li><li>لماذا لم تتدخل الإدارة العليا؟ لأن التقارير تُجمع ولا تُحلَّل ولا تُبنى عليها قرارات (المحكان 2-4-2 و2-4-5، الملحق 6).</li></ol>')
sub(r'<div class="comp-section-title">خطة تحسين مرجعية — أمثلة للتقويم بعد التسليم</div><ol class="benchmark-list">.*?</ol>',
    '<div class="comp-section-title">خطة تحسين مرجعية</div><ol class="benchmark-list"><li>تطبيق أداة تقييم اللجان سنوياً — مؤسسي — وكالة التطوير والجودة — نسبة اللجان المقيّمة: 100% خلال عام.</li><li>مسار رد موثّق على تقارير البرامج — مؤسسي — وكالة التطوير والجودة — نسبة التقارير المردود عليها خلال 60 يوماً: 90%.</li><li>تمثيل المقرين في لجان الخطط والجودة — برامجي — عميد الكلية — حضور ممثلات مقر الطالبات: 80% من الاجتماعات.</li><li>تقرير مقرر موحّد بمقارنة الموقعين — برامجي — منسقة الجودة بالكلية — الفرق في تحقق كل ناتج بين الموقعين: أقل من 10 نقاط مئوية.</li></ol>')
rep('يكتشف أن م 3 غير مقاس ويرفض حجة تقارب الدرجات', 'يكتشف أن ناتج التعلم 3.1 غير مقاس ويرفض حجة تقارب الدرجات')
rep('سلسلة تصل إلى المحكات 2-1-4 و 2-4-2 و 2-4-5', 'سلسلة تصل إلى 2-1-4 و2-4-2 و2-4-5')
sub(r'(<td>تعالج عال 321 وحده</td>\s*</tr>)',
    r'\1\n<tr><td><strong>الرد على ملاحظة الجامعة</strong></td><td>يثبت بالدليل دون صدام</td><td>يثبت لكن بلغة دفاعية</td><td>يتراجع أمام الاعتراض</td></tr>')
open(W + 'index.html', 'w', encoding='utf-8').write(s)

j = open(W + 'app.js', encoding='utf-8').read()
FEEDBACK = r"""
  // Expert reading shown right after each learner choice (formative feedback; Academy guideline).
  const SORT_KEY = {1:'support',2:'neutral',3:'refute',4:'refute',5:'neutral',6:'refute',7:'refute'};
  const SORT_LABEL = {support:'يدعم السرد المؤسسي',refute:'ينقض السرد المؤسسي',neutral:'محايد / غير كافٍ وحده'};
  const SORT_WHY = {
    1:'هذا هو السرد المؤسسي نفسه (التقويم الذاتي 4 من 5). لاحظ أن مؤشراته مجمّعة للمقرين، فلا تكشف أي فرق بينهما؛ عامله كادعاء يحتاج إلى تحقق.',
    2:'التوصيف هو المرجع الذي يُقاس عليه التطبيق؛ يثبت ما يجب أن يكون، ولا يثبت وحده ما طُبّق فعلاً.',
    3:'أوزان التقويم المطبقة تختلف عن التوصيف في الموقعين دون قرار معتمد، وناتج التعلم 3.1 لم يُقَس في مقر الطالبات.',
    4:'تقارب المتوسطات (78.4 و79.1) لا يعني تكافؤ تحقق النواتج: بند العمل الجماعي 2.6 مقابل 4.3، وناتج 3.1 غير متوفر للطالبات.',
    5:'وثيقة ذاتية تقرر وجود الهيكل والأدوات، لكنها تقر بأن أداة تقييم اللجان لم تُطبق (6 لجان من 23)؛ تحتاج إلى مقابلتها بالسجلات.',
    6:'تغذية راجعة مكتوبة لـ 5 من 48 تقريراً في 1446هـ وقرار واحد؛ ما ينقض ما تقرره الدراسة الذاتية عن المحكين 2-4-2 و2-4-5.',
    7:'اللجنة مكلفة بمراجعة التقارير ومتابعة التكافؤ، لكنها من مقر واحد ومحاضرها تخلو من ذلك.'};
  const VERDICT_WHY = {
    superficial:'توحيد الأوزان يعالج العرَض في مقرر واحد، ولا يفسر لماذا لم يُكتشف التباين ولم يُعالج عبر لجنة الخطط والإدارة العليا (الملحقان 6 و7). راجع الأدلة وأعد النظر قبل التبرير.',
    correct:'حكم يتسق مع الأدلة: تعدد مصادر الدليل (الوثائق والبيانات والمقابلات) يشير إلى قصور في المتابعة والمساءلة، مع ضرورة التحقق من بقية المقررات قبل التعميم.',
    infrastructure:'قيد المعمل حقيقي (الملحق 3)، لكنه سبب مباشر لا جذري؛ السؤال الأهم: لماذا لم يتحول الإبلاغ عنه إلى قرار معتمد، ولماذا لم تكشفه المقارنة بين المقرين؟'};
  function showSortFeedback(sel){
    const n=Number(sel.dataset.doc), box=document.getElementById(`sort-fb-${n}`);
    if(!box) return;
    if(!sel.value){box.hidden=true;return;}
    const ok=sel.value===SORT_KEY[n];
    box.hidden=false; box.className='sort-feedback '+(ok?'is-match':'is-diff');
    box.textContent=(ok?'✓ يتفق مع قراءة الخبير. ':'قراءة الخبير: '+SORT_LABEL[SORT_KEY[n]]+'. ')+SORT_WHY[n];
  }
  function showVerdictFeedback(){
    const box=$('#verdict-feedback'); if(!box) return;
    if(!state.selectedVerdict){box.hidden=true;return;}
    box.hidden=false; box.className='verdict-feedback '+(state.selectedVerdict==='correct'?'is-match':'is-diff');
    box.textContent=VERDICT_WHY[state.selectedVerdict]||'';
  }
  $$('.sort-select:not(.strength)').forEach(sel=>{ sel.addEventListener('change',()=>showSortFeedback(sel)); showSortFeedback(sel); });
  $$('.checklist-card').forEach(c=>c.addEventListener('click',showVerdictFeedback));
  showVerdictFeedback();
"""
JR = [
    ("const STORAGE_KEY = 'ofuq-governance-case-v2-answers';",
     "const STORAGE_KEY = 'ofuq-governance-case-v3-answers';\n  const DOCS = 7;\n  const toLatin = v => String(v||'').replace(/[\\u0660-\\u0669]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/[\\u06F0-\\u06F9]/g,d=>String(d.charCodeAt(0)-0x06F0));"),
    ("write($('#evidence-counter'),`${count} من 6`);", "write($('#evidence-counter'),`${count} من ${DOCS}`);"),
    ("if(btn) btn.disabled=count<6;",
     "if(btn){ btn.disabled=count<DOCS; btn.textContent = count<DOCS ? `افحص الوثائق السبع لتفعيل مرحلة التحليل (${count} من ${DOCS})` : 'الانتقال إلى فرز الأدلة وكشف التضارب ➔'; btn.classList.toggle('btn-primary',count>=DOCS); btn.classList.toggle('btn-secondary',count<DOCS); }"),
    ("if(reviewed.size<6) return status('افتح الملاحق الستة أولا.', '#save-status');", "if(reviewed.size<DOCS) return status('افتح الوثائق السبع أولاً.', '#save-status');"),
    ('maxlength="1" pattern="[1-6]"', 'maxlength="1"'),
    ('أدخل رقما من 1 إلى 6', 'أدخل رقماً من 1 إلى 7'),
    ("const appendixOK=s=>/^[1-6]$/.test((s||'').trim());", "const appendixOK=s=>/^[1-7]$/.test(toLatin(s).trim());"),
    ("""    if(conflictBtn){
      conflictBtn.disabled=!complete;
      conflictBtn.setAttribute('aria-disabled',String(!complete));
      conflictBtn.title=complete?'الانتقال إلى تحليل السبب الجذري':'أكمل فرز الملاحق والتضاربات الثلاثة والاختيار والتبرير (10 كلمات على الأقل لكل إجابة)';
    }""", """    if(conflictBtn){
      conflictBtn.disabled=false;
      conflictBtn.classList.toggle('is-incomplete',!complete);
      conflictBtn.title=complete?'الانتقال إلى تحليل السبب الجذري':'اضغط لمعرفة المتطلبات المتبقية';
    }
    const box=$('#conflict-missing'); if(box && complete) box.hidden=true;
    return complete;"""),
    ("""  bind('btn-to-task-whys',()=>{
    syncConflictGate();
    if(conflictBtn?.disabled)return;
    unlockNext(5);
  });""", """  function conflictMissing(){
    const out=[];
    const unsorted=$$('.sort-select:not(.strength)').filter(el=>!el.value).map(el=>el.dataset.doc);
    if(unsorted.length) out.push(`صنّف الملاحق: ${unsorted.join('، ')}`);
    const unrated=$$('.sort-select.strength').filter(el=>!el.value).map(el=>el.dataset.doc);
    if(unrated.length) out.push(`قيّم قوة الدليل للملاحق: ${unrated.join('، ')}`);
    for(let i=1;i<=3;i++){
      const parts=[];
      if(words(get(`conflict-${i}-claim`))<MIN_WORDS) parts.push('الادعاء');
      if(words(get(`conflict-${i}-proof`))<MIN_WORDS) parts.push('الدليل الناقض');
      if(!appendixOK(get(`conflict-${i}-appendix`))) parts.push('رقم الملحق (1–7)');
      if(parts.length) out.push(`التضارب ${i}: أكمل ${parts.join(' و')}`);
    }
    if(!state.selectedVerdict) out.push('اختر حكمك في النشاط (3)');
    else if(words(reason?.value)<MIN_WORDS) out.push('اكتب تبرير الحكم (10 كلمات على الأقل)');
    return out;
  }
  bind('btn-to-task-whys',()=>{
    if(syncConflictGate()) { unlockNext(5); return; }
    const box=$('#conflict-missing');
    if(box){ box.hidden=false; box.textContent=''; const h=document.createElement('strong'); h.textContent='لإكمال هذه المرحلة تبقّى:'; box.appendChild(h); const ul=document.createElement('ul'); conflictMissing().forEach(t=>{const li=document.createElement('li'); li.textContent=t; ul.appendChild(li);}); box.appendChild(ul); box.scrollIntoView({behavior:'smooth',block:'center'}); }
  });""" + FEEDBACK),
    ("if(reviewed.size<6)return 'لم تتم مراجعة جميع الملاحق الستة.';", "if(reviewed.size<DOCS)return 'لم تتم مراجعة جميع الوثائق السبع.';"),
    ("أكمل التضاربات الثلاثة: 10 كلمات على الأقل لكل ادعاء ودليل، ورقم ملحق صحيح من 1 إلى 6.", "أكمل التضاربات الثلاثة: 10 كلمات على الأقل لكل ادعاء ودليل، ورقم ملحق صحيح من 1 إلى 7."),
    ("— الملحق ${get(`conflict-${i}-appendix`)}", "— الملحق ${toLatin(get(`conflict-${i}-appendix`))}"),
    ("if(tip)tip.textContent='اختر شخصية من البطاقات الخمس لقراءة إفادتها. يمكنك التنقل بين الشخصيات.';", "if(tip)tip.textContent='اختر بطاقة لقراءة المقتطف.';"),
    ("if(tip)tip.textContent=`تم عرض إفادة ${$('.char-name',card)?.textContent.trim() || 'الشخصية المختارة'}. اختر شخصية أخرى لقراءتها.`;",
     "if(tip)tip.textContent=`معروض: مقتطف مقابلة ${$('.char-name',card)?.textContent.trim() || ''}. اختر بطاقة أخرى للمقارنة.`;"),
]
for o, n in JR:
    if o not in j: missing.append('JS:' + o[:60]); continue
    j = j.replace(o, n)
open(W + 'app.js', 'w', encoding='utf-8').write(j)
print('missing:', missing)
