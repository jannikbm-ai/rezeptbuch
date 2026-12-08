/* Coach: Kalorientracker. Wird von app.js mit createTracker(ctx) gestartet.
   Daten bleiben auf dem Gerät (localStorage "rb-tracker"). */
/* Blätter an die sichtbare Fläche anpassen, damit bei offener Tastatur oben alles sichtbar bleibt */
window.rbFitSheet=function(el){
 const vv=window.visualViewport;if(!vv)return()=>{};
 const fit=()=>{el.style.top=vv.offsetTop+"px";el.style.height=vv.height+"px"};
 fit();vv.addEventListener("resize",fit);vv.addEventListener("scroll",fit);
 return()=>{vv.removeEventListener("resize",fit);vv.removeEventListener("scroll",fit)};
};
window.createTracker=function(ctx){
const {REZEPTE,esc,store}=ctx;
const KEY="rb-tracker";
const T=Object.assign({goals:{kcal:2000,prot:120},days:{},custom:[],recent:[],dishes:[]},store.get(KEY,{})||{});
if(!Array.isArray(T.dishes))T.dishes=[];
const save=()=>store.set(KEY,T);
const MEALS=[["f","Frühstück"],["m","Mittagessen"],["a","Abendessen"],["s","Snacks"]];
const mealName=k=>(MEALS.find(m=>m[0]===k)||MEALS[3])[1];
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const shift=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return dkey(d)};
const today=()=>dkey(new Date());
let day=today();
const dayLabel=k=>{const t=today();if(k===t)return"Heute";if(k===shift(t,-1))return"Gestern";if(k===shift(t,1))return"Morgen";
 return parseKey(k).toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short"})};
const n0=x=>Math.round(x).toLocaleString("de-DE");
const n1=x=>(Math.round(x*10)/10).toLocaleString("de-DE");
const num=s=>{const v=parseFloat(String(s).replace(",",".").replace(/[^\d.]/g,""));return isFinite(v)?v:NaN};
const entries=k=>T.days[k]||[];
const sum=list=>list.reduce((s,e)=>({kcal:s.kcal+e.kcal,prot:s.prot+e.prot}),{kcal:0,prot:0});
const guessMeal=()=>{const h=new Date().getHours()+new Date().getMinutes()/60;return h<10.5?"f":h<15?"m":h<21?"a":"s"};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ===== Katalog ===== */
const parsePortions=s=>(s||"").split("|").filter(Boolean).map(p=>{const i=p.lastIndexOf(":");return[p.slice(0,i),+p.slice(i+1)]});
const DB=(window.LEBENSMITTEL||[]).map(a=>({key:"db:"+a[0],name:a[0],cat:a[1],kcal:a[2],prot:a[3],unit:a[4],base:100,portions:parsePortions(a[5]),src:"db"}));
const RZ=REZEPTE.map(r=>({key:"rz:"+r.id,name:r.titel,cat:"Rezept",kcal:r.naehrwerte.kcal,prot:r.naehrwerte.eiweiss,unit:"Portion",base:1,portions:[["1 Portion",1],["½ Portion",0.5],["2 Portionen",2]],src:"rezept"}));
const customItems=()=>T.custom.map(c=>Object.assign({src:"eigen",cat:"Eigenes",base:100},c));
/* Eigene Gerichte: mehrere Zutaten mit Mengen, Nährwerte als Summe, geteilt durch die Portionen */
const dishTotal=d=>d.parts.reduce((s,p)=>({kcal:s.kcal+p.kcal,prot:s.prot+p.prot}),{kcal:0,prot:0});
const dishItems=()=>T.dishes.map(d=>{const t=dishTotal(d),n=d.portions||1;
 return{key:d.key,name:d.name,cat:"Gericht",kcal:t.kcal/n,prot:t.prot/n,unit:"Portion",base:1,src:"gericht",
  portions:n>1?[["1 Portion",1],["½ Portion",0.5],["ganzes Gericht",n]]:[["1 Portion",1],["½ Portion",0.5],["2 Portionen",2]]}});
const findItem=key=>DB.find(i=>i.key===key)||RZ.find(i=>i.key===key)||customItems().find(i=>i.key===key)||dishItems().find(i=>i.key===key)||(T.recent.find(r=>r.key===key)||{}).item;
const norm=s=>String(s).toLowerCase().replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u").replace(/ß/g,"ss").replace(/ae/g,"a").replace(/oe/g,"o").replace(/ue/g,"u");
const amountText=(a,u)=>u==="Portion"?(a===1?"1 Portion":n1(a)+" Portionen"):n1(a)+" "+u;
function remember(item){T.recent=[{key:item.key,item:item.src==="off"?item:undefined},...T.recent.filter(r=>r.key!==item.key)].slice(0,30)}

/* ===== Tagesansicht ===== */
function view(){
 return `<header class="top"><div class="wrap thead"><div><h1>Tracker</h1><p>Kalorien und Eiweiß für jeden Tag. Alles bleibt auf deinem Gerät.</p></div>
 <div class="daynav" role="group" aria-label="Tag wählen"><button id="dprev" aria-label="Vorheriger Tag">‹</button><b id="dlabel" aria-live="polite"></b><button id="dnext" aria-label="Nächster Tag">›</button></div></div></header>
 <main class="wrap trk" id="tbody"></main>`;
}
function body(){
 const list=entries(day),s=sum(list),g=T.goals,rest=g.kcal-s.kcal;
 const meter=(lbl,v,goal,unit,cls)=>`<div class="meter ${cls}"><div class="mrow"><span>${lbl}</span><span><b>${n0(v)}</b> / ${n0(goal)} ${unit}</span></div>
  <div class="mbar" role="progressbar" aria-label="${lbl}" aria-valuemin="0" aria-valuemax="${Math.round(goal)}" aria-valuenow="${Math.round(v)}"><i style="width:${goal?Math.min(100,v/goal*100):0}%"></i></div></div>`;
 const week=[...Array(7)].map((_,i)=>shift(day,i-6)).map(k=>({k,v:sum(entries(k)).kcal}));
 const wmax=Math.max(g.kcal,...week.map(w=>w.v))||1;
 return `<section class="box tsum"><div class="big"><b>${n0(Math.abs(rest))}</b><span>${rest>=0?"kcal übrig":"kcal über dem Ziel"}</span></div>
 <div class="big bigp"><b>${n0(Math.max(0,g.prot-s.prot))}&#8239;g</b><span>${s.prot>=g.prot?"Eiweißziel erreicht":"Eiweiß fehlen noch"}</span></div>
 ${meter("Kalorien",s.kcal,g.kcal,"kcal","mk")}${meter("Eiweiß",s.prot,g.prot,"g","mp")}
 <div class="acts"><button class="mini" id="goalbtn" aria-expanded="false">Ziele ändern</button><button class="mini" id="quickbtn">Nur Kalorien eintragen</button><button class="mini" id="dishbtn">Gericht bauen</button></div>
 <div class="goalform" id="goalform" hidden><label>Kalorienziel (kcal)<input id="gk" inputmode="numeric" value="${g.kcal}"></label><label>Eiweißziel (g)<input id="gp" inputmode="numeric" value="${g.prot}"></label><button class="gbtn" id="gsave">Speichern</button></div></section>
 <div class="meals">${MEALS.map(([k,name])=>{const l=list.filter(e=>e.meal===k),ms=sum(l);
  return `<section class="box meal"><div class="mhead"><h3>${name}</h3><span>${l.length?`${n0(ms.kcal)} kcal · ${n1(ms.prot)}&#8239;g Eiweiß`:""}</span></div>
  ${l.length?`<ul class="elist">${l.map(e=>`<li><div><b>${esc(e.name)}</b><span>${esc(amountText(e.amount,e.unit))}</span></div><span class="ev">${n0(e.kcal)} kcal<br><small>${n1(e.prot)}&#8239;g Eiweiß</small></span><button class="del" data-del="${esc(e.id)}" aria-label="${esc(e.name)} löschen">×</button></li>`).join("")}</ul>`:""}
  <button class="addbtn" data-add="${k}">+ Hinzufügen</button></section>`}).join("")}</div>
 <section class="box"><h3>Letzte 7 Tage</h3><div class="week">${week.map(w=>`<div class="wd${w.k===day?" cur":""}"><span class="wv">${w.v?n0(w.v):""}</span><div class="wb"><i style="height:${w.v/wmax*100}%" class="${w.v>g.kcal?"over":""}"></i><s style="bottom:${g.kcal/wmax*100}%"></s></div><span>${parseKey(w.k).toLocaleDateString("de-DE",{weekday:"short"})}</span></div>`).join("")}</div>
 <p class="note">Die Linie zeigt dein Kalorienziel.</p></section>
 <p class="sample">Lebensmittel-Werte sind Durchschnittswerte pro 100 g bzw. 100 ml und weichen je nach Marke ab. Rezepte zählen mit ihren Nährwerten pro Portion.</p>`;
}
function draw(){
 const b=document.getElementById("tbody");if(!b)return;
 b.innerHTML=body();document.getElementById("dlabel").textContent=dayLabel(day);
}
function bind(){
 draw();
 document.getElementById("dprev").addEventListener("click",()=>{day=shift(day,-1);draw()});
 document.getElementById("dnext").addEventListener("click",()=>{day=shift(day,1);draw()});
 document.getElementById("tbody").addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  if(t.dataset.add)openSheet({meal:t.dataset.add});
  else if(t.dataset.del){const d=day,list=entries(d),i=list.findIndex(x=>x.id===t.dataset.del);if(i<0)return;const [gone]=list.splice(i,1);if(!list.length)delete T.days[d];save();draw();
   toast(`„${gone.name}“ gelöscht.`,()=>{(T.days[d]=T.days[d]||[]).splice(i,0,gone);save();draw()})}
  else if(t.id==="goalbtn"){const f=document.getElementById("goalform");f.hidden=!f.hidden;t.setAttribute("aria-expanded",!f.hidden)}
  else if(t.id==="gsave"){const k=num(document.getElementById("gk").value),p=num(document.getElementById("gp").value);
   if(!(k>=800&&k<=6000)||!(p>=10&&p<=400)){toast("Bitte ein Kalorienziel zwischen 800 und 6000 und ein Eiweißziel zwischen 10 und 400 g eingeben.");return}
   T.goals={kcal:Math.round(k),prot:Math.round(p)};save();draw();toast("Ziele gespeichert.")}
  else if(t.id==="quickbtn")openSheet({meal:guessMeal(),pane:"quick"});
  else if(t.id==="dishbtn")openSheet({meal:guessMeal(),pane:"dish"});
 });
}

/* ===== Hinweis unten ===== */
let toastEl=null;
function toast(text,undo){
 if(toastEl)toastEl.remove();
 toastEl=document.createElement("div");toastEl.className="toast";toastEl.setAttribute("role","status");
 toastEl.innerHTML=`<span>${esc(text)}</span>${undo?`<button>Rückgängig</button>`:""}`;
 document.body.appendChild(toastEl);const el=toastEl;
 if(undo)el.querySelector("button").addEventListener("click",()=>{undo();el.remove()});
 setTimeout(()=>el.remove(),undo?6000:3500);
}

/* ===== Hinzufügen (Blatt) ===== */
let sheet=null,S=null,unfit=null;
function closeSheet(){if(!sheet)return;if(unfit)unfit();unfit=null;sheet.remove();sheet=null;document.body.classList.remove("noscroll");document.removeEventListener("keydown",onKey);if(S&&S.ret)S.ret.focus()}
const onKey=e=>{if(e.key==="Escape")closeSheet()};
function openSheet(o){
 closeSheet();
 S={meal:o.meal||guessMeal(),day:o.day||(location.hash==="#tracker"?day:today()),q:"",tab:"alle",off:[],offState:"",pane:o.pane||"list",item:null,amount:null,onDone:o.onDone,ret:document.activeElement};
 if(o.itemKey){S.item=findItem(o.itemKey);S.pane="pick";S.amount=o.amount||1}
 if(S.pane==="dish")S.dish={name:"",portions:1,parts:[]};
 sheet=document.createElement("div");sheet.className="sheet";sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-label","Zum Tracker hinzufügen");
 sheet.innerHTML=`<div class="sbox"><div class="shead"><label class="smeal">Hinzufügen zu <select id="smeal">${MEALS.map(m=>`<option value="${m[0]}"${m[0]===S.meal?" selected":""}>${m[1]}</option>`).join("")}</select></label><span class="sday">${esc(dayLabel(S.day))}</span><button class="sclose" id="sclose" aria-label="Schließen">×</button></div><div class="sinner" id="sinner"></div></div>`;
 document.body.appendChild(sheet);unfit=window.rbFitSheet(sheet);document.body.classList.add("noscroll");document.addEventListener("keydown",onKey);
 sheet.addEventListener("click",e=>{if(e.target===sheet)closeSheet()});
 sheet.querySelector("#sclose").addEventListener("click",closeSheet);
 sheet.querySelector("#smeal").addEventListener("change",e=>{S.meal=e.target.value});
 paint(true);
}
function results(){
 const q=norm(S.q.trim()),terms=q.split(/\s+/).filter(Boolean);
 const recent=T.recent.map(r=>findItem(r.key)).filter(Boolean);
 let pool={alle:[...recent,...dishItems(),...customItems(),...DB,...RZ],zuletzt:recent,gerichte:dishItems(),rezepte:RZ,eigene:customItems(),lebensmittel:DB}[S.tab]||[];
 if(S.forDish)pool=pool.filter(i=>i.src!=="gericht");
 if(terms.length){pool=pool.filter(i=>{const t=norm(i.name+" "+i.cat);return terms.every(w=>t.includes(w))});
  const score=i=>{const n=norm(i.name);return n.startsWith(terms[0])?0:new RegExp("(^|[^a-z])"+terms[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(n)?1:2};
  pool=pool.map((i,k)=>[score(i),k,i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
 const seen=new Set();pool=pool.filter(i=>!seen.has(i.key)&&seen.add(i.key));
 return pool.slice(0,80);
}
const itemLine=i=>`<li><button class="ritem" data-key="${esc(i.key)}"><span><b>${esc(i.name)}</b><small>${esc(i.src==="gericht"?"Eigenes Gericht, pro Portion":i.src==="rezept"?"Rezept, pro Portion":i.src==="off"?"Online-Katalog, pro 100 "+i.unit:i.cat+", pro 100 "+i.unit)}</small></span><span class="rv">${n0(i.kcal)} kcal<br><small>${n1(i.prot)}&#8239;g Eiweiß</small></span></button></li>`;
function paint(first){
 const box=sheet.querySelector("#sinner");
 if(S.pane==="list"){
  const res=results();
  box.innerHTML=`<div class="stick"><div class="search sfind"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="sq" type="search" placeholder="Lebensmittel oder Rezept suchen" aria-label="Lebensmittel suchen" value="${esc(S.q)}" enterkeyhint="search"></div>
  ${S.forDish?`<p class="note fordish">Zutat für „${esc(S.dish.name||"dein Gericht")}“ auswählen</p>`:""}<div class="stabs" role="group" aria-label="Auswahl">${[["alle","Alle"],["zuletzt","Zuletzt"],...(S.forDish?[]:[["gerichte","Gerichte"]]),["lebensmittel","Lebensmittel"],["rezepte","Rezepte"],["eigene","Eigene"]].map(t=>`<button class="chip" data-tab="${t[0]}" aria-pressed="${S.tab===t[0]}">${t[1]}</button>`).join("")}</div></div>
  <div id="sres">${resHtml(res)}</div>
  ${S.forDish?`<div class="acts"><button class="mini" data-pane="dish">← Zurück zum Gericht</button></div>`:`<div class="acts"><button class="mini" data-pane="dish">Gericht bauen</button><button class="mini" data-pane="custom">Eigenes Lebensmittel anlegen</button><button class="mini" data-pane="quick">Nur Kalorien eintragen</button></div>`}`;
  const inp=box.querySelector("#sq");
  inp.addEventListener("input",()=>{S.q=inp.value;S.off=[];S.offState="";box.querySelector("#sres").innerHTML=resHtml(results())});
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();inp.blur()}});
  if(first&&matchMedia("(hover:hover)").matches)inp.focus();
 }else if(S.pane==="pick")paintPick(box);
 else if(S.pane==="custom")paintCustom(box);
 else if(S.pane==="quick")paintQuick(box);
 else if(S.pane==="dish")paintDish(box);
 box.onclick=onSheetClick;
}
function resHtml(res){
 const q=S.q.trim(),online=q.length>=3&&S.tab!=="zuletzt"&&S.tab!=="rezepte"&&S.tab!=="eigene";
 return (res.length?`<ul class="rlist">${res.map(itemLine).join("")}</ul>`:S.tab==="gerichte"&&!q?`<p class="empty">Noch keine eigenen Gerichte. Tippe unten auf „Gericht bauen“ und stell dir eins aus mehreren Zutaten zusammen.</p>`:`<p class="empty">Nichts gefunden${q?` für „${esc(q)}“`:""}.</p>`)
 +(online?`<div class="offbox">${S.off.length?`<h4>Aus dem Online-Katalog</h4><ul class="rlist">${S.off.map(itemLine).join("")}</ul>`:""}
  ${S.offState==="laden"?`<p class="note">Suche im Online-Katalog …</p>`:S.offState==="fehler"?`<p class="note">Der Online-Katalog ist gerade nicht erreichbar. Du kannst das Produkt mit den Werten von der Packung selbst anlegen.</p>`:S.offState==="leer"?`<p class="note">Im Online-Katalog nichts gefunden.</p>`:S.offState===""?`<button class="mini" id="offbtn">Supermarkt-Produkte online suchen</button><p class="note">Sucht bei Open Food Facts nach Markenprodukten aus deutschen Supermärkten. Dabei wird nur dein Suchbegriff übertragen.</p>`:""}</div>`:"");
}
async function offSearch(){
 const q=S.q.trim();S.offState="laden";sheet.querySelector("#sres").innerHTML=resHtml(results());
 try{
  const u="https://world.openfoodfacts.org/cgi/search.pl?search_terms="+encodeURIComponent(q)+"&search_simple=1&action=process&json=1&page_size=40&tagtype_0=countries&tag_contains_0=contains&tag_0=germany&fields=code,product_name,product_name_de,brands,nutriments,serving_quantity";
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);
  const r=await fetch(u,{signal:ctl.signal});clearTimeout(tm);if(!r.ok)throw new Error(r.status);
  const j=await r.json();if(!sheet||S.q.trim()!==q)return;
  S.off=(j.products||[]).map(p=>{const n=p.nutriments||{};let kcal=Number(n["energy-kcal_100g"]);if(!isFinite(kcal)&&isFinite(Number(n.energy_100g)))kcal=Number(n.energy_100g)/4.184;
   const prot=Number(n.proteins_100g),name=String(p.product_name_de||p.product_name||"").trim();
   if(!name||!isFinite(kcal)||!isFinite(prot)||kcal<0||kcal>900||prot<0||prot>100||!/^\d{4,14}$/.test(String(p.code||"")))return null;
   const brand=String(p.brands||"").split(",")[0].trim(),sq=Number(p.serving_quantity);
   return{key:"off:"+p.code,name:name.slice(0,80)+(brand?` (${brand.slice(0,30)})`:""),cat:"Online",kcal,prot,unit:"g",base:100,portions:sq>0&&sq<2000?[["Portion laut Packung",sq]]:[],src:"off"}}).filter(Boolean).slice(0,25);
  S.offState=S.off.length?"fertig":"leer";
 }catch(e){S.offState="fehler"}
 if(sheet&&S.pane==="list")sheet.querySelector("#sres").innerHTML=resHtml(results());
}
function onSheetClick(e){
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.tab){S.tab=b.dataset.tab;S.off=[];S.offState="";paint()}
 else if(b.dataset.key){S.item=findItem(b.dataset.key)||S.off.find(i=>i.key===b.dataset.key);if(!S.item)return;
  S.amount=S.item.base===1?1:(S.item.portions[0]?S.item.portions[0][1]:100);S.pane="pick";paint()}
 else if(b.dataset.pane){S.pane=b.dataset.pane;if(S.pane==="dish"){S.forDish=false;if(!S.dish)S.dish={name:"",portions:1,parts:[]}}paint()}
 else if(b.dataset.addpart!=null){S.forDish=true;S.q="";S.tab="alle";S.off=[];S.offState="";S.pane="list";paint(true)}
 else if(b.dataset.delpart!=null){S.dish.parts.splice(+b.dataset.delpart,1);paint()}
 else if(b.dataset.editdish){const d=T.dishes.find(x=>x.key===b.dataset.editdish);if(!d)return;S.dish=JSON.parse(JSON.stringify(d));S.pane="dish";paint()}
 else if(b.dataset.dishcancel!=null){S.dish=null;S.forDish=false;S.pane="list";paint()}
 else if(b.id==="offbtn")offSearch();
}
function paintPick(box){
 const i=S.item;
 const calc=()=>{const a=num(box.querySelector("#samt").value);const ok=a>0&&a<=(i.base===1?20:5000);
  box.querySelector("#scalc").innerHTML=ok?`<b>${n0(i.kcal*a/i.base)}</b> kcal · <b>${n1(i.prot*a/i.base)}&#8239;g</b> Eiweiß`:"Bitte eine Menge eingeben.";
  box.querySelector("#sadd").disabled=!ok;return a};
 const presets=i.base===1?i.portions:[...i.portions,["100 "+i.unit,100]];
 box.innerHTML=`${S.itemKeyFixed?"":`<button class="back2" data-pane="list">← Zur Suche</button>`}
 <h3 class="pname">${esc(i.name)}</h3><p class="note">${i.base===1?`${n0(i.kcal)} kcal und ${n1(i.prot)} g Eiweiß pro Portion`:`${n0(i.kcal)} kcal und ${n1(i.prot)} g Eiweiß pro 100 ${i.unit}`}</p>
 <label class="amt">Menge<span class="arow"><input id="samt" inputmode="decimal" value="${String(S.amount).replace(".",",")}" aria-describedby="scalc"><span>${i.base===1?"Portionen":esc(i.unit)}</span></span></label>
 <div class="presets">${presets.map(p=>`<button class="chip" data-amt="${p[1]}">${esc(p[0])}${i.base===1||p[0]==="100 "+i.unit?"":` (${n1(p[1])} ${esc(i.unit)})`}</button>`).join("")}</div>
 <p class="scalc" id="scalc" aria-live="polite"></p><button class="gbtn wide" id="sadd">${S.forDish?"Zum Gericht hinzufügen":"Hinzufügen"}</button>${i.src==="gericht"&&!S.forDish?`<div class="acts"><button class="mini" data-editdish="${esc(i.key)}">Gericht bearbeiten</button></div>`:""}`;
 const inp=box.querySelector("#samt");
 inp.addEventListener("input",calc);
 box.querySelectorAll("[data-amt]").forEach(b=>b.addEventListener("click",()=>{inp.value=String(+b.dataset.amt).replace(".",",");calc()}));
 box.querySelector("#sadd").addEventListener("click",()=>{const a=calc();if(!(a>0))return;
  if(S.forDish){S.dish.parts.push({key:i.key,name:i.name,amount:a,unit:i.base===1?"Portion":i.unit,kcal:i.kcal*a/i.base,prot:i.prot*a/i.base});S.forDish=false;S.q="";S.pane="dish";paint();return}
  const e={id:uid(),name:i.name,amount:a,unit:i.base===1?"Portion":i.unit,kcal:i.kcal*a/i.base,prot:i.prot*a/i.base,meal:S.meal,src:i.src,key:i.key};
  (T.days[S.day]=T.days[S.day]||[]).push(e);remember(i);save();
  const done=S.onDone,msg=`Eingetragen: ${i.name} bei ${mealName(S.meal)} (${dayLabel(S.day)}).`;closeSheet();draw();toast(msg);if(done)done(e)});
 calc();
}
function paintCustom(box){
 box.innerHTML=`<button class="back2" data-pane="list">← Zur Suche</button><h3 class="pname">Eigenes Lebensmittel</h3><p class="note">Die Werte stehen auf der Packung unter „Nährwerte pro 100 g“.</p>
 <div class="form"><label>Name<input id="cn" maxlength="80" placeholder="z. B. Proteinbrot"></label>
 <label>Kalorien pro 100<input id="ck" inputmode="decimal"></label><label>Eiweiß pro 100 (g)<input id="cp" inputmode="decimal"></label>
 <label>Einheit<select id="cu"><option value="g">Gramm</option><option value="ml">Milliliter</option></select></label>
 <label>Portion (optional, Menge)<input id="cs" inputmode="decimal" placeholder="z. B. 50"></label></div>
 <p class="gmsg" id="cmsg" role="alert"></p><button class="gbtn wide" id="csave">Speichern und eintragen</button>`;
 box.querySelector("#csave").addEventListener("click",()=>{
  const name=box.querySelector("#cn").value.trim(),k=num(box.querySelector("#ck").value),p=num(box.querySelector("#cp").value),u=box.querySelector("#cu").value,s=num(box.querySelector("#cs").value);
  const m=box.querySelector("#cmsg");
  if(!name){m.textContent="Bitte einen Namen eingeben.";return}
  if(!(k>=0&&k<=900)){m.textContent="Die Kalorien pro 100 müssen zwischen 0 und 900 liegen.";return}
  if(!(p>=0&&p<=100)){m.textContent="Das Eiweiß pro 100 muss zwischen 0 und 100 g liegen.";return}
  const item={key:"eigen:"+uid(),name,kcal:k,prot:p,unit:u,portions:s>0?[["Portion",s]]:[]};
  T.custom.push(item);save();S.item=Object.assign({src:"eigen",cat:"Eigenes",base:100},item);S.amount=s>0?s:100;S.pane="pick";paint()});
}
function paintDish(box){
 const d=S.dish,isEdit=!!d.key&&T.dishes.some(x=>x.key===d.key);
 const tot=dishTotal(d),n=d.portions||1;
 box.innerHTML=`<button class="back2" data-dishcancel>← Zur Suche</button><h3 class="pname">${isEdit?"Gericht bearbeiten":"Gericht bauen"}</h3>
 <p class="note">Stell dein Gericht aus mehreren Zutaten zusammen. Coach rechnet die Nährwerte zusammen, und du trägst es später mit einem Tipp ein.</p>
 <div class="form"><label>Name<input id="dn" maxlength="80" placeholder="z. B. Mein Protein-Frühstück" value="${esc(d.name)}"></label>
 <label>Ergibt Portionen<input id="dp" inputmode="numeric" value="${n}"></label></div>
 <h4 class="dhead">Zutaten</h4>
 ${d.parts.length?`<ul class="elist">${d.parts.map((p,k)=>`<li><span><b>${esc(p.name)}</b><small>${esc(amountText(p.amount,p.unit))}</small></span><span class="ev">${n0(p.kcal)} kcal<br><small>${n1(p.prot)}&#8239;g Eiweiß</small></span><button class="del" data-delpart="${k}" aria-label="${esc(p.name)} entfernen">×</button></li>`).join("")}</ul>`:`<p class="note">Noch keine Zutaten.</p>`}
 <button class="addbtn" data-addpart>+ Zutat hinzufügen</button>
 <p class="scalc" id="dsum">${d.parts.length?`Gesamt <b>${n0(tot.kcal)}</b> kcal · <b>${n1(tot.prot)}&#8239;g</b> Eiweiß${n>1?`<br>Pro Portion <b>${n0(tot.kcal/n)}</b> kcal · <b>${n1(tot.prot/n)}&#8239;g</b> Eiweiß`:""}`:""}</p>
 <p class="gmsg" id="dmsg" role="alert"></p><button class="gbtn wide" id="dsave">${isEdit?"Änderungen speichern":"Gericht speichern"}</button>
 ${isEdit?`<div class="acts"><button class="mini" id="ddel">Gericht löschen</button></div>`:""}`;
 const dn=box.querySelector("#dn"),dp=box.querySelector("#dp"),m=box.querySelector("#dmsg");
 dn.addEventListener("input",()=>{d.name=dn.value});
 dp.addEventListener("input",()=>{const v=num(dp.value);if(v>=1&&v<=50){d.portions=Math.round(v);const t=dishTotal(d);box.querySelector("#dsum").innerHTML=d.parts.length?`Gesamt <b>${n0(t.kcal)}</b> kcal · <b>${n1(t.prot)}&#8239;g</b> Eiweiß${d.portions>1?`<br>Pro Portion <b>${n0(t.kcal/d.portions)}</b> kcal · <b>${n1(t.prot/d.portions)}&#8239;g</b> Eiweiß`:""}`:""}});
 box.querySelector("#dsave").addEventListener("click",()=>{
  d.name=dn.value.trim();const v=num(dp.value);
  if(!d.name){m.textContent="Bitte gib dem Gericht einen Namen.";dn.focus();return}
  if(!(v>=1&&v<=50)){m.textContent="Die Portionen müssen zwischen 1 und 50 liegen.";dp.focus();return}
  if(!d.parts.length){m.textContent="Füge mindestens eine Zutat hinzu.";return}
  d.portions=Math.round(v);
  const obj={key:d.key||"gericht:"+uid(),name:d.name,portions:d.portions,parts:d.parts};
  const i=T.dishes.findIndex(x=>x.key===obj.key);if(i>=0)T.dishes[i]=obj;else T.dishes.push(obj);save();
  S.dish=null;S.forDish=false;S.item=findItem(obj.key);S.amount=1;S.pane="pick";paint();toast(i>=0?"Gericht gespeichert.":"Gericht gespeichert. Du findest es unter „Gerichte“.")});
 const del=box.querySelector("#ddel");
 if(del)del.addEventListener("click",()=>{const i=T.dishes.findIndex(x=>x.key===d.key);if(i<0)return;const [gone]=T.dishes.splice(i,1);save();
  S.dish=null;S.pane="list";S.tab="gerichte";paint();toast(`„${gone.name}“ gelöscht.`,()=>{T.dishes.splice(i,0,gone);save();if(sheet&&S.pane==="list")paint()})});
}
function paintQuick(box){
 box.innerHTML=`<button class="back2" data-pane="list">← Zur Suche</button><h3 class="pname">Nur Kalorien eintragen</h3><p class="note">Für ein Essen unterwegs, wenn du die Werte ungefähr kennst.</p>
 <div class="form"><label>Bezeichnung (optional)<input id="qn" maxlength="80" placeholder="z. B. Mittag in der Kantine"></label>
 <label>Kalorien<input id="qk" inputmode="decimal"></label><label>Eiweiß in g (optional)<input id="qp" inputmode="decimal"></label></div>
 <p class="gmsg" id="qmsg" role="alert"></p><button class="gbtn wide" id="qsave">Eintragen</button>`;
 box.querySelector("#qsave").addEventListener("click",()=>{
  const k=num(box.querySelector("#qk").value),pv=box.querySelector("#qp").value.trim(),p=pv?num(pv):0,name=box.querySelector("#qn").value.trim()||"Schnell eingetragen";
  const m=box.querySelector("#qmsg");
  if(!(k>0&&k<=5000)){m.textContent="Bitte Kalorien zwischen 1 und 5000 eingeben.";return}
  if(!(p>=0&&p<=400)){m.textContent="Bitte beim Eiweiß eine Zahl bis 400 eingeben.";return}
  (T.days[S.day]=T.days[S.day]||[]).push({id:uid(),name,amount:1,unit:"Portion",kcal:k,prot:p,meal:S.meal,src:"schnell"});save();
  const msg=`Eingetragen bei ${mealName(S.meal)} (${dayLabel(S.day)}).`;closeSheet();draw();toast(msg)});
}
/* Für den Kalender: Katalog durchsuchen und Einträge für einen Tag anlegen */
function search(q){
 const terms=norm(q.trim()).split(/\s+/).filter(Boolean);
 let pool=[...T.recent.map(x=>findItem(x.key)).filter(Boolean),...dishItems(),...customItems(),...DB,...RZ];
 if(terms.length){pool=pool.filter(i=>{const t=norm(i.name+" "+i.cat);return terms.every(w=>t.includes(w))});
  const score=i=>norm(i.name).startsWith(terms[0])?0:1;pool=pool.map((i,k)=>[score(i),k,i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
 const seen=new Set();return pool.filter(i=>!seen.has(i.key)&&seen.add(i.key)).slice(0,40);
}
function addEntry(key,amount,meal,dayKey){const i=findItem(key);if(!i||!(amount>0))return null;
 const e={id:uid(),name:i.name,amount,unit:i.base===1?"Portion":i.unit,kcal:i.kcal*amount/i.base,prot:i.prot*amount/i.base,meal:meal||guessMeal(),src:i.src,key:i.key};
 (T.days[dayKey]=T.days[dayKey]||[]).push(e);remember(i);save();return e}
return {view,bind,toast,search,findItem,addEntry,MEALS,amountText,
 dayKcal:k=>sum(entries(k)),
 addRecipe(id,portions){openSheet({itemKey:"rz:"+id,amount:portions||1,day:today()});if(S)S.itemKeyFixed=true;if(sheet)paint()},
 close:closeSheet};
};
