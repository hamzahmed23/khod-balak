'use strict';
// Offline fallback only: site/link check needs the network, so disable it here.
document.addEventListener('DOMContentLoaded',()=>{
 const b=document.getElementById('check-link'),c=document.getElementById('link-consent'),i=document.getElementById('link-url'),o=document.getElementById('link-result');
 if(b)b.disabled=true;if(c)c.disabled=true;if(i)i.disabled=true;
 if(o){const p=document.createElement('p');p.textContent='فحص الموقع محتاج اتصال بالخدمة، وهو مش متاح دلوقتي.';o.replaceChildren(p);}
});
