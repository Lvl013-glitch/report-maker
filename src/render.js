/* ตัววาดหน้าเอกสาร 1920x1080: ใช้ชุดเดียวกันทั้งหน้าจอ PDF และ PowerPoint */
const W=1920,H=1080,MX=56,FF='"IBM Plex Sans Thai","IBM Plex Sans JP",sans-serif';
const THEMES={honda:['แดงฮอนด้า','#cc0000','#fdecec'],aka:['แดงชาด','#b7282e','#fbeeee'],kon:['กรมท่า','#1f3a6e','#edf1f8'],sumi:['ขาวดำ','#333333','#f1f1f1'],midori:['เขียวเข้ม','#1d6148','#ecf4f0'],navy:['น้ำเงินองค์กร','#002060','#dce8f7']};
const SER=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2','#ec4647'],INK='#1a1a1a',GR='#5e5e5e',LN='#b9b9b9';
const seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'word'}):null;
const gseg=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'grapheme'}):null;
const words=s=>seg?[...seg.segment(s)].map(x=>x.segment):s.split(/(\s+)/),chars=s=>gseg?[...gseg.segment(s)].map(x=>x.segment):[...s];
const mctx=document.createElement('canvas').getContext('2d');let mcache=new Map();
function mw(t,size,wt){const k=size+'|'+wt+'|'+t;let v=mcache.get(k);if(v===undefined){mctx.font=`${wt} ${size}px ${FF}`;v=mctx.measureText(t).width;if(mcache.size>30000)mcache.clear();mcache.set(k,v)}return v}
const glueC=new Map();function glue(p){let r=glueC.get(p);if(r)return r;r=[];for(const w of words(p)){const q=r[r.length-1];if(q&&!/\s$/.test(q)&&(/^[%).,:;!?ๆฯ๚]/.test(w)||/\($/.test(q)||/[.]$/.test(q)&&/^[\u0e00-\u0e7f\d]/.test(w)||/[\d+▲\-]$/.test(q)&&/^[\d.]/.test(w)))r[r.length-1]+=w;else r.push(w)}if(glueC.size>4000)glueC.clear();glueC.set(p,r);return r}
function wrap(text,w,size,wt){const out=[];for(const para of String(text??'').split('\n')){let line='';for(const wd of glue(para)){
  if(mw(line+wd,size,wt)<=w){line+=wd;continue}
  if(line.trim()){out.push(line.trimEnd());line=''}
  if(!wd.trim())continue;
  if(mw(wd,size,wt)<=w){line=wd;continue}
  for(const c of chars(wd)){if(line&&mw(line+c,size,wt)>w){out.push(line);line=''}line+=c}}
  out.push(line.trimEnd())}return out}
function fit(text,w,h,size,min,wt,lh){for(let s=size;;s-=1){const lines=wrap(text,w,s,wt);if(lines.length*s*lh<=h+2||s<=min){const max=Math.max(1,Math.floor((h+2)/(s*lh))),over=lines.length>max;return{size:s,lines:over?[...lines.slice(0,max-1),lines[max-1]+'…']:lines,over}}}}
const isSym=s=>/^[◎○●△×✕▲▼■□-]$/.test(String(s).trim());
const toNum=v=>{if(typeof v==='number')return v;const m=String(v??'').replace(/[,\s฿%]/g,'').replace(/^[▲△]/,'-');return m!==''&&!isNaN(m)?+m:NaN};
const isNum=s=>{s=String(s??'').trim();return s!==''&&/^[+\-▲]?฿?[\d,.]+( ?- ?[\d,.]+)? ?%?$/.test(s)};
const comma=v=>(Math.round(v*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});
const neg=(s,o)=>o.tri?String(s).replace(/(^|[\s(])[-−](?=\d)/g,'$1▲'):String(s);
const num=(v,o)=>v<0&&o.tri?'▲'+comma(-v):comma(v);

const LB={th:['สรุป','ที่มา: ','ผู้เสนอ','หน่วยงาน','ผู้จัดทำ','พื้นที่','ช่วงเวลา','ผู้อนุมัติ','ผู้ตรวจ','ผู้จัดทำ','กิจกรรม','ผู้รับผิดชอบ','รวม','▲ = ติดลบ/ลดลง','◎ ดีมาก ○ ดี △ ต้องระวัง × ไม่ดี','หน่วย: ','เลขที่ ','เทียบเป้า ■ ต่ำกว่า 80% ▲ 80-94% ○ 95-104% △ 105-119% □ ตั้งแต่ 120%','วันที่'],ja:['要点','出典: ','提案者','部署','作成者','地域','期間','承認','確認','作成','実施項目','担当','合計','▲ = マイナス','◎ 優 ○ 良 △ 注意 × 不可','単位: ','文書番号 ','目標比 ■ 80%未満 ▲ 80-94% ○ 95-104% △ 105-119% □ 120%以上','日付'],en:['Key','Source: ','Company','Department','Prepared by','Area','Period','Approved','Reviewed','Prepared','Activity','Owner','Total','▲ = negative','◎ excellent ○ good △ caution × poor','Unit: ','No. ','Vs target ■ <80% ▲ 80-94% ○ 95-104% △ 105-119% □ ≥120%','Date']};
const lb=(o,i)=>(LB[o.lang]||LB.th)[i]+(o.lang==='thja'&&i===12?' 合計':'');
/* โทนตารางแบบเอกสารประชุม: ช่องข้อมูลเดิมเป็นสีเทา ช่องที่ขอครั้งนี้มีกรอบน้ำเงิน ส่วนต่างเป็นสีน้ำเงิน/แดง */
const BLUE='#0b3fc4',OLD=/เดิม|ครั้งก่อน|รอบก่อน|ปีก่อน|前回|前年|previous|last (year|time)/i,HOT=/ครั้งนี้|รอบนี้|今回|this (year|time)/i,DIF=/ส่วนต่าง|ผลต่าง|差|diff/i,NEW=/^\(?(ใหม่|new|新規)\)?$|\((ใหม่|new|新規)\)/i,SUM=/^(รวม|ยอดรวม|合計|total)/i;
const tableTone=(cols,rows,g)=>g?{fresh:rows.map(r=>NEW.test(r[0])),anyNew:rows.some(r=>NEW.test(r[0]))}:{old:cols.map((c,j)=>j>0&&OLD.test(c)&&!DIF.test(c)&&!/เทียบ/.test(c)),hot:cols.findIndex((c,j)=>j>0&&HOT.test(c)&&!DIF.test(c)),dif:cols.map((c,j)=>j>0&&DIF.test(c))};
function cellTone(e,hd,ri,j){if(hd)return{fill:e.old?.[j]?'#6f7680':e.ac,color:'#ffffff',bold:true};const raw=String(e.rows[ri][j]??'').trim(),tot=e.total&&ri===e.rows.length-1||SUM.test(String(e.rows[ri][0]).trim()),r={fill:tot?e.tint:j===0?'#f6f6f6':'#ffffff',color:INK,bold:tot||isSym(raw)||e.hot===j};
 if(/^[×✕■]$/.test(raw))r.color='#b7282e';else if(e.old?.[j])r.color='#626262';else if(e.dif?.[j]&&/^[▲\-−]\s?\d/.test(raw)){r.color='#b7282e';r.bold=true}else if(e.dif?.[j]&&/^\+/.test(raw)||NEW.test(raw)){r.color=BLUE;r.bold=true}
 if(e.marks)r.mark=e.anyNew?e.fresh[ri]?BLUE:'#8c939e':e.ac;return r}
/* แปลงแผ่นเอกสารเป็นรายการชิ้นส่วน */
function layout(sl,i,P){const o=P.opt,[,ac,tint]=THEMES[o.theme]||THEMES.aka,b=P.brief,E=[],warn=[],n=P.slides.length;
 const T=(ref,text,x,y,w,h,size,p={})=>{if(!text&&text!==0)return;const wt=p.wt||400,lh=p.lh||1.32,f=fit(text,w,h,size,p.min||Math.min(size,18),wt,lh);if(f.over)warn.push(ref);E.push({t:'text',ref,text:String(text),x,y,w,h,size:f.size,lines:f.lines,wt,lh,color:p.color||INK,al:p.al||'left',va:p.va||'top'})};
 const R=(x,y,w,h,fill,stroke,lw,ref)=>E.push({t:'rect',x,y,w,h,fill,stroke,lw:lw||1,ref}),L=(x,y,x2,y2,c,lw)=>E.push({t:'line',x,y,x2,y2,c:c||LN,lw:lw||1});
 const N=s=>neg(s,o);
 R(0,0,W,H,'#ffffff');
 const page=()=>{R(W-MX-132,28,132,46,'#fff',INK,1.5);T('page',`${i+1} / ${n}`,W-MX-132,28,132,46,25,{wt:600,al:'center',va:'mid'})};
 const logo=(x,y,h)=>{if(P.logo)E.push({t:'img',ref:'logo',k:-1,im:{id:P.logo,fit:'contain',ox:0},x,y,w:h*4,h})};
 const pics=(sl.images||[]);
 const pic=(k,x,y,w,h)=>{const im=pics[k],cap=im.caption?34:0;E.push({t:'img',ref:'img'+k,k,im,x,y,w,h:h-cap,tint});im._r=w/(h-cap);if(cap)T('img'+k,im.caption,x,y+h-cap+4,w,30,19,{color:GR,al:'center',min:15})};
 const block=([bl,j],x,y,w,h)=>{const ref='b'+j;E.push({t:'hit',ref,x,y,w,h});
  if(bl.heading&&bl.type!=='callout'){R(x,y+9,12,20,ac);T(ref,bl.heading,x+22,y,w-22,38,25,{wt:700,va:'mid',min:18});L(x,y+42,x+w,y+42,LN,1.2);y+=52;h-=52}
  if(bl.type==='callout'){R(x,y,w,h,'#fff',ac,3,ref);T(ref,'⇒',x+14,y,44,h,34,{color:ac,wt:700,va:'mid',al:'center'});T(ref,N(bl.text),x+70,y+6,w-90,h-12,28,{wt:700,va:'mid',min:18})}
  else if(bl.type==='kpi'){const it=bl.items||[],c=it.length||1,cw=(w-(c-1)*16)/c;it.forEach((q,z)=>{const X=x+z*(cw+16);R(X,y,cw,h,'#fff',LN,1.5);R(X,y,cw,5,ac);if(q.icon)E.push({t:'icon',ref,id:q.icon,x:X+cw-60,y:y+14,w:46,h:46,c:ac});T(ref,q.label,X+14,y+12,cw-28-(q.icon?52:0),34,21,{color:GR,min:15,va:'mid'});T(ref,N(q.value),X+14,y+44,cw-28,h-88,46,{wt:700,va:'mid',min:20,lh:1.12});T(ref,N(q.sub||''),X+14,y+h-42,cw-28,34,20,{color:GR,min:14,va:'mid'})})}
  else if(bl.type==='bullets'){const it=(bl.items||[]).filter(Boolean).map(N),lh=1.36;let s=29;const calc=()=>it.map(t=>wrap(t,w-34,s,400));let ls=calc();const gap=()=>s*.42,tot=()=>ls.reduce((a,l)=>a+l.length*s*lh+gap(),0);while(tot()>h&&s>18){s--;ls=calc()}if(tot()>h+4)warn.push(ref);const extra=Math.min(38,Math.max(0,(h-tot())/Math.max(1,it.length)));let Y=y;it.forEach((t,z)=>{const hh=ls[z].length*s*lh;if(Y+hh>y+h+6)return;E.push({t:'text',ref,text:'●',x,y:Y,w:26,h:s*lh,size:s*.6,lines:['●'],wt:400,lh:lh/.6,color:ac,al:'left',va:'top'});E.push({t:'text',ref,text:t,x:x+30,y:Y,w:w-30,h:hh,size:s,lines:ls[z],wt:400,lh,color:INK,al:'left',va:'top'});Y+=hh+gap()+extra})}
  else if(bl.type==='flow'){const it=bl.steps||[],c=it.length||1,ar=34,vert=w/c<210,cw=vert?w:(w-(c-1)*ar)/c,ch=vert?(h-(c-1)*26)/c:Math.min(h,360);it.forEach((q,z)=>{const X=vert?x:x+z*(cw+ar),Y=vert?y+z*(ch+26):y;
    if(vert){const tw=Math.min(240,w*.36);R(X,Y,tw,ch,ac);T(ref,q.title,X+8,Y,tw-16,ch,23,{color:'#fff',wt:600,al:'center',va:'mid',min:15});R(X+tw,Y,cw-tw,ch,'#fff',ac,1.5);T(ref,N(q.text||''),X+tw+14,Y+4,cw-tw-26,ch-8,22,{va:'mid',min:15});if(z<c-1)E.push({t:'poly',c:ac,pts:[[X+w/2-13,Y+ch+6],[X+w/2+13,Y+ch+6],[X+w/2,Y+ch+21]]})}
    else{R(X,Y,cw,58,ac);if(q.icon)E.push({t:'icon',ref,id:q.icon,x:X+12,y:Y+9,w:40,h:40,c:'#ffffff'});T(ref,q.title,X+(q.icon?56:8),Y,cw-(q.icon?64:16),58,24,{color:'#fff',wt:600,al:'center',va:'mid',min:15,lh:1.15});R(X,Y+58,cw,ch-58,'#fff',ac,1.5);T(ref,N(q.text||''),X+14,Y+70,cw-28,ch-82,23,{min:16});if(z<c-1)E.push({t:'poly',c:ac,pts:[[X+cw+8,Y+ch/2-16],[X+cw+26,Y+ch/2],[X+cw+8,Y+ch/2+16]]})}})}
  else if(bl.type==='chart'){const ch=bl.cap?50:0;E.push({t:'chart',ref,b:bl,x,y,w,h:h-ch,ac});if(ch){R(x,y+h-46,w,46,'#fff6c9');T(ref,N(bl.cap),x+10,y+h-46,w-20,46,20,{wt:600,al:'center',va:'mid',min:13,lh:1.15})}}
  else if(bl.type==='sign'){const it=(bl.items||[]).slice(0,6),c=it.length||1,cw=Math.min(210,w/c),hh=Math.min(h,230),X0=x+w-cw*c;it.forEach((q,z)=>{const X=X0+z*cw;R(X,y,cw,42,tint,INK,1.2);T(ref,q.role,X+6,y,cw-12,42,20,{al:'center',va:'mid',wt:600,min:13});R(X,y+42,cw,hh-42,'#fff',INK,1.2);T(ref,q.name||'',X+6,y+hh-66,cw-12,30,18,{al:'center',va:'mid',min:12});T(ref,lb(o,18),X+8,y+hh-34,cw-16,28,16,{color:GR,min:12,va:'mid'})})}
  /* ผังก้างปลา: กระดูกสันหลังแนวนอน ก้างสลับบนล่าง สาเหตุที่ขึ้นต้นด้วย ◎ เป็นสีแดง */
  else if(bl.type==='fish'){const bn=(bl.bones||[]).slice(0,6),hw=Math.min(300,w*.2),my=y+h/2,sx=x+w-hw,c=Math.max(1,Math.ceil(bn.length/2)),cw=(sx-x-10)/c,lh=46,sl2=Math.min(90,cw*.2);L(x,my,sx,my,INK,5);R(sx,my-Math.min(95,h*.24),hw,Math.min(190,h*.48),ac);T(ref,bl.effect,sx+14,my-Math.min(90,h*.23),hw-28,Math.min(180,h*.46),26,{color:'#fff',wt:700,al:'center',va:'mid',min:14});
    bn.forEach((q,z)=>{const up=z%2===0,X=x+(z/2|0)*cw,ex=X+cw-20,tx=ex-sl2,ty=up?y:y+h-lh,ly=up?y+lh:y+h-lh;L(tx,ly,ex,my,INK,2.5);const bw=Math.min(250,cw*.62);R(tx-bw/2,ty,bw,lh,tint,ac,1.5);T(ref,q.name,tx-bw/2+8,ty,bw-16,lh,22,{wt:600,al:'center',va:'mid',min:13});
     const cs=(q.causes||[]).filter(Boolean).slice(0,4),span=Math.abs(my-ly),st=span/(cs.length+.35);cs.forEach((t,k)=>{const f=(k+.85)*st/span,yy=ly+(my-ly)*f,xe=tx+(ex-tx)*f,x0=X+8,hot=/^◎/.test(t);L(x0,yy,xe,yy,hot?'#b7282e':LN,hot?2:1.5);T(ref,t,x0,yy-Math.min(st-4,58),xe-x0-12,Math.min(st-6,56),21,{va:'bot',min:13,lh:1.16,wt:hot?700:400,color:hot?'#b7282e':INK})})})}
  /* กราฟขั้นบันได */
  else if(bl.type==='bridge'){const it=bridgeRun(bl.items);if(!it.some(q=>q.b||q.d))T(ref,'ใส่ตัวเลขเพื่อสร้างกราฟขั้นบันได',x,y,w,h,24,{color:GR,al:'center',va:'mid'});else{const vs=it.flatMap(q=>[q.a,q.b]),mx=Math.max(0,...vs),mn=Math.min(0,...vs),y0=y+58,ph=h-58-70,Y=v=>y0+ph*(mx-v)/((mx-mn)||1),cw=w/it.length,up=bl.low?'#b7282e':BLUE,dn=bl.low?BLUE:'#b7282e';if(bl.unit)T(ref,'('+lb(o,15)+bl.unit+')',x,y-6,300,24,17,{color:GR,min:13});L(x,Y(0),x+w,Y(0),'#777',1.5);
    it.forEach((q,z)=>{const X=x+z*cw+cw*.16,bw=cw*.68,t=Math.min(Y(q.a),Y(q.b)),hh=Math.max(2,Math.abs(Y(q.a)-Y(q.b)));R(X,t,bw,hh,q.total?'#5f6b7a':q.d>=0?up:dn);T(ref,q.total?comma(q.b):(q.d>0?'+':q.d<0?'▲':'')+comma(Math.abs(q.d)),x+z*cw+2,t-31,cw-4,28,22,{al:'center',wt:700,min:12,color:q.total?INK:q.d>=0?up:dn});T(ref,q.name,x+z*cw+6,y+h-62,cw-12,60,20,{al:'center',min:12,lh:1.15});if(z<it.length-1)L(X+bw,Y(q.b),x+(z+1)*cw+cw*.16,Y(q.b),GR,1.2)})}}
  /* ตาราง 2x2: ช่องเรียงซ้ายบน ขวาบน ซ้ายล่าง ขวาล่าง */
  else if(bl.type==='quad'){const x0=x+64,y1=y+h-50,gw=(w-64-14)/2,gh=(h-50-14)/2;L(x0-24,y,x0-24,y1+8,INK,2.5);L(x0-24,y1+8,x+w,y1+8,INK,2.5);T(ref,(bl.x||'')+' (สูง →)',x0,y1+16,w-64,32,20,{al:'right',wt:600,min:13});T(ref,'↑\nสูง',x-4,y+18,42,60,17,{al:'center',color:GR,min:12});T(ref,bl.y||'',x-4,y+gh*.7,42,gh*1.1,18,{al:'center',va:'mid',wt:600,min:11});
    [0,1,2,3].forEach(k=>{const on=bl.pick===k+1,X=x0+(k%2)*(gw+14),Q=y+(k/2|0)*(gh+14);R(X,Q,gw,gh-6,on?ac:'#f1f2f4',on?ac:LN,on?3:1.2);T(ref,(on?'◎ ':'')+((bl.cells||[])[k]||''),X+14,Q+8,gw-28,gh-22,24,{al:'center',va:'mid',min:13,wt:on?700:400,color:on?'#ffffff':INK})})}
  /* พาเรโต: แท่งและเส้นสะสมใช้แกน % เดียวกัน */
  else if(bl.type==='pareto'){const it=(bl.items||[]).map(q=>({n:q.name,v:Math.max(0,+q.value||0)})).filter(q=>q.v>0).sort((a,b)=>b.v-a.v),sum=it.reduce((a,q)=>a+q.v,0);if(!sum)T(ref,'ใส่ตัวเลขเพื่อสร้างพาเรโต',x,y,w,h,24,{color:GR,al:'center',va:'mid'});else{const x0=x+64,pw=w-74,y0=y+34,ph=h-34-74,Y=v=>y0+ph*(1-v/100),cw=pw/it.length;[0,20,40,60,80,100].forEach(v=>{L(x0,Y(v),x0+pw,Y(v),v===80?'#b7282e':v?'#e2e2e2':'#777',v===80?1.5:1);T(ref,v+'%',x,Y(v)-13,56,26,17,{al:'right',va:'mid',color:v===80?'#b7282e':GR})});let cum=0,px,py;const pts=[];it.forEach((q,z)=>{const p=q.v/sum*100,X=x0+z*cw,was=cum;cum+=p;R(X+cw*.14,Y(p),cw*.72,ph*p/100,was<79.99?ac:'#a3a9b3');T(ref,comma(q.v),X+cw*.14,Y(p)+(ph*p/100>34?6:-28),cw*.72,24,18,{al:'center',wt:600,min:11,color:ph*p/100>34?'#ffffff':INK});T(ref,q.n,X+4,y0+ph+8,cw-8,60,19,{al:'center',min:12,lh:1.15});pts.push([X+cw/2,Y(cum),cum])});pts.forEach(([a,c2,v],z)=>{if(z)L(px,py,a,c2,INK,2.5);px=a;py=c2});pts.forEach(([a,c2,v],z)=>{R(a-5,c2-5,10,10,INK);if(z)T(ref,Math.round(v)+'%',a-40,c2-34,80,26,18,{al:'center',wt:700})})}}
  else if(bl.type==='gantt'||bl.type==='table'){const g=bl.type==='gantt';let cols,rows,marks;
   if(g){const pr=bl.periods||[];cols=[lb(o,10),...pr,lb(o,11)];marks=(bl.tasks||[]).map(t=>[Math.max(1,+t.start||1),Math.min(pr.length,+t.end||+t.start||1)]);rows=(bl.tasks||[]).map(t=>[t.name,...pr.map(()=>''),t.owner||''])}
   else{cols=bl.columns||[];rows=(bl.rows||[]).map(r=>cols.map((_,c)=>N(r[c]??'')));if(bl.total&&rows.length){rows.push(cols.map((_,c)=>{if(!c)return lb(o,12);const v=bl.rows.map(r=>r[c]).filter(q=>q!==''&&q!=null);if(!v.length||v.some(q=>isNaN(toNum(q))))return'';const s=v.reduce((a,q)=>a+toNum(q),0);return num(s,o)+(v.every(q=>/%/.test(q))?'%':'')}))}}
   const nc=cols.length||1,pad=12;const plan=s=>{let cw;if(g){const a=w*.27,z=w*.16;cw=[a,...(bl.periods||[]).map(()=>(w-a-z)/Math.max(1,nc-2)),z]}else{const want=cols.map((c,j)=>Math.min(w*.5,Math.max(56,...[c,...rows.map(r=>r[j])].map(t=>Math.max(...String(t).split('\n').map(q=>mw(q,s,600)))+pad*2+4))));const sum=want.reduce((a,q)=>a+q,0),need=cols.map((c,j)=>Math.min(want[j],Math.max(...[c,...rows.map(r=>r[j])].map(t=>{const u=String(t??'');return Math.max(0,...(u.length<=12?u.split(/\s+/):glue(u)).map(q=>mw(q.trim(),s,600)))+pad*2+4})))),nd=need.reduce((a,q)=>a+q,0);cw=sum>w&&nd<w?need.map((q,j)=>q+(want[j]-q)*(w-nd)/(sum-nd)):want.map(q=>q*w/sum)}
     const wrapRow=(r,wt)=>r.map((t,j)=>wrap(t,cw[j]-pad*2,s,wt));const hl=wrapRow(cols,600),rl=rows.map(r=>wrapRow(r,400));const rh=l=>Math.max(...l.map(q=>q.length))*s*1.28+Math.max(8,s*.5);return{s,cw,hl,rl,hh:rh(hl),rhs:rl.map(rh)}};
   let s=24,p=plan(s);const tot=()=>p.hh+p.rhs.reduce((a,q)=>a+q,0);while(tot()>h&&s>15){s--;p=plan(s)}if(tot()>h+4)warn.push(ref);else{const ex=Math.min(40,(h-tot())/(rows.length+1));if(ex>0){p.hh+=ex*.6;p.rhs=p.rhs.map(q=>q+ex)}}
   const na=cols.map((_,j)=>{const v=rows.map(r=>String(r[j]??'').trim()).filter(q=>q&&!isSym(q));return v.length>0&&v.filter(isNum).length/v.length>=.6&&!v.every(q=>/^25\d\d$/.test(q))});E.push({t:'table',na,ref,x,y,w,h:Math.min(h,tot()),cols,rows,p,marks,ac,tint,total:!!bl.total&&!g,pad,maxh:h,...tableTone(cols,rows,g)})}};
 const board=o.layout==='board';
 if(sl.kind==='cover'&&board){const bl=(sl.blocks||[])[0],has=pics.length>0,cw=has?1080:W-2*MX-80,cx=MX+40;
  T('page',`${i+1} / ${n}`,W-MX-160,26,160,46,27,{wt:700,al:'right',va:'mid'});logo(MX,30,70);T('meta',[b.docNo&&lb(o,16)+b.docNo,b.date].filter(Boolean).join('　'),MX+(P.logo?300:0),34,900,34,21,{color:GR});
  R(0,470,W,H-470,ac);T('titleJa',sl.titleJa,cx,150,cw,42,27,{al:has?'left':'center',color:ac,wt:600});T('title',sl.title,cx,200,cw,240,76,{wt:700,lh:1.24,min:34,va:'mid',al:has?'left':'center'});if(has)pic(0,W-MX-600,110,600,338);
  T('lead',sl.lead,MX+80,500,W-2*MX-160,bl?120:170,34,{color:'#ffffff',al:'center',va:'mid',min:20});
  const inf=[b.org,b.dept,b.author,b.period].filter(Boolean).join('　|　');
  if(bl)block([bl,0],MX+20,640,W-2*MX-40,310);else if(o.stamp)[lb(o,7),lb(o,8),lb(o,9)].forEach((q,j)=>{const X=W/2-240+j*160;R(X,720,160,42,tint,INK,1.2);T('stamp',q,X,720,160,42,21,{al:'center',va:'mid'});R(X,762,160,150,'#fff',INK,1.2)});
  T('meta',inf,MX+40,970,W-2*MX-80,34,22,{color:'#ffffff',al:'center',va:'mid'});T('note',N([sl.note,o.secret?'社外秘 เอกสารภายใน':''].filter(Boolean).join('　')),MX+40,1012,W-2*MX-80,40,18,{color:'#dfe6f2',al:'center',min:14});return{E,warn}}
 if(sl.kind==='cover'){
  page();const has=pics.length>0,tw=has?1020:W-2*MX-120;
  T('meta',b.recipient?b.recipient+(o.lang==='ja'?' 御中':''):'',MX+40,96,900,40,26);
  T('meta',[b.docNo&&lb(o,16)+b.docNo,b.date].filter(Boolean).join('　'),W-MX-760,96,600,36,22,{al:'right',color:GR});
  logo(MX+40,180,84);R(0,300,16,300,ac);
  T('titleJa',sl.titleJa,MX+40,296,tw,44,28,{color:ac,wt:600});T('title',sl.title,MX+40,346,tw,176,66,{wt:700,lh:1.28,min:34,va:'top'});
  T('lead',sl.lead,MX+40,534,tw,84,30,{color:GR});
  if(has)pic(0,W-MX-700,210,700,460);
  L(MX+40,700,W-MX,700,INK,1.5);
  const info=[b.org,b.dept,b.author,b.area,b.period].map((v,j)=>[lb(o,2+j),v]).filter(r=>r[1]);
  info.forEach(([k,v],j)=>{T('meta',k,MX+40,728+j*48,150,40,24,{color:GR,va:'mid'});T('meta',v,MX+200,728+j*48,720,40,25,{wt:600,va:'mid'})});
  if(o.stamp){const bw=150,x0=W-MX-bw*3;[lb(o,7),lb(o,8),lb(o,9)].forEach((s,j)=>{R(x0+j*bw,740,bw,44,tint,INK,1.2);T('stamp',s,x0+j*bw,740,bw,44,21,{al:'center',va:'mid'});R(x0+j*bw,784,bw,150,'#fff',INK,1.2)})}
  T('note',N(sl.note||''),MX+40,1000,1300,44,18,{color:GR,min:14});if(o.secret)T('meta','社外秘　เอกสารภายใน',W-MX-420,1010,420,34,20,{al:'right',color:ac,wt:600});
  return{E,warn}}
 let y=170,leadY=0;
 if(board){T('page',`${i+1} / ${n}`,W-MX-160,24,160,50,28,{wt:700,al:'right',va:'mid'});logo(MX,20,56);const lx=MX+(P.logo?236:0);T('meta',[b.org,b.dept].filter(Boolean).join('　'),lx,16,360,28,18,{color:GR,min:13});T('titleJa',sl.titleJa,lx,46,360,30,19,{color:GR,min:13});T('title',sl.title,480,14,W-960,68,42,{wt:700,va:'mid',al:'center',min:24,lh:1.15});R(0,90,W,5,ac);y=114;if(sl.lead)leadY=sl.lead2?920:946}
 else{ page();logo(MX,26,48);T('meta',[b.org,b.dept].filter(Boolean).join('　'),MX+(P.logo?206:0),34,900,32,20,{color:GR,min:16});T('meta',b.date,W-MX-450,34,300,32,20,{color:GR,al:'right'});
 R(MX,96,14,44,ac);const jw=sl.titleJa?Math.min(520,mw(sl.titleJa,24,400)+10):0;
 T('title',sl.title,MX+30,84,W-2*MX-50-jw,66,42,{wt:700,va:'mid',min:26,lh:1.2});T('titleJa',sl.titleJa,W-MX-jw,100,jw,40,24,{al:'right',color:GR});
 R(MX,152,W-2*MX,4,ac);
 if(sl.lead){R(MX,y,W-2*MX,70,tint);R(MX,y,96,70,ac);T('lead',lb(o,0),MX,y,96,70,25,{color:'#fff',wt:600,al:'center',va:'mid'});T('lead',N(sl.lead),MX+116,y+4,W-2*MX-134,62,28,{wt:600,va:'mid',min:19,lh:1.22});y+=88}}
 let tri=false;const foot=[];if(sl.note)foot.push('※ '+N(sl.note));if(sl.source)foot.push(lb(o,1)+sl.source);
 let bot=leadY?leadY-16:1004,x=MX,w=W-2*MX;const blocks=sl.blocks||[],k=pics.length;
 if(k){const pos=sl.imgPos||'right',empty=!blocks.length;if(pos==='bottom'||empty){const cols=empty?Math.ceil(Math.sqrt(k)):k,rows=Math.ceil(k/cols),hh=empty?bot-y:270,cw=(w-(cols-1)*20)/cols,rh=(hh-(rows-1)*16)/rows,y0=bot-hh;pics.forEach((_,j)=>pic(j,x+(j%cols)*(cw+20),y0+(j/cols|0)*(rh+16),cw,rh));if(!empty)bot-=hh+18}
  else{const iw=k>2?780:520,cols=k>2?2:1,rows=Math.ceil(k/cols),ix=pos==='left'?x:x+w-iw,cw=(iw-(cols-1)*16)/cols,rh=(bot-y-(rows-1)*16)/rows;pics.forEach((_,j)=>pic(j,ix+(j%cols)*(cw+16),y+(j/cols|0)*(rh+16),cw,rh));if(pos==='left')x+=iw+28;w-=iw+28}}
 const top=[],mid=[],end=[];blocks.forEach((bl,j)=>(bl.type==='kpi'?top:bl.type==='callout'?end:mid).push([bl,j]));
 if(top.length){const kh=Math.min(156,(bot-y)*.3);top.forEach(q=>{const hh=kh+(q[0].heading?52:0);block(q,x,y,w,hh);y+=hh+20})}
 if(end.length){const eh=74;[...end].reverse().forEach(q=>{bot-=eh;block(q,x,bot,w,eh);bot-=18})}
 const h=bot-y,m=mid.length,g=36;
 if(sl.arr==='grid'&&m>3){const c=m>4?3:2,rw=Math.ceil(m/c),cw=(w-g*(c-1))/c,hh=(h-20*(rw-1))/rw;mid.forEach((q,j)=>block(q,x+(j%c)*(cw+g),y+(j/c|0)*(hh+20),cw,hh))}
 else if(sl.arr==='bca'&&m>3){const hh=h*.58,cw=(w-2*g)/3,rest=mid.slice(3),y2=y+hh+22,h2=h-hh-22;mid.slice(0,3).forEach((q,j)=>{block(q,x+j*(cw+g),y,cw,hh);if(j<2)E.push({t:'poly',c:ac,pts:[[x+(j+1)*cw+j*g+9,y+hh/2-16],[x+(j+1)*cw+j*g+27,y+hh/2],[x+(j+1)*cw+j*g+9,y+hh/2+16]]})});const f=rest.map(q=>q[0].type==='gantt'?1.8:1),s=f.reduce((a,q)=>a+q,0);let X=x;rest.forEach((q,j)=>{const ww=(w-g*(rest.length-1))*f[j]/s;block(q,X,y2,ww,h2);X+=ww+g})}
 else if(m===1)block(mid[0],x,y,w,h);
 else if(m){const wide=w>1000&&!mid.some(q=>q[0].type==='gantt')||m>3,f=mid.filter(q=>q[0].type==='flow'&&w/((q[0].steps||[]).length||1)>200);
  if(m===2&&f.length===1){const o2=mid.find(q=>q!==f[0]),fh=Math.min(h*.45,320),first=mid[0]===f[0];block(f[0],x,first?y:y+h-fh,w,fh);block(o2,x,first?y+fh+20:y,w,h-fh-20)}
  else if(!wide){const hh=(h-(m-1)*20)/m;mid.forEach((q,j)=>block(q,x,y+j*(hh+20),w,hh))}
  else{const r=sl.ratio||50,lw=(w-g)*r/100,rw=w-g-lw,left=m===2?[mid[0]]:m===3?[mid[0]]:mid.filter((_,j)=>j%2===0),right=mid.filter(q=>!left.includes(q));const col=(a,X,ww)=>{const hh=(h-(a.length-1)*20)/a.length;a.forEach((q,j)=>block(q,X,y+j*(hh+20),ww,hh))};col(left,x,lw);col(right,x+lw+g,rw)}}
 const used=E.some(e=>e.t==='text'&&/▲\d/.test(e.text)||e.t==='table'&&e.rows.some(r=>r.some(c=>/▲\d/.test(c)))||e.t==='chart'&&o.tri&&e.b.series.some(s=>s.values.some(v=>v<0)));if(used)foot.unshift(lb(o,13));
 if(E.some(e=>e.t==='table'&&e.rows.some(r=>r.some(c=>/^[◎×]$/.test(String(c).trim())))||o.scale!=='ach'&&e.t==='table'&&e.rows.some(r=>r.some(c=>/^△$/.test(String(c).trim())))))foot.unshift(lb(o,14));else if(o.scale==='ach'&&E.some(e=>e.t==='table'&&e.rows.some(r=>r.some(c=>/^[■□▲△○]$/.test(String(c).trim())))))foot.unshift(lb(o,17));
 if(leadY){const cr=o.bar==='cream',c1=cr?INK:'#ffffff',two=!!sl.lead2;R(0,leadY,W,two?86:60,cr?'#fff6c9':ac);T('lead',N(sl.lead),MX,leadY+3,W-2*MX,two?48:54,28,{color:c1,wt:600,al:'center',va:'mid',min:18,lh:1.18});if(two)T('lead',N(sl.lead2),MX,leadY+50,W-2*MX,32,20,{color:cr?GR:'#dfe6f2',al:'center',va:'mid',min:14})}
 L(MX,1016,W-MX,1016,LN,1);T('note',foot.join('　'),MX,1022,w===W-2*MX&&!o.secret?W-2*MX:W-2*MX-(o.secret?280:0),46,18,{color:GR,min:13,lh:1.25});if(o.secret)T('meta','社外秘',W-MX-200,1022,200,30,20,{al:'right',color:ac,wt:600});
 return{E,warn}}

/* วาดกราฟ */
function chartGeom(b){const cats=b.cats||[],ser=(b.series||[]).filter(s=>s.values);return{cats,ser}}
function nice(max,min){const r=(max-min)||1,p=10**Math.floor(Math.log10(r/4)),m=r/4/p,st=(m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*p;return{st,hi:Math.ceil(max/st-1e-9)*st,lo:Math.floor(min/st+1e-9)*st}}
function drawChart(c,e,o){const{b,x,y,w,h,ac}=e,{cats,ser}=chartGeom(b);if(!cats.length||!ser.length)return;
 const f=(s,wt)=>c.font=`${wt||400} ${s}px ${FF}`,tx=(t,X,Y,al,col,s,wt)=>{f(s||18,wt);c.fillStyle=col||INK;c.textAlign=al||'left';c.fillText(t,X,Y)};c.textBaseline='alphabetic';
 const col=j=>ser.length===1&&b.chart!=='donut'?ac:SER[j%8];
 if(b.unit)tx(`(${lb(o,15)}${b.unit})`,x,y+18,'left',GR,18);
 let top=y+34;if(ser.length>1&&b.chart!=='donut'){let X=x+w;[...ser].map((s,j)=>[s,j]).reverse().forEach(([s,j])=>{f(18);X-=c.measureText(s.name).width;tx(s.name,X,y+18,'left',INK,18);X-=24;c.fillStyle=col(j);c.fillRect(X,y+5,16,14);X-=20})}
 const has=v=>v!==null&&v!==''&&v!==undefined&&!isNaN(+v),vals=ser.flatMap(s=>s.values.filter(has).map(Number)),lab=v=>num(v,o);
 if(b.chart==='donut'){const v=ser[0].values.map(q=>Math.max(0,+q||0)),sum=v.reduce((a,q)=>a+q,0)||1,R=Math.min(h-40,w*.45)/2,cx=x+R+10,cy=top+(h-34)/2;let a=-Math.PI/2;v.forEach((q,j)=>{const z=a+q/sum*Math.PI*2;c.beginPath();c.arc(cx,cy,R,a,z);c.arc(cx,cy,R*.58,z,a,true);c.closePath();c.fillStyle=SER[j%8];c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();a=z});
  f(20);const lx=cx+R+64,two=cats.some((t,j)=>c.measureText(t+lab(v[j])+' (100%)').width+24>x+w-lx);const rh=Math.min(two?62:44,(h-40)/v.length),y0=cy-rh*v.length/2;v.forEach((q,j)=>{const X=cx+R+36,Y=y0+j*rh+rh/2;c.fillStyle=SER[j%8];c.fillRect(X,Y-9,18,18);const pc=lab(q)+(b.unit==='%'?'%':` (${comma(Math.round(q/sum*1000)/10)}%)`);const nm=fit(cats[j],x+w-X-32,24,20,13,400,1.1);if(two){tx(nm.lines[0],X+28,Y-4,'left',INK,nm.size);tx(pc,X+28,Y+19,'left',INK,20,600)}else{tx(cats[j],X+28,Y+7,'left',INK,20);tx(pc,x+w-4,Y+7,'right',INK,20,600)}});return}
 if(b.chart==='hbar'){const n=cats.length,m=ser.length;f(20);const lw=Math.min(w*.36,Math.max(...cats.map(t=>c.measureText(t).width))+16);const mx=Math.max(0,...vals),mn=Math.min(0,...vals);f(20,600);const vw=Math.max(...vals.map(v=>c.measureText(lab(v)).width))+14;const x0=x+lw,aw=w-lw-vw-(mn<0?vw:0),z0=x0+(mn<0?vw:0),sc=aw/((mx-mn)||1),z=z0-mn*sc,rh=(h-38)/n,bh=Math.min(34,rh*.72/m);
  cats.forEach((t,j)=>{const cy=top+rh*j+rh/2;const s=fit(t,lw-12,rh,20,13,400,1.15);s.lines.forEach((l,q)=>tx(l,x0-12,cy+s.size*.36+(q-(s.lines.length-1)/2)*s.size*1.15,'right',INK,s.size));ser.forEach((q,k)=>{const v=+q.values[j]||0,Y=cy-m*bh/2+k*bh,ww=Math.abs(v)*sc;c.fillStyle=col(k);bar(c,v<0?z-ww:z,Y+1,ww,bh-2,v<0?'l':'r');tx(lab(v),v<0?z-ww-8:z+ww+8,Y+bh/2+7,v<0?'right':'left',INK,Math.min(20,bh+4),600)})});c.strokeStyle='#777';c.lineWidth=1.5;c.beginPath();c.moveTo(z,top);c.lineTo(z,top+rh*n);c.stroke();return}
 const st=b.chart==='stack',line=b.chart==='line',sums=cats.map((_,j)=>ser.reduce((a,s)=>a+Math.max(0,+s.values[j]||0),0));let mx=st?Math.max(...sums):Math.max(0,...vals),mn=Math.min(0,...vals);if(line&&mn===0){const lo=Math.min(...vals);if(lo>0&&lo>mx*.6)mn=lo-(mx-lo)*.6}const nz=nice(mx*1.08,mn);mx=nz.hi;mn=nz.lo;
 f(17);let gw=0;for(let v=mn;v<=mx+nz.st/2;v+=nz.st)gw=Math.max(gw,c.measureText(lab(v)).width);const X0=x+gw+14,aw=w-gw-20-(line&&ser.length>1?34:0),bw=aw/cats.length;const cl=cats.map(t=>fit(t,bw-6,46,19,12,400,1.15)),ah=h-34-54,Y=v=>top+ah-(v-mn)/(mx-mn)*ah;
 for(let v=mn;v<=mx+nz.st/2;v+=nz.st){c.strokeStyle=Math.abs(v)<1e-9?'#777':'#dedede';c.lineWidth=1.2;c.beginPath();c.moveTo(X0,Y(v));c.lineTo(X0+aw,Y(v));c.stroke();tx(lab(v),X0-10,Y(v)+6,'right',GR,17)}
 cats.forEach((t,j)=>cl[j].lines.forEach((l,q)=>tx(l,X0+bw*(j+.5),top+ah+24+q*cl[j].size*1.15,'center',INK,cl[j].size)));
 const base=Y(Math.max(0,mn));
 if(line){const ends=[];ser.forEach((s,k)=>{c.strokeStyle=col(k);c.lineWidth=4;c.lineJoin='round';c.beginPath();let pen=0;s.values.forEach((v,j)=>{if(!has(v)){pen=0;return}c[pen?'lineTo':'moveTo'](X0+bw*(j+.5),Y(+v));pen=1});c.stroke();const last=s.values.reduce((a,v,j)=>has(v)?j:a,0);s.values.forEach((v,j)=>{if(!has(v))return;const X=X0+bw*(j+.5);c.beginPath();c.arc(X,Y(+v),6.5,0,7);c.fillStyle=col(k);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();if(ser.length===1&&bw>54)tx(lab(+v),X,Y(+v)-14,'center',INK,18,600)});if(ser.length>1)ends.push([X0+bw*(last+.5),Y(+s.values[last]),lab(+s.values[last]),last])});ends.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);ends.forEach((q,j)=>{const p=ends[j-1];q[4]=p&&p[3]===q[3]?Math.max(q[1],p[4]+21):q[1]-(ends.filter(z=>z[3]===q[3]).length>1?14:20);tx(q[2],q[0]+12,q[4]+6,q[3]===cats.length-1?'left':'center',INK,17,600)});return}
 const m=st?1:ser.length,uw=Math.min(84,bw*.7/m);
 cats.forEach((_,j)=>{const cx=X0+bw*(j+.5);let acc=0;ser.forEach((s,k)=>{const v=+s.values[j]||0;c.fillStyle=col(k);if(st){const y1=Y(acc+v),y2=Y(acc);c.fillRect(cx-uw/2,y1+(k?0:0),uw,Math.max(0,y2-y1-2));acc+=v;if(y2-y1>26&&uw>56){tx(lab(v),cx,(y1+y2)/2+6,'center',k===0||k===5||k===6?'#fff':INK,Math.min(17,uw/4.4),600)}if(k===ser.length-1)tx(lab(sums[j]),cx,y1-9,'center',INK,18,600)}
  else{const X=cx-m*uw/2+k*uw,y1=Y(Math.max(v,0)),hh=Math.abs(Y(v)-base);bar(c,X+1.5,v>=0?y1:base,uw-3,hh,v>=0?'t':'b');const tl=lab(v);f(18,600);const s=Math.min(18,18*(m>1?uw:bw)/(c.measureText(tl).width+6));if(s>=11)tx(tl,X+uw/2,v>=0?y1-9:base+hh+20,'center',INK,s,600)}})})}
function bar(c,x,y,w,h,s){const r=Math.min(4,w/2,h/2);c.beginPath();const k={t:[r,r,0,0],b:[0,0,r,r],r:[0,r,r,0],l:[r,0,0,r]}[s];if(c.roundRect)c.roundRect(x,y,Math.max(0,w),Math.max(0,h),k);else c.rect(x,y,w,h);c.fill()}

function crop(im,img,w,h){const z=Math.max(.2,+im.zoom||1),s=(im.fit==='contain'?Math.min(w/img.width,h/img.height):Math.max(w/img.width,h/img.height))*z,dw=img.width*s,dh=img.height*s;return[(w-dw)*(im.ox??50)/100,(h-dh)*(im.oy??50)/100,dw,dh]}
function drawText(c,e){c.font=`${e.wt} ${e.size}px ${FF}`;c.fillStyle=e.color;c.textAlign=e.al;c.textBaseline='alphabetic';const lh=e.size*e.lh,X=e.al==='center'?e.x+e.w/2:e.al==='right'?e.x+e.w:e.x,Y=e.va==='mid'?e.y+(e.h-lh*e.lines.length)/2:e.va==='bot'?e.y+e.h-lh*e.lines.length:e.y;e.lines.forEach((l,j)=>c.fillText(l,X,Y+lh*j+lh/2+e.size*.36))}
function drawTable(c,e){const{p,pad}=e;let y=e.y;const row=(lines,h,hd,ri)=>{if(y+h>e.y+e.maxh+6)return;let x=e.x;lines.forEach((ls,j)=>{const w=p.cw[j],tn=cellTone(e,hd,ri,j);c.fillStyle=tn.fill;c.fillRect(x,y,w,h);const mk=e.marks&&!hd&&e.marks[ri]&&j>=e.marks[ri][0]&&j<=e.marks[ri][1]&&j<lines.length-1;if(mk){c.fillStyle=tn.mark;c.fillRect(x+(j===e.marks[ri][0]?6:0),y+h*.3,w-(j===e.marks[ri][0]?6:0)-(j===e.marks[ri][1]?6:0),h*.4)}c.strokeStyle='#a5a5a5';c.lineWidth=1.2;c.strokeRect(x,y,w,h);
  if(!mk){const raw=hd?e.cols[j]:e.rows[ri][j],sy=!hd&&isSym(raw),nm=!hd&&e.na[j]&&j>0;const s=sy?p.s*1.25:p.s,al=hd||sy||e.marks&&j?'center':nm?'right':'left';c.font=`${tn.bold?600:400} ${s}px ${FF}`;c.fillStyle=tn.color;c.textAlign=al;c.textBaseline='alphabetic';const lh=p.s*1.28,X=al==='center'?x+w/2:al==='right'?x+w-pad:x+pad,Y=y+(h-lh*ls.length)/2;ls.forEach((l,q)=>c.fillText(l,X,Y+lh*q+lh/2+s*.36))}x+=w});y+=h};
 row(p.hl,p.hh,true);p.rl.forEach((l,j)=>row(l,p.rhs[j],false,j));if(e.hot>0){c.strokeStyle=BLUE;c.lineWidth=4;c.strokeRect(e.x+p.cw.slice(0,e.hot).reduce((a,q)=>a+q,0),e.y,p.cw[e.hot],Math.min(e.maxh,y-e.y))}}
const tcache=new WeakMap();function tint(img,col){if(!img)return null;let m=tcache.get(img);if(!m)tcache.set(img,m={});if(!m[col]){const q=document.createElement('canvas');q.width=img.width;q.height=img.height;const g=q.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,q.width,q.height);m[col]=q}return m[col]}
function drawImg(c,e,imgs,ph){const img=imgs[e.im.id];c.save();c.beginPath();c.rect(e.x,e.y,e.w,e.h);c.clip();c.fillStyle=img?'#fff':'#f3f3f3';c.fillRect(e.x,e.y,e.w,e.h);if(img){const[a,b,d,f]=crop(e.im,img,e.w,e.h);c.imageSmoothingQuality='high';c.drawImage(img,e.x+a,e.y+b,d,f)}else if(ph){const f=fit(e.im.prompt||'แตะเพื่อใส่รูป',e.w-60,e.h-110,21,15,400,1.35);drawText(c,{size:26,wt:600,color:GR,al:'center',va:'top',x:e.x,y:e.y+24,w:e.w,h:40,lh:1.3,lines:['กรอบรูป '+(e.k+1)]});drawText(c,{...f,wt:400,color:GR,al:'center',va:'mid',x:e.x+30,y:e.y+70,w:e.w-60,h:e.h-90,lh:1.35})}c.restore();c.strokeStyle=LN;c.lineWidth=img?1:2;if(!img&&ph)c.setLineDash([10,8]);if((img||ph)&&e.ref!=='logo')c.strokeRect(e.x,e.y,e.w,e.h);c.setLineDash([])}
/* วาดทั้งหน้า: sel = ชิ้นที่เลือกอยู่ */
function paint(cv,sl,i,P,imgs,o={}){const s=cv.width/W,c=cv.getContext('2d'),L=layout(sl,i,P);c.setTransform(s,0,0,s,0,0);for(const e of L.E){
 if(e.t==='rect'){if(e.fill){c.fillStyle=e.fill;c.fillRect(e.x,e.y,e.w,e.h)}if(e.stroke){c.strokeStyle=e.stroke;c.lineWidth=e.lw;c.strokeRect(e.x,e.y,e.w,e.h)}}
 else if(e.t==='line'){c.strokeStyle=e.c;c.lineWidth=e.lw;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x2,e.y2);c.stroke()}
 else if(e.t==='poly'){c.fillStyle=e.c;c.beginPath();e.pts.forEach((q,j)=>c[j?'lineTo':'moveTo'](...q));c.fill()}
 else if(e.t==='icon'){const q=tint(imgs[e.id],e.c);if(q)c.drawImage(q,e.x,e.y,e.w,e.h)}else if(e.t==='text')drawText(c,e);else if(e.t==='table')drawTable(c,e);else if(e.t==='chart'){c.save();drawChart(c,e,P.opt);c.restore()}else if(e.t==='img')drawImg(c,e,imgs,!o.out)}
 if(o.sel){const hit=L.E.filter(e=>e.ref===o.sel&&e.w);if(hit.length){const a=Math.min(...hit.map(e=>e.x)),b=Math.min(...hit.map(e=>e.y)),d=Math.max(...hit.map(e=>e.x+e.w)),f=Math.max(...hit.map(e=>e.y+e.h));c.strokeStyle='#257de0';c.lineWidth=4;c.strokeRect(a-6,b-6,d-a+12,f-b+12)}}
 return L}
