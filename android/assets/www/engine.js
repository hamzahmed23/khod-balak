(function(root){
'use strict';
const VERSION='0.1.0';
const shorteners=new Set(['bit.ly','tinyurl.com','t.co','cutt.ly','rb.gy','is.gd','shorturl.at','lnkd.in','goo.gl']);
function normalize(text){return text.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();}
function linksFrom(text){
 const list=text.match(/(?:[a-z][a-z0-9+.-]*:\/\/|www\.)[^\s<>"'،]+|(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[a-z\p{L}]{2,63}(?::\d+)?(?:\/[^\s<>"'،]*)?/giu)||[];
 return [...new Set(list.map(x=>x.replace(/[.,;!?)\]}>،؛؟]+$/g,'')))].slice(0,30);
}
function analyze(input){
 const raw=String(input||'').trim();
 if(!raw) return {version:VERSION,status:'empty',signals:[],links:[],limited:false};
 if(raw.length>8000) return {version:VERSION,status:'too-long',signals:[],links:[],limited:true};
 const t=normalize(raw),signals=[], links=[];
 const add=(id,title,why,weight)=>{if(!signals.some(s=>s.id===id))signals.push({id,title,why,weight});};
 const secret=/(?:otp|one.?time (?:password|code)|verification code|password|pin\b|cvv|cvc|باسورد|باسوورد|كلمه (?:السر|المرور)|رقم سري|الرقم السري|رمز (?:التحقق|التاكيد)|كود (?:التحقق|التاكيد|التفعيل)|كود.{0,14}(?:وصلك|وصلكم))/i.test(t);
 const request=/(?:ابعت|ابعث|ارسل|ادخل|اكتب|شارك|قول|اعط|زو.?د|اكد|حدث|تحديث|send|share|enter|provide|verify|confirm|update)/i.test(t);
 const education=/(?:لا (?:تشارك|ترسل|تعطي)|متشاركش|ماتشاركش|ما تبعتش|متبعتش|ماتبعتش|لازم.*متبعتش|never share|do not share|don't share)/i.test(t);
 const directRequest=t.split(/[.!؟?;؛\n]/).some(clause=>/(?:ابعت|ابعث|ارسل|ادخل|اكتب|شارك|قول|send|share|enter|provide)/i.test(clause)&&/(?:otp|password|pin\b|cvv|cvc|باسورد|باسوورد|كلمه (?:السر|المرور)|الرقم السري|رمز (?:التحقق|التاكيد)|كود (?:التحقق|التاكيد|التفعيل))/i.test(clause)&&!/(?:لا (?:تشارك|ترسل|تعطي)|متشاركش|ماتشاركش|ما تبعتش|متبعتش|ماتبعتش|never share|do not share|don't share)/i.test(clause));
 if(secret&&request&&(!education||directRequest))add('secret','طلب بيانات حساسة','الرسالة بتطلب كلمة سر أو كود تحقق أو بيانات بطاقة. ما تبعتهاش لحد.',4);
 else if(secret)add('secret-mention','فيه كلام عن بيانات حساسة','ذكر كود أو كلمة سر لوحده مش دليل نصب. خليه لنفسك، حتى لو حد قال إنه الدعم.',1);
 const urgent=/(?:فورا|حالاً|حالا|عاجل|اخر فرصه|خلال \d+ (?:دقيقه|دقائق|ساعه)|هيتقفل|سيتم (?:ايقاف|تعليق|غلق)|تعليق حساب|حسابك.{0,15}(?:موقوف|محظور)|urgent|immediately|suspend|last chance|account.{0,12}locked)/i.test(t);
 if(urgent)add('urgency','ضغط واستعجال','التهديد بقفل الحساب أو مهلة قصيرة سبب إنك تهدى وتراجع من القناة الرسمية.',2);
 const prize=/(?:كسبت|ربحت|مبروك.{0,20}(?:جايزه|جائزه|كسبت|ربحت)|جائزه|جايزه|مضمون.{0,12}(?:ربح|مكسب)|ارباح مضمونه|won.{0,20}(?:prize|lottery)|guaranteed.{0,12}(?:profit|return))/i.test(t);
 if(prize)add('prize','جايزة أو ربح مغري','الوعود بالمكسب محتاجة تحقق مستقل، خصوصا لو مطلوب فلوس أو بيانات عشان تستلمه.',2);
 if(/(?:حول|حوّل|ادفع|ارسل.{0,12}(?:فلوس|مبلغ)|pay\b|transfer.{0,12}(?:money|funds)|send.{0,12}(?:money|funds))/i.test(t)&&/(?:استلام|الجايزه|الجائزه|جايزه|جائزه|تفعيل|وظيفه|شغل|الشحنه|طرد|تاكيد|تحديث|unlock|claim|release|delivery|job|verify)/i.test(t))add('advance-fee','طلب فلوس عشان تستلم أو تفعّل حاجة','الرسوم المسبقة مع وعد بجايزة أو وظيفة أو شحنة محتاجة مراجعة من مصدر تاني.',3);
 if(/(?:anydesk|teamviewer|rustdesk|تحكم عن بعد|شارك الشاشه|مشاركه الشاشه|screen shar|remote access)/i.test(t))add('remote','طلب وصول لجهازك','ما تديش شخص غير متحقق منه تحكم في جهازك أو مشاركة شاشة فيها بياناتك.',3);
 if(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/.test(raw))add('hidden','حروف خفية أو اتجاه كتابة مختلف','ممكن تكون كتابة عادية، وممكن تخبي شكل اللينك. راجع العنوان بحذر.',1);
 if(/(?:javascript|data|vbscript):/i.test(t))add('active-content','نص فيه رابط تشغيل أو محتوى مضمّن','مش عنوان ويب عادي، وممكن ينفّذ كود أو يعرض محتوى مضمّن. ما تنسخوش لشريط العنوان.',3);
 const extracted=linksFrom(raw);
 for(const original of extracted){
  let u;try{u=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(original)?original:'https://'+original);}catch{add('invalid-url','لينك غير واضح','الفاحص مش قادر يقرا عنوان من العناوين. ما تفتحهش عشان تجربه.',1);continue;}
  links.push({host:u.hostname,scheme:u.protocol,hasCredentials:!!(u.username||u.password)});
  if(!['http:','https:'].includes(u.protocol))add('scheme','لينك ببروتوكول غير معتاد','مش لينك ويب عادي. ما تشغلش روابط أو ملفات من مصدر مش متأكد منه.',3);
  if(u.username||u.password)add('userinfo','العنوان فيه جزء مضلل قبل @','الجزء قبل @ مش اسم الموقع الحقيقي. شوف المضيف المعروض تحت.',4);
  if(shorteners.has(u.hostname.replace(/^www\./,'')))add('shortener','لينك مختصر','الوجهة النهائية مش ظاهرة. الاختصار مش دليل نصب، لكن النسخة دي مش بتفك الاختصار.',1);
  if(u.protocol==='http:')add('http','الاتصال من غير HTTPS','الاتصال ده غير مشفر. وفي نفس الوقت وجود HTTPS مش شهادة إن الموقع موثوق.',1);
  if(/^(?:\d{1,3}\.){3}\d{1,3}$/.test(u.hostname)||u.hostname.startsWith('[')||u.hostname==='localhost'||u.hostname.endsWith('.local'))add('ip','عنوان رقمي أو محلي بدل اسم موقع','محتاج تحقق مستقل. الفاحص مش بيتصل بالعنوان ولا بيشوف محتواه.',2);
  if(/xn--/i.test(u.hostname))add('idn','اسم نطاق دولي محتاج مراجعة','النطاق ممكن يكون عربي عادي، أو حروف شبه اسم تاني. ظهور العلامة مش دليل احتيال.',1);
  if(/\.(?:apk|exe|msi|scr|bat|cmd|ps1|dmg|mobileconfig)$/i.test(decodeSafe(u.pathname)))add('download','اللينك ظاهر إنه ملف قابل للتثبيت أو التشغيل','ما تنزلش برامج أو ملفات إعدادات من رسالة غير متوقعة.',3);
  if(u.hostname.split('.').length>4)add('subdomains','اسم موقع طويل ومتفرع','اسم الجهة في أول العنوان مش كفاية لإثبات ملكيتها. راجع النطاق من مصدر مستقل.',1);
 }
 if(extracted.length)add('unverified-links','فيه لينك مش متحقق منه','الفاحص بيقرا شكل العنوان بس. مش بيزور الموقع ولا يفحص سمعته أو شهادة ملكيته.',0);
 const weight=signals.reduce((a,s)=>a+s.weight,0);
 return {version:VERSION,status:weight>=5?'high':weight>=2?'caution':'unknown',signals,links,limited:extracted.length>=30};
}
function decodeSafe(v){try{return decodeURIComponent(v);}catch{return v;}}
const api={analyze,normalize,linksFrom,VERSION};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.KhodBalak=api;
})(typeof window!=='undefined'?window:globalThis);
