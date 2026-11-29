'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const button=document.getElementById('check-link'),input=document.getElementById('link-url'),consent=document.getElementById('link-consent'),out=document.getElementById('link-result');let sequence=0,abort;
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;};
 const reset=()=>{sequence++;abort?.abort();button.disabled=false;consent.checked=false;out.replaceChildren();out.className='';};input.addEventListener('input',reset);
 button.addEventListener('click',async()=>{
 if(!consent.checked){out.replaceChildren(el('p','وافق على إرسال الرابط ومراجعة بيانات النطاق أولا.'));return;}
 const raw=input.value.trim();if(!raw){out.replaceChildren(el('p','اكتب رابط واحد الأول.'));return;}
 const current=++sequence;abort?.abort();abort=new AbortController();button.disabled=true;out.className='';out.replaceChildren(el('p','بنراجع بيانات النطاق من المصادر...'));
 try{const r=await fetch('/api/check-link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:raw,consent:true}),signal:abort.signal,cache:'no-store'});if(!r.ok)throw Error(r.status===400?'url':r.status===429?'quota':'source');const d=await r.json();if(current!==sequence)return;out.replaceChildren(el('h3',d.summary));out.className=d.level==='caution'||d.level==='review'?'warning':'';out.append(el('p','اسم الموقع: '+d.hostname),el('p','النطاق الأساسي: '+d.domain));
 const signals=el('ul','');for(const item of d.signals||[])signals.append(el('li',item.text));out.append(signals);
 const dns={public_address:'DNS: فيه عنوان عام وقت الفحص.',restricted_address:'DNS: عنوان داخلي أو محجوز، متمش الاتصال بيه.',not_found:'DNS: الاسم مش موجود حاليا.',no_address:'DNS: مفيش عنوان موقع ظاهر.',unavailable:'DNS: المصدر غير متاح، الفحص ده ما اكتملش.'};
 out.append(el('p',dns[d.checks?.dns]||dns.unavailable));out.append(el('p',d.registration?'تسجيل النطاق: '+d.registration.registered+'، من '+d.registration.age_days+' يوم.':'تاريخ التسجيل غير متاح من السجل في الفحص ده.'));
 out.append(el('strong',d.action),el('p',d.limits),el('p','وقت الفحص: '+d.checked_at),el('p','المصادر: Cloudflare DNS وبيانات سجلات RDAP من دليل IANA. فحص السمعة وقائمة المواقع الضارة: مش مفعّل.'));
 }catch(e){if(current!==sequence)return;out.replaceChildren(el('p',e.message==='url'?'الرابط غير مدعوم. استخدم HTTP أو HTTPS واسم نطاق عام، من غير بيانات دخول أو منفذ خاص.':e.message==='quota'?'وصلنا لحد الاستخدام مؤقتا. جرّب بعدين.':'تعذر إكمال الفحص. دي مش نتيجة أمان، جرّب بعدين أو تحقق من مصدر مستقل.'));}finally{if(current===sequence){button.disabled=false;consent.checked=false;}}
 });
});
