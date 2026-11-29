import {parse} from './domain-parser.mjs';
import bootstrap from './rdap-bootstrap.json' with {type:'json'};
const DNS='https://cloudflare-dns.com/dns-query';
const LIMIT=100000;
export function normalizedLink(raw){
 if(typeof raw!=='string'||!raw.trim()||raw.length>2048||/[\s\\\u0000-\u001f\u007f]/.test(raw))throw Error('invalid_url');
 const u=new URL(raw.includes('://')?raw:'https://'+raw);
 if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)throw Error('unsupported_url');
 const h=u.hostname.toLowerCase().replace(/\.$/,'');
 if(h.length>253||!h.includes('.')||/^[\d.]+$/.test(h)||h.includes(':')||!/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]+$/.test(h)||/\.(local|localhost|internal|invalid|test|example|onion|home|lan)$/.test(h))throw Error('unsupported_host');
 const p=parse(h,{allowPrivateDomains:true});if(!p.domain||!p.isIcann&&!p.isPrivate)throw Error('unsupported_host');
 u.hostname=h;u.hash='';
 return {url:u,hostname:h,domain:p.domain,privateSuffix:p.isPrivate};
}
async function smallJson(url,accept,signal){
 const r=await fetch(url,{method:'GET',redirect:'manual',credentials:'omit',headers:{Accept:accept},signal});
 if(!r.ok){await r.body?.cancel();throw Error('source_unavailable');}
 if(Number(r.headers.get('content-length'))>LIMIT){await r.body?.cancel();throw Error('source_large');}
 const reader=r.body.getReader();let n=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>LIMIT){await reader.cancel();throw Error('source_large');}chunks.push(value);}const all=new Uint8Array(n);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length;}return JSON.parse(new TextDecoder().decode(all));
}
export function publicV4(ip){const a=ip.split('.').map(Number);if(a.length!==4||a.some(x=>!Number.isInteger(x)||x<0||x>255))return false;const [x,y]=a;return !(x===0||x===10||x===127||x>=224||x===169&&y===254||x===172&&y>=16&&y<=31||x===192&&(y===168||y===0||y===2)||x===100&&y>=64&&y<=127||x===198&&(y===18||y===19||y===51)||x===203&&y===0);}
export function publicV6(ip){const s=ip.toLowerCase();return /^(2|3)[0-9a-f:]+$/.test(s)&&!s.startsWith('2001:db8:')&&!s.startsWith('2001:0:');}
function urlSignals(u,h){const a=[];if(u.protocol==='http:')a.push({id:'http',text:'الرابط بيستخدم HTTP من غير تشفير للاتصال.'});if(h.includes('xn--'))a.push({id:'idn',text:'اسم النطاق الدولي ظاهر بصيغة Punycode. راجع حروفه كويس؛ ده مش دليل احتيال لوحده.'});if(h.split('.').length>4)a.push({id:'many_labels',text:'اسم طويل فيه مستويات فرعية كتير؛ ركّز على اسم النطاق الأساسي.'});if(h.split('-').length>3)a.push({id:'many_hyphens',text:'اسم النطاق فيه شرطات كتير، راجع إنه نفس العنوان المقصود.'});return a;}
export async function checkLink(raw,{now=Date.now()}={}){
 const {url,hostname,domain,privateSuffix}=normalizedLink(raw);const signals=urlSignals(url,hostname);const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),7000);
 const out={hostname,domain,scheme:url.protocol.slice(0,-1),checked_at:new Date(now).toISOString(),signals,checks:{dns:'unavailable',registration:'unavailable',reputation:'not_checked',page:'not_opened',redirects:'not_followed'},registration:null};
 try{
 const dnsJob=Promise.all([1,28].map(type=>smallJson(DNS+'?name='+encodeURIComponent(hostname)+'&type='+type,'application/dns-json',controller.signal))).then(records=>{
 if(records.some(x=>x.Status===3)){out.checks.dns='not_found';signals.push({id:'nxdomain',text:'استعلام DNS رجّع إن الاسم مش موجود حاليا.'});return;}
 if(records.some(x=>x.Status!==0))return;
 const addresses=records.flatMap(x=>(x.Answer||[]).filter(a=>a.type===1||a.type===28));
 if(!addresses.length){out.checks.dns='no_address';return;}
 const restricted=addresses.some(a=>a.type===1?!publicV4(a.data):!publicV6(a.data));
 out.checks.dns=restricted?'restricted_address':'public_address';
 if(restricted)signals.push({id:'restricted',text:'DNS رجّع عنوان داخلي أو محجوز. متمش الاتصال بالموقع.'});
 }).catch(()=>{});
 let regJob=Promise.resolve();const tld=domain.split('.').at(-1);const base=bootstrap[tld];
 // Only endpoints from the bundled IANA bootstrap, no redirects, no user-selected origin.
 if(base&&!privateSuffix){const endpoint=new URL('domain/'+encodeURIComponent(domain),base);if(endpoint.protocol==='https:')regJob=smallJson(endpoint.toString(),'application/rdap+json, application/json',controller.signal).then(data=>{
 if(String(data.ldhName||'').toLowerCase()!==domain)return;
 out.checks.registration='available';const event=data.events?.find(e=>e.eventAction==='registration');const timestamp=Date.parse(event?.eventDate||'');
 if(Number.isFinite(timestamp)&&timestamp<=now){const age=Math.floor((now-timestamp)/86400000);out.registration={registered: new Date(timestamp).toISOString().slice(0,10),age_days:age};if(age<90)signals.push({id:'young_domain',text:'النطاق الأساسي متسجل من أقل من 90 يوم. العمر وحده مش دليل على الاحتيال.'});}
 }).catch(()=>{});}
 await Promise.all([dnsJob,regJob]);
 }finally{clearTimeout(timeout);}
 out.level=signals.some(s=>['http','restricted','young_domain','nxdomain'].includes(s.id))?'caution':signals.length?'review':'no_signals';
 out.summary=out.checks.dns==='unavailable'&&out.checks.registration==='unavailable'&&signals.length===0?'مصادر البيانات مش متاحة، الفحص ما اكتملش':out.level==='caution'?'فيه علامات محتاجة مراجعة':out.level==='review'?'راجع تفاصيل اسم النطاق':'مفيش علامات ظاهرة في الفحوص اللي اكتملت';
 out.action='قبل تسجيل دخول أو دفع، قارن النطاق الأساسي بالموقع الرسمي اللي وصلت له من مصدر مستقل.';
 out.limits='دي بيانات DNS وتسجيل النطاق وتحليل لشكل الرابط. مفيش زيارة لصفحة الموقع أو فحص محتواها أو سمعتها، والنتيجة مش شهادة أمان.';
 return out;
}
