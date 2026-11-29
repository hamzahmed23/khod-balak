import test from 'node:test';import assert from 'node:assert/strict';import worker,{validatedModelOutput,combine} from './worker.mjs';
const valid={level:'low_signals',categories:['ordinary']};const rawValid={level:'low_signals',findings:[{category:'ordinary',evidence:'المحاضرة بكرة'}]};
const env={AI_ENABLED:'true',GROQ_API_KEY:'unit-test-not-a-real-key',RATE_LIMITER:{limit:async()=>({success:true})},GLOBAL_LIMITER:{limit:async()=>({success:true})},DB:{prepare:()=>({bind:()=>({first:async()=>({used:1}),run:async()=>({})})})}};
const req=(body,extra={})=>new Request('https://demo.invalid/api/analyze',{method:'POST',headers:{Origin:'https://demo.invalid','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...extra},body:JSON.stringify(body)});
test('no secret configured fails unavailable',async()=>assert.equal((await worker.fetch(req({consent:true,message:'hello'}),{})).status,503));
test('no rate limit binding fails unavailable',async()=>assert.equal((await worker.fetch(req({}),{...env,RATE_LIMITER:undefined})).status,503));
test('consent required before provider call',async()=>assert.equal((await worker.fetch(req({message:'hello'}),env)).status,400));
test('cross origin rejected',async()=>assert.equal((await worker.fetch(req({consent:true,message:'hello'},{Origin:'https://other.invalid'}),env)).status,403));
test('unverified client rejected',async()=>{const r=req({});r.headers.delete('CF-Connecting-IP');assert.equal((await worker.fetch(r,env)).status,403)});
test('wrong method rejected',async()=>assert.equal((await worker.fetch(new Request('https://demo.invalid/api/analyze'),env)).status,405));
test('wrong content type rejected',async()=>assert.equal((await worker.fetch(req({},{'Content-Type':'text/plain'}),env)).status,415));
test('oversized content rejected',async()=>assert.equal((await worker.fetch(req({consent:true,message:'a'.repeat(3001)}),env)).status,400));
test('rate limit fails closed',async()=>assert.equal((await worker.fetch(req({consent:true,message:'hello'}),{...env,RATE_LIMITER:{limit:async()=>({success:false})}})).status,429));
test('schema rejects invented evidence',()=>assert.throws(()=>validatedModelOutput({level:'high',findings:[{category:'money_move',evidence:'البنك'}]},'المحاضرة بكرة')));
test('schema accepts exact evidence but never returns it',()=>{const v=validatedModelOutput(rawValid,'المحاضرة بكرة');assert.deepEqual(v,valid)});
test('unknown category rejected',()=>assert.throws(()=>validatedModelOutput({level:'high',findings:[{category:'call_attacker',evidence:'ابعت'}]},'ابعت')));
test('mixed educational and solicitation categories rejected',()=>assert.throws(()=>validatedModelOutput({level:'high',findings:[{category:'education',evidence:'ابعت'},{category:'code_request',evidence:'ابعت'}]},'ابعت')));
test('specific reviewed actions never include untrusted destination',()=>{const v=combine({status:'high',signals:[]},{level:'high',categories:['money_move']});assert.ok(v.actions[0].includes('وقف'));assert.ok(v.if_already_acted[0].includes('مش مضمون'))});
test('strong rules cannot be downgraded',()=>assert.equal(combine({status:'high',signals:[{id:'secret'}]},valid).level,'high'));
test('caution rules cannot be downgraded',()=>assert.equal(combine({status:'caution',signals:[]},valid).level,'caution'));
test('no signal rule permits explicitly low-signal AI not safe',()=>assert.equal(combine({status:'unknown',signals:[]},valid).level,'low_signals'));
test('no-store status reveals no secret',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/api/status'),env);assert.equal(r.headers.get('cache-control'),'no-store');assert.ok(!(await r.text()).includes(env.GROQ_API_KEY))});
test('mock provider result integrates, transport test not model evaluation',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(rawValid)}}]}));try{const r=await worker.fetch(req({consent:true,message:'المحاضرة بكرة'}),env);assert.equal(r.status,200);assert.equal((await r.json()).level,'low_signals')}finally{globalThis.fetch=original}});
test('upstream quota never becomes successful safe result',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>new Response('{}',{status:429});try{const r=await worker.fetch(req({consent:true,message:'hello'}),env);assert.equal(r.status,429)}finally{globalThis.fetch=original}});
test('malformed model response fails closed',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>new Response('{}');try{assert.equal((await worker.fetch(req({consent:true,message:'hello'}),env)).status,502)}finally{globalThis.fetch=original}});

test('release endpoint fails closed without DB',async()=>assert.equal((await worker.fetch(new Request('https://demo.invalid/api/release'),{})).status,503));
test('draft release has no download URL',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/api/release'),{DB:{prepare:()=>({first:async()=>null})}});assert.deepEqual(await r.json(),{available:false,status:'draft'})});
test('private build refuses downloads even for approved row',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/api/release'),{DB:{prepare:()=>({first:async()=>({version:'1',download_url:'https://example.invalid/a.apk',sha256:'a'.repeat(64)})})}});const b=await r.json();assert.equal(b.available,false);assert.equal(b.download_url,undefined)});
test('release endpoint exposes no write route',async()=>assert.equal((await worker.fetch(new Request('https://demo.invalid/api/release',{method:'POST'}),{})).status,405));

test('preview root denies absent access cookie',async()=>assert.equal((await worker.fetch(new Request('https://demo.invalid/'),{PREVIEW_REQUIRED:'true',PREVIEW_ACCESS_TOKEN:'test-only'})).status,404));
test('preview missing gate secret fails closed',async()=>assert.equal((await worker.fetch(new Request('https://demo.invalid/'),{PREVIEW_REQUIRED:'true'})).status,404));
test('access link yields secure cookie and no URL-token redirect',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/access/test-only'),{PREVIEW_REQUIRED:'true',PREVIEW_ACCESS_TOKEN:'test-only'});assert.equal(r.status,303);assert.equal(r.headers.get('location'),'/site/');assert.ok(r.headers.get('set-cookie').includes('Secure; HttpOnly; SameSite=Lax'))});
test('gated status accepts exact cookie only',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/api/status',{headers:{Cookie:'__Host-kb_preview=test-only'}}),{PREVIEW_REQUIRED:'true',PREVIEW_ACCESS_TOKEN:'test-only'});assert.equal(r.status,200)});

test('specific OTP advice avoids adding unrelated password/card claim from generic secret rule',()=>{const r=combine({status:'high',signals:[{id:'secret'}]},{level:'high',categories:['code_request']});assert.deepEqual(r.categories,['code_request'])});

test('preview quota exhausted fails closed before provider',async()=>{const r=req({consent:true,message:'hello'},{Cookie:'__Host-kb_preview=test-only'});const response=await worker.fetch(r,{...env,PREVIEW_REQUIRED:'true',PREVIEW_ACCESS_TOKEN:'test-only',DB:{prepare:()=>({bind:()=>({first:async()=>null,run:async()=>({})})})}});assert.equal(response.status,429)});
test('preview database quota failure never allows unlimited provider calls',async()=>{const r=req({consent:true,message:'hello'},{Cookie:'__Host-kb_preview=test-only'});const response=await worker.fetch(r,{...env,PREVIEW_REQUIRED:'true',PREVIEW_ACCESS_TOKEN:'test-only',DB:{prepare:()=>{throw Error('offline')}}});assert.equal(response.status,503)});
test('preview release endpoint provides only same-origin approved artifact',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/api/release',{headers:{Cookie:'__Host-kb_preview=test-only'}}),{PREVIEW_REQUIRED:'true',PREVIEW_ACCESS_TOKEN:'test-only',DOWNLOADS_ENABLED:'true',DB:{prepare:()=>({first:async()=>({version:'test',download_url:'/khod-balak.apk',sha256:'a'.repeat(64)})})}});assert.equal((await r.json()).available,true)});

test('public AI budget exhausted fails closed',async()=>{const response=await worker.fetch(req({consent:true,message:'hello'}),{...env,PREVIEW_REQUIRED:'false',DB:{prepare:()=>({bind:()=>({first:async()=>null,run:async()=>({})})})}});assert.equal(response.status,429)});
test('public AI database unavailable fails closed',async()=>assert.equal((await worker.fetch(req({consent:true,message:'hello'}),{...env,DB:undefined})).status,503));
test('public old access link never establishes a cookie',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/access/old-link'),{PREVIEW_REQUIRED:'false'});assert.equal(r.status,404);assert.equal(r.headers.get('set-cookie'),null)});
test('old APK is never served',async()=>assert.equal((await worker.fetch(new Request('https://demo.invalid/khod-balak-preview.apk'),{})).status,404));
test('public release returns only the approved public artifact',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/api/release'),{DOWNLOADS_ENABLED:'true',DB:{prepare:()=>({first:async()=>({version:'0.9.0',download_url:'/khod-balak.apk',sha256:'a'.repeat(64)})})}});const b=await r.json();assert.equal(b.available,true);assert.equal(b.status,'released');assert.equal(b.download_url,'/khod-balak.apk')});

test('legacy landing redirects to renamed host',async()=>{const r=await worker.fetch(new Request('https://old.invalid/site/'),{LEGACY_HOST:'true'});assert.equal(r.status,308);assert.equal(r.headers.get('location'),'https://khod-balak.haaamza639.workers.dev/site/')});

test('motion landing allows same-origin video but no inline script',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/site/'),{ASSETS:{fetch:async()=>new Response('ok')}});const c=r.headers.get('content-security-policy');assert.ok(c.includes("media-src 'self'"));assert.ok(c.includes("script-src 'self';"));assert.ok(c.includes("style-src 'self' 'unsafe-inline'"))});
test('app keeps stricter style policy after landing migration',async()=>{const r=await worker.fetch(new Request('https://demo.invalid/'),{ASSETS:{fetch:async()=>new Response('ok')}});const c=r.headers.get('content-security-policy');assert.ok(c.includes("style-src 'self';"));assert.ok(!c.includes("unsafe-inline"))});
