'use strict';
const $=id=>document.getElementById(id),box=$('message'),result=$('result'),initial=result.innerHTML;
const examples={prize:'مبروك كسبت جايزة! ادفع رسوم عشان تستلم الجايزة حالا.',bank:'سيتم ايقاف حسابك فورا. ابعت كود التحقق اللي وصلك لتحديث بياناتك.',normal:'المحاضرة بكرة الساعة عشرة. نتقابل قدام الكلية.',link:'راجع بياناتك من https://example.com@demo.invalid/account'};
function clearAI(){document.getElementById('ai-result')?.remove();}
function aiTarget(){let target=document.getElementById('ai-result');if(!target){result.replaceChildren();target=el('div');target.id='ai-result';result.append(target);}return target;}
function el(tag,text,cls){const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;}
function count(){ $('count').textContent=box.value.length+' / 8000'; }
function reset(){result.classList.remove('is-high','is-caution');cancelAI();clearAI();$('ai-consent').checked=false;updateAIButton();box.value='';count();result.innerHTML=initial;box.focus();}
$('clear').addEventListener('click',reset);
box.addEventListener('input',()=>{result.classList.remove('is-high','is-caution');cancelAI();clearAI();updateAIButton();count();if(result.dataset.analyzed==='true'){result.replaceChildren(el('h2','الرسالة اتغيرت'),el('p','اضغط افحص تاني عشان النتيجة تطابق النص الجديد.'));result.dataset.analyzed='false';}});
box.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run();}});
document.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{cancelAI();clearAI();box.value=examples[b.dataset.example];count();updateAIButton();run();}));
$('analyze').addEventListener('click',()=>{if(aiAvailable&&$('ai-consent').checked)$('ai-analyze').click();else run();});
function run(){
 const data=KhodBalak.analyze(box.value); result.classList.toggle('is-high',data.status==='high');result.classList.toggle('is-caution',data.status==='caution');result.replaceChildren(); result.dataset.analyzed='true';
 if(data.status==='empty'||data.status==='too-long'){result.append(el('h2',data.status==='empty'?'ضيف رسالة الأول':'الرسالة طويلة'),el('p',data.status==='empty'?'الصق رسالة أو لينك، من غير بياناتك الشخصية.':'الحد الأقصى 8000 حرف. قسم الرسالة من غير بيانات حساسة.'));box.focus();return;}
 const labels={high:['علامات تحذير قوية','قف وراجع قبل أي خطوة.'],caution:['فيه حاجة محتاجة مراجعة','اتأكد من مصدر مستقل الأول.'],unknown:['مش كفاية عشان نحكم','مفيش علامات قوية بالقواعد الحالية. ده مش ضمان أمان.']};
 const [title,subtitle]=labels[data.status];
 result.append(el('span','نتيجة مبدئية • مش حكم نهائي','status '+data.status),el('h2',title),el('p',subtitle));
 if(!data.signals.length)result.append(el('p','القواعد دي ما لقطتش علامة محددة. ممكن الرسالة سليمة أو يكون فيها احتيال الأداة مش بتعرفه.','small'));
 data.signals.forEach(s=>{const row=el('div',null,'signal');row.append(el('h3',s.title),el('p',s.why));result.append(row);});
 if(data.links.length){const section=el('div',null,'domains');section.append(el('h3','المضيف اللي الفاحص قراه من اللينك'),el('p','مش رابط للضغط ومش توثيق ملكية. المسار وأي أكواد في الرابط مش معروضين.','small'));data.links.forEach(l=>section.append(el('code',l.host,'host')));result.append(section);}
 if(data.limited)result.append(el('p','اتعرض أول 30 عنوان بس. قسم النص لو فيه عناوين أكتر.','small'));
 result.append(el('div','تعمل إيه؟ ما تبعتش كود ولا فلوس بناء على الرسالة. افتح التطبيق الرسمي بنفسك أو كلم الجهة من رقم مستقل.','next'));
 const report=el('button','اعرض ملخص من غير نص الرسالة','report-button');report.type='button';
 report.addEventListener('click',()=>{if(result.querySelector('.report-text'))return;const summary=el('textarea',null,'report-text');summary.readOnly=true;summary.dir='rtl';summary.setAttribute('aria-label','ملخص الفحص، من غير نص الرسالة أو الروابط');summary.value='خد بالك | فحص قواعد '+KhodBalak.VERSION+'\n'+title+'\n'+data.signals.map(s=>'• '+s.title).join('\n')+'\nمفيش تحقق من هوية المرسل أو الموقع. النتيجة مش ضمان أمان.';result.append(summary);summary.focus();summary.select();report.textContent='الملخص جاهز للتحديد والنسخ';});result.append(report);result.focus({preventScroll:true});
 if(window.innerWidth<741)result.scrollIntoView({behavior:'smooth',block:'start'});
}

let aiAvailable=false,aiBusy=false,aiController=null,aiSequence=0;
function cancelAI(){$('analyze').disabled=false;$('analyze').textContent='افحص الرسالة';aiSequence++;if(aiController)aiController.abort();aiController=null;aiBusy=false;}
function updateAIButton(){const b=$('ai-analyze');b.disabled=!aiAvailable||aiBusy||!$('ai-consent').checked||!box.value.trim()||box.value.length>3000;b.textContent=aiBusy?'بيحلل الرسالة...':'حلّل النص بموافقتي';}
$('ai-consent').addEventListener('change',()=>{if(!$('ai-consent').checked){cancelAI();clearAI();}updateAIButton();});
async function checkAI(){try{const r=await fetch('/api/status',{cache:'no-store'});if(r.ok){const s=await r.json();aiAvailable=s.enabled===true;}}catch{}$('ai-status').textContent=aiAvailable?'متاح بموافقتك. التحليل بياخد وقت، وممكن يقف لما الحصة المجانية تخلص. الحد 3000 حرف.':'الذكاء الاصطناعي مش متوصل حاليا. الفحص المحلي شغال، ومفيش نص اتبعت للتحليل.';updateAIButton();}
$('ai-analyze').addEventListener('click',async()=>{
 if(!aiAvailable||!$('ai-consent').checked||!box.value.trim()||box.value.length>3000||aiBusy)return;
 const seq=++aiSequence;const current=box.value;aiController=new AbortController();const controller=aiController;const timer=setTimeout(()=>controller.abort(),22000);aiBusy=true;$('analyze').disabled=true;$('analyze').textContent='بيحلل الرسالة...';updateAIButton();aiTarget().replaceChildren(el('h2','بنراجع الرسالة...'),el('p','فحص محلي وتحليل أعمق. ما تعملش أي تحويل أو مشاركة بيانات لحد ما تتأكد.'));result.focus({preventScroll:true});if(innerWidth<741)result.scrollIntoView({behavior:'smooth',block:'start'});
 try{const r=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:current,consent:true}),signal:aiController.signal,cache:'no-store'});if(seq!==aiSequence)return;if(!r.ok)throw Error(r.status===429?'quota':'unavailable');const data=await r.json();if(seq!==aiSequence||box.value!==current)return;if(!['high','caution','unknown','low_signals'].includes(data.level)||!Array.isArray(data.reasons))throw Error('invalid');const labels={high:'علامات تحذير قوية',caution:'محتاج مراجعة',unknown:'مش كفاية عشان نحكم',low_signals:'مؤشرات نصب قليلة، مش ضمان أمان'};const out=aiTarget();result.classList.toggle('is-high',data.level==='high');result.classList.toggle('is-caution',data.level==='caution');out.className=data.level==='high'||data.level==='caution'?'ai-warning':'';out.replaceChildren(el('h3',labels[data.level]),el('p','تحليل Groq + القواعد المحلية. مش فحص للموقع أو هوية المرسل.'));const list=el('ul');data.reasons.slice(0,5).forEach(reason=>list.append(el('li',String(reason).slice(0,350))));out.append(list);const actions=el('section',null,'action-plan');actions.append(el('h4','تعمل إيه دلوقتي؟'));const steps=el('ol');(Array.isArray(data.actions)?data.actions:[]).slice(0,4).forEach(x=>steps.append(el('li',String(x))));actions.append(steps);out.append(actions);if(Array.isArray(data.if_already_acted)&&data.if_already_acted.length){const more=el('details',null,'recovery-plan');more.append(el('summary','لو نفذت الطلب أو شاركت بيانات بالفعل'));const recovery=el('ul');data.if_already_acted.forEach(x=>recovery.append(el('li',String(x))));more.append(recovery);out.append(more);}out.append(el('p','الخطوات مبنية على نوع الطلب في النص، مش إثبات لهوية المرسل أو فحص للموقع.'));}
 catch(error){if(seq===aiSequence)aiTarget().replaceChildren(el('h3','التحليل ما اكتملش'),el('p',error.message==='quota'?'الحصة المجانية أو حد الاستخدام خلص مؤقتا. نتيجة القواعد المحلية لسه متاحة. مفيش حكم أمان.':'الخدمة غير متاحة أو الرد مش صالح. نتيجة القواعد المحلية لسه متاحة. مفيش حكم أمان.'));}
 finally{clearTimeout(timer);if(seq===aiSequence){aiBusy=false;aiController=null;$('analyze').disabled=false;$('analyze').textContent='افحص الرسالة';updateAIButton();}}
});
checkAI();
