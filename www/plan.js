/* Coach: Kalender zum Planen von Trainings, Essen und Notizen.
   Daten bleiben auf dem Gerät (localStorage "rb-plan"). Wöchentliche Wiederholung mit Ausnahmen (skip). */
window.createPlan=function(ctx){
const {esc,store,toast,TR,TRN,REZEPTE}=ctx;
const KEY="rb-plan";
const P=Object.assign({items:[]},store.get(KEY,{})||{});if(!Array.isArray(P.items))P.items=[];
const save=()=>store.set(KEY,P);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d,12)};
const shift=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return dkey(d)};
const today=()=>dkey(new Date());
const monday=k=>{const d=parseKey(k),w=(d.getDay()+6)%7;return shift(k,-w)};
const num=s=>{const v=parseFloat(String(s).replace(",",".").replace(/[^\d.]/g,""));return isFinite(v)?v:NaN};
const n1=x=>(Math.round(x*10)/10).toLocaleString("de-DE");
const n0=x=>Math.round(x).toLocaleString("de-DE");
const WD=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const short=k=>parseKey(k).toLocaleDateString("de-DE",{day:"numeric",month:"short"});
const longD=k=>parseKey(k).toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"});
const mealName=m=>(TR.MEALS.find(x=>x[0]===m)||TR.MEALS[3])[1];
const TYPES=[["training","Training"],["essen","Essen"],["notiz","Notiz"]];
let week=monday(today()),mode=(store.get("rb-plan-view","woche")==="monat")?"monat":"woche",month=today().slice(0,7)+"-01";

const occurs=(it,k)=>it.repeat==="weekly"?(k>=it.date&&parseKey(k).getDay()===parseKey(it.date).getDay()&&!(it.skip||[]).includes(k)):it.date===k;
const itemsOn=k=>P.items.filter(it=>occurs(it,k)).sort((a,b)=>TYPES.findIndex(t=>t[0]===a.type)-TYPES.findIndex(t=>t[0]===b.type)||"fmas".indexOf(a.meal||"s")-"fmas".indexOf(b.meal||"s"));
const isDone=(it,k)=>it.type==="training"?TRN.doneOn(k).includes(it.ref):!!(it.done&&it.done[k]);

/* ===== Ansicht ===== */
function view(){
 return `<header class="top"><div class="wrap thead phead"><div><h1>Plan</h1><p>Trainings und Essen für die Woche planen. Mit einem Tipp startest du das Training oder trägst das Essen in den Tracker ein.</p></div>
 <div class="daynav"><button id="pprev" aria-label="Vorherige Woche">‹</button><b id="pweek"></b><button id="pnext" aria-label="Nächste Woche">›</button></div></div></header>
 <main class="wrap pmain" id="pbody"></main>`;
}
function weekLabel(){const a=parseKey(week),b=parseKey(shift(week,6));
 const same=a.getMonth()===b.getMonth();return `${same?a.getDate()+".":short(week)}–${short(shift(week,6))}`}
function itemHtml(it,k){
 const done=isDone(it,k),t=TYPES.find(x=>x[0]===it.type)[1];
 let sub="",act="";
 if(it.type==="training"){const p=TRN.plans().find(x=>x.id===it.ref);
  sub=p?`${p.count} Übungen`:"Trainingstag gelöscht";
  act=done?`<span class="pok">✓ Erledigt</span>`:p&&p.count?`<button class="mini" data-pstart="${esc(it.id)}">Starten</button>`:"";}
 else if(it.type==="essen"){const i=TR.findItem(it.ref);
  sub=`${mealName(it.meal)} · ${esc(TR.amountText(it.amount,it.unit))}${i?` · ${n0(i.kcal*it.amount/i.base)} kcal · ${n1(i.prot*it.amount/i.base)} g Eiweiß`:""}`;
  act=done?`<span class="pok">✓ Eingetragen</span>`:i?`<button class="mini" data-peat="${esc(it.id)}" data-day="${k}">Eintragen</button>`:"";}
 else{sub=it.text?esc(it.text):"";act=`<button class="chk${done?" on":""}" data-pnote="${esc(it.id)}" data-day="${k}" aria-pressed="${done}" aria-label="${done?"Nicht erledigt":"Erledigt"}">✓</button>`}
 return `<li class="pit${done?" done":""}"><span class="ptag t-${it.type}">${t}</span><button class="pinfo" data-pedit="${esc(it.id)}" data-day="${k}" aria-label="${esc(it.name)} bearbeiten"><b>${esc(it.name)}</b><small>${sub}${it.repeat?" · jede Woche":""}</small></button><span class="pact">${act}</span></li>`;
}
const monthLabel=()=>parseKey(month).toLocaleDateString("de-DE",{month:"long",year:"numeric"});
const addMonths=(k,n)=>{const d=parseKey(k);d.setDate(1);d.setMonth(d.getMonth()+n);return dkey(d)};
const modeSeg=()=>`<div class="seg pmode" role="group" aria-label="Ansicht"><button data-pmode="woche" aria-pressed="${mode==="woche"}">Woche</button><button data-pmode="monat" aria-pressed="${mode==="monat"}">Monat</button></div>`;
function drawMonth(b){
 document.getElementById("pweek").textContent=monthLabel();
 document.getElementById("pprev").setAttribute("aria-label","Vorheriger Monat");document.getElementById("pnext").setAttribute("aria-label","Nächster Monat");
 const t=today(),first=monday(month),m=month.slice(0,7);
 const last=shift(addMonths(month,1),-1),end=shift(monday(last),6);
 const days=[];for(let k=first;k<=end;k=shift(k,1))days.push(k);
 b.innerHTML=`${modeSeg()}${m===t.slice(0,7)?"":`<div class="acts"><button class="mini" id="pnow">Zum aktuellen Monat</button></div>`}
 <section class="box pmonth"><div class="mgrid" role="grid" aria-label="${esc(monthLabel())}">
 ${["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>`<span class="mwd" role="columnheader">${d}</span>`).join("")}
 ${days.map(k=>{const list=itemsOn(k),out=k.slice(0,7)!==m;
  const dots=list.slice(0,4).map(it=>`<i class="dot d-${it.type}${isDone(it,k)?" ok":""}"></i>`).join("")+(list.length>4?`<i class="more">+${list.length-4}</i>`:"");
  const lab=`${longD(k)}: ${list.length?list.map(it=>(TYPES.find(x=>x[0]===it.type)[1])+" "+it.name+(isDone(it,k)?" (erledigt)":"")).join(", "):"nichts geplant"}`;
  return `<button class="mday${k===t?" today":""}${out?" out":""}${list.length?" has":""}" data-pday="${k}" aria-label="${esc(lab)}"><span class="mnum">${parseKey(k).getDate()}</span><span class="mdots">${dots}</span></button>`}).join("")}
 </div><p class="mleg"><span><i class="dot d-training"></i>Training</span><span><i class="dot d-essen"></i>Essen</span><span><i class="dot d-notiz"></i>Notiz</span><span><i class="dot d-training ok"></i>Gefüllt = erledigt</span></p></section>`;
}
function draw(){
 const b=document.getElementById("pbody");if(!b)return;
 if(mode==="monat")return drawMonth(b);
 document.getElementById("pprev").setAttribute("aria-label","Vorherige Woche");document.getElementById("pnext").setAttribute("aria-label","Nächste Woche");
 document.getElementById("pweek").textContent=weekLabel();
 const t=today(),cur=monday(t)===week;
 const days=[...Array(7)].map((_,i)=>shift(week,i));
 const WS=["So","Mo","Di","Mi","Do","Fr","Sa"];
 b.innerHTML=`${modeSeg()}${cur?"":`<div class="acts"><button class="mini" id="pnow">Zur aktuellen Woche</button></div>`}
 <ol class="pweek">${days.map(k=>{const list=itemsOn(k),d=parseKey(k);
  const lab=`${longD(k)}: ${list.length?list.map(it=>(TYPES.find(x=>x[0]===it.type)[1])+" "+it.name+(isDone(it,k)?" (erledigt)":"")).join(", "):"nichts geplant"}. Antippen für Details.`;
  return `<li class="prow${k===t?" today":""}${k<t?" past":""}" id="pd-${k}"><button class="popen" data-pdayopen="${k}" aria-label="${esc(lab)}"><span class="pdate"><b>${WS[d.getDay()]}</b><span>${d.getDate()}.</span></span>
   <span class="pchips">${list.length?list.slice(0,list.length>3?2:3).map(it=>`<span class="pc c-${it.type}${isDone(it,k)?" ok":""}">${isDone(it,k)?"✓ ":""}${esc(it.name)}</span>`).join("")+(list.length>3?`<span class="pc c-more">+${list.length-2}</span>`:""):`<span class="pempty">–</span>`}</span></button>
   <button class="padd" data-padd="${k}" aria-label="${esc(longD(k))} planen">+</button></li>`}).join("")}</ol>
 <p class="note phint">Tippe auf einen Tag für Details, zum Starten und Eintragen.</p>`;
}
/* Tagesdetails als Blatt */
let dayOpen=null;
function openDay(k){
 closeSheet();dayOpen=k;
 sheet=document.createElement("div");sheet.className="sheet";sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-label",longD(k));
 sheet.innerHTML=`<div class="sbox"><div class="shead"><b class="smeal">${esc(longD(k))}</b><button class="sclose" id="pclose" aria-label="Schließen">×</button></div><div class="sinner" id="pin"></div></div>`;
 document.body.appendChild(sheet);unfit=window.rbFitSheet(sheet);document.body.classList.add("noscroll");document.addEventListener("keydown",onKey);
 sheet.addEventListener("click",e=>{if(e.target===sheet){closeSheet();return}if(e.target.closest("#pclose")){closeSheet();return}onAct(e)});
 paintDay();
}
function paintDay(){
 if(!sheet||!dayOpen)return;const k=dayOpen,list=itemsOn(k),tk=TR.dayKcal(k);
 sheet.querySelector("#pin").innerHTML=`${list.length?`<ul class="plist">${list.map(it=>itemHtml(it,k)).join("")}</ul>`:`<p class="note">Noch nichts geplant.</p>`}
 ${tk.kcal?`<p class="note">Im Tracker: ${n0(tk.kcal)} kcal · ${n1(tk.prot)} g Eiweiß</p>`:""}
 <button class="addbtn" data-padd="${k}">+ Planen</button>`;
}
const refresh=()=>{draw();paintDay()};
function onAct(e){const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(b.id==="pnow"){week=monday(today());month=today().slice(0,7)+"-01";draw()}
  else if(d.pmode){if(mode===d.pmode)return;mode=d.pmode;store.set("rb-plan-view",mode);if(mode==="monat")month=shift(week,3).slice(0,7)+"-01";else if(monday(today()).slice(0,7)!==month.slice(0,7)&&week.slice(0,7)!==month.slice(0,7))week=monday(month);draw()}
  else if(d.pday){mode="woche";store.set("rb-plan-view",mode);week=monday(d.pday);draw();openDay(d.pday)}
  else if(d.pdayopen)openDay(d.pdayopen);
  else if(d.padd)openSheet({date:d.padd,fromDay:dayOpen});
  else if(d.pedit){const it=P.items.find(x=>x.id===d.pedit);if(it)openSheet({item:it,day:d.day,fromDay:dayOpen})}
  else if(d.pstart){const it=P.items.find(x=>x.id===d.pstart);if(!it)return;const r=TRN.start(it.ref);
   if(r==="aktiv"){closeSheet();toast("Es läuft schon ein Training. Beende es zuerst.");location.hash="training";return}
   if(r==="leer"){toast("Dieser Trainingstag hat keine Übungen.");return}
   closeSheet();location.hash="training"}
  else if(d.peat){const it=P.items.find(x=>x.id===d.peat);if(!it)return;const en=TR.addEntry(it.ref,it.amount,it.meal,d.day);
   if(!en){toast("Das Lebensmittel gibt es nicht mehr.");return}
   (it.done=it.done||{})[d.day]=en.id;save();refresh();toast(`Eingetragen: ${it.name} bei ${mealName(it.meal)} (${short(d.day)}).`)}
  else if(d.pnote){const it=P.items.find(x=>x.id===d.pnote);if(!it)return;it.done=it.done||{};if(it.done[d.day])delete it.done[d.day];else it.done[d.day]=true;save();refresh()}
}
function bind(){
 draw();
 document.getElementById("pprev").addEventListener("click",()=>{if(mode==="monat")month=addMonths(month,-1);else week=shift(week,-7);draw()});
 document.getElementById("pnext").addEventListener("click",()=>{if(mode==="monat")month=addMonths(month,1);else week=shift(week,7);draw()});
 document.getElementById("pbody").addEventListener("click",onAct);
}

/* ===== Blatt: planen und bearbeiten ===== */
let sheet=null,S=null,unfit=null;
function closeSheet(){dayOpen=null;if(!sheet)return;if(unfit)unfit();unfit=null;sheet.remove();sheet=null;document.body.classList.remove("noscroll");document.removeEventListener("keydown",onKey)}
const onKey=e=>{if(e.key==="Escape")closeSheet()};
function openSheet(o){
 closeSheet();
 const it=o.item,back=o.fromDay||null;
 S=it?{id:it.id,type:it.type,date:it.date,day:o.day,repeat:!!it.repeat,ref:it.ref,name:it.name,meal:it.meal||"m",amount:it.amount,unit:it.unit,text:it.text||"",q:""}
  :{id:null,type:TRN.plans().length?"training":"essen",date:o.date,repeat:false,ref:null,name:"",meal:"m",amount:null,unit:null,text:"",q:""};
 S.back=back;
 sheet=document.createElement("div");sheet.className="sheet";sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-label",it?"Eintrag bearbeiten":"Planen");
 sheet.innerHTML=`<div class="sbox"><div class="shead"><b class="smeal">${it?"Eintrag bearbeiten":"Planen"}</b><button class="sclose" id="pclose" aria-label="Schließen">×</button></div><div class="sinner" id="pin"></div></div>`;
 document.body.appendChild(sheet);unfit=window.rbFitSheet(sheet);document.body.classList.add("noscroll");document.addEventListener("keydown",onKey);
 sheet.addEventListener("click",e=>{if(e.target===sheet)closeSheet()});
 sheet.querySelector("#pclose").addEventListener("click",closeSheet);
 paint();
}
function foodList(){
 const res=TR.search(S.q);
 return res.length?`<ul class="rlist">${res.map(i=>`<li><button class="ritem" data-fk="${esc(i.key)}"><span><b>${esc(i.name)}</b><small>${esc(i.src==="gericht"?"Eigenes Gericht, pro Portion":i.src==="rezept"?"Rezept, pro Portion":i.cat+", pro 100 "+i.unit)}</small></span><span class="rv">${n0(i.kcal)} kcal<br><small>${n1(i.prot)}&#8239;g Eiweiß</small></span></button></li>`).join("")}</ul>`:`<p class="empty">Nichts gefunden.</p>`;
}
function paint(){
 const box=sheet.querySelector("#pin"),edit=!!S.id,plans=TRN.plans();
 let fields="";
 if(S.type==="training"){
  fields=plans.length?`<div class="popts" role="radiogroup" aria-label="Trainingstag">${plans.map(p=>`<label class="pitem"><input type="radio" name="ptr" value="${esc(p.id)}"${S.ref===p.id?" checked":""}><span><b>${esc(p.name)}</b><small>${p.count} Übungen</small></span></label>`).join("")}</div>`
   :`<p class="note">Du hast noch keinen Trainingstag. Bau zuerst einen im Reiter Training.</p>`;
 }else if(S.type==="essen"){
  const i=S.ref?TR.findItem(S.ref):null;
  fields=i?`<div class="psel"><b>${esc(i.name)}</b><button class="back2" id="pchange">Ändern</button></div>
   <label class="amt">Menge<span class="arow"><input id="pamt" inputmode="decimal" value="${String(S.amount).replace(".",",")}"><span>${i.base===1?"Portionen":esc(i.unit)}</span></span></label>
   <div class="presets">${(i.base===1?i.portions:[...i.portions,["100 "+i.unit,100]]).map(p=>`<button class="chip" data-pamt="${p[1]}">${esc(p[0])}</button>`).join("")}</div>
   <label class="amt">Mahlzeit<select id="pmeal" class="psel2">${TR.MEALS.map(m=>`<option value="${m[0]}"${m[0]===S.meal?" selected":""}>${m[1]}</option>`).join("")}</select></label>`
   :`<div class="search sfind"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="pq" type="search" placeholder="Rezept, Gericht oder Lebensmittel" aria-label="Essen suchen" value="${esc(S.q)}"></div><div id="pres">${foodList()}</div>`;
 }else{
  fields=`<label class="amt">Titel<input id="ptitle" maxlength="60" placeholder="z. B. Joggen, Einkaufen, Ruhetag" value="${esc(S.name)}"></label>
  <label class="amt">Notiz (optional)<input id="ptext" maxlength="200" value="${esc(S.text)}"></label>`;
 }
 const wd=WD[parseKey(S.date).getDay()];
 box.innerHTML=`<div class="seg ptype" role="group" aria-label="Art">${TYPES.map(t=>`<button data-ptype="${t[0]}" aria-pressed="${S.type===t[0]}">${t[1]}</button>`).join("")}</div>
 <label class="amt">Tag<input type="date" id="pdate" value="${S.date}"></label>
 <label class="mainck"><input type="checkbox" id="prep"${S.repeat?" checked":""}> Jede Woche wiederholen (${wd})</label>
 ${fields}
 <p class="gmsg" id="pmsg" role="alert"></p>
 <button class="gbtn wide" id="psave">${edit?"Speichern":"Planen"}</button>
 ${edit?`<div class="acts">${S.repeat&&S.day?`<button class="mini" id="pskip">Nur am ${esc(short(S.day))} entfernen</button><button class="mini" id="pdel">Ganze Serie löschen</button>`:`<button class="mini" id="pdel">Löschen</button>`}</div>`:""}`;
 const $=s=>box.querySelector(s),msg=t=>{$("#pmsg").textContent=t};
 box.querySelectorAll("[data-ptype]").forEach(b=>b.addEventListener("click",()=>{if(S.type===b.dataset.ptype)return;S.type=b.dataset.ptype;S.ref=null;S.amount=null;paint()}));
 $("#pdate").addEventListener("change",e=>{if(e.target.value){S.date=e.target.value;$(".mainck").lastChild.textContent=` Jede Woche wiederholen (${WD[parseKey(S.date).getDay()]})`}});
 $("#prep").addEventListener("change",e=>{S.repeat=e.target.checked});
 box.querySelectorAll("input[name=ptr]").forEach(r=>r.addEventListener("change",()=>{S.ref=r.value}));
 const pq=$("#pq");if(pq){pq.addEventListener("input",()=>{S.q=pq.value;$("#pres").innerHTML=foodList()});if(matchMedia("(hover:hover)").matches)pq.focus()}
 const pres=$("#pres");if(pres)pres.addEventListener("click",e=>{const b=e.target.closest("[data-fk]");if(!b)return;const i=TR.findItem(b.dataset.fk);if(!i)return;
  S.ref=i.key;S.name=i.name;S.unit=i.base===1?"Portion":i.unit;S.amount=i.base===1?1:(i.portions[0]?i.portions[0][1]:100);paint()});
 const ch=$("#pchange");if(ch)ch.addEventListener("click",()=>{S.ref=null;paint()});
 const pa=$("#pamt");if(pa)pa.addEventListener("input",()=>{S.amount=num(pa.value)});
 box.querySelectorAll("[data-pamt]").forEach(b=>b.addEventListener("click",()=>{S.amount=+b.dataset.pamt;pa.value=String(S.amount).replace(".",",")}));
 const pm=$("#pmeal");if(pm)pm.addEventListener("change",()=>{S.meal=pm.value});
 const pt=$("#ptitle");if(pt)pt.addEventListener("input",()=>{S.name=pt.value});
 const px=$("#ptext");if(px)px.addEventListener("input",()=>{S.text=px.value});
 $("#psave").addEventListener("click",()=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(S.date)){msg("Bitte einen Tag wählen.");return}
  const o={type:S.type,date:S.date,repeat:S.repeat?"weekly":null};
  if(S.type==="training"){const p=plans.find(x=>x.id===S.ref);if(!p){msg("Bitte einen Trainingstag auswählen.");return}o.ref=p.id;o.name=p.name}
  else if(S.type==="essen"){const i=S.ref&&TR.findItem(S.ref);if(!i){msg("Bitte ein Essen auswählen.");return}
   if(!(S.amount>0&&S.amount<=(i.base===1?20:5000))){msg("Bitte eine gültige Menge eingeben.");return}
   Object.assign(o,{ref:i.key,name:i.name,amount:S.amount,unit:i.base===1?"Portion":i.unit,meal:S.meal})}
  else{const n=S.name.trim();if(!n){msg("Bitte einen Titel eingeben.");return}o.name=n;o.text=S.text.trim()}
  if(S.id){const it=P.items.find(x=>x.id===S.id);if(!it)return;const keep={done:it.type===o.type&&it.ref===o.ref?it.done:{},skip:it.skip||[]};
   ["ref","amount","unit","meal","text"].forEach(f=>delete it[f]);Object.assign(it,o,keep)}
  else P.items.push(Object.assign({id:uid(),done:{},skip:[]},o));
  save();const wk=monday(S.date),bk=S.back,dt=S.date;closeSheet();week=wk;draw();if(bk)openDay(dt);toast(S.id?"Gespeichert.":`Geplant für ${longD(dt)}.`)});
 const del=$("#pdel");if(del)del.addEventListener("click",()=>{const i=P.items.findIndex(x=>x.id===S.id);if(i<0)return;const [gone]=P.items.splice(i,1);save();const bk=S.back;closeSheet();draw();if(bk)openDay(bk);
  toast(`„${gone.name}“ gelöscht.`,()=>{P.items.splice(i,0,gone);save();refresh()})});
 const sk=$("#pskip");if(sk)sk.addEventListener("click",()=>{const it=P.items.find(x=>x.id===S.id);if(!it)return;const day=S.day,bk=S.back;(it.skip=it.skip||[]).push(day);save();closeSheet();draw();if(bk)openDay(bk);
  toast(`Am ${short(day)} entfernt.`,()=>{it.skip=it.skip.filter(x=>x!==day);save();refresh()})});
}
return {view,bind,close:closeSheet};
};
