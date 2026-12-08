/* Rezeptbuch: Auswertung (Ernährung und Training) mit selbst gezeichneten SVG-Diagrammen, dazu Datensicherung.
   Liest die Daten von Tracker und Training direkt aus dem Gerätespeicher. */
window.createAnalyse=function(ctx){
const {esc,store,toast}=ctx;
const BACKUP_KEYS=["rb-tracker","rb-training","rb-fav-ov","rb-list"];
let tab="ernaehrung",range=30,exKey=null,observers=[];
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const n0=x=>Math.round(x).toLocaleString("de-DE");
const n1=x=>(Math.round(x*10)/10).toLocaleString("de-DE");
const short=k=>parseKey(k).toLocaleDateString("de-DE",{day:"numeric",month:"numeric"});
const long=k=>parseKey(k).toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
const daysBack=n=>{const out=[],d=new Date();d.setHours(12);for(let i=n-1;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);out.push(dkey(x))}return out};

/* ===== Daten ===== */
const tracker=()=>Object.assign({goals:{kcal:2000,prot:120},days:{}},store.get("rb-tracker",{})||{});
const training=()=>Object.assign({sessions:[],custom:[]},store.get("rb-training",{})||{});
const exName=(k,tr)=>k.startsWith("lib:")?k.slice(4):((tr.custom.find(c=>c.key===k)||{}).name||"Eigene Übung");
const exType=(k,tr)=>{const c=tr.custom.find(c=>c.key===k);if(c)return c.type;return /Plank/.test(k)?"z":/Liegestütze|^lib:Dips$|Klimmzüge|Rückenstrecker|Crunches$|Beinheben|Russian|Ab Wheel|Dips an der Bank/.test(k)?"k":"g"};
const sessDay=s=>dkey(new Date(s.end||s.start));

/* ===== Diagramme ===== */
function columns(fig,pts,o){
 /* pts: [{k,v|null}], o: {goal,color,unit,fmt,label} */
 const draw=()=>{
  const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;
  const narrow=W<520,L=narrow?34:44,R=8,Tp=14,B=24,iw=W-L-R,ih=H-Tp-B;
  const vals=pts.map(p=>p.v).filter(v=>v!=null);
  const max=niceMax(Math.max(o.goal||0,...vals,1)),y=v=>Tp+ih-v/max*ih;
  const band=iw/pts.length,bw=Math.max(2,Math.min(24,band-2));
  const ticks=[0,max/2,max];
  const every=Math.ceil(pts.length/(narrow?6:10));
  let s=`<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.label)}">`;
  ticks.forEach(t=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${L-6}" y="${y(t)+4}" class="ytick">${n0(t)}</text>`});
  pts.forEach((p,i)=>{const x=L+band*i+(band-bw)/2;
   if(p.v!=null&&p.v>0){const h=Math.max(1,ih*p.v/max),r=Math.min(4,bw/2,h);
    s+=`<path d="M${x},${Tp+ih}V${Tp+ih-h+r}Q${x},${Tp+ih-h} ${x+r},${Tp+ih-h}H${x+bw-r}Q${x+bw},${Tp+ih-h} ${x+bw},${Tp+ih-h+r}V${Tp+ih}Z" fill="${o.color}" class="mark" data-i="${i}"/>`}
   if(i%every===0||i===pts.length-1)s+=`<text x="${L+band*i+band/2}" y="${H-6}" class="xtick">${esc(o.xl?o.xl(p):short(p.k))}</text>`;
   s+=`<rect x="${L+band*i}" y="${Tp}" width="${band}" height="${ih}" fill="transparent" class="hit" data-i="${i}"/>`});
  if(o.goal){s+=`<line x1="${L}" x2="${W-R}" y1="${y(o.goal)}" y2="${y(o.goal)}" class="goal"/>`}
  s+=`</svg><div class="ctip" hidden></div>`;
  fig.innerHTML=s;hover(fig,pts,o,i=>L+band*i+band/2);
 };
 observe(fig,draw);
}
function line(fig,pts,o){
 /* pts: [{k,v,detail}] in zeitlicher Reihenfolge */
 const draw=()=>{
  const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;
  const narrow=W<520,L=narrow?34:44,R=narrow?40:52,Tp=14,B=24,iw=W-L-R,ih=H-Tp-B;
  const vals=pts.map(p=>p.v),lo=Math.min(...vals),hi=Math.max(...vals);
  const pad=(hi-lo)*0.15||Math.max(1,hi*0.1),mn=Math.max(0,niceMin(lo-pad)),mx=niceMax(hi+pad);
  const x=i=>pts.length===1?L+iw/2:L+iw*i/(pts.length-1),y=v=>Tp+ih-(v-mn)/(mx-mn)*ih;
  const every=Math.ceil(pts.length/(narrow?5:8));
  let s=`<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.label)}">`;
  [mn,(mn+mx)/2,mx].forEach(t=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${L-6}" y="${y(t)+4}" class="ytick">${n1(t)}</text>`});
  s+=`<path d="${pts.map((p,i)=>(i?"L":"M")+x(i)+","+y(p.v)).join("")}" fill="none" stroke="${o.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach((p,i)=>{if(i%every===0||i===pts.length-1)s+=`<text x="${x(i)}" y="${H-6}" class="xtick">${esc(short(p.k))}</text>`});
  pts.forEach((p,i)=>{s+=`<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="${o.color}" class="dot"/>`});
  const lp=pts[pts.length-1];s+=`<text x="${x(pts.length-1)+8}" y="${y(lp.v)+4}" class="endl">${esc(n1(lp.v))}</text>`;
  const step=pts.length>1?iw/(pts.length-1):iw;
  pts.forEach((p,i)=>{s+=`<rect x="${x(i)-Math.max(12,step/2)}" y="${Tp}" width="${Math.max(24,step)}" height="${ih}" fill="transparent" class="hit" data-i="${i}"/>`});
  s+=`<line class="xhair" y1="${Tp}" y2="${Tp+ih}" x1="0" x2="0" style="display:none"/></svg><div class="ctip" hidden></div>`;
  fig.innerHTML=s;hover(fig,pts,o,x);
 };
 observe(fig,draw);
}
function niceMax(v){const p=Math.pow(10,Math.floor(Math.log10(v)));const f=v/p;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p}
function niceMin(v){if(v<=0)return 0;const p=Math.pow(10,Math.floor(Math.log10(v)));return Math.floor(v/p)*p}
function hover(fig,pts,o,cx){
 const tip=fig.querySelector(".ctip"),xh=fig.querySelector(".xhair");
 const show=i=>{const p=pts[i];if(!p)return;
  tip.replaceChildren();const b=document.createElement("b");b.textContent=p.v==null?(o.empty||"Keine Einträge"):o.fmt(p.v);
  const sm=document.createElement("span");sm.textContent=long(p.k)+(p.detail?" · "+p.detail:"");tip.append(b,sm);tip.hidden=false;
  const x=cx(i),w=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(fig.clientWidth-w,x-w/2))+"px";
  fig.querySelectorAll(".mark").forEach(m=>m.classList.toggle("on",+m.dataset.i===i));
  if(xh){xh.setAttribute("x1",x);xh.setAttribute("x2",x);xh.style.display=""}};
 const hide=()=>{tip.hidden=true;fig.querySelectorAll(".mark.on").forEach(m=>m.classList.remove("on"));if(xh)xh.style.display="none"};
 fig.querySelectorAll(".hit").forEach(h=>{h.addEventListener("pointerenter",()=>show(+h.dataset.i));h.addEventListener("pointerdown",()=>show(+h.dataset.i))});
 fig.addEventListener("pointerleave",hide);
 fig.tabIndex=0;let cur=-1;
 fig.onkeydown=e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();cur=Math.max(0,Math.min(pts.length-1,cur+(e.key==="ArrowRight"?1:-1)));show(cur)}else if(e.key==="Escape")hide()};
 fig.onblur=hide;
}
function observe(el,fn){const ro=new ResizeObserver(()=>fn());ro.observe(el);observers.push(ro);fn()}
const stop=()=>{observers.forEach(o=>o.disconnect());observers=[]};

/* ===== Ansichten ===== */
function view(){
 return `<header class="top"><div class="wrap"><div><h1>Auswertung</h1><p>Wie lief es mit Ernährung und Training? Alles wird aus den Daten auf diesem Gerät berechnet.</p></div></div></header>
 <main class="wrap ana"><div class="filters"><div class="seg" role="group" aria-label="Bereich">${[["ernaehrung","Ernährung"],["training","Training"]].map(t=>`<button data-tab="${t[0]}" aria-pressed="${tab===t[0]}">${t[1]}</button>`).join("")}</div>
 <div class="seg" role="group" aria-label="Zeitraum">${[7,30,90].map(r=>`<button data-range="${r}" aria-pressed="${range===r}">${r} Tage</button>`).join("")}</div></div>
 <div id="abody"></div>
 <section class="box backup"><h3>Daten sichern</h3><p class="note">Deine Einträge liegen nur auf diesem Gerät. Mit einer Sicherungsdatei kannst du sie aufheben oder auf ein neues Gerät mitnehmen.</p>
 <div class="acts"><button class="mini" id="bexport">Sicherung erstellen</button><label class="mini file">Sicherung laden<input type="file" id="bimport" accept="application/json,.json"></label></div>
 <div id="bconfirm"></div><p class="msg" id="bmsg" aria-live="polite"></p></section></main>`;
}
function draw(){
 stop();const b=document.getElementById("abody");if(!b)return;
 b.innerHTML=tab==="ernaehrung"?nutrition():trainingView();
 b.querySelectorAll("[data-chart]").forEach(f=>{const c=CHARTS[f.dataset.chart];if(c)c(f)});
 const sel=b.querySelector("#exsel");if(sel)sel.addEventListener("change",()=>{exKey=sel.value;draw()});
}
let CHARTS={};
function stat(label,value,sub){return `<div class="stat"><span>${label}</span><b>${value}</b>${sub?`<small>${sub}</small>`:""}</div>`}
function nutrition(){
 const t=tracker(),g=t.goals,keys=daysBack(range);
 const pts=keys.map(k=>{const l=t.days[k]||[];return l.length?{k,kcal:l.reduce((s,e)=>s+e.kcal,0),prot:l.reduce((s,e)=>s+e.prot,0)}:{k,kcal:null,prot:null}});
 const logged=pts.filter(p=>p.kcal!=null);
 if(!logged.length)return `<section class="box"><h3>Noch keine Einträge</h3><p class="note">Sobald du im Tracker Essen einträgst, siehst du hier deine Kalorien und dein Eiweiß im Verlauf.</p></section>`;
 const avgK=logged.reduce((s,p)=>s+p.kcal,0)/logged.length,avgP=logged.reduce((s,p)=>s+p.prot,0)/logged.length;
 const inK=logged.filter(p=>p.kcal<=g.kcal).length,inP=logged.filter(p=>p.prot>=g.prot).length;
 CHARTS={kcal:f=>columns(f,pts.map(p=>({k:p.k,v:p.kcal})),{goal:g.kcal,color:"var(--c-kcal)",fmt:v=>n0(v)+" kcal",label:"Kalorien pro Tag"}),
  prot:f=>columns(f,pts.map(p=>({k:p.k,v:p.prot})),{goal:g.prot,color:"var(--c-prot)",fmt:v=>n1(v)+" g Eiweiß",label:"Eiweiß pro Tag"})};
 return `<div class="stats">${stat("Ø Kalorien pro Tag",n0(avgK),`Ziel ${n0(g.kcal)} kcal`)}${stat("Ø Eiweiß pro Tag",n1(avgP)+"&#8239;g",`Ziel ${n0(g.prot)} g`)}
 ${stat("Im Kalorienziel",`${inK} von ${logged.length}`,"Tagen mit Einträgen")}${stat("Eiweißziel erreicht",`${inP} von ${logged.length}`,"Tagen mit Einträgen")}</div>
 <div class="charts"><section class="box"><h3>Kalorien pro Tag</h3><p class="note">Die Linie zeigt dein Ziel von ${n0(g.kcal)} kcal. Tage ohne Einträge bleiben leer.</p><div class="fig" data-chart="kcal"></div></section>
 <section class="box"><h3>Eiweiß pro Tag</h3><p class="note">Die Linie zeigt dein Ziel von ${n0(g.prot)} g.</p><div class="fig" data-chart="prot"></div></section></div>
 <details class="box tbl"><summary>Als Tabelle anzeigen</summary><div class="scroll"><table><thead><tr><th>Tag</th><th>Kalorien</th><th>Eiweiß</th></tr></thead><tbody>
 ${logged.slice().reverse().map(p=>`<tr><td>${esc(long(p.k))}</td><td>${n0(p.kcal)} kcal</td><td>${n1(p.prot)} g</td></tr>`).join("")}</tbody></table></div></details>`;
}
function trainingView(){
 const tr=training(),keys=daysBack(range),from=keys[0];
 const sess=tr.sessions.filter(s=>sessDay(s)>=from);
 if(!tr.sessions.length)return `<section class="box"><h3>Noch keine Trainings</h3><p class="note">Sobald du ein Training beendest, siehst du hier deine Gewichte, dein Volumen und wie oft du trainierst.</p></section>`;
 const vol=s=>Object.values(s.sets).reduce((v,l)=>v+l.filter(x=>x.done&&x.w).reduce((a,x)=>a+x.w*x.r,0),0);
 const total=sess.reduce((v,s)=>v+vol(s),0),weeks=range/7;
 /* Volumen pro Tag */
 const byDay={};sess.forEach(s=>{const k=sessDay(s);byDay[k]=(byDay[k]||0)+vol(s)});
 const trainedDays=Object.keys(byDay).length;
 /* Übungen mit Verlauf */
 const exs={};tr.sessions.forEach(s=>Object.entries(s.sets).forEach(([k,l])=>{if(l.some(x=>x.done))exs[k]=(exs[k]||0)+1}));
 const exList=Object.keys(exs).sort((a,b)=>exName(a,tr).localeCompare(exName(b,tr),"de"));
 if(!exKey||!exs[exKey])exKey=exList.sort((a,b)=>exs[b]-exs[a])[0];exList.sort((a,b)=>exName(a,tr).localeCompare(exName(b,tr),"de"));
 const type=exType(exKey,tr);
 const hist=tr.sessions.filter(s=>sessDay(s)>=from&&(s.sets[exKey]||[]).some(x=>x.done)).map(s=>{const l=s.sets[exKey].filter(x=>x.done);
  const best=type==="g"?l.reduce((m,x)=>(x.w||0)>(m.w||0)||((x.w||0)===(m.w||0)&&x.r>m.r)?x:m,l[0]):l.reduce((m,x)=>x.r>m.r?x:m,l[0]);
  const e1rm=type==="g"?Math.max(...l.map(x=>(x.w||0)*(1+x.r/30))):null;
  return{k:sessDay(s),v:type==="g"?(best.w||0):best.r,e1rm,detail:l.map(x=>type==="z"?`${x.r} s`:x.w?`${n1(x.w)}×${x.r}`:`${x.r} Wdh.`).join(", ")}});
 const unit=type==="g"?"kg":type==="z"?"Sek.":"Wdh.";
 const bestEver=hist.length?Math.max(...hist.map(h=>h.v)):0,firstV=hist.length?hist[0].v:0,lastV=hist.length?hist[hist.length-1].v:0;
 CHARTS={vol:f=>columns(f,keys.map(k=>({k,v:byDay[k]||null})),{color:"var(--c-train)",fmt:v=>n0(v)+" kg bewegt",empty:"Kein Training",label:"Bewegtes Gewicht pro Trainingstag"}),
  ex:f=>hist.length?line(f,hist,{color:"var(--c-train)",fmt:v=>n1(v)+" "+unit,label:"Verlauf "+exName(exKey,tr)}):f.innerHTML=`<p class="note">In diesem Zeitraum gibt es keine Sätze für diese Übung.</p>`};
 const e1=hist.filter(h=>h.e1rm).map(h=>h.e1rm),best1=e1.length?Math.max(...e1):null;
 return `<div class="stats">${stat("Trainings",String(sess.length),`in ${range} Tagen`)}${stat("Ø pro Woche",n1(sess.length/weeks),"Trainings")}
 ${stat("Bewegtes Gewicht",n0(total)+"&#8239;kg","Gewicht × Wiederholungen")}${stat("Trainingstage",String(trainedDays),`von ${range}`)}</div>
 <div class="charts"><section class="box"><h3>Bewegtes Gewicht pro Trainingstag</h3><p class="note">Summe aus Gewicht × Wiederholungen aller abgehakten Sätze.</p><div class="fig" data-chart="vol"></div></section>
 <section class="box"><div class="mhead"><h3>Verlauf pro Übung</h3></div>
 <label class="exsel">Übung<select id="exsel">${exList.map(k=>`<option value="${esc(k)}"${k===exKey?" selected":""}>${esc(exName(k,tr))}</option>`).join("")}</select></label>
 <p class="note">${type==="g"?"Schwerster Satz pro Training in kg.":type==="z"?"Längster Satz pro Training in Sekunden.":"Meiste Wiederholungen pro Training."}</p>
 <div class="fig" data-chart="ex"></div>
 ${hist.length?`<div class="stats small">${stat("Bestwert",n1(bestEver)+" "+unit,"")}${stat("Veränderung",(lastV-firstV>=0?"+":"−")+n1(Math.abs(lastV-firstV))+" "+unit,"seit dem ersten Training im Zeitraum")}${best1?stat("Geschätztes Maximum",n1(best1)+" kg","für 1 Wiederholung (Epley)"):""}</div>`:""}</section></div>
 <details class="box tbl"><summary>Als Tabelle anzeigen</summary><div class="scroll"><table><thead><tr><th>Tag</th><th>${esc(exName(exKey,tr))}</th></tr></thead><tbody>
 ${hist.slice().reverse().map(h=>`<tr><td>${esc(long(h.k))}</td><td>${esc(h.detail)}</td></tr>`).join("")}</tbody></table></div></details>`;
}

/* ===== Sicherung ===== */
function exportData(){
 const data={app:"rezeptbuch",version:1,erstellt:new Date().toISOString(),daten:{}};
 BACKUP_KEYS.forEach(k=>{const v=store.get(k,null);if(v!=null)data.daten[k]=v});
 const txt=JSON.stringify(data,null,1),name=`rezeptbuch-sicherung-${dkey(new Date())}.json`;
 const msg=t=>{document.getElementById("bmsg").textContent=t};
 try{
  const file=new File([txt],name,{type:"application/json"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:"Rezeptbuch-Sicherung"}).then(()=>msg("Sicherung erstellt."),e=>{if(e&&e.name!=="AbortError")msg("Teilen hat nicht geklappt.")});return}
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  msg(`Sicherung „${name}“ wurde heruntergeladen.`);
 }catch(e){msg("Die Sicherung lässt sich hier nicht speichern. Öffne die App über ihren eigenen Link.")}
}
function importFile(file){
 const box=document.getElementById("bconfirm"),msg=t=>{document.getElementById("bmsg").textContent=t};
 if(!file)return;if(file.size>5e6){msg("Die Datei ist zu groß für eine Sicherung.");return}
 const rd=new FileReader();
 rd.onload=()=>{let d;try{d=JSON.parse(rd.result)}catch(e){msg("Die Datei ist keine gültige Sicherung.");return}
  if(!d||d.app!=="rezeptbuch"||typeof d.daten!=="object"||!d.daten){msg("Die Datei ist keine Sicherung aus dem Rezeptbuch.");return}
  const tk=d.daten["rb-tracker"],tn=d.daten["rb-training"];
  const nDays=tk&&tk.days?Object.keys(tk.days).length:0,nSess=tn&&Array.isArray(tn.sessions)?tn.sessions.length:0;
  box.innerHTML=`<div class="confirm"><p>Sicherung vom ${esc(new Date(d.erstellt).toLocaleDateString("de-DE"))}: ${nDays} Tage im Tracker, ${nSess} Trainings. Die Daten auf diesem Gerät werden dadurch ersetzt.</p><div class="acts"><button class="gbtn" id="bok">Ersetzen</button><button class="mini" id="bno">Abbrechen</button></div></div>`;
  box.querySelector("#bno").onclick=()=>{box.innerHTML="";msg("")};
  box.querySelector("#bok").onclick=()=>{
   const prev={};BACKUP_KEYS.forEach(k=>{const v=store.get(k,null);if(v!=null)prev[k]=v});
   store.set("rb-vor-import",{erstellt:new Date().toISOString(),daten:prev});
   BACKUP_KEYS.forEach(k=>{if(k in d.daten)store.set(k,d.daten[k]);else try{localStorage.removeItem(k)}catch(e){}});
   location.reload()};
 };
 rd.onerror=()=>msg("Die Datei ließ sich nicht lesen.");
 rd.readAsText(file);
}
function bind(){
 draw();
 const m=document.querySelector(".ana");
 m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;m.querySelectorAll("[data-tab]").forEach(x=>x.setAttribute("aria-pressed",x===b));draw()}
  else if(b.dataset.range){range=+b.dataset.range;m.querySelectorAll("[data-range]").forEach(x=>x.setAttribute("aria-pressed",x===b));draw()}
  else if(b.id==="bexport")exportData()});
 document.getElementById("bimport").addEventListener("change",e=>{importFile(e.target.files[0]);e.target.value=""});
}
return {view,bind,close:stop};
};
