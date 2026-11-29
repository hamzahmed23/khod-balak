'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const main=document.querySelector('main'),workspace=document.querySelector('.workspace'),link=document.querySelector('.link-check-panel'),safety=document.querySelector('.safety'),details=main.querySelector('details');
 const screen=(id,label)=>{const s=document.createElement('section');s.id='screen-'+id;s.className='app-screen';s.setAttribute('role','tabpanel');s.setAttribute('aria-label',label);return s;};
 const check=screen('check','فحص رسالة'),links=screen('link','فحص موقع'),tips=screen('tips','نصايح'),about=screen('about','عن الخدمة');
 check.append(workspace);links.append(link);tips.append(safety);
 const privacyParagraph=document.querySelector('.ai-panel>p');if(privacyParagraph){const more=document.createElement('details');more.className='consent-details';const summary=document.createElement('summary');summary.textContent='بيانات التحليل والخصوصية';more.append(summary,privacyParagraph);document.querySelector('.ai-panel').append(more);}

 const heading=document.createElement('h2');heading.textContent='خطوات تحمي قرارك';tips.prepend(heading);
 for(const [title,text]of [['الكود ليك بس','ما تشاركش كود تحقق أو QR لربط جهاز، حتى لو حد قال إنه الدعم.'],['اتصل من طريق تعرفه','لو فيه تحويل أو طلب بيانات، اتصل برقم قديم محفوظ أو افتح التطبيق الرسمي بنفسك.'],['لو اتصرفت بالفعل','كلم مقدم الدفع أو الحساب بسرعة من قناة رسمية، واحتفظ بالمحادثة وإثبات الدفع.']]){const card=document.createElement('article');card.className='tip-card';const h=document.createElement('h3'),p=document.createElement('p');h.textContent=title;p.textContent=text;card.append(h,p);tips.append(card);}
 about.innerHTML='<div class="input-card"><h2>خد بالك</h2><p>افهم الرسالة وشكل الرابط، وراجع بيانات النطاق قبل ما تتصرف.</p><p>فحص محلي من غير رفع الرسالة. تحليل أعمق وفحص بيانات موقع بموافقتك. مجانا ومن غير حساب. فحوص محلية من غير حد يومي، وفحوص أعمق مجانية بحصة مشتركة متجددة.</p><p><a href="/site/privacy.html">الخصوصية</a> · <a href="/site/scope.html">نطاق الفحص</a></p><p>الإصدار 0.9.2</p></div>';
 if(details)about.append(details);main.replaceChildren(check,links,tips,about);
 const nav=document.createElement('nav');nav.className='bottom-nav';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','شاشات التطبيق');
 const items=[['check','رسالة','M4 5h16v11H8l-4 4V5Z'],['link','موقع','M10 14l4-4M8 16H6a4 4 0 0 1 0-8h4m4 0h4a4 4 0 0 1 0 8h-4'],['tips','نصايح','M12 3a6 6 0 0 0-3 11v4h6v-4a6 6 0 0 0-3-11ZM9 21h6'],['about','عن الخدمة','M12 8h.01M11 12h1v5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z']];
 function activate(id){for(const item of items){const s=document.getElementById('screen-'+item[0]);s.hidden=item[0]!==id;const b=nav.querySelector('[data-screen='+item[0]+']');b.setAttribute('aria-selected',String(item[0]===id));b.tabIndex=item[0]===id?0:-1;}window.scrollTo({top:0,behavior:'instant'});}
 for(const [id,label,path]of items){const b=document.createElement('button');b.type='button';b.dataset.screen=id;b.setAttribute('role','tab');b.setAttribute('aria-controls','screen-'+id);b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg><span>'+label+'</span>';b.addEventListener('click',()=>activate(id));nav.append(b);}
 document.body.append(nav);activate('check');document.body.classList.add('app-shell');
});
