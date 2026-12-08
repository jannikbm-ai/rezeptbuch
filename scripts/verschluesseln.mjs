// Verschlüsselt rezepte/rezepte.js mit dem Zugangscode nach www/data/rezepte.enc.js
// Aufruf: node scripts/verschluesseln.mjs "DEIN-CODE"
import {readFileSync,writeFileSync} from "node:fs";
import {webcrypto as crypto} from "node:crypto";
import vm from "node:vm";
const code=(process.argv[2]||"").trim().toLowerCase();
if(code.length<6){console.error("Bitte einen Zugangscode mit mindestens 6 Zeichen angeben.");process.exit(1)}
const ctx={window:{}};vm.runInNewContext(readFileSync(new URL("../rezepte/rezepte.js",import.meta.url),"utf8"),ctx);
const rezepte=ctx.window.REZEPTE;if(!Array.isArray(rezepte)||!rezepte.length)throw new Error("Keine Rezepte gefunden");
const ITER=250000,enc=new TextEncoder(),b64=b=>Buffer.from(b).toString("base64");
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
const base=await crypto.subtle.importKey("raw",enc.encode(code),"PBKDF2",false,["deriveKey"]);
const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITER,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt"]);
const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(rezepte)));
const out={v:1,iter:ITER,salt:b64(salt),iv:b64(iv),data:b64(data)};
writeFileSync(new URL("../www/data/rezepte.enc.js",import.meta.url),"/* Verschlüsselte Rezepte. Erzeugt mit scripts/verschluesseln.mjs, nicht von Hand ändern. */\nwindow.REZEPTE_ENC="+JSON.stringify(out)+";\n");
console.log(`${rezepte.length} Rezepte verschlüsselt.`);
