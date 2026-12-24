/* Coach: Zugang nur mit Einladungscode. Die Rezepte sind mit dem Code verschlüsselt (AES-GCM, Schlüssel per PBKDF2). */
{
const app=document.getElementById("app"),KEY="rb-code";
const ls={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(code){
 const E=window.REZEPTE_ENC,enc=new TextEncoder();
 const base=await crypto.subtle.importKey("raw",enc.encode(code),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:fromB64(E.salt),iterations:E.iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
 const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:fromB64(E.iv)},key,fromB64(E.data));
 return JSON.parse(new TextDecoder().decode(plain));
}
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,"-");
function form(err){
 app.innerHTML=`<header class="top gate"><div class="wrap"><div><h1><span class="logo" role="img" aria-label="Coach"><svg viewBox="0 0 512 512" class="cmark" aria-hidden="true"><defs><linearGradient id="lg2g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a2b"/><stop offset="1" stop-color="#f5222d"/></linearGradient></defs><rect width="512" height="512" rx="115" fill="url(#lg2g)"/><defs><mask id="lg2" maskUnits="userSpaceOnUse" x="-20" y="0" width="552" height="512"><rect x="-20" width="552" height="512" fill="#fff"/><g transform="translate(512 0) scale(-1 1)"><path d="M268 120H330L304 196Q301 204 292 204H280Q268 204 268 192Z" fill="#000"/></g><g transform="rotate(-14 298 292)"><path d="M343.3 259.1A56 56 0 1 0 343.3 324.9" fill="none" stroke="#000" stroke-width="34"/></g></mask></defs><g transform="translate(-4 -6) rotate(14 256 256) translate(256 256) scale(.95) translate(-256 -256)"><g mask="url(#lg2)"><path transform="translate(512 0) scale(-1 1)" d="M214 152H436Q462 152 462 178V232Q462 254 440 258L349 274A136 136 0 1 1 214 152Z" fill="#ffffff"/></g></g></svg><span aria-hidden="true">COACH</span></span></h1><p>Coach ist nur für eingeladene Gäste. Gib den Einladungscode ein, den du bekommen hast.</p></div></div></header>
 <main class="wrap"><div class="gform" id="gf"><label for="gc">Einladungscode</label>
 <div class="grow"><input id="gc" name="code" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" required placeholder="z. B. wort-wort-123" enterkeyhint="go"><button class="gbtn" type="button" id="gb">Öffnen</button></div>
 <p class="gmsg" id="gm" role="alert">${err||""}</p><p class="sample">Der Code wird nur auf diesem Gerät gespeichert, du gibst ihn also nur einmal ein.</p></div></main>`;
 const b=document.getElementById("gb"),inp=document.getElementById("gc"),m=document.getElementById("gm");
 const go=async()=>{const c=norm(inp.value);if(!c){inp.focus();return}b.disabled=true;m.textContent="Einen Moment …";
  try{const r=await unlock(c);ls.set(c);start(r)}catch(x){m.textContent=window.crypto&&crypto.subtle?"Der Code stimmt leider nicht. Achte auf die Bindestriche.":"Dieser Browser kann die App nicht öffnen. Bitte Safari oder Chrome nehmen."}b.disabled=false};
 b.addEventListener("click",go);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go()}});
}
function start(r){window.startRezeptbuch(r)}
(async()=>{
 const saved=ls.get();
 if(saved){try{start(await unlock(saved));return}catch(e){}}
 form(saved?"Der Code hat sich geändert. Bitte gib den neuen Code ein.":"");
})();
try{if("serviceWorker" in navigator&&window.isSecureContext&&window.top===window.self)navigator.serviceWorker.register("sw.js").catch(()=>{})}catch(e){}
}

/* Speicher als dauerhaft markieren, damit der Browser ihn nicht von selbst aufräumt */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
