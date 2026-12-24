/* Coach: App-Logik. Wird von gate.js mit den entschlüsselten Rezepten gestartet. */
window.startRezeptbuch=function(REZEPTE){
/* Referenzmengen Erwachsener (LMIV, 2000 kcal); Ballaststoffe nach DGE */
const REF={kcal:2000,eiweiss:50,kohlenhydrate:260,fett:70,ballaststoffe:30};
const NUT=[["eiweiss","Eiweiß","#2f6b3a",4],["kohlenhydrate","Kohlenhydrate","#f4b10c",4],["fett","Fett","#d23a2c",9],["ballaststoffe","Ballaststoffe","#8a6a4f",0]];
const TINT={yellow:"var(--t-yellow)",green:"var(--t-green)",pink:"var(--t-pink)",blue:"var(--t-blue)"};

const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let ov=store.get("rb-fav-ov",{});
const isFav=id=>ov[id]??!!(REZEPTE.find(r=>r.id===id)||{}).fav;
const LS=store.get("rb-list",{});
let filter=LS.filter||"Alle",query=LS.query||"",sort=LS.sort||"standard",quick=LS.quick||{},big=!!LS.big,uid=0,listY=0,fromList=false;
const servings={},checked={},done={};
const VICON=big=>big?`<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>`:`<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/></svg>`;
const saveList=()=>store.set("rb-list",{filter,query,sort,quick,big});
const norm=s=>String(s).toLowerCase().replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u").replace(/ß/g,"ss").replace(/ae/g,"a").replace(/oe/g,"o").replace(/ue/g,"u").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const isVeg=r=>r.tags.some(t=>/vegetarisch|vegan/i.test(t));
const isVegan=r=>r.tags.some(t=>/^vegan$/i.test(t));
const QUICK=[["veg","Vegetarisch",isVeg],["prot","Ab 30 g Eiweiß",r=>r.naehrwerte.eiweiss>=30],["fast","Bis 30 Min.",r=>!r.zeitText&&r.zeit<=30]];
const SORTS=[["standard","Standard"],["eiweiss","Meiste Eiweiß"],["kcal","Wenigste kcal"],["zeit","Schnellste zuerst"],["az","A bis Z"]];
const minutes=r=>r.zeitText?Math.max(r.zeit||0,600):r.zeit;

/* ===== Illustrationen (Draufsicht) ===== */
const rng=seed=>{let s=seed;return()=>(s=s*16807%2147483647)/2147483647};
const wrapSvg=(inner,defs)=>`<svg viewBox="0 0 200 200" role="img" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;
function shakshuka(){
 const p="i"+(uid++),r=rng(7);let o=`<ellipse cx="100" cy="108" rx="80" ry="78" fill="rgba(0,0,0,.18)"/><rect x="150" y="90" width="48" height="20" rx="9" fill="#2a2421"/><rect x="152" y="93" width="44" height="5" rx="3" fill="#4a403b"/><circle cx="94" cy="100" r="74" fill="#2a2421"/><circle cx="94" cy="100" r="66" fill="#3d3530"/><circle cx="94" cy="100" r="61" fill="url(#${p}s)"/>`;
 for(let k=0;k<34;k++){const a=r()*6.28,d=r()*54;o+=`<circle cx="${94+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="${2+r()*5}" fill="${r()>.5?"#a8261a":"#ee6a45"}" opacity=".55"/>`}
 [[72,78],[118,74],[70,124],[116,124]].forEach(([x,y])=>{const t=r()*90;o+=`<g transform="translate(${x} ${y}) rotate(${t})"><path d="M-17,-3 C-16,-15 6,-17 14,-9 C20,-3 18,12 6,15 C-6,18 -18,9 -17,-3Z" fill="#fbf5ea"/><circle r="8.5" fill="#f39c12"/><circle r="8.5" fill="none" stroke="#e07f0c" stroke-width="1.2"/><circle cx="-2.5" cy="-3" r="2.6" fill="#ffd98a"/></g>`});
 for(let k=0;k<9;k++){const a=r()*6.28,d=10+r()*44;o+=`<rect x="${94+Math.cos(a)*d}" y="${100+Math.sin(a)*d}" width="7" height="6" rx="1.5" fill="#fffdf8" transform="rotate(${r()*60} ${94+Math.cos(a)*d} ${100+Math.sin(a)*d})"/>`}
 for(let k=0;k<22;k++){const a=r()*6.28,d=r()*56,x=94+Math.cos(a)*d,y=100+Math.sin(a)*d;o+=`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.9" fill="${r()>.4?"#3f8f3a":"#2c6b2a"}" transform="rotate(${r()*180} ${x} ${y})"/>`}
 for(let k=0;k<14;k++){const a=r()*6.28,d=r()*56;o+=`<circle cx="${94+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r=".9" fill="#7a1208"/>`}
 return wrapSvg(o,`<radialGradient id="${p}s" cx=".4" cy=".35"><stop offset="0" stop-color="#e5502f"/><stop offset="1" stop-color="#b42a1b"/></radialGradient>`);
}
function pasta(){
 const p="i"+(uid++),r=rng(11);let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/>`;
 let n="";for(let k=0;k<42;k++){const x=100+(r()-.5)*34,y=100+(r()-.5)*34,rx=12+r()*24,ry=7+r()*16,t=r()*180;n+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${t} ${x} ${y})"/>`}
 o+=`<g fill="none" stroke="#d9a53a" stroke-width="3.6">${n}</g><g fill="none" stroke="#f5d279" stroke-width="1.7">${n}</g>`;
 for(let k=0;k<7;k++){const a=r()*6.28,d=r()*26;o+=`<circle cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="${4+r()*5}" fill="#d63a2f" opacity=".75"/>`}
 [[78,84],[122,90],[96,124],[112,70],[70,112],[128,118]].forEach(([x,y])=>{o+=`<circle cx="${x}" cy="${y}" r="7.5" fill="#e23b2a"/><circle cx="${x}" cy="${y}" r="5" fill="#f2735a"/><circle cx="${x-1.5}" cy="${y}" r="1" fill="#ffd2a8"/><circle cx="${x+1.8}" cy="${y+1}" r="1" fill="#ffd2a8"/>`});
 [[100,94,20],[86,104,-40],[114,108,70]].forEach(([x,y,t])=>{o+=`<g transform="translate(${x} ${y}) rotate(${t}) scale(1.35)"><path d="M0,-11 Q8,-1 0,11 Q-8,-1 0,-11Z" fill="#2f7d3b"/><path d="M0,-9 L0,9" stroke="#5aa860" stroke-width=".8"/></g>`});
 for(let k=0;k<10;k++){const x=78+r()*44,y=78+r()*44;o+=`<rect x="${x}" y="${y}" width="5" height="2.2" fill="#fff4cf" transform="rotate(${r()*180} ${x} ${y})"/>`}
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
function bowl(){
 const p="i"+(uid++),r=rng(5),C=100,R=70;
 const wedge=i=>{const a0=(i*60-90)*Math.PI/180,a1=((i+1)*60-90)*Math.PI/180;return `M${C},${C} L${C+R*Math.cos(a0)},${C+R*Math.sin(a0)} A${R},${R} 0 0 1 ${C+R*Math.cos(a1)},${C+R*Math.sin(a1)}Z`};
 const pt=i=>{const a=(i*60-90+r()*60)*Math.PI/180,d=20+r()*48;return[C+Math.cos(a)*d,C+Math.sin(a)*d]};
 const fills=["#e9dcbc","#f6c08f","#ead1a0","#cfe3a4","#b65a9d","#ffc89a"];
 let defs=`<radialGradient id="${p}b" cx=".35" cy=".3"><stop offset="0" stop-color="#4f8aa3"/><stop offset="1" stop-color="#1f4c60"/></radialGradient>`;
 let o=`<ellipse cx="104" cy="108" rx="88" ry="86" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="100" r="88" fill="url(#${p}b)"/><circle cx="100" cy="100" r="78" fill="none" stroke="#7fb3c7" stroke-width="2" opacity=".6"/><circle cx="100" cy="100" r="73" fill="#f4eee4"/>`;
 for(let i=0;i<6;i++){defs+=`<clipPath id="${p}c${i}"><path d="${wedge(i)}"/></clipPath>`;let g=`<path d="${wedge(i)}" fill="${fills[i]}"/>`;
  if(i==0)for(let k=0;k<110;k++){const[x,y]=pt(0);g+=`<circle cx="${x}" cy="${y}" r="1.6" fill="${r()>.5?"#cdb98a":"#f7eed6"}"/>`}
  if(i==1)for(let k=0;k<16;k++){const[x,y]=pt(1);g+=`<rect x="${x-5}" y="${y-5}" width="10" height="10" rx="2" fill="#ec7f2f" stroke="#c75f17" stroke-width="1" transform="rotate(${r()*90} ${x} ${y})"/>`}
  if(i==2)for(let k=0;k<20;k++){const[x,y]=pt(2);g+=`<circle cx="${x}" cy="${y}" r="5.4" fill="#e2b56b" stroke="#c1913f" stroke-width="1"/><circle cx="${x-1.5}" cy="${y-1.5}" r="1.6" fill="#f3d9a6"/>`}
  if(i==3){const a=(3*60-60)*Math.PI/180;for(let k=0;k<5;k++){const t=150+k*12-24,x=C+Math.cos(a)*38,y=C+Math.sin(a)*38;g+=`<g transform="rotate(${t-150} ${C} ${C})"><ellipse cx="${x}" cy="${y}" rx="26" ry="8" fill="#a8cf62" stroke="#3f6b2a" stroke-width="2.4" transform="rotate(${30+90} ${x} ${y})"/></g>`}}
  if(i==4)for(let k=0;k<18;k++){const[x,y]=pt(4);g+=`<path d="M${x-8},${y} q4,-5 8,0 t8,0" fill="none" stroke="${r()>.5?"#6d1f62":"#e4c2dc"}" stroke-width="2.4" stroke-linecap="round" transform="rotate(${r()*180} ${x} ${y})"/>`}
  if(i==5)for(let k=0;k<26;k++){const[x,y]=pt(5);g+=`<line x1="${x-7}" y1="${y}" x2="${x+7}" y2="${y}" stroke="${r()>.5?"#f07a1a":"#f9a14a"}" stroke-width="2.6" stroke-linecap="round" transform="rotate(${r()*180} ${x} ${y})"/>`}
  o+=`<g clip-path="url(#${p}c${i})">${g}</g>`}
 o+=`<circle cx="100" cy="100" r="17" fill="#b9793a"/><path d="M88,96 q6,-8 12,0 t12,0" fill="none" stroke="#d9a464" stroke-width="2.4" stroke-linecap="round"/><path d="M60,70 q12,8 24,0 t24,4 t24,-2" fill="none" stroke="#b9793a" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`;
 for(let k=0;k<30;k++){const a=r()*6.28,d=r()*60,x=C+Math.cos(a)*d,y=C+Math.sin(a)*d;o+=`<ellipse cx="${x}" cy="${y}" rx="1.6" ry=".9" fill="${r()>.3?"#fffaf0":"#2a2421"}" transform="rotate(${r()*180} ${x} ${y})"/>`}
 return wrapSvg(o,defs);
}
function schmarrn(){
 const p="i"+(uid++),r=rng(19);let o=`<ellipse cx="100" cy="108" rx="80" ry="78" fill="rgba(0,0,0,.18)"/><rect x="150" y="90" width="48" height="20" rx="9" fill="#3b3f45"/><rect x="152" y="93" width="44" height="5" rx="3" fill="#5d636b"/><circle cx="94" cy="100" r="74" fill="#3b3f45"/><circle cx="94" cy="100" r="66" fill="url(#${p}m)"/>`;
 const pcs=[];for(let k=0;k<34;k++){const a=k*2.39996+r()*.4,d=Math.sqrt((k+.5)/34)*50+(r()-.5)*5;pcs.push([94+Math.cos(a)*d,100+Math.sin(a)*d])}
 pcs.sort((a,b)=>a[1]-b[1]).forEach(([x,y])=>{const n=5+Math.floor(r()*3),sz=10+r()*6,rot=r()*6.28;let d="";
  for(let j=0;j<n;j++){const a=rot+j*6.28/n,rr=sz*(.65+r()*.45);d+=(j?"L":"M")+(x+Math.cos(a)*rr).toFixed(1)+","+(y+Math.sin(a)*rr*.85).toFixed(1)}
  o+=`<path d="${d}Z" fill="${r()>.5?"#d98f2b":"#e9a640"}" stroke="#8f4f14" stroke-width="2" stroke-linejoin="round"/><path d="${d}Z" fill="#f8d68a" transform="translate(${x*.3} ${y*.3}) scale(.7)"/><circle cx="${x+(r()-.5)*6}" cy="${y+(r()-.5)*6}" r="${1.5+r()*2}" fill="#b5651d" opacity=".7"/>`});
 for(let k=0;k<70;k++){const a=r()*6.28,d=Math.sqrt(r())*56;o+=`<circle cx="${94+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="${.7+r()*1.4}" fill="#ffffff" opacity="${.6+r()*.4}"/>`}
 o+=`<circle cx="40" cy="168" r="24" fill="rgba(0,0,0,.15)"/><circle cx="36" cy="164" r="24" fill="#f4f1ea"/><circle cx="36" cy="164" r="17" fill="#e9c46a"/><circle cx="31" cy="159" r="5" fill="#f3d78f"/>`;
 return wrapSvg(o,`<radialGradient id="${p}m" cx=".4" cy=".35"><stop offset="0" stop-color="#6b7178"/><stop offset="1" stop-color="#4a4f56"/></radialGradient>`);
}
function ofen(){
 const r=rng(29),px=()=>30+r()*140,py=()=>52+r()*96;
 let o=`<rect x="18" y="44" width="172" height="128" rx="12" fill="rgba(0,0,0,.16)"/><rect x="4" y="90" width="14" height="26" rx="5" fill="#6b7178"/><rect x="182" y="90" width="14" height="26" rx="5" fill="#6b7178"/><rect x="12" y="36" width="176" height="128" rx="12" fill="#8d9399"/><rect x="19" y="43" width="162" height="114" rx="8" fill="#a9afb5"/>`;
 for(let k=0;k<14;k++)o+=`<g transform="translate(${px()} ${py()}) rotate(${r()*90})"><rect x="-7" y="-7" width="14" height="14" rx="2.5" fill="#e8893a" stroke="#b25f1c" stroke-width="1.6"/><rect x="-4" y="-4" width="6" height="6" rx="1.5" fill="#f4b36b"/></g>`;
 for(let k=0;k<7;k++)o+=`<g transform="translate(${px()} ${py()}) rotate(${r()*180})"><rect x="-3.5" y="-9" width="7" height="18" rx="3.5" fill="#d63a2c" stroke="#9c2218" stroke-width="1.2"/></g>`;
 for(let k=0;k<5;k++)o+=`<g transform="translate(${px()} ${py()}) rotate(${r()*180})"><path d="M-10,3 Q0,-10 10,3" fill="none" stroke="#a24f95" stroke-width="5" stroke-linecap="round"/><path d="M-9,2 Q0,-8 9,2" fill="none" stroke="#d9a6d2" stroke-width="1.4" stroke-linecap="round"/></g>`;
 for(let k=0;k<5;k++)o+=`<g transform="translate(${px()} ${py()}) rotate(${r()*360})"><rect x="-2" y="2" width="4" height="9" rx="2" fill="#8bbd5a"/><circle cx="-5" cy="-1" r="6" fill="#3f8f3a"/><circle cx="5" cy="-1" r="6" fill="#2f7d33"/><circle cx="0" cy="-6" r="6.5" fill="#4aa043"/></g>`;
 for(let i=0;i<6;i++){const x=46+(i%3)*50+(r()-.5)*10,y=76+Math.floor(i/3)*48+(r()-.5)*10;
  o+=`<g transform="translate(${x} ${y}) rotate(${(r()-.5)*40})"><rect x="-15" y="-10" width="30" height="20" rx="4" fill="#f6e6b4" stroke="#d6b46a" stroke-width="1.6"/><path d="M-9,-6 L-5,6 M-2,-6 L2,6 M5,-6 L9,6" stroke="#b8782f" stroke-width="2.2" stroke-linecap="round"/></g>`}
 for(let k=0;k<40;k++)o+=`<circle cx="${px()}" cy="${py()}" r=".9" fill="#3f6b2a"/>`;
 return wrapSvg(o,"");
}
function burrito(){
 const p="i"+(uid++),r=rng(37),C=100,R=70,ang=a=>(a-90)*Math.PI/180;
 const wedge=i=>{const a0=ang(i*72),a1=ang((i+1)*72);return `M${C},${C} L${C+R*Math.cos(a0)},${C+R*Math.sin(a0)} A${R},${R} 0 0 1 ${C+R*Math.cos(a1)},${C+R*Math.sin(a1)}Z`};
 const pt=i=>{const a=ang(i*72+6+r()*60),d=22+r()*44;return[C+Math.cos(a)*d,C+Math.sin(a)*d]};
 const base=["#f7f0e2","#3b2f2a","#f6d36b","#e9573f","#cfe3a4"];
 let defs=`<radialGradient id="${p}b" cx=".35" cy=".3"><stop offset="0" stop-color="#d9694a"/><stop offset="1" stop-color="#a63d26"/></radialGradient>`;
 let o=`<ellipse cx="104" cy="108" rx="88" ry="86" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="100" r="88" fill="url(#${p}b)"/><circle cx="100" cy="100" r="78" fill="none" stroke="#f0a28a" stroke-width="2" opacity=".6"/><circle cx="100" cy="100" r="73" fill="#f4eee4"/>`;
 for(let i=0;i<5;i++){defs+=`<clipPath id="${p}c${i}"><path d="${wedge(i)}"/></clipPath>`;let g=`<path d="${wedge(i)}" fill="${base[i]}"/>`;
  if(i===0)for(let k=0;k<90;k++){const[x,y]=pt(0);g+=`<ellipse cx="${x}" cy="${y}" rx="3" ry="1.3" fill="${r()>.5?"#e6d9b8":"#ffffff"}" transform="rotate(${r()*180} ${x} ${y})"/>`}
  if(i===1)for(let k=0;k<24;k++){const[x,y]=pt(1);g+=`<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3" fill="#1f1816" transform="rotate(${r()*180} ${x} ${y})"/><circle cx="${x-1}" cy="${y-1}" r="1" fill="#6b5a52"/>`}
  if(i===2)for(let k=0;k<46;k++){const[x,y]=pt(2);g+=`<circle cx="${x}" cy="${y}" r="2.6" fill="#f2b705" stroke="#c98f00" stroke-width=".8"/>`}
  if(i===3)for(let k=0;k<14;k++){const[x,y]=pt(3);g+=`<rect x="${x-4.5}" y="${y-4.5}" width="9" height="9" rx="1.5" fill="#d9382a" stroke="#a52416" stroke-width="1" transform="rotate(${r()*90} ${x} ${y})"/>`}
  if(i===4)for(let k=0;k<5;k++){const[x,y]=pt(4),t=r()*180;g+=`<g transform="rotate(${t} ${x} ${y})"><path d="M${x-9},${y} q9,-9 18,0" fill="none" stroke="#3f6b2a" stroke-width="8" stroke-linecap="round"/><path d="M${x-9},${y} q9,-9 18,0" fill="none" stroke="#a8cf62" stroke-width="4.4" stroke-linecap="round"/></g>`}
  o+=`<g clip-path="url(#${p}c${i})">${g}</g>`}
 o+=`<circle cx="100" cy="100" r="16" fill="#fffdf8" stroke="#e6ddd0" stroke-width="2"/><circle cx="96" cy="96" r="5" fill="#fff"/>`;
 for(let k=0;k<8;k++){const a=r()*6.28,d=r()*11;o+=`<circle cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="1" fill="#c0392b"/>`}
 return wrapSvg(o,defs);
}
function enchiladas(){
 const r=rng(43);
 let o=`<rect x="20" y="48" width="172" height="116" rx="16" fill="rgba(0,0,0,.16)"/><rect x="12" y="40" width="176" height="116" rx="16" fill="#f4efe8" stroke="#d9d0c2" stroke-width="2"/><rect x="22" y="50" width="156" height="96" rx="10" fill="#fffdf8" stroke="#e6ddd0" stroke-width="1.5"/>`;
 for(let i=0;i<4;i++){const x=34+i*34;o+=`<rect x="${x}" y="58" width="30" height="80" rx="15" fill="#e8c07c" stroke="#b98a45" stroke-width="2"/><path d="M${x+6},66 L${x+6},130" stroke="#f5dca4" stroke-width="3" stroke-linecap="round"/>`}
 o+=`<rect x="26" y="84" width="148" height="30" rx="12" fill="#c63a22" opacity=".93"/>`;
 for(let k=0;k<26;k++){const x=32+r()*136,y=74+r()*50;o+=`<ellipse cx="${x}" cy="${y}" rx="${4+r()*5}" ry="${3+r()*3}" fill="${r()>.4?"#f7d65a":"#f0b93a"}" opacity=".92" transform="rotate(${r()*180} ${x} ${y})"/>`}
 for(let k=0;k<30;k++)o+=`<circle cx="${34+r()*132}" cy="${68+r()*66}" r="1.2" fill="#3f8f3a"/>`;
 return wrapSvg(o,"");
}
function huevos(){
 const p="i"+(uid++),r=rng(47);
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/>`;
 [[84,100],[118,100]].forEach(([x,y])=>{o+=`<circle cx="${x}" cy="${y}" r="35" fill="#e8c487" stroke="#c79a52" stroke-width="2"/>`});
 for(let k=0;k<12;k++){const a=r()*6.28,d=Math.sqrt(r())*60;o+=`<circle cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="${3+r()*4}" fill="#d63a2c" opacity=".85"/>`}
 for(let k=0;k<20;k++){const x=70+r()*60,y=82+r()*40;o+=`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.2" fill="#241d1a" transform="rotate(${r()*180} ${x} ${y})"/>`}
 [[86,92,10],[116,108,-30]].forEach(([x,y,t])=>{o+=`<g transform="translate(${x} ${y}) rotate(${t}) scale(1.2)"><path d="M-17,-3 C-16,-15 6,-17 14,-9 C20,-3 18,12 6,15 C-6,18 -18,9 -17,-3Z" fill="#fbf5ea" stroke="#e8dfcf" stroke-width="1"/><circle r="8.5" fill="#f39c12"/><circle cx="-2.5" cy="-3" r="2.6" fill="#ffd98a"/></g>`});
 for(let k=0;k<8;k++){const x=72+r()*56,y=70+r()*60;o+=`<rect x="${x}" y="${y}" width="5" height="4" rx="1" fill="#fffdf8" stroke="#e0d6c6" stroke-width=".6" transform="rotate(${r()*90} ${x} ${y})"/>`}
 for(let k=0;k<8;k++){const x=70+r()*60,y=70+r()*60;o+=`<g transform="translate(${x} ${y}) rotate(${r()*180}) scale(.7)"><path d="M0,-6 Q5,0 0,6 Q-5,0 0,-6Z" fill="#3f8f3a"/></g>`}
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
function tacos(){
 const p="i"+(uid++),r=rng(53);
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/>`;
 [64,100,136].forEach((x,i)=>{o+=`<g transform="translate(${x} 100) rotate(${(i-1)*6})"><rect x="-17" y="-38" width="34" height="76" rx="17" fill="#e8c487" stroke="#c79a52" stroke-width="2"/><rect x="-11" y="-34" width="22" height="68" rx="11" fill="#7a4e2a"/>`;
  for(let k=0;k<16;k++)o+=`<circle cx="${(r()-.5)*18}" cy="${(r()-.5)*60}" r="${2+r()*1.6}" fill="${r()>.5?"#a8703a":"#8c5a2e"}"/>`;
  [-24,-2,20].forEach(y=>{o+=`<path d="M-10,${y} q5,-7 10,0 t10,0" fill="none" stroke="#5aa860" stroke-width="5" stroke-linecap="round"/>`});
  for(let k=0;k<3;k++)o+=`<rect x="${(r()-.5)*16-3}" y="${(r()-.5)*56-3}" width="7" height="7" rx="1.5" fill="#d9382a" stroke="#a52416" stroke-width=".8"/>`;
  for(let k=0;k<6;k++)o+=`<ellipse cx="${(r()-.5)*18}" cy="${(r()-.5)*60}" rx="2.6" ry="1.6" fill="#f7d65a"/>`;
  o+=`<circle cx="0" cy="${-6+r()*12}" r="4.2" fill="#fffdf8" stroke="#e6ddd0" stroke-width=".8"/></g>`});
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
function curry(){
 const p="i"+(uid++),r=rng(59),pt=(cx,cy,R)=>{const a=r()*6.28,d=Math.sqrt(r())*R;return[cx+Math.cos(a)*d,cy+Math.sin(a)*d]};
 let o=`<ellipse cx="104" cy="108" rx="88" ry="86" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="100" r="88" fill="url(#${p}b)"/><circle cx="100" cy="100" r="78" fill="none" stroke="#8fc3c9" stroke-width="2" opacity=".6"/><circle cx="100" cy="100" r="73" fill="#e9a23b"/><path d="M92,52 q22,-10 44,4 t30,18" stroke="#fbe3b0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M96,150 q24,10 48,-6" stroke="#fbe3b0" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".7"/>`;
 for(let k=0;k<5;k++){const[x,y]=pt(124,100,40);o+=`<rect x="${x-3}" y="${y-8}" width="6" height="16" rx="3" fill="#d63a2c" stroke="#9c2218" stroke-width="1" transform="rotate(${r()*180} ${x} ${y})"/>`}
 for(let k=0;k<6;k++){const[x,y]=pt(124,100,40);o+=`<g transform="translate(${x} ${y}) rotate(${r()*180}) scale(1.1)"><path d="M0,-8 Q7,0 0,8 Q-7,0 0,-8Z" fill="#2f7d3b"/></g>`}
 for(let k=0;k<9;k++){const[x,y]=pt(124,100,42);o+=`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="2.5" fill="#f7ecd0" stroke="#d7c08c" stroke-width="1.4" transform="rotate(${r()*90} ${x} ${y})"/>`}
 for(let k=0;k<14;k++){const[x,y]=pt(124,100,42);o+=`<circle cx="${x}" cy="${y}" r="3.2" fill="#8bc34a" stroke="#4a7a2a" stroke-width="1"/>`}
 o+=`<circle cx="76" cy="102" r="33" fill="#fffdf8" stroke="#e6ddd0" stroke-width="2"/>`;
 for(let k=0;k<70;k++){const[x,y]=pt(76,102,30);o+=`<ellipse cx="${x}" cy="${y}" rx="3" ry="1.3" fill="${r()>.5?"#e6d9b8":"#ffffff"}" transform="rotate(${r()*180} ${x} ${y})"/>`}
 return wrapSvg(o,`<radialGradient id="${p}b" cx=".35" cy=".3"><stop offset="0" stop-color="#4f9aa3"/><stop offset="1" stop-color="#256a73"/></radialGradient>`);
}
function croissant(){
 const r=rng(61),cx=100,cy=146,R=58,sz=[9,14,19,25,19,14,9];
 let o=`<ellipse cx="100" cy="156" rx="78" ry="9" fill="rgba(0,0,0,.16)"/>`;
 const order=[0,6,1,5,2,4,3];
 order.forEach(i=>{const a=(180+i*30)*Math.PI/180,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),deg=a*180/Math.PI+90,s=sz[i];
  o+=`<g transform="rotate(${deg} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="19" ry="${s*1.05}" fill="${i%2?"#e0953a":"#e8a43f"}" stroke="#a8601a" stroke-width="2"/><ellipse cx="${x-2}" cy="${y-1}" rx="11" ry="${s*.75}" fill="#f4c466" opacity=".85"/><path d="M${x-12},${y-s*.5} q12,-5 24,0" stroke="#b76f22" stroke-width="1.2" fill="none"/></g>`});
 for(let k=0;k<26;k++){o+=`<circle cx="${40+r()*120}" cy="${150+r()*18}" r="${.8+r()*1.3}" fill="#e8c27a"/>`}
 return wrapSvg(o,"");
}
function sauerteig(){
 const p="i"+(uid++),r=rng(67);
 let o=`<ellipse cx="104" cy="108" rx="84" ry="82" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="100" r="82" fill="url(#${p}l)"/>`;
 [20,34,48,62,74].forEach(q=>{o+=`<circle cx="100" cy="100" r="${q}" fill="none" stroke="#f6e7c8" stroke-width="2.4" opacity=".55"/>`});
 o+=`<path d="M52,108 Q100,40 148,108" fill="none" stroke="#a45f22" stroke-width="12" stroke-linecap="round"/><path d="M52,108 Q100,40 148,108" fill="none" stroke="#f3dca6" stroke-width="6" stroke-linecap="round"/><path d="M66,118 Q100,78 134,118" fill="none" stroke="#f3dca6" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
 for(let k=0;k<70;k++){const a=r()*6.28,d=Math.sqrt(r())*76;o+=`<circle cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="${.8+r()*1.4}" fill="#fffaf0" opacity=".8"/>`}
 return wrapSvg(o,`<radialGradient id="${p}l" cx=".38" cy=".3"><stop offset="0" stop-color="#dba35c"/><stop offset="1" stop-color="#a8672a"/></radialGradient>`);
}
function tortellini(x){
 const p="i"+(uid++),r=rng(71);
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/><circle cx="100" cy="100" r="54" fill="#fbf3de" stroke="#efdfb8" stroke-width="2"/><path d="M62,86 q20,-14 40,-2 t36,6" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
 for(let k=0;k<13;k++){const a=r()*6.28,d=Math.sqrt(r())*40,x=100+Math.cos(a)*d,y=100+Math.sin(a)*d;
  o+=`<g transform="translate(${x} ${y}) rotate(${r()*360}) scale(1.25)"><path d="M-9,4 C-11,-8 0,-12 7,-8 C13,-4 11,6 4,9 C-1,11 -6,10 -9,4Z" fill="#f1d28a" stroke="#c9a04a" stroke-width="1.3"/><circle cx="1" cy="1" r="3.2" fill="#fbf3de" stroke="#c9a04a" stroke-width="1"/></g>`}
 if(x){for(let k=0;k<7;k++){const a=r()*6.28,d=Math.sqrt(r())*38;o+=`<rect x="${100+Math.cos(a)*d-9}" y="${100+Math.sin(a)*d-3}" width="18" height="6.5" rx="3" fill="#e7c58f" stroke="#a86f2e" stroke-width="1.2" transform="rotate(${r()*180} ${100+Math.cos(a)*d} ${100+Math.sin(a)*d})"/>`}for(let k=0;k<10;k++){const a=r()*6.28,d=Math.sqrt(r())*42;o+=`<g transform="translate(${100+Math.cos(a)*d} ${100+Math.sin(a)*d}) rotate(${r()*180}) scale(1.1)"><path d="M0,-7 Q6,0 0,7 Q-6,0 0,-7Z" fill="#2f7d3b"/></g>`}}
 for(let k=0;k<30;k++){const a=r()*6.28,d=Math.sqrt(r())*50;o+=`<circle cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r=".9" fill="#2a2421"/>`}
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
function suppe(kn){
 const p="i"+(uid++),r=rng(kn?83:79),pt=R=>{const a=r()*6.28,d=Math.sqrt(r())*R;return[100+Math.cos(a)*d,100+Math.sin(a)*d]};
 let o=`<ellipse cx="104" cy="108" rx="88" ry="86" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="100" r="88" fill="#fbf7ef" stroke="#e1d8c8" stroke-width="2"/><circle cx="100" cy="100" r="80" fill="none" stroke="#4a79b8" stroke-width="3"/><circle cx="100" cy="100" r="72" fill="url(#${p}b)"/><circle cx="100" cy="100" r="72" fill="none" stroke="#d99a3a" stroke-width="2" opacity=".6"/>`;
 if(kn){[[76,88],[124,92],[98,126]].forEach(([x,y])=>{o+=`<circle cx="${x}" cy="${y}" r="22" fill="#f1e3b5" stroke="#cdb26d" stroke-width="2"/><circle cx="${x-6}" cy="${y-6}" r="9" fill="#fbf3d6" opacity=".75"/>`;for(let k=0;k<9;k++){const a=r()*6.28,d=r()*18;o+=`<circle cx="${x+Math.cos(a)*d}" cy="${y+Math.sin(a)*d}" r="1.1" fill="#d6bf84"/>`}})}
 else for(let k=0;k<80;k++){const[x,y]=pt(60),t=r()*180;o+=`<g transform="rotate(${t} ${x} ${y})"><line x1="${x-5}" y1="${y}" x2="${x+5}" y2="${y}" stroke="#d9a640" stroke-width="5" stroke-linecap="round"/><line x1="${x-5}" y1="${y}" x2="${x+5}" y2="${y}" stroke="#fbe9b4" stroke-width="2.8" stroke-linecap="round"/></g>`}
 for(let k=0;k<8;k++){const[x,y]=pt(56);o+=`<circle cx="${x}" cy="${y}" r="5" fill="#f08a24" stroke="#c4620f" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="1.6" fill="#f7b867"/>`}
 for(let k=0;k<9;k++){const[x,y]=pt(58);o+=`<g transform="translate(${x} ${y}) rotate(${r()*180}) scale(.9)"><path d="M0,-6 Q5,0 0,6 Q-5,0 0,-6Z" fill="#3f8f3a"/></g>`}
 return wrapSvg(o,`<radialGradient id="${p}b" cx=".4" cy=".35"><stop offset="0" stop-color="#f7d992"/><stop offset="1" stop-color="#e5ab50"/></radialGradient>`);
}
function pfannkuchen(){
 const p="i"+(uid++),r=rng(89);
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/>`;
 [[84,90],[116,96],[98,122]].forEach(([x,y])=>{o+=`<circle cx="${x+2}" cy="${y+3}" r="31" fill="rgba(0,0,0,.12)"/><circle cx="${x}" cy="${y}" r="31" fill="#f0c97c" stroke="#d19a49" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="25" fill="#e9b765"/>`;
  for(let k=0;k<14;k++){const a=r()*6.28,d=Math.sqrt(r())*24;o+=`<circle cx="${x+Math.cos(a)*d}" cy="${y+Math.sin(a)*d}" r="${1.2+r()*2.2}" fill="#c98a3a" opacity=".7"/>`}});
 o+=`<circle cx="100" cy="104" r="12" fill="#fffdf8" stroke="#e6ddd0" stroke-width="1.5"/><circle cx="97" cy="101" r="4" fill="#fff"/>`;
 for(let k=0;k<9;k++){const a=r()*6.28,d=14+r()*30,x=100+Math.cos(a)*d,y=104+Math.sin(a)*d;o+=`<circle cx="${x}" cy="${y}" r="4.6" fill="#3f4fa8"/><circle cx="${x-1.4}" cy="${y-1.4}" r="1.3" fill="#8b9be0"/>`}
 for(let k=0;k<6;k++){const a=r()*6.28,d=14+r()*30,x=100+Math.cos(a)*d,y=104+Math.sin(a)*d;o+=`<circle cx="${x}" cy="${y}" r="4.8" fill="#d63a5a"/><circle cx="${x-1.5}" cy="${y-1.5}" r="1.3" fill="#f4a0b4"/><circle cx="${x+1.5}" cy="${y+1}" r="1.1" fill="#b02a47"/>`}
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
function oats(){
 const p="i"+(uid++),r=rng(13);
 const defs=`<clipPath id="${p}j"><rect x="54" y="48" width="92" height="124" rx="16"/></clipPath>`;
 let o=`<ellipse cx="104" cy="178" rx="62" ry="9" fill="rgba(0,0,0,.16)"/><g clip-path="url(#${p}j)"><rect x="54" y="48" width="92" height="124" fill="#fffdf8"/><rect x="54" y="70" width="92" height="26" fill="#fffaf0"/><rect x="54" y="96" width="92" height="24" fill="#7b4a9c"/><rect x="54" y="120" width="92" height="52" fill="#e9d5ae"/>`;
 for(let k=0;k<18;k++){o+=`<circle cx="${58+r()*84}" cy="${99+r()*18}" r="${3+r()*2.5}" fill="#4b2a73" opacity=".8"/>`}
 for(let k=0;k<40;k++){const x=60+r()*80,y=124+r()*44;o+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="#f6e8c8" stroke="#cfae72" stroke-width=".8" transform="rotate(${r()*180} ${x} ${y})"/>`}
 for(let k=0;k<26;k++){o+=`<circle cx="${58+r()*84}" cy="${73+r()*20}" r=".9" fill="#2a2421"/>`}
 [[76,66],[96,63],[117,66],[134,68]].forEach(([x,y],i)=>{o+=`<circle cx="${x}" cy="${y}" r="7.5" fill="#3f4fa8"/><circle cx="${x-2}" cy="${y-2}" r="2.2" fill="#8b9be0"/><circle cx="${x}" cy="${y+1}" r="1.4" fill="#27337a"/>`});
 for(let k=0;k<6;k++){const x=70+r()*64,y=62+r()*6;o+=`<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2" fill="#e2b87a" stroke="#b98a4a" stroke-width=".8" transform="rotate(${r()*180} ${x} ${y})"/>`}
 o+=`</g><rect x="54" y="48" width="92" height="124" rx="16" fill="none" stroke="#9cc4d4" stroke-width="3" opacity=".85"/><rect x="63" y="62" width="6" height="96" rx="3" fill="#fff" opacity=".5"/><rect x="48" y="30" width="104" height="20" rx="5" fill="#c9a15b" stroke="#a07a35" stroke-width="1.5"/><path d="M56 37H144M56 43H144" stroke="#a07a35" stroke-width="1" opacity=".6"/>`;
 return wrapSvg(o,defs);
}
function plateSvg(seed,c){
 const p="i"+(uid++),r=rng(seed);
 const pos=sp=>{const a=r()*6.28,d=Math.sqrt(r())*sp;return[100+Math.cos(a)*d,100+Math.sin(a)*d]};
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/>`;
 if(c.kind==="spag"||c.kind==="rib"){
  let n="";for(let k=0;k<c.n;k++){const x=100+(r()-.5)*34,y=100+(r()-.5)*34,rx=12+r()*24,ry=7+r()*16,t=r()*180;n+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${t} ${x} ${y})"/>`}
  const w=c.kind==="rib"?[8,5]:[3.6,1.7];
  o+=`<g fill="none" stroke="${c.d}" stroke-width="${w[0]}">${n}</g><g fill="none" stroke="${c.l}" stroke-width="${w[1]}">${n}</g>`;
 }else for(let k=0;k<(c.cnt||(c.kind==="tube"?44:70));k++){const[x,y]=pos(c.kind==="tube"?46:48),t=r()*180;
  o+=c.kind==="tube"?`<g transform="translate(${x} ${y}) rotate(${t})"><rect x="-8" y="-4.5" width="16" height="9" rx="4" fill="${c.l}" stroke="${c.d}" stroke-width="1.6"/><line x1="-4" y1="0" x2="4" y2="0" stroke="${c.d}" stroke-width="1" opacity=".6"/></g>`
  :`<ellipse cx="${x}" cy="${y}" rx="${(4+r()*4)*(c.sz||1)}" ry="${(2.5+r()*2)*(c.sz||1)}" transform="rotate(${t} ${x} ${y})" fill="${c.l}" stroke="${c.d}" stroke-width="1.4"/>`}
 (c.sauce||[]).forEach(([col,cnt,rad,sp])=>{for(let k=0;k<cnt;k++){const[x,y]=pos(sp);o+=`<circle cx="${x}" cy="${y}" r="${rad*(.6+r()*.7)}" fill="${col}" opacity=".85"/>`}});
 (c.bits||[]).forEach(([ty,fill,st,cnt,sp,s])=>{for(let k=0;k<cnt;k++){const[x,y]=pos(sp),t=r()*180,z=s*(.75+r()*.5);
  o+=ty==="cube"?`<rect x="${x}" y="${y}" width="${z}" height="${z*.8}" rx="1.5" fill="${fill}" stroke="${st}" stroke-width="1.3" transform="rotate(${t} ${x} ${y})"/>`
  :ty==="slice"?`<circle cx="${x}" cy="${y}" r="${z}" fill="${fill}" stroke="${st}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="${z*.45}" fill="none" stroke="#d9c58f" stroke-width="1"/>`
  :ty==="leaf"?`<g transform="translate(${x} ${y}) rotate(${t}) scale(${z/8})"><path d="M0,-11 Q8,-1 0,11 Q-8,-1 0,-11Z" fill="${fill}"/><path d="M0,-9 L0,9" stroke="${st}" stroke-width=".8"/></g>`
  :ty==="line"?`<line x1="${x}" y1="${y}" x2="${x+z}" y2="${y}" stroke="${fill}" stroke-width="2.2" stroke-linecap="round" transform="rotate(${t} ${x} ${y})"/>`
  :`<ellipse cx="${x}" cy="${y}" rx="${z}" ry="${z*.7}" fill="${fill}" ${st?`stroke="${st}" stroke-width="1"`:""} transform="rotate(${t} ${x} ${y})"/>`}});
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
const WOK=[["crumb","#f7d95a","#d9ae28",16,42,4.5],["cube","#e7c58f","#a86f2e",10,42,6],["slice","#d6efb0","#3f8f3a",14,46,2.6],["dot","#fffaf0","",30,50,1]];
const ILLU={shakshuka,pasta,bowl,schmarrn,oats,croissant,sauerteig,tortellini,tortellini2:()=>tortellini(1),suppe,knoedel:()=>suppe(1),pfannkuchen,ofen,burrito,enchiladas,huevos,tacos,curry,
 glas:()=>plateSvg(83,{kind:"spag",n:52,d:"#9fa9b1",l:"#eef3f6",bits:[["line","#f07a1a","",16,44,9],["line","#d63a2c","",12,44,9],["line","#7fb24a","",12,44,9],["cube","#c08a4d","#7a5226",8,44,6],["crumb","#f7d95a","#d9ae28",10,42,3.6],["slice","#d6efb0","#3f8f3a",10,46,2.6],["crumb","#d9b27a","",14,44,2.2]]}),
 nudeln:()=>plateSvg(71,{kind:"spag",n:52,d:"#9a5a1c",l:"#d99a4a",bits:WOK}),
 reis:()=>plateSvg(79,{kind:"spaetzle",cnt:260,sz:.55,d:"#b98a4a",l:"#f3e3b8",bits:WOK}),
 amatriciana:()=>plateSvg(23,{kind:"spag",n:42,d:"#d9a53a",l:"#f5d279",sauce:[["#d8381f",18,9,42],["#b32a16",10,5,38]],bits:[["cube","#f6c2b4","#b85a48",12,44,6.5],["crumb","#fff4cf","#e8d9a8",14,46,2.4],["dot","#8c1b10","",6,44,1.4]]}),
 bolognese:()=>plateSvg(31,{kind:"rib",n:24,d:"#d29a2e",l:"#f4d27a",sauce:[["#7d2d17",9,13,16],["#a3421f",9,7,14]],bits:[["crumb","#fff0b8","",16,40,2.6],["leaf","#2f7d3b","#5aa860",2,8,9]]}),
 carbonara:()=>plateSvg(41,{kind:"spag",n:44,d:"#e0b44a",l:"#fbe49a",sauce:[["#f9e7a0",8,9,30]],bits:[["cube","#c98a6a","#7a4630",12,42,6],["crumb","#fffaf0","#eadfca",14,48,2.6],["dot","#2a2421","",46,52,1.2]]}),
 norma:()=>plateSvg(53,{kind:"tube",d:"#c8962f",l:"#f3d684",sauce:[["#d8381f",20,8,44]],bits:[["slice","#f2e3b8","#5b2a6e",8,40,7.5],["crumb","#ffffff","#e0d6c6",20,46,3],["leaf","#2f7d3b","#5aa860",5,38,8.5]]}),
 spaetzle:()=>plateSvg(67,{kind:"spaetzle",d:"#b9791f",l:"#f0c366",sauce:[["#f7dc6f",16,8,40]],bits:[["crumb","#7a3d0e","",18,42,3],["line","#3f8f3a","",24,46,7]]})};

function omelett(){
 const p="i"+(uid++),r=rng(107);
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/>`;
 o+=`<path d="M32,104 C38,56 162,56 168,104 C142,118 58,118 32,104Z" fill="url(#${p}o)" stroke="#d9aa2a" stroke-width="2.4"/><path d="M44,98 C70,112 130,112 156,98" fill="none" stroke="#e3b232" stroke-width="2"/>`;
 for(let k=0;k<16;k++)o+=`<circle cx="${52+r()*96}" cy="${70+r()*28}" r="${1.4+r()*2}" fill="#c98a3a" opacity=".5"/>`;
 for(let k=0;k<9;k++){const x=54+k*11;o+=`<g transform="translate(${x} ${108+r()*3}) rotate(${r()*180}) scale(1)"><path d="M0,-6 Q5,0 0,6 Q-5,0 0,-6Z" fill="#2f7d3b"/></g>`;if(k%2)o+=`<rect x="${x-3}" y="${104+r()*5}" width="5" height="4" rx="1" fill="#fffdf8" stroke="#e0d6c6" stroke-width=".6"/>`}
 [[74,142],[100,148],[126,142]].forEach(([x,y])=>{o+=`<circle cx="${x}" cy="${y}" r="9" fill="#e9573f" stroke="#b02a1a" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#f2a08e" stroke-width="1"/>`});
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient><linearGradient id="${p}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe27a"/><stop offset="1" stop-color="#f0c240"/></linearGradient>`);
}
function quesadilla(){
 const p="i"+(uid++),r=rng(105);
 let o=`<ellipse cx="104" cy="108" rx="86" ry="84" fill="rgba(0,0,0,.14)"/><circle cx="100" cy="100" r="86" fill="url(#${p}p)"/><circle cx="100" cy="100" r="64" fill="#f6f1e9"/><circle cx="100" cy="100" r="64" fill="none" stroke="#e6ddd0" stroke-width="2"/><circle cx="92" cy="106" r="48" fill="#e6b66a" stroke="#b98a45" stroke-width="2.4"/>`;
 for(let i=0;i<6;i++){const a=i*Math.PI/3;o+=`<line x1="92" y1="106" x2="${92+48*Math.cos(a)}" y2="${106+48*Math.sin(a)}" stroke="#a8672a" stroke-width="2"/>`;
  for(let k=0;k<5;k++){const d=10+r()*34,x=92+d*Math.cos(a),y=106+d*Math.sin(a);o+=`<ellipse cx="${x}" cy="${y}" rx="${3+r()*3}" ry="2.4" fill="#f7d65a" transform="rotate(${r()*180} ${x} ${y})"/>`}
  const d=18+r()*24,x=92+d*Math.cos(a+.15),y=106+d*Math.sin(a+.15);o+=`<rect x="${x-3}" y="${y-3}" width="6" height="6" rx="1" fill="#d63a2c"/>`}
 o+=`<circle cx="152" cy="58" r="16" fill="#fffdf8" stroke="#e6ddd0" stroke-width="1.6"/><circle cx="152" cy="58" r="8" fill="#d63a2c" opacity=".85"/>`;
 return wrapSvg(o,`<radialGradient id="${p}p" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d8"/></radialGradient>`);
}
function suppe2(){
 const p="i"+(uid++),r=rng(97),pt=R=>{const a=r()*6.28,d=Math.sqrt(r())*R;return[100+Math.cos(a)*d,100+Math.sin(a)*d]};
 let o=`<ellipse cx="104" cy="108" rx="88" ry="86" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="100" r="88" fill="#fbf7ef" stroke="#e1d8c8" stroke-width="2"/><circle cx="100" cy="100" r="80" fill="none" stroke="#4a79b8" stroke-width="3"/><circle cx="100" cy="100" r="72" fill="url(#${p}b)"/>`;
 for(let k=0;k<12;k++){const[x,y]=pt(56);o+=`<path d="M${x-8},${y} q4,-6 8,0 t8,0" fill="none" stroke="#f6d44a" stroke-width="3.2" stroke-linecap="round" transform="rotate(${r()*180} ${x} ${y})"/>`}
 for(let k=0;k<8;k++){const[x,y]=pt(54);o+=`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="2" fill="#fbf5e6" stroke="#d9cba5" stroke-width="1.4" transform="rotate(${r()*90} ${x} ${y})"/>`}
 for(let k=0;k<7;k++){const[x,y]=pt(56);o+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.6" fill="#e8d7be" stroke="#b89d78" stroke-width="1.2" transform="rotate(${r()*180} ${x} ${y})"/>`}
 for(let k=0;k<14;k++){const[x,y]=pt(60);o+=`<circle cx="${x}" cy="${y}" r="3.2" fill="#d6efb0" stroke="#3f8f3a" stroke-width="1.3"/>`}
 return wrapSvg(o,`<radialGradient id="${p}b" cx=".4" cy=".35"><stop offset="0" stop-color="#f7d992"/><stop offset="1" stop-color="#e5ab50"/></radialGradient>`);
}
function tray(kind){
 const r=rng(kind?103:101);
 let o=`<rect x="18" y="46" width="176" height="122" rx="12" fill="rgba(0,0,0,.16)"/><rect x="12" y="38" width="176" height="122" rx="12" fill="#8d9399"/><rect x="19" y="45" width="162" height="108" rx="8" fill="#a9afb5"/>`;
 for(let i=0;i<6;i++){const x=48+(i%3)*52,y=74+Math.floor(i/3)*52;
  if(!kind){o+=`<circle cx="${x}" cy="${y}" r="23" fill="#e9e2d8" stroke="#c9bfae" stroke-width="2"/><circle cx="${x}" cy="${y}" r="19" fill="#f1d675" stroke="#d9b13a" stroke-width="1.5"/>`;
   for(let k=0;k<5;k++)o+=`<circle cx="${x+(r()-.5)*28}" cy="${y+(r()-.5)*28}" r="2.6" fill="#3f8f3a"/>`;
   for(let k=0;k<3;k++)o+=`<rect x="${x+(r()-.5)*26}" y="${y+(r()-.5)*26}" width="5" height="5" rx="1" fill="#d63a2c"/>`;
   for(let k=0;k<4;k++)o+=`<ellipse cx="${x+(r()-.5)*26}" cy="${y+(r()-.5)*26}" rx="3" ry="2" fill="#fffaf0" transform="rotate(${r()*180} ${x} ${y})"/>`}
  else{o+=`<circle cx="${x+2}" cy="${y+3}" r="23" fill="rgba(0,0,0,.14)"/><circle cx="${x}" cy="${y}" r="23" fill="#d99a4a" stroke="#a8672a" stroke-width="2"/><circle cx="${x-3}" cy="${y-3}" r="16" fill="#e9b565"/><path d="M${x-12},${y-2} Q${x},${y-10} ${x+12},${y-2}" fill="none" stroke="#f6dfae" stroke-width="3" stroke-linecap="round"/>`;
   for(let k=0;k<9;k++)o+=`<ellipse cx="${x+(r()-.5)*30}" cy="${y+(r()-.5)*30}" rx="2.2" ry="1.2" fill="#f6e7c8" transform="rotate(${r()*180} ${x} ${y})"/>`}}
 return wrapSvg(o,"");
}
Object.assign(ILLU,{
 rtofu:()=>plateSvg(91,{kind:"spaetzle",cnt:90,sz:1.1,d:"#d9b23a",l:"#f8e08a",bits:[["leaf","#2f7d3b","#5aa860",9,40,9],["slice","#e9573f","#b02a1a",7,40,6]]}),
 hpfanne:()=>plateSvg(92,{kind:"spaetzle",cnt:1,sz:.01,bits:[["cube","#e7c58f","#a86f2e",9,40,12],["cube","#9fd06a","#4a7a2a",10,42,8],["cube","#e44b3a","#a52416",8,42,8],["slice","#fffdf8","#e0d6c6",1,0,9]]}),
 omelett,suppe2,
 hbowl:()=>plateSvg(93,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#fffdf8",26,8,38],["#f3ecd8",10,4,36]],bits:[["slice","#e9573f","#b02a1a",8,40,6],["cube","#f0b33a","#c98a12",7,42,5],["crumb","#7a9a3f","#4b6a22",14,44,2.4],["line","#3f8f3a","",10,40,7]]}),
 muffins:()=>tray(0),
 gnocchi:()=>plateSvg(94,{kind:"spaetzle",cnt:44,sz:1.5,d:"#c9a86a",l:"#f3e3b8",sauce:[["#d8381f",16,8,40]],bits:[["crumb","#fffaf0","#e0d6c6",12,40,5],["leaf","#2f7d3b","#5aa860",5,36,9]]}),
 caprese:()=>plateSvg(95,{kind:"spaetzle",cnt:1,sz:.01,bits:[["cube","#ecd2a2","#b98a45",2,26,30],["slice","#fffdf8","#e0d6c6",5,30,11],["slice","#e9573f","#b02a1a",6,34,8],["leaf","#2f7d3b","#5aa860",6,36,10]]}),
 quesadilla,
 padthai:()=>plateSvg(96,{kind:"spag",n:46,d:"#c47a2e",l:"#f4cf86",bits:[["cube","#f3e5b5","#c9a54a",8,42,6],["crumb","#d9b27a","#a8763a",16,44,2.4],["slice","#d6efb0","#3f8f3a",10,44,2.6],["crumb","#f7d95a","#d9ae28",8,40,3.6],["leaf","#2f7d3b","#5aa860",3,36,8]]}),
 teriyaki:()=>plateSvg(97,{kind:"spaetzle",cnt:230,sz:.55,d:"#caa66a",l:"#fffaf0",bits:[["cube","#8c4a1e","#5a2a0c",8,36,10],["slice","#5aa84a","#2f6b2a",8,40,5],["slice","#f08a24","#c4620f",6,42,3.6],["dot","#fffaf0","",30,48,1]]}),
 risotto:()=>plateSvg(101,{kind:"spaetzle",cnt:260,sz:.5,d:"#e9d9a8",l:"#fff7de",bits:[["slice","#b9946a","#7d5a34",9,38,7],["dot","#5aa84a","",22,44,2.4],["crumb","#f7efd2","#d8c99a",6,34,3]]}),
 reispfanne:()=>plateSvg(102,{kind:"spaetzle",cnt:240,sz:.55,d:"#d9c28a",l:"#fff4d0",bits:[["leaf","#2f7d3b","#5aa860",10,40,10],["slice","#e9573f","#b02a1a",6,40,6],["cube","#fffdf8","#e0d6c6",7,40,7],["cube","#f3cf4a","#c9a012",3,30,8]]}),
 paprika:()=>plateSvg(103,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#d8381f",34,6,40]],bits:[["slice","#e9573f","#a52416",3,26,24],["slice","#f0b33a","#c98a12",2,26,22],["crumb","#fffdf8","#e0d6c6",12,26,4],["leaf","#2f7d3b","#5aa860",4,34,8]]}),
 milchreis:()=>plateSvg(104,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#fffdf8",42,6,40],["#f3ecd8",20,4,34]],bits:[["slice","#b02a4a","#7a1630",10,28,6],["dot","#4a6fb0","",8,26,5],["crumb","#a8763a","#7a4f22",10,30,2]]}),
 ofenkartoffel:()=>plateSvg(105,{kind:"spaetzle",cnt:1,sz:.01,bits:[["cube","#e0b45a","#a8761f",10,40,16],["cube","#f3d58a","#c99a2e",7,36,10],["leaf","#3f8f3a","#2f6b2a",6,38,8],["dot","#fffdf8","",8,30,6]]}),
 tortilla:()=>plateSvg(106,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#f2c94c",48,4,40],["#e0ae28",40,4,36]],bits:[["crumb","#fff0b0","#d9b95a",16,30,3.4]]}),
 puffer:()=>plateSvg(107,{kind:"spaetzle",cnt:1,sz:.01,bits:[["cube","#d9a443","#9a6a18",6,38,17],["crumb","#f3d58a","#b9892a",14,36,2.6],["leaf","#3f8f3a","#2f6b2a",4,34,8]],sauce:[["#fffdf8",12,6,18]]}),
 gratin:()=>plateSvg(108,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#e6b44a",46,4,40],["#c98a2a",30,4,32]],bits:[["crumb","#fff4c8","#d8b858",14,32,3.6],["leaf","#2f7d3b","#5aa860",5,30,8]]}),
 broetchen:()=>tray(1),
 kaltertofu:()=>plateSvg(109,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#6b3a16",10,5,34]],bits:[["cube","#fffdf8","#e3d9c6",8,26,26],["slice","#d6efb0","#3f8f3a",22,40,2.8],["dot","#c98a2a","",10,40,1.6]]}),
 linsensalat:()=>plateSvg(110,{kind:"spaetzle",cnt:300,sz:.42,d:"#3f4a26",l:"#7c8a4c",bits:[["cube","#f08a24","#c4620f",14,42,4],["leaf","#2f7d3b","#5aa860",8,40,7],["crumb","#e9d2e6","#a8789e",10,40,2.4]]}),
 dubu:()=>plateSvg(111,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#b8401f",20,7,40],["#8a2a12",10,4,36]],bits:[["cube","#e8b04e","#9a5a18",7,28,28],["slice","#d6efb0","#3f8f3a",14,40,2.6],["dot","#fff4d0","",26,44,1.2],["dot","#c4361a","",18,44,.9]]}),
 tempe:()=>plateSvg(112,{kind:"spaetzle",cnt:150,sz:.5,d:"#caa66a",l:"#fffaf0",bits:[["cube","#7a3612","#4a1e08",26,40,8],["line","#d8281a","",8,40,6],["crumb","#e9b8a0","#b07050",10,40,3]]}),
 lenticchie:()=>plateSvg(113,{kind:"tube",d:"#c8962f",l:"#f3d684",sauce:[["#8a5a2a",60,3.2,46],["#6b4220",30,2.6,44]],bits:[["cube","#f08a24","#c4620f",8,42,3.6],["dot","#5a8a2a","",10,44,2]]}),
 dal:()=>plateSvg(114,{kind:"spaetzle",cnt:1,sz:.01,sauce:[["#f2b632",50,5,42],["#e09a1a",24,4,38]],bits:[["line","#3f8f3a","",3,30,18],["leaf","#2f7d3b","#5aa860",8,40,7],["dot","#1e1a18","",26,40,1.1],["crumb","#a8241a","#6a1208",1,20,6]]})});
const picture=(rz,alt)=>rz.bild?`<img src="${esc(rz.bild)}" alt="${esc(alt?rz.titel:"")}">`:(ILLU[rz.illu]||pasta)();

/* ===== Hilfsfunktionen ===== */
const FR={0.25:"¼",0.5:"½",0.75:"¾",0.33:"⅓",0.67:"⅔"};
function fmt(n,unit){if(n==null)return"";
 if(unit==="g"||unit==="ml"){n=n>=100?Math.round(n/5)*5:Math.round(n);return n+" "+unit}
 const w=Math.floor(n),f=Math.round((n-w)*100)/100;let s;
 const key=Object.keys(FR).find(k=>Math.abs(k-f)<.05);
 if(f<.05)s=String(w);else if(f>.95)s=String(w+1);else if(key)s=(w?w:"")+FR[key];else s=n.toFixed(1).replace(".",",");
 return s+(unit?" "+unit:"")}
const zt=r=>r.zeitText||(r.zeit>=120?String(Math.round(r.zeit/6)/10).replace(".",",")+" Std.":r.zeit+" Min.");
const port=n=>n+(n===1?" Portion":" Portionen");
const heart=`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3 1.7-1.8 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>`;

/* ===== Übersicht ===== */
function list(){
 const cats=["Alle","Favoriten",...new Set(REZEPTE.map(r=>r.kategorie))];if(REZEPTE.some(isVegan)&&!cats.includes("Vegan")){const i=cats.indexOf("Entdecken");cats.splice(i<0?cats.length:i+1,0,"Vegan")}if(!cats.includes(filter))filter="Alle";
 return `<header class="top"><div class="wrap lhead"><div><h1><span class="logo" role="img" aria-label="Coach"><svg viewBox="0 0 512 512" class="cmark" aria-hidden="true"><defs><linearGradient id="lg1g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a2b"/><stop offset="1" stop-color="#f5222d"/></linearGradient></defs><rect width="512" height="512" rx="115" fill="url(#lg1g)"/><defs><mask id="lg1" maskUnits="userSpaceOnUse" x="-20" y="0" width="552" height="512"><rect x="-20" width="552" height="512" fill="#fff"/><g transform="translate(512 0) scale(-1 1)"><path d="M268 120H330L304 196Q301 204 292 204H280Q268 204 268 192Z" fill="#000"/></g><g transform="rotate(-14 298 292)"><path d="M343.3 259.1A56 56 0 1 0 343.3 324.9" fill="none" stroke="#000" stroke-width="34"/></g></mask></defs><g transform="translate(-4 -6) rotate(14 256 256) translate(256 256) scale(.95) translate(-256 -256)"><g mask="url(#lg1)"><path transform="translate(512 0) scale(-1 1)" d="M214 152H436Q462 152 462 178V232Q462 254 440 258L349 274A136 136 0 1 1 214 152Z" fill="#ffffff"/></g></g></svg><span aria-hidden="true">COACH</span></span></h1><p>Rezepte, Kalorien und Training an einem Ort.</p></div>
 <label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="q" type="search" placeholder="Suchen" aria-label="Rezepte durchsuchen" value="${esc(query)}"></label></div></header>
 <main class="wrap"><div class="chips one" role="toolbar" aria-label="Filter"><span class="cgroup" role="group" aria-label="Kategorien">${cats.map(c=>`<button class="chip" data-cat="${esc(c)}" aria-pressed="${c===filter}">${esc(c)}</button>`).join("")}</span><span class="csep" aria-hidden="true"></span><span class="cgroup" role="group" aria-label="Schnellfilter">${QUICK.map(x=>`<button class="chip qchip" data-q="${x[0]}" aria-pressed="${!!quick[x[0]]}">${x[1]}</button>`).join("")}</span></div>
 <div class="bar2"><p class="count" id="count" aria-live="polite"></p><label class="sort"><span>Sortieren</span><select id="sort">${SORTS.map(s=>`<option value="${s[0]}"${s[0]===sort?" selected":""}>${s[1]}</option>`).join("")}</select></label><button class="vbtn" id="vbtn" aria-pressed="${big}" aria-label="${big?"Kompakte Karten zeigen":"Große Karten zeigen"}" title="Ansicht wechseln">${VICON(big)}</button></div><div class="grid${big?"":" compact"}" id="grid"></div>
 <p class="sample">Nährwerte sind geschätzt und gelten pro Portion.</p>
 <p class="sample legal"><a href="datenschutz.html">Datenschutz</a> · <a href="impressum.html">Impressum</a></p></main>`;
}
function cards(){
 const terms=norm(query).split(/\s+/).filter(Boolean);
 const res=REZEPTE.filter(r=>(filter==="Alle"||(filter==="Favoriten"?isFav(r.id):filter==="Vegan"?isVegan(r):r.kategorie===filter))&&
  QUICK.every(x=>!quick[x[0]]||x[2](r))&&
  (!terms.length||(t=>terms.every(w=>t.includes(w)))(norm([r.titel,r.kurz,r.beschreibung,r.kategorie,...r.tags,...r.zutaten.map(z=>z[2])].join(" ")))));
 const by={eiweiss:(a,b)=>b.naehrwerte.eiweiss-a.naehrwerte.eiweiss,kcal:(a,b)=>a.naehrwerte.kcal-b.naehrwerte.kcal,zeit:(a,b)=>minutes(a)-minutes(b),az:(a,b)=>a.titel.localeCompare(b.titel,"de")}[sort];
 if(by)res.sort(by);
 const active=filter!=="Alle"||terms.length||QUICK.some(x=>quick[x[0]]);
 document.getElementById("count").innerHTML=esc(res.length+(res.length===1?" Rezept":" Rezepte"))+(active?` <button class="reset" id="reset">Filter zurücksetzen</button>`:"");
 document.getElementById("grid").innerHTML=res.length?res.map(r=>`<article class="card" tabindex="0" role="link" data-id="${esc(r.id)}" aria-label="${esc(r.titel)} öffnen">
  <div class="pic" style="background:${TINT[r.farbe]||TINT.yellow}">${picture(r)}<button class="fav" data-fav="${esc(r.id)}" aria-pressed="${isFav(r.id)}" aria-label="Favorit">${heart}</button></div>
  <div class="cbody"><div class="tags">${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join(" ")}${r.beispiel?` <span class="tag" style="color:var(--soft)">Beispiel</span>`:""}</div><h3>${esc(r.titel)}</h3><p>${esc(r.kurz)}</p>
  <div class="meta"><span class="prot"><b>${r.naehrwerte.eiweiss}&#8239;g</b> Eiweiß</span><span><b>${r.naehrwerte.kcal}</b> kcal</span><span><b>${zt(r)}</b></span></div></div></article>`).join("")
  :`<p class="empty">${filter==="Favoriten"&&!terms.length?"Noch keine Favoriten. Tippe auf das Herz eines Rezepts.":"Nichts gefunden. Versuch einen anderen Suchbegriff oder setze die Filter zurück."}</p>`;
}

/* ===== Rezeptseite ===== */
function detail(r){
 const n=servings[r.id]||r.portionen,f=n/r.portionen,nw=r.naehrwerte;
 const tot=NUT.filter(x=>x[3]).reduce((s,x)=>s+nw[x[0]]*x[3],0);
 return `<section class="hero" style="background:${TINT[r.farbe]||TINT.yellow}"><div class="wrap">
 <button class="back" id="back"><span aria-hidden="true">←</span> Alle Rezepte</button>
 <div class="hgrid"><div class="hpic">${picture(r,true)}</div>
 <div class="htext"><div>${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join(" ")} <span class="tag">${esc(r.kategorie)}</span></div>
 <h2 style="margin-top:10px">${esc(r.titel)}</h2><p class="lead">${esc(r.beschreibung)}</p>
 <div class="facts"><div class="fact"><span>Zeit</span><b>${zt(r)}</b></div><div class="fact"><span>Schwierigkeit</span><b>${esc(r.schwierigkeit)}</b></div><div class="fact"><span>Pro Portion</span><b>${nw.kcal} kcal</b></div>
 <button class="fact fav" data-fav="${esc(r.id)}" aria-pressed="${isFav(r.id)}" style="position:static;width:auto;height:auto;border-radius:14px;display:flex;gap:8px;align-items:center;justify-content:center;font-weight:600">${heart}<span style="color:var(--ink);font-size:15px">Favorit</span></button></div></div></div></div></section>
 <main class="wrap cols"><aside class="side">
 <div class="box"><div class="srow"><h3 style="margin:0">Zutaten</h3><div class="stepper"><button id="minus" aria-label="Weniger Portionen">−</button><output id="por" aria-live="polite">${port(n)}</output><button id="plus" aria-label="Mehr Portionen">+</button></div></div>
 <ul class="ing">${r.zutaten.map((z,i)=>`<li><label><input type="checkbox" id="z-${i}"${(checked[r.id]||{})[i]?" checked":""}><span class="amt">${z[0]==null?"":fmt(z[0]*f,z[1])}</span><span>${esc(z[2])}</span></label></li>`).join("")}</ul>
 <div class="acts"><button class="mini" id="copy">Einkaufsliste kopieren</button><button class="mini" id="uncheck">Haken entfernen</button><button class="mini track" id="track">In Tracker eintragen</button></div><p class="msg" id="msg" aria-live="polite"></p></div>
 <div class="box"><h3>Nährwerte</h3><div class="kcal"><b>${nw.kcal}</b><span>kcal pro Portion</span></div>
 <div class="split" aria-hidden="true">${NUT.filter(x=>x[3]).map(x=>`<i style="width:${nw[x[0]]*x[3]/tot*100}%;background:${x[2]}"></i>`).join("")}</div>
 <div class="legend">${NUT.filter(x=>x[3]).map(x=>`<span><i style="background:${x[2]}"></i>${x[1]} ${Math.round(nw[x[0]]*x[3]/tot*100)}&#8239;%</span>`).join("")}</div>
 ${NUT.map(x=>`<div class="nut"><span>${x[1]}</span><span class="v">${nw[x[0]]}&#8239;g <span style="color:var(--soft);font-weight:400">· ${Math.round(nw[x[0]]/REF[x[0]]*100)}&#8239;%</span></span><div class="bar"><i style="width:${Math.min(100,nw[x[0]]/REF[x[0]]*100)}%;background:${x[2]}"></i></div></div>`).join("")}
 <p class="note">Prozent vom Tagesbedarf eines Erwachsenen (2000 kcal). Für ${port(n)}: ${Math.round(nw.kcal*n)} kcal gesamt.</p></div></aside>
 <section class="steps"><div class="stepshead"><h3>Zubereitung</h3>${"wakeLock" in navigator?`<button class="mini" id="wake" aria-pressed="false">Bildschirm anlassen</button>`:""}</div><p class="hint">Tippe einen Schritt an, wenn er erledigt ist.</p>
 <ol>${r.schritte.map((s,i)=>`<li tabindex="0"${(done[r.id]||{})[i]?' class="done"':""}><p>${esc(s)}</p></li>`).join("")}</ol>
 ${r.tipp?`<div class="tip"><b>Tipp</b>${esc(r.tipp)}</div>`:""}
 <p class="sample" style="margin-top:20px">${r.beispiel?"Beispielrezept als Platzhalter. ":""}Nährwerte sind geschätzt.</p></section></main>`;
}

/* ===== Steuerung ===== */
const app=document.getElementById("app");
function toggleFav(id){ov[id]=!isFav(id);store.set("rb-fav-ov",ov)}
let wake=null,wantWake=false;
const releaseWake=()=>{wantWake=false;if(wake){const w=wake;wake=null;w.release().catch(()=>{})}};
const getWake=async wb=>{wake=await navigator.wakeLock.request("screen");wantWake=true;wb.setAttribute("aria-pressed","true");wake.addEventListener("release",()=>{wake=null;if(!wantWake)wb.setAttribute("aria-pressed","false")})};
const TR=window.createTracker({REZEPTE,esc,store});
const TRN=window.createTraining({esc,store,toast:TR.toast});
const ANA=window.createAnalyse({esc,store,toast:TR.toast});
const PLN=window.createPlan({esc,store,toast:TR.toast,TR,TRN,REZEPTE});
const tabs=document.createElement("nav");tabs.className="tabbar";tabs.setAttribute("aria-label","Bereiche");
tabs.innerHTML=`<button data-go="rezepte"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg><span>Rezepte</span></button><button data-go="tracker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 8 8h-8z" fill="currentColor"/></svg><span>Tracker</span></button><button data-go="training"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg><span>Training</span></button><button data-go="plan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span>Plan</span></button><button data-go="auswertung"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/></svg><span>Auswertung</span></button>`;
document.body.appendChild(tabs);
tabs.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(!b)return;
 if(b.dataset.go!=="rezepte"){if(location.hash!=="#"+b.dataset.go){if(!location.hash.slice(1))listY=window.scrollY;location.hash=b.dataset.go}else window.scrollTo({top:0,behavior:"smooth"})}
 else if(location.hash.slice(1)){fromList=false;location.hash=""}else window.scrollTo({top:0,behavior:"smooth"})});
const setTab=t=>tabs.querySelectorAll("[data-go]").forEach(b=>b.dataset.go===t?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
function render(){render0();window.rbBackup.mount()}
function render0(){
 const id=location.hash.slice(1),r=REZEPTE.find(x=>x.id===id);
 releaseWake();TR.close();TRN.close();ANA.close();PLN.close();
 if(id==="plan"){fromList=false;setTab("plan");app.innerHTML=PLN.view();document.title="Plan · Coach";PLN.bind();window.scrollTo(0,0);return}
 if(id==="auswertung"){fromList=false;setTab("auswertung");app.innerHTML=ANA.view();document.title="Auswertung · Coach";ANA.bind();window.scrollTo(0,0);return}
 if(id==="training"){fromList=false;setTab("training");app.innerHTML=TRN.view();document.title="Training · Coach";TRN.bind();window.scrollTo(0,0);return}
 if(id==="tracker"){fromList=false;setTab("tracker");app.innerHTML=TR.view();document.title="Tracker · Coach";TR.bind();window.scrollTo(0,0);return}
 setTab("rezepte");
 if(r){app.innerHTML=detail(r);document.title=r.titel+" · Coach";bindDetail(r);window.scrollTo(0,0)}
 else{fromList=false;app.innerHTML=list();document.title="Coach";cards();bindList();window.scrollTo(0,listY)}
}
const openRecipe=id=>{listY=window.scrollY;fromList=true;location.hash=id};
/* Längsten Platzhalter wählen, der ganz ins Suchfeld passt */
const PH=["Rezept oder Zutat suchen","Rezept oder Zutat","Rezept suchen","Suchen"];
let phCanvas=null;
function fitPlaceholder(i){
 if(!i||!i.isConnected)return;
 const cs=getComputedStyle(i),avail=i.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2;
 if(!(avail>0))return;
 const c=(phCanvas||(phCanvas=document.createElement("canvas"))).getContext("2d");c.font=cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
 i.placeholder=PH.find(t=>c.measureText(t).width<=avail)||PH[PH.length-1];
}
window.addEventListener("resize",()=>fitPlaceholder(document.getElementById("q")));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fitPlaceholder(document.getElementById("q")));
function bindList(){
 const q=document.getElementById("q");
 fitPlaceholder(q);
 q.addEventListener("input",()=>{query=q.value;saveList();cards()});
 q.addEventListener("keydown",e=>{if(e.key==="Enter")q.blur()});
 app.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.cat;app.querySelectorAll("[data-cat]").forEach(c=>c.setAttribute("aria-pressed",c===b));saveList();cards()}));
 app.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.q;quick[k]=!quick[k];b.setAttribute("aria-pressed",quick[k]);saveList();cards()}));
 document.getElementById("sort").addEventListener("change",e=>{sort=e.target.value;saveList();cards()});
 document.getElementById("vbtn").addEventListener("click",e=>{big=!big;saveList();const b=e.currentTarget;b.setAttribute("aria-pressed",big);b.setAttribute("aria-label",big?"Kompakte Karten zeigen":"Große Karten zeigen");b.innerHTML=VICON(big);document.getElementById("grid").classList.toggle("compact",!big)});
 document.getElementById("count").addEventListener("click",e=>{if(e.target.id!=="reset")return;filter="Alle";query="";quick={};saveList();listY=0;render()});
 const cur=app.querySelector('[data-cat][aria-pressed="true"]');if(cur&&cur.dataset.cat!=="Alle")cur.scrollIntoView({block:"nearest",inline:"center"});
 const grid=document.getElementById("grid");
 grid.addEventListener("click",e=>{const fb=e.target.closest("[data-fav]");if(fb){e.stopPropagation();toggleFav(fb.dataset.fav);fb.setAttribute("aria-pressed",isFav(fb.dataset.fav));if(filter==="Favoriten")cards();return}
  const c=e.target.closest(".card");if(c)openRecipe(c.dataset.id)});
 grid.addEventListener("keydown",e=>{const c=e.target.closest(".card");if(c&&e.target===c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openRecipe(c.dataset.id)}});
}
function bindDetail(r){
 document.getElementById("back").addEventListener("click",()=>{if(fromList){fromList=false;history.back()}else{history.replaceState(null,"",location.pathname+location.search);render()}});
 const msg=t=>{const m=document.getElementById("msg");m.textContent=t;clearTimeout(m._t);m._t=setTimeout(()=>m.textContent="",4000)};
 const ck=checked[r.id]||(checked[r.id]={}),dn=done[r.id]||(done[r.id]={});
 app.querySelectorAll(".ing input").forEach((inp,i)=>inp.addEventListener("change",()=>{ck[i]=inp.checked}));
 document.getElementById("track").addEventListener("click",()=>TR.addRecipe(r.id,1));
 document.getElementById("uncheck").addEventListener("click",()=>{app.querySelectorAll(".ing input").forEach((inp,i)=>{inp.checked=false;ck[i]=false});app.querySelectorAll(".steps li").forEach((li,i)=>{li.classList.remove("done");dn[i]=false});msg("Alle Haken entfernt.")});
 document.getElementById("copy").addEventListener("click",()=>{const f=(servings[r.id]||r.portionen)/r.portionen;
  const txt=r.titel+" ("+port(servings[r.id]||r.portionen)+")\n"+r.zutaten.filter((z,i)=>!ck[i]).map(z=>"- "+(z[0]==null?"":fmt(z[0]*f,z[1])+" ")+z[2]).join("\n");
  try{navigator.clipboard.writeText(txt).then(()=>msg("Kopiert. Ohne bereits abgehakte Zutaten."),()=>msg("Kopieren ist hier leider nicht erlaubt."))}catch(e){msg("Kopieren ist hier leider nicht erlaubt.")}});
 const wb=document.getElementById("wake");
 if(wb)wb.addEventListener("click",async()=>{if(wantWake){releaseWake();wb.setAttribute("aria-pressed","false");return}
  try{await getWake(wb);msg("Der Bildschirm bleibt an, solange das Rezept offen ist.")}
  catch(e){msg("Bildschirm anlassen geht hier leider nicht.")}});
 const fb=app.querySelector("[data-fav]");fb.addEventListener("click",()=>{toggleFav(r.id);fb.setAttribute("aria-pressed",isFav(r.id))});
 const set=d=>{const n=Math.max(1,Math.min(24,(servings[r.id]||r.portionen)+d));servings[r.id]=n;const f=n/r.portionen;
  document.getElementById("por").textContent=port(n);
  app.querySelectorAll(".ing .amt").forEach((el,i)=>{const z=r.zutaten[i];el.textContent=z[0]==null?"":fmt(z[0]*f,z[1])});
  app.querySelector(".note").textContent=`Prozent vom Tagesbedarf eines Erwachsenen (2000 kcal). Für ${port(n)}: ${Math.round(r.naehrwerte.kcal*n)} kcal gesamt.`};
 document.getElementById("minus").addEventListener("click",()=>set(-1));
 document.getElementById("plus").addEventListener("click",()=>set(1));
 app.querySelectorAll(".steps li").forEach((li,i)=>{const t=()=>{dn[i]=li.classList.toggle("done")};li.addEventListener("click",t);li.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();t()}})});
}
try{history.scrollRestoration="manual"}catch(e){}
window.addEventListener("hashchange",render);
document.addEventListener("visibilitychange",()=>{const wb=document.getElementById("wake");if(document.visibilityState==="visible"&&wb&&wantWake&&!wake)getWake(wb).catch(()=>{})});
render();
};
