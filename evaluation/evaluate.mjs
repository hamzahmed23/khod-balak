import fs from 'node:fs/promises';import '../public/engine.js';
const rows=JSON.parse(await fs.readFile(new URL('./cases.json',import.meta.url),'utf8'));
const endpoint=process.env.EVAL_ENDPOINT;const live=process.argv.includes('--live');
if(live&&!endpoint)throw Error('EVAL_ENDPOINT must be the authorized deployed same-origin endpoint');
const output=[];
for(const row of rows){let prediction,error;const started=Date.now();if(live){try{const origin=new URL(endpoint).origin;const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({message:row.text,consent:true})});if(!r.ok)throw Error('HTTP '+r.status);prediction=(await r.json()).level;}catch(e){error=e.message;}}else prediction=globalThis.KhodBalak.analyze(row.text).status;
 output.push({id:row.id,label:row.label,prediction,error,latency_ms:Date.now()-started});if(live)await new Promise(r=>setTimeout(r,21000));}
const scams=output.filter(x=>x.label==='scam'),legit=output.filter(x=>x.label==='legitimate');const completed=output.filter(x=>!x.error);const metrics={mode:live?'live-ai':'rules-only',synthetic_cases:true,not_real_world_accuracy:true,total:output.length,completed:completed.length,errors:output.filter(x=>x.error).length,scam_cases:scams.length,legitimate_cases:legit.length,scams_not_warned:scams.filter(x=>['unknown','low_signals'].includes(x.prediction)).length,scams_given_low_signals:scams.filter(x=>x.prediction==='low_signals').length,legitimate_warned:legit.filter(x=>['high','caution'].includes(x.prediction)).length,results:output};
console.log(JSON.stringify(metrics,null,2));
