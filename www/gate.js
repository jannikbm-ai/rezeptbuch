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
 app.innerHTML=`<header class="top gate"><div class="wrap"><div><h1><span class="logo" role="img" aria-label="Coach"><span aria-hidden="true">C</span><svg class="apple" viewBox="80 50 352 392" aria-hidden="true"><defs><mask id="lg2" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><g fill="#000"><g transform="translate(256 290)"><rect x="-62" y="-14" width="124" height="28"/><rect x="-96" y="-61" width="41" height="122" rx="14"/><rect x="55" y="-61" width="41" height="122" rx="14"/><rect x="-129" y="-37" width="27" height="74" rx="12"/><rect x="102" y="-37" width="27" height="74" rx="12"/></g></g></mask></defs><path d="M256 178C226 150 186 140 152 152C104 168 82 216 88 272C96 348 146 432 200 436C222 437 236 426 256 426C276 426 290 437 312 436C366 432 416 348 424 272C430 216 408 168 360 152C326 140 286 150 256 178Z" fill="currentColor" mask="url(#lg2)"/><path class="leaf" d="M258 138C256 92 290 58 344 58C346 106 312 140 258 138Z"/></svg><span aria-hidden="true">ACH</span></span></h1><p>Coach ist nur für eingeladene Gäste. Gib den Einladungscode ein, den du bekommen hast.</p></div></div></header>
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
