/* Coach: Datensicherung und Schutz vor Datenverlust.
   Auf dem iPhone hat jedes Home-Bildschirm-Symbol einen eigenen Speicher. Deshalb erinnert die App
   regelmäßig an eine Sicherungsdatei und bietet beim leeren Start an, eine Sicherung zu laden. */
(function(){
const KEYS=["rb-tracker","rb-training","rb-plan","rb-fav-ov","rb-list"],META="rb-backup",DAY=864e5;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const meta=()=>Object.assign({last:0,snooze:0,welcome:false},get(META,{})||{});
const setMeta=p=>set(META,Object.assign(meta(),p));
const pad=n=>String(n).padStart(2,"0");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};

function hasData(){
 const t=get("rb-tracker",{})||{},n=get("rb-training",{})||{},pl=get("rb-plan",{})||{};
 const days=t.days?Object.values(t.days).some(d=>Array.isArray(d)?d.length:d):false;
 return !!(days||(n.sessions&&n.sessions.length)||(n.plans&&n.plans.length)||(n.custom&&n.custom.length)||(t.custom&&t.custom.length)||(t.dishes&&t.dishes.length)||(pl.items&&pl.items.length));
}
function payload(){const d={app:"rezeptbuch",version:1,erstellt:new Date().toISOString(),daten:{}};KEYS.forEach(k=>{const v=get(k,null);if(v!=null)d.daten[k]=v});return d}

/* Speichert eine Sicherung über das Teilen-Menü (iPhone: „In Dateien sichern“) oder als Download.
   msg(text) zeigt das Ergebnis an. Gibt ein Promise mit true zurück, wenn gesichert wurde. */
function exportNow(msg){
 msg=msg||(()=>{});
 const name=`coach-sicherung-${today()}.json`;
 try{
  const file=new File([JSON.stringify(payload(),null,1)],name,{type:"application/json"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   return navigator.share({files:[file],title:"Coach-Sicherung"}).then(()=>{setMeta({last:Date.now(),snooze:0});msg("Sicherung erstellt.");return true},
    e=>{if(e&&e.name!=="AbortError")msg("Teilen hat nicht geklappt.");return false});
  }
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  setMeta({last:Date.now(),snooze:0});msg(`Sicherung „${name}“ wurde heruntergeladen.`);return Promise.resolve(true);
 }catch(e){msg("Die Sicherung lässt sich hier nicht speichern. Öffne die App über ihren eigenen Link.");return Promise.resolve(false)}
}
/* Liest eine Sicherungsdatei. Ergebnis: {ok,data,nDays,nSess} oder {ok:false,error}. */
function readFile(file){
 return new Promise(res=>{
  if(!file)return res({ok:false,error:""});
  if(file.size>5e6)return res({ok:false,error:"Die Datei ist zu groß für eine Sicherung."});
  const rd=new FileReader();
  rd.onload=()=>{let d;try{d=JSON.parse(rd.result)}catch(e){return res({ok:false,error:"Die Datei ist keine gültige Sicherung."})}
   if(!d||d.app!=="rezeptbuch"||typeof d.daten!=="object"||!d.daten)return res({ok:false,error:"Die Datei ist keine Sicherung aus Coach."});
   const tk=d.daten["rb-tracker"],tn=d.daten["rb-training"];
   res({ok:true,data:d,nDays:tk&&tk.days?Object.keys(tk.days).length:0,nSess:tn&&Array.isArray(tn.sessions)?tn.sessions.length:0})};
  rd.onerror=()=>res({ok:false,error:"Die Datei ließ sich nicht lesen."});
  rd.readAsText(file);
 });
}
/* Ersetzt die Daten auf dem Gerät. Vorher wird eine Kopie in rb-vor-import abgelegt. */
function apply(d){
 const prev={};KEYS.forEach(k=>{const v=get(k,null);if(v!=null)prev[k]=v});
 if(Object.keys(prev).length)set("rb-vor-import",{erstellt:new Date().toISOString(),daten:prev});
 KEYS.forEach(k=>{if(k in d.daten)set(k,d.daten[k]);else try{localStorage.removeItem(k)}catch(e){}});
 setMeta({welcome:true,last:Math.max(meta().last,Date.parse(d.erstellt)||0)});
}
function lastText(){
 const l=meta().last;if(!l)return "Noch keine Sicherung erstellt.";
 const n=Math.floor((Date.now()-l)/DAY);
 return "Letzte Sicherung: "+(n<1?"heute":n===1?"gestern":`vor ${n} Tagen`)+".";
}
function state(){
 const m=meta(),now=Date.now();
 if(!hasData())return m.welcome?null:"welcome";
 if(now<m.snooze)return null;
 if(!m.last||now-m.last>7*DAY)return "due";
 return null;
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function html(st){
 if(st==="welcome")return `<aside class="bkup" aria-label="Sicherung laden"><div><b>Hast du schon eine Coach-Sicherung?</b><p>Neues Symbol oder neues Gerät? Lade deine Sicherungsdatei, dann sind Trainings und Einträge wieder da.</p><p class="bkmsg" role="status"></p></div>
<div class="acts"><label class="gbtn file">Sicherung laden<input type="file" class="bkfile" accept="application/json,.json"></label><button class="mini" data-bk="new">Ich starte neu</button></div></aside>`;
 return `<aside class="bkup" aria-label="Sicherung"><div><b>Zeit für eine Sicherung</b><p>Deine Daten liegen nur auf diesem Gerät. Speichere die Sicherung mit „In Dateien sichern“ in iCloud Drive, dann geht nichts verloren. ${esc(lastText())}</p><p class="bkmsg" role="status"></p></div>
<div class="acts"><button class="gbtn" data-bk="save">Jetzt sichern</button><button class="mini" data-bk="later">Später</button></div></aside>`;
}
function mount(force){
 const app=document.getElementById("app");if(!app)return;
 const old=app.querySelector(".bkwrap");if(old)old.remove();
 if(!/^#?(tracker|training|plan|auswertung)?$/.test(location.hash))return;
 let st=state();
 if(force&&hasData()){const m=meta();if(!m.last||Date.now()-m.last>DAY)st="due"}
 if(!st)return;
 const head=app.querySelector("header.top");if(!head||head.classList.contains("gate"))return;
 const w=document.createElement("div");w.className="wrap bkwrap";w.innerHTML=html(st);head.after(w);
 const box=w.querySelector(".bkup"),msg=t=>{box.querySelector(".bkmsg").textContent=t};
 box.addEventListener("click",e=>{const b=e.target.closest("[data-bk]");if(!b)return;
  if(b.dataset.bk==="new"){setMeta({welcome:true});w.remove()}
  else if(b.dataset.bk==="later"){setMeta({snooze:Date.now()+3*DAY});w.remove()}
  else if(b.dataset.bk==="save")exportNow(msg).then(ok=>{if(ok)setTimeout(()=>w.remove(),1500)})});
 const f=box.querySelector(".bkfile");
 if(f)f.addEventListener("change",async e=>{const r=await readFile(e.target.files[0]);e.target.value="";
  if(!r.ok){msg(r.error);return}
  apply(r.data);msg(`Geladen: ${r.nSess} Trainings, ${r.nDays} Tage im Tracker.`);setTimeout(()=>location.reload(),900)});
}
/* Nach einem beendeten Training erneut erinnern, wenn die letzte Sicherung älter als einen Tag ist. */
const afterTraining=()=>mount(true);
window.rbBackup={KEYS,hasData,exportNow,readFile,apply,lastText,mount,afterTraining};
})();
