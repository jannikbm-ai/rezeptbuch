/* Coach: Scroll-Rad für Gewichte (0–300 kg, 1-kg-Schritte).
   Jedes <input data-wheel> öffnet beim Antippen das Rad statt der Tastatur.
   Der gewählte Wert wird ins Feld geschrieben und als "input"-Ereignis gemeldet,
   damit die bestehende Speicherlogik unverändert greift. */
(()=>{
const H=44,MIN=0,MAX=300,ROWS=5;
let box=null,inp=null,list=null,start=0,moved=false,raf=0;
const parse=s=>{const v=parseFloat(String(s||"").replace(",",".").replace(/[^\d.]/g,""));return isFinite(v)?v:NaN};
const clamp=v=>Math.min(MAX,Math.max(MIN,Math.round(v)));
const idx=()=>clamp(list.scrollTop/H);

function mark(){raf=0;if(!list)return;const i=idx();
 list.querySelectorAll("li.on").forEach(li=>li.classList.remove("on"));
 const li=list.children[i];if(li)li.classList.add("on");
 list.setAttribute("aria-valuenow",i);list.setAttribute("aria-valuetext",i+" kg");
 if(i!==start)moved=true}
function go(i,smooth){list.scrollTo({top:clamp(i)*H,behavior:smooth?"smooth":"auto"})}

function open(el){
 if(box)close();inp=el;
 const cur=parse(el.value),ph=parse(el.placeholder),def=parse(el.dataset.wdef);
 start=clamp(isFinite(cur)?cur:isFinite(ph)?ph:isFinite(def)?def:20);moved=false;
 let items="";for(let i=MIN;i<=MAX;i++)items+=`<li data-v="${i}">${i}</li>`;
 box=document.createElement("div");box.className="wsheet";
 box.innerHTML=`<div class="wbox" role="dialog" aria-modal="true" aria-label="${el.getAttribute("aria-label")||"Gewicht wählen"}">
  <div class="whead"><button type="button" class="wbtn" data-w="clear">Leeren</button><b>${el.dataset.wtitle||"Gewicht"}</b><button type="button" class="wbtn ok" data-w="ok">Fertig</button></div>
  <div class="wwrap" style="height:${H*ROWS}px"><div class="wsel" aria-hidden="true"></div>
   <ol class="wlist" tabindex="0" role="slider" aria-valuemin="${MIN}" aria-valuemax="${MAX}" aria-label="Gewicht in kg" style="padding:${H*(ROWS>>1)}px 0">${items}</ol>
   <span class="wunit" aria-hidden="true">kg</span></div>
 </div>`;
 document.body.appendChild(box);document.body.classList.add("noscroll");
 list=box.querySelector(".wlist");go(start);mark();moved=false;
 list.addEventListener("scroll",()=>{if(!raf)raf=requestAnimationFrame(mark)},{passive:true});
 list.addEventListener("click",e=>{const li=e.target.closest("li");if(li)go(+li.dataset.v,true)});
 list.addEventListener("keydown",e=>{const k=e.key,i=idx();
  if(k==="ArrowUp"){go(i-1);e.preventDefault()}else if(k==="ArrowDown"){go(i+1);e.preventDefault()}
  else if(k==="PageUp"){go(i-10);e.preventDefault()}else if(k==="PageDown"){go(i+10);e.preventDefault()}
  else if(k==="Enter"){done(true);e.preventDefault()}});
 box.addEventListener("click",e=>{if(e.target===box)close();const b=e.target.closest("[data-w]");if(!b)return;
  if(b.dataset.w==="ok")done(true);else if(b.dataset.w==="clear")done(false)});
 document.addEventListener("keydown",onKey);
 setTimeout(()=>{if(list){go(start);list.focus({preventScroll:true})}},30);
}
function onKey(e){if(e.key==="Escape")close()}
function done(set){if(!inp)return;const el=inp;
 if(!set)el.value="";
 /* Unveränderte Kommawerte (z. B. 22,5 aus alten Daten) bleiben erhalten */
 else if(moved||!isFinite(parse(el.value)))el.value=String(idx());
 close();el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}
function close(){if(!box)return;box.remove();box=null;list=null;document.body.classList.remove("noscroll");document.removeEventListener("keydown",onKey);
 const el=inp;inp=null;if(el&&el.isConnected)el.focus({preventScroll:true})}

document.addEventListener("click",e=>{const el=e.target.closest&&e.target.closest("input[data-wheel]");if(!el)return;e.preventDefault();el.blur();open(el)});
document.addEventListener("keydown",e=>{const el=e.target;if(box||!el.matches||!el.matches("input[data-wheel]"))return;
 if(e.key==="Enter"||e.key===" "||e.key==="ArrowDown"){e.preventDefault();open(el)}});
window.rbWheel={open};
})();
