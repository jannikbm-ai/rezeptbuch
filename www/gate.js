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
 app.innerHTML=`<header class="top gate"><div class="wrap"><div><h1><span class="logo" role="img" aria-label="Coach"><svg class="cmark" viewBox="112 62 264 386" aria-hidden="true"><defs><mask id="lg2" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><circle cx="256" cy="304" r="156" fill="#000"/></mask></defs><path mask="url(#lg2)" d="M158 262L184 122Q191 82 232 82H280Q321 82 328 122L354 262" fill="none" stroke="var(--logo-accent)" stroke-width="40"/><path d="M343.9 244.7A106 106 0 1 0 343.9 363.3" fill="none" stroke="currentColor" stroke-width="72"/></svg><span aria-hidden="true">OACH</span></span></h1><p>Coach ist nur für eingeladene Gäste. Gib den Einladungscode ein, den du bekommen hast.</p></div></div></header>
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
