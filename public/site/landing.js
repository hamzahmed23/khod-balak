'use strict';
fetch('/api/release',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
 const button=document.getElementById('download-button');
 if(data?.available===true&&data.download_url==='/khod-balak.apk'){
  button.href=data.download_url;button.download='khod-balak.apk';button.removeAttribute('aria-disabled');button.textContent='تحميل التطبيق APK';
  document.getElementById('release-details').textContent='الإصدار '+data.version+' | SHA-256: '+data.sha256;
 }else{button.textContent='التحميل غير متاح مؤقتا';}
}).catch(()=>{document.getElementById('download-button').textContent='التحميل غير متاح مؤقتا';});
