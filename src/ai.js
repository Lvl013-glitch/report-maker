/* เชื่อม AI: Claude (เมื่อเปิดใน claude.ai) หรือ Gemini (เมื่อเปิดจากเว็บ/ไฟล์และใส่คีย์) */
const inClaude=!!(window.claude&&window.claude.use);
let sample=null,sampleLim={},dl=null;
const aiReady=inClaude?(async()=>{try{sample=await window.claude.use('sample');if(sample)sampleLim=await sample.limits().catch(()=>({}))||{}}catch(e){}try{dl=await window.claude.use('downloads')}catch(e){}})():Promise.resolve();
const LSK='reportmaker.';const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(LSK+k);v===null?localStorage.removeItem(LSK+k):localStorage.setItem(LSK+k,v)}catch(e){return null}};
const GM={key:inClaude?'':(ls('gkey')||''),text:ls('gtext')||'gemini-3.8-flash',image:ls('gimage')||'gemini-3.1-flash-image',list:null};
const GURL='https://generativelanguage.googleapis.com/v1beta/';
const engine=()=>GM.key?'gemini':sample?'claude':null,engineName=()=>({gemini:'Google Gemini',claude:'Claude'})[engine()]||'ยังไม่ได้เชื่อม AI';
const ERR={400:'คำขอไม่ถูกต้องหรือคีย์ไม่ถูกต้อง',401:'คีย์ไม่ถูกต้อง',403:'คีย์นี้ไม่มีสิทธิ์ใช้โมเดลที่เลือก',404:'ไม่พบโมเดลนี้ ลองเลือกโมเดลอื่นในตั้งค่า AI',429:'ใช้เกินโควตาของ Gemini รอสักครู่หรือตรวจแพ็กเกจของคีย์',500:'ระบบ Gemini ขัดข้อง ลองใหม่',503:'Gemini มีผู้ใช้มาก ลองใหม่อีกครั้ง'};
async function gcall(path,body,signal){let r;try{r=await fetch(GURL+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-goog-api-key':GM.key},body:body&&JSON.stringify(body),signal})}catch(e){if(e.name==='AbortError')throw e;throw Error('เชื่อมต่อ Gemini ไม่ได้ ตรวจอินเทอร์เน็ต')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Error((ERR[r.status]||'Gemini แจ้งข้อผิดพลาด')+` (${r.status}: ${String(j.error?.message||'').slice(0,140)})`);return j}
async function gmodels(){const j=await gcall('models?pageSize=1000');const m=(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>x.name.replace('models/',''));
 const image=m.filter(x=>/image|banana/.test(x)),text=m.filter(x=>/^gemini/.test(x)&&!/image|banana|tts|audio|live|embed|robot|computer/.test(x));GM.list={text,image};
 const pick=(cur,a,pref)=>a.includes(cur)?cur:pref.find(p=>a.includes(p))||a[0]||cur;GM.text=pick(GM.text,text,['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite']);GM.image=pick(GM.image,image,['gemini-3.1-flash-image','gemini-nano-banana-2.1','gemini-3-pro-image','gemini-3.1-flash-lite-image']);return GM.list}
const b64=blob=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.onerror=j;f.readAsDataURL(blob)});
async function ask(prompt,{search,images=[],signal}={}){const en=engine();
 if(en==='gemini'){const parts=[{text:prompt}];for(const b of images)parts.push({inlineData:{mimeType:b.type,data:await b64(b)}});
  const j=await gcall(`models/${GM.text}:generateContent`,{contents:[{role:'user',parts}],...(search?{tools:[{googleSearch:{}},{urlContext:{}}]}:{generationConfig:{responseMimeType:'application/json'}})},signal);
  const c=j.candidates?.[0];const text=(c?.content?.parts||[]).filter(p=>p.text&&!p.thought).map(p=>p.text).join('');if(!text)throw Error('Gemini ไม่ส่งคำตอบ'+(c?.finishReason?` (${c.finishReason})`:''));
  return{text,sources:(c.groundingMetadata?.groundingChunks||[]).map(g=>g.web&&{url:g.web.uri,title:g.web.title}).filter(Boolean)}}
 if(en==='claude'){const o={signal,modelTier:'default',cache:false};if(search&&sampleLim.webSearch)o.webSearch=true;if(images.length&&sampleLim.images)o.images=images;
  try{const r=await sample(prompt,o);if(r.truncated)throw Error('คำตอบยาวเกินไป ลองลดจำนวนข้อมูลหรือสร้างทีละแผ่น');return{text:r.text,sources:r.sources||[]}}
  catch(e){if(e.code==='not_granted')throw Error('ยังไม่ได้อนุญาตให้แอปใช้ Claude');if(e.code==='rate_limited')throw Error('ใช้ Claude ครบโควตาชั่วคราว รอสักครู่แล้วลองใหม่');throw e}}
 throw Error('ยังไม่ได้เชื่อม AI กดปุ่มตั้งค่า AI ด้านบน')}
function parseJSON(t){t=String(t).replace(/```(?:json)?/g,'');const a=t.search(/[\[{]/);if(a<0)throw Error('AI ตอบไม่ตรงรูปแบบ');const z=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));const s=t.slice(a,z+1);try{return JSON.parse(s)}catch(e){return JSON.parse(s.replace(/,\s*([}\]])/g,'$1').replace(/[\u0000-\u001f]+/g,' '))}}
async function askJSON(p,o){let r=await ask(p+'\n\nตอบเป็น JSON ที่ถูกต้องเท่านั้น ไม่มีข้อความอื่น',o);try{return[parseJSON(r.text),r.sources]}catch(e){r=await ask(p+'\n\nครั้งก่อนตอบ JSON ผิดรูปแบบ ตอบเป็น JSON ที่ถูกต้องเท่านั้น ห้ามมี markdown',o);try{return[parseJSON(r.text),r.sources]}catch(x){throw Error('AI ตอบไม่ตรงรูปแบบ ลองใหม่อีกครั้ง')}}}
const RAT=['1:1','2:3','3:2','3:4','4:3','4:5','5:4','9:16','16:9','21:9'];
const nearest=r=>RAT.reduce((a,q)=>{const f=x=>{const[m,n]=x.split(':');return Math.abs(Math.log(m/n/r))};return f(q)<f(a)?q:a});
async function gimage(prompt,ratio,base,signal){const parts=[{text:prompt}];if(base)parts.push({inlineData:{mimeType:base.type,data:await b64(base)}});
 const j=await gcall(`models/${GM.image}:generateContent`,{contents:[{role:'user',parts}],generationConfig:{responseModalities:['IMAGE'],imageConfig:{aspectRatio:nearest(ratio)}}},signal);
 const p=(j.candidates?.[0]?.content?.parts||[]).find(p=>p.inlineData&&!p.thought);if(!p)throw Error('Gemini ไม่ได้สร้างรูป ลองปรับคำสั่ง');return`data:${p.inlineData.mimeType};base64,${p.inlineData.data}`}
/* ค้นหารูปที่อนุญาตให้ใช้ซ้ำจาก Wikimedia Commons */
async function commons(q){const u='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',generator:'search',gsrnamespace:'6',gsrlimit:'18',gsrsearch:q+' filetype:bitmap',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'1280',format:'json',origin:'*'});const j=await(await fetch(u)).json();const strip=h=>new DOMParser().parseFromString(h||'','text/html').body.textContent.trim();
 return Object.values(j.query?.pages||{}).map(p=>{const i=p.imageinfo?.[0];return i&&{url:i.thumburl,title:p.title.replace('File:',''),credit:`${strip(i.extmetadata?.Artist?.value).slice(0,40)||'Wikimedia Commons'} (${strip(i.extmetadata?.LicenseShortName?.value)||'ดูสัญญาอนุญาต'})`}}).filter(x=>x&&x.url)}
/* ตรวจข้อมูลส่วนบุคคลก่อนส่งให้ AI */
const PII=[['อีเมล',/[\w.+-]+@[\w-]+\.[\w.]+/g],['เลขบัตรประชาชน',/\b\d[- ]?\d{4}[- ]?\d{5}[- ]?\d{2}[- ]?\d\b/g],['เบอร์โทร',/(?<!\d)0[689]\d?[- ]?\d{3}[- ]?\d{3,4}(?!\d)/g],['คีย์ API',/AIza[\w-]{30,}/g]];
const piiScan=t=>PII.map(([n,r])=>[n,(t.match(r)||[]).length]).filter(x=>x[1]);
const redact=t=>PII.reduce((a,[n,r])=>a.replace(r,`[ปิดบัง${n}]`),t);
