/* Coach: Scroll-Rad für Gewichte (0–300 kg) mit zweitem Rad für die Nachkommastelle (0,1-kg-Schritte).
   Jedes <input data-wheel> öffnet beim Antippen das Rad statt der Tastatur.
   Der gewählte Wert wird mit deutschem Komma ins Feld geschrieben (z. B. "62,5") und als
   "input"-Ereignis gemeldet, damit die bestehende Speicherlogik unverändert greift. */
(()=>{
const H=44,MAX=300,ROWS=5;
let box=null,inp=null,cols=[],moved=false,raf=0;
const parse=s=>{const v=parseFloat(String(s||"").replace(",",".").replace(/[^\d.]/g,""));return isFinite(v)?v:NaN};
/* Ausgangswert auf 0,1 runden und in ganze kg + Zehntel zerlegen (62,25 → 62 | 3) */
const split=v=>{let t=Math.round(Math.min(MAX+.9,Math.max(0,v))*10);return[Math.floor(t/10),t%10]};
const fmt=(i,d)=>d?i+","+d:String(i);

/* Eine Spalte: Liste mit Einträgen 0..max, gerastert auf H */
function col(list,max,unit){
 const c={list,max,start:0,
  idx(){return Math.min(max,Math.max(0,Math.round(list.scrollTop/H)))},
  go(i,smooth){list.scrollTo({top:Math.min(max,Math.max(0,i))*H,behavior:smooth?"smooth":"auto"})},
  mark(){const i=c.idx();list.querySelectorAll("li.on").forEach(li=>li.classList.remove("on"));
   const li=list.children[i];if(li)li.classList.add("on");
   list.setAttribute("aria-valuenow",i);list.setAttribute("aria-valuetext",unit(i));
   if(i!==c.start)moved=true}};
 list.addEventListener("scroll",()=>{if(!raf)raf=requestAnimationFrame(markAll)},{passive:true});
 list.addEventListener("click",e=>{const li=e.target.closest("li");if(li)c.go(+li.dataset.v,true)});
 list.addEventListener("keydown",e=>{const k=e.key,i=c.idx(),big=max>9?10:5;
  if(k==="ArrowUp"){c.go(i-1);e.preventDefault()}else if(k==="ArrowDown"){c.go(i+1);e.preventDefault()}
  else if(k==="PageUp"){c.go(i-big);e.preventDefault()}else if(k==="PageDown"){c.go(i+big);e.preventDefault()}
  else if(k==="Enter"){done(true);e.preventDefault()}});
 return c}
function markAll(){raf=0;cols.forEach(c=>c.mark())}
const items=max=>{let s="";for(let i=0;i<=max;i++)s+=`<li data-v="${i}">${i}</li>`;return s};

function open(el){
 if(box)close();inp=el;
 const cur=parse(el.value),ph=parse(el.placeholder),def=parse(el.dataset.wdef);
 const [si,sd]=split(isFinite(cur)?cur:isFinite(ph)?ph:isFinite(def)?def:20);moved=false;
 const pad=`padding:${H*(ROWS>>1)}px 0`;
 box=document.createElement("div");box.className="wsheet";
 box.innerHTML=`<div class="wbox" role="dialog" aria-modal="true" aria-label="${el.getAttribute("aria-label")||"Gewicht wählen"}">
  <div class="whead"><button type="button" class="wbtn" data-w="clear">Leeren</button><b>${el.dataset.wtitle||"Gewicht"}</b><button type="button" class="wbtn ok" data-w="ok">Fertig</button></div>
  <div class="wwrap" style="height:${H*ROWS}px"><div class="wsel" aria-hidden="true"></div>
   <div class="wcols">
    <ol class="wlist wint" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="${MAX}" aria-label="Gewicht, ganze kg" style="${pad}">${items(MAX)}</ol>
    <span class="wcomma" aria-hidden="true">,</span>
    <ol class="wlist wdec" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="9" aria-label="Gewicht, Nachkommastelle" style="${pad}">${items(9)}</ol>
    <span class="wunit" aria-hidden="true">kg</span>
   </div></div>
 </div>`;
 document.body.appendChild(box);document.body.classList.add("noscroll");
 cols=[col(box.querySelector(".wint"),MAX,i=>i+" kg"),col(box.querySelector(".wdec"),9,i=>","+i+" kg")];
 cols[0].start=si;cols[1].start=sd;
 const place=()=>{if(!box)return;cols.forEach(c=>c.go(c.start));markAll();moved=false};
 place();
 box.addEventListener("click",e=>{if(e.target===box)close();const b=e.target.closest("[data-w]");if(!b)return;
  if(b.dataset.w==="ok")done(true);else if(b.dataset.w==="clear")done(false)});
 document.addEventListener("keydown",onKey);
 setTimeout(()=>{if(box){place();cols[0].list.focus({preventScroll:true})}},30);
}
function onKey(e){if(e.key==="Escape")close()}
function done(set){if(!inp)return;const el=inp;
 if(!set)el.value="";
 /* Unveränderte Werte (z. B. 62,25 aus alten Daten) bleiben exakt erhalten */
 else if(moved||!isFinite(parse(el.value)))el.value=fmt(cols[0].idx(),cols[1].idx());
 close();el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}
function close(){if(!box)return;box.remove();box=null;cols=[];document.body.classList.remove("noscroll");document.removeEventListener("keydown",onKey);
 const el=inp;inp=null;if(el&&el.isConnected)el.focus({preventScroll:true})}

/* Ziel eines Tipps: das Gewichtsfeld selbst oder ein <label>, das genau ein Gewichtsfeld enthält
   (z. B. "kg" über dem Startgewicht im Training-Editor). */
const target=t=>{if(!t||!t.closest||(box&&box.contains(t)))return null;const el=t.closest("input[data-wheel]");if(el)return el;
 const lb=t.closest("label"),w=lb&&lb.querySelectorAll("input[data-wheel]");return w&&w.length===1?w[0]:null};
/* iPhone: direkt beim Loslassen öffnen. So kann Safari das schreibgeschützte Feld nicht erst fokussieren
   oder den Tipp aufs Label verschlucken. Wer nur scrollt (Finger bewegt), öffnet nichts. */
let tx=0,ty=0,lastTouch=0;
document.addEventListener("touchstart",e=>{const p=e.touches[0];if(p){tx=p.clientX;ty=p.clientY}},{passive:true});
document.addEventListener("touchend",e=>{const el=target(e.target);if(!el)return;const p=e.changedTouches[0];
 if(p&&Math.hypot(p.clientX-tx,p.clientY-ty)>10)return;e.preventDefault();lastTouch=Date.now();el.blur();open(el)},{passive:false});
document.addEventListener("click",e=>{const el=target(e.target);if(!el)return;e.preventDefault();if(Date.now()-lastTouch<800)return;el.blur();open(el)});
document.addEventListener("keydown",e=>{const el=e.target;if(box||!el.matches||!el.matches("input[data-wheel]"))return;
 if(e.key==="Enter"||e.key===" "||e.key==="ArrowDown"){e.preventDefault();open(el)}});
window.rbWheel={open};
})();
