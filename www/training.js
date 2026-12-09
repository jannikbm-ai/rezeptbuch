/* Coach: Trainingsplan. Wird von app.js mit createTraining(ctx) gestartet.
   Daten bleiben auf dem Gerät (localStorage "rb-training"). */
window.createTraining=function(ctx){
const {esc,store,toast}=ctx;
const KEY="rb-training";
const T=Object.assign({plans:[],custom:[],sessions:[],active:null},store.get(KEY,{})||{});
const save=()=>store.set(KEY,T);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=s=>{const v=parseFloat(String(s).replace(",",".").replace(/[^\d.]/g,""));return isFinite(v)?v:NaN};
const n1=x=>(Math.round(x*100)/100).toLocaleString("de-DE");
const n0=x=>Math.round(x).toLocaleString("de-DE");
const dstr=t=>new Date(t).toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short"});
const tstr=t=>new Date(t).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});

/* ===== Übungen: [Name, Muskelgruppe, Art] Art: g = mit Gewicht, k = Körpergewicht (Zusatzgewicht optional), z = Zeit in Sekunden ===== */
const LIB=[
["Bankdrücken (Langhantel)", "Brust", "g", "Bench Press, Flachbank"],
["Kurzhantel-Bankdrücken", "Brust", "g", "Dumbbell Bench Press"],
["Schrägbankdrücken (Kurzhantel)", "Brust", "g", "Incline Dumbbell Press"],
["Schrägbankdrücken (Langhantel)", "Brust", "g", "Incline Bench Press"],
["Brustpresse (Maschine)", "Brust", "g", "Chest Press"],
["Butterfly (Maschine)", "Brust", "g", "Pec Deck, Fly, Flys"],
["Kabelzug-Crossover", "Brust", "g", "Cable Fly, Cable Crossover"],
["Liegestütze", "Brust", "k", "Push-ups, Pushups"],
["Dips", "Brust", "k", "Barrenstütz, Chest Dips"],
["Klimmzüge", "Rücken", "k", "Pull-ups, Pullups"],
["Latzug", "Rücken", "g", "Lat Pulldown, Latziehen"],
["Rudern am Kabel (sitzend)", "Rücken", "g", "Seated Cable Row"],
["Langhantelrudern", "Rücken", "g", "Barbell Row, Bent-over Row, vorgebeugtes Rudern"],
["Kurzhantelrudern (einarmig)", "Rücken", "g", "Dumbbell Row, One Arm Row"],
["T-Bar-Rudern", "Rücken", "g", ""],
["Kreuzheben", "Rücken", "g", "Deadlift"],
["Rückenstrecker (Hyperextensions)", "Rücken", "k", "Back Extension"],
["Face Pulls", "Rücken", "g", "Facepulls, Seilzug zum Gesicht"],
["Kniebeugen (Langhantel)", "Beine", "g", "Squat, Back Squat"],
["Goblet Squat", "Beine", "g", ""],
["Beinpresse", "Beine", "g", "Leg Press"],
["Ausfallschritte (Kurzhantel)", "Beine", "g", "Lunges"],
["Bulgarische Split Squats", "Beine", "g", "Bulgarian Split Squat"],
["Rumänisches Kreuzheben", "Beine", "g", "RDL, Romanian Deadlift"],
["Beinstrecker", "Beine", "g", "Leg Extension"],
["Beinbeuger (liegend)", "Beine", "g", "Lying Leg Curl"],
["Hip Thrust", "Beine", "g", "Hüftstoßen, Glute"],
["Wadenheben (stehend)", "Beine", "g", "Standing Calf Raise, Waden"],
["Schulterdrücken (Kurzhantel)", "Schultern", "g", "Dumbbell Shoulder Press"],
["Schulterdrücken (Langhantel)", "Schultern", "g", "Overhead Press, OHP, Military Press"],
["Arnold Press", "Schultern", "g", ""],
["Seitheben", "Schultern", "g", "Lateral Raise, Side Raise"],
["Frontheben", "Schultern", "g", "Front Raise"],
["Reverse Butterfly", "Schultern", "g", "Reverse Pec Deck, Rear Delt Fly, hintere Schulter"],
["Bizepscurls (Kurzhantel)", "Arme", "g", "Biceps Curl, Dumbbell Curl"],
["Langhantelcurls", "Arme", "g", "Barbell Curl"],
["Hammercurls", "Arme", "g", "Hammer Curl"],
["Konzentrationscurls", "Arme", "g", "Concentration Curl"],
["Trizepsdrücken am Kabel", "Arme", "g", "Triceps Pushdown, Pushdown, Seil"],
["French Press (SZ-Stange)", "Arme", "g", "Skullcrusher, Skull Crusher, Lying Triceps Extension"],
["Trizepsstrecken über Kopf", "Arme", "g", "Overhead Triceps Extension"],
["Dips an der Bank", "Arme", "k", "Bench Dips"],
["Crunches", "Bauch", "k", "Bauchpresse"],
["Kabel-Crunches", "Bauch", "g", "Cable Crunch"],
["Beinheben hängend", "Bauch", "k", "Hanging Leg Raise"],
["Russian Twists", "Bauch", "k", ""],
["Ab Wheel", "Bauch", "k", "Bauchroller, Ab Roller"],
["Unterarmstütz (Plank)", "Bauch", "z", "Planke"],
["Negativbankdrücken (Langhantel)", "Brust", "g", "Decline Bench Press"],
["Fliegende (Kurzhantel)", "Brust", "g", "Dumbbell Fly, Flys"],
["Schrägbank-Fliegende (Kurzhantel)", "Brust", "g", "Incline Fly"],
["Bankdrücken (Multipresse)", "Brust", "g", "Smith Machine Bench Press"],
["Schrägbankdrücken (Multipresse)", "Brust", "g", "Smith Machine Incline Press"],
["Schrägbank-Brustpresse (Maschine)", "Brust", "g", "Incline Chest Press"],
["Kabelzug-Fliegende von unten", "Brust", "g", "Low Cable Fly"],
["Überzüge (Kurzhantel)", "Brust", "g", "Dumbbell Pullover"],
["Klimmzüge im Untergriff", "Rücken", "k", "Chin-ups, Chinups"],
["Klimmzüge mit Unterstützung (Maschine)", "Rücken", "g", "Assisted Pull-up"],
["Latzug eng (neutraler Griff)", "Rücken", "g", "Close Grip Lat Pulldown, V-Griff"],
["Überzüge am Kabel (gestreckte Arme)", "Rücken", "g", "Straight Arm Pulldown, Pullover"],
["Rudern an der Maschine", "Rücken", "g", "Machine Row, Seated Row"],
["Rudern auf der Schrägbank (Kurzhantel)", "Rücken", "g", "Chest Supported Row"],
["Pendlay-Rudern", "Rücken", "g", "Pendlay Row"],
["Umgekehrtes Rudern (Körpergewicht)", "Rücken", "k", "Inverted Row, Australian Pull-up"],
["Schulterheben (Kurzhantel)", "Rücken", "g", "Shrugs, Nacken"],
["Schulterheben (Langhantel)", "Rücken", "g", "Barbell Shrugs, Nacken"],
["Rack Pulls", "Rücken", "g", "Teilkreuzheben"],
["Good Mornings", "Rücken", "g", "Good Morning"],
["Kreuzheben mit Trap Bar", "Rücken", "g", "Trap Bar Deadlift, Hex Bar"],
["Frontkniebeugen", "Beine", "g", "Front Squat"],
["Hackenschmidt-Kniebeugen", "Beine", "g", "Hack Squat"],
["Kniebeugen (Multipresse)", "Beine", "g", "Smith Machine Squat"],
["Kniebeugen ohne Gewicht", "Beine", "k", "Air Squats, Bodyweight Squat"],
["Sumo-Kniebeugen (Kurzhantel)", "Beine", "g", "Sumo Squat"],
["Sumo-Kreuzheben", "Beine", "g", "Sumo Deadlift"],
["Kreuzheben mit gestreckten Beinen", "Beine", "g", "Stiff Leg Deadlift"],
["Ausfallschritte gehend", "Beine", "g", "Walking Lunges"],
["Step-ups (Kurzhantel)", "Beine", "g", "Aufsteiger"],
["Beinbeuger (sitzend)", "Beine", "g", "Seated Leg Curl"],
["Nordic Curls", "Beine", "k", "Nordic Hamstring Curl"],
["Adduktoren (Maschine)", "Beine", "g", "Hip Adduction, Oberschenkel innen"],
["Abduktoren (Maschine)", "Beine", "g", "Hip Abduction, Oberschenkel außen, Po"],
["Glute Bridge", "Beine", "k", "Beckenheben, Po"],
["Kickbacks am Kabel (Po)", "Beine", "g", "Glute Kickback"],
["Kettlebell Swings", "Beine", "g", "KB Swing"],
["Pistol Squats", "Beine", "k", "Einbeinige Kniebeuge"],
["Wandsitzen", "Beine", "z", "Wall Sit"],
["Wadenheben (sitzend)", "Beine", "g", "Seated Calf Raise, Waden"],
["Wadenheben an der Beinpresse", "Beine", "g", "Calf Press, Waden"],
["Schulterdrücken (Maschine)", "Schultern", "g", "Machine Shoulder Press"],
["Seitheben am Kabel", "Schultern", "g", "Cable Lateral Raise"],
["Seitheben an der Maschine", "Schultern", "g", "Machine Lateral Raise"],
["Vorgebeugtes Seitheben (Kurzhantel)", "Schultern", "g", "Rear Delt Raise, Bent-over Lateral Raise, Reverse Fly"],
["Aufrechtes Rudern", "Schultern", "g", "Upright Row"],
["Landmine Press", "Schultern", "g", "Landmine"],
["Pike-Liegestütze", "Schultern", "k", "Pike Push-ups"],
["Handstand-Liegestütze", "Schultern", "k", "Handstand Push-ups, HSPU"],
["Scottcurls (Preacher Curls)", "Arme", "g", "Preacher Curl, Larry Scott, SZ"],
["Scottcurls an der Maschine", "Arme", "g", "Machine Preacher Curl, Bizepsmaschine"],
["SZ-Curls", "Arme", "g", "EZ Bar Curl"],
["Kabelcurls", "Arme", "g", "Cable Curl"],
["Schrägbank-Curls (Kurzhantel)", "Arme", "g", "Incline Dumbbell Curl"],
["Spider Curls", "Arme", "g", "Spider Curl"],
["Reverse Curls (Obergriff)", "Arme", "g", "Reverse Curl"],
["Hammercurls am Seil", "Arme", "g", "Rope Hammer Curl"],
["Bayesian Curls (Kabel)", "Arme", "g", "Bayesian Curl"],
["Trizepsdrücken mit Seil", "Arme", "g", "Rope Pushdown"],
["Trizeps-Kickbacks (Kurzhantel)", "Arme", "g", "Triceps Kickback"],
["Enges Bankdrücken", "Arme", "g", "Close Grip Bench Press"],
["Trizepsstrecken über Kopf am Kabel", "Arme", "g", "Overhead Cable Extension"],
["Dips an der Maschine", "Arme", "g", "Machine Dips, Trizepsmaschine"],
["Diamond-Liegestütze", "Arme", "k", "Diamond Push-ups, enge Liegestütze"],
["Handgelenkcurls", "Arme", "g", "Wrist Curls, Unterarme"],
["Sit-ups", "Bauch", "k", "Situps"],
["Fahrrad-Crunches", "Bauch", "k", "Bicycle Crunches"],
["Seitstütz", "Bauch", "z", "Side Plank"],
["Knieheben am Dipbarren", "Bauch", "k", "Captain's Chair, Knee Raise"],
["Beinheben liegend", "Bauch", "k", "Lying Leg Raise"],
["Mountain Climbers", "Bauch", "k", "Bergsteiger"],
["Hollow Hold", "Bauch", "z", "Hollow Body"],
["Holzhacker am Kabel", "Bauch", "g", "Woodchopper, Wood Chop"],
["Dead Bug", "Bauch", "k", "Toter Käfer"],
["Bauchmaschine", "Bauch", "g", "Crunch Machine, Ab Crunch"],
["Pallof Press", "Bauch", "g", "Anti-Rotation"]
].map(a=>({key:"lib:"+a[0],name:a[0],group:a[1],type:a[2],aka:a[3]||""}));
/* nach Muskelgruppe ordnen (stabil, die bisherige Reihenfolge innerhalb der Gruppe bleibt) */
LIB.sort((x,y)=>["Brust","Rücken","Beine","Schultern","Arme","Bauch"].indexOf(x.group)-["Brust","Rücken","Beine","Schultern","Arme","Bauch"].indexOf(y.group));
window.RB_EXLIB=LIB;
const GROUPS=["Brust","Rücken","Beine","Schultern","Arme","Bauch"];
const allEx=()=>[...LIB,...T.custom];
const ex=k=>allEx().find(e=>e.key===k)||{key:k,name:"Gelöschte Übung",group:"",type:"g"};
/* ===== Letzte Werte ===== */
function lastSets(exKey,skipId,before){
 for(let i=T.sessions.length-1;i>=0;i--){const s=T.sessions[i];if(s.id===skipId||(before&&(s.end||s.start)>=before))continue;
  const sets=(s.sets[exKey]||[]).filter(x=>x.done);if(sets.length)return{date:s.end||s.start,sets}}
 return null;
}
const unitR=e=>e.type==="z"?"Sek.":"Wdh.";
const setText=(e,x)=>e.type==="z"?`${n0(x.r)} Sek.`:(x.w?`${n1(x.w)} kg × ${n0(x.r)}`:`${n0(x.r)} Wdh.`);
const volume=s=>Object.entries(s.sets).reduce((v,[k,sets])=>v+sets.filter(x=>x.done&&x.w).reduce((a,x)=>a+x.w*x.r,0),0);
const doneCount=s=>Object.values(s.sets).reduce((v,sets)=>v+sets.filter(x=>x.done).length,0);

/* ===== Ansichten ===== */
let V=T.active?"run":"home",editId=null,draft=null,rmAsk=null;
const cur=()=>V==="esess"?draft:T.active;
const sortSessions=()=>T.sessions.sort((a,b)=>(a.end||a.start)-(b.end||b.start));
const app=()=>document.getElementById("trbody");
function view(){
 V=T.active?"run":(V==="run"||V==="esess"?"home":V);draft=null;
 return `<header class="top"><div class="wrap"><div><h1 id="trtitle">Training</h1><p>Trainingstage zusammenstellen, Gewichte und Wiederholungen eintragen.</p></div></div></header><main class="wrap trn" id="trbody"></main>`;
}
function draw(){
 const b=app();if(!b)return;
 b.innerHTML=V==="edit"?editView():V==="run"||V==="esess"?runView():homeView();
 document.getElementById("trtitle").textContent=V==="edit"?"Trainingstag bearbeiten":V==="run"?"Training läuft":V==="esess"?"Training bearbeiten":"Training";
}
function homeView(){
 const plans=T.plans,hist=T.sessions.slice(-15).reverse(),mains=plans.filter(p=>p.main),rest=plans.filter(p=>!p.main);
 const lastOf=pid=>{for(let i=T.sessions.length-1;i>=0;i--)if(T.sessions[i].planId===pid)return T.sessions[i].end||T.sessions[i].start;return null};
 const card=p=>{const l=lastOf(p.id);return `<section class="box plan${p.main?" main":""}"><div class="mhead"><h3>${esc(p.name)}</h3><button class="star" data-main="${esc(p.id)}" aria-pressed="${!!p.main}" aria-label="${esc(p.name)} ${p.main?"nicht mehr als Haupttraining":"als Haupttraining festlegen"}">${p.main?"★":"☆"}</button></div>
  <p class="note">${p.ex.length?`${p.ex.length} Übungen: ${esc(p.ex.slice(0,4).map(k=>ex(k).name).join(", "))}${p.ex.length>4?" …":""}`:"Noch keine Übungen."}</p>
  <p class="note">${l?`Zuletzt trainiert: ${dstr(l)}`:"Noch nicht trainiert."}</p>
  <div class="acts"><button class="gbtn" data-start="${esc(p.id)}"${p.ex.length?"":" disabled"}>Training starten</button><button class="mini" data-edit="${esc(p.id)}">Bearbeiten</button></div></section>`};
 const planHtml=!plans.length?`<section class="box first"><h3>Baue dein erstes Training</h3><p class="note">Gib deinem Trainingstag einen Namen, wähl deine Übungen aus und trag gleich dein Startgewicht, die Sätze und Wiederholungen ein. Beim ersten Training ist dann schon alles vorausgefüllt.</p><div class="acts"><button class="gbtn" id="newplan1">Training bauen</button></div></section>`
  :mains.length?`<h2 class="sect">Haupttrainings</h2><div class="plans">${mains.map(card).join("")}</div>
   ${rest.length?`<details class="box more"><summary>Weitere Trainingstage (${rest.length})</summary><div class="plans">${rest.map(card).join("")}</div></details>`:""}`
  :`<p class="note hint">Tipp: Markiere mit dem Stern bis zu drei Haupttrainings. Sie stehen dann oben, die übrigen werden eingeklappt.</p><div class="plans">${plans.map(card).join("")}</div>`;
 return `${planHtml}
 ${plans.length?`<div class="acts"><button class="addbtn" id="newplan">+ Neuer Trainingstag</button></div>`:""}
 <section class="box"><h3>Verlauf</h3>${hist.length?`<ul class="hist">${hist.map(s=>`<li><details><summary><span><b>${esc(s.planName)}</b><small>${dstr(s.end||s.start)} · ${doneCount(s)} Sätze${volume(s)?` · ${n0(volume(s))} kg bewegt`:""}</small></span></summary>
  <div class="hd">${Object.entries(s.sets).filter(([k,x])=>x.some(y=>y.done)).map(([k,x])=>`<p><b>${esc(ex(k).name)}:</b> ${x.filter(y=>y.done).map(y=>setText(ex(k),y)).join(" · ")}</p>`).join("")}
  <div class="acts"><button class="mini" data-editsess="${esc(s.id)}">Bearbeiten</button><button class="mini" data-delsess="${esc(s.id)}">Training löschen</button></div></div></details></li>`).join("")}</ul>`:`<p class="note">Hier erscheinen deine Trainings, sobald du eins beendet hast.</p>`}</section>`;
}
/* Startwerte pro Übung (nur fürs erste Mal; danach gelten die Werte vom letzten Training) */
function tgtRow(p,k){const e=ex(k),t=(p.target||{})[k]||{},last=lastSets(k),v=x=>x==null?"":String(x).replace(".",",");
 return `<div class="tgt"${last?' data-has="1"':""}><label>${e.type==="z"?"":`<span>${e.type==="k"?"Zusatz-kg":"kg"}</span><input readonly inputmode="none" data-wheel data-wdef="${e.type==="k"?0:20}" data-tk="${esc(k)}" data-tf="w" value="${v(t.w)}" placeholder="${e.type==="k"?"0":"–"}" aria-label="Startgewicht ${esc(e.name)}">`}</label>
 <label><span>Sätze</span><input inputmode="numeric" data-tk="${esc(k)}" data-tf="s" value="${v(t.s)}" placeholder="3" aria-label="Sätze ${esc(e.name)}"></label>
 <label><span>${e.type==="z"?"Sek.":"Wdh."}</span><input inputmode="numeric" data-tk="${esc(k)}" data-tf="r" value="${v(t.r)}" placeholder="${e.type==="z"?"30":"10"}" aria-label="${e.type==="z"?"Sekunden":"Wiederholungen"} ${esc(e.name)}"></label>
 ${last?`<small class="tnote">Beim Start gelten deine Gewichte vom letzten Training.</small>`:""}</div>`}
function editView(){
 const p=T.plans.find(x=>x.id===editId);if(!p){V="home";return homeView()}
 return `<button class="back2" id="eback">← Fertig</button>
 <section class="box"><label class="amt">Name des Trainingstags<input id="pname" maxlength="40" value="${esc(p.name)}"></label>
 <label class="mainck"><input type="checkbox" id="pmain"${p.main?" checked":""}${!p.main&&T.plans.filter(x=>x.main).length>=3?" disabled":""}> Als Haupttraining oben anzeigen${!p.main&&T.plans.filter(x=>x.main).length>=3?" (schon drei festgelegt)":""}</label></section>
 <section class="box"><h3>Übungen</h3>${p.ex.length?`<p class="note">Trag pro Übung dein Startgewicht, die Sätze und Wiederholungen ein. Sie sind beim ersten Training vorausgefüllt.</p>`:""}${p.ex.length?`<ol class="exlist">${p.ex.map((k,i)=>`<li><span><b>${esc(ex(k).name)}</b><small>${esc(ex(k).group)}</small></span>
  <button class="del" data-up="${i}" aria-label="${esc(ex(k).name)} nach oben"${i?"":" disabled"}>↑</button><button class="del" data-down="${i}" aria-label="${esc(ex(k).name)} nach unten"${i<p.ex.length-1?"":" disabled"}>↓</button><button class="del" data-rm="${i}" aria-label="${esc(ex(k).name)} entfernen">×</button>${tgtRow(p,k)}</li>`).join("")}</ol>`:`<p class="note">Noch keine Übungen ausgewählt.</p>`}
 <button class="addbtn" id="pick">+ Übungen auswählen</button></section>
 <div class="acts"><button class="mini" id="delplan">Trainingstag löschen</button></div>`;
}
function runView(){
 const s=cur(),ed=V==="esess",d=new Date(s.end||s.start);
 const order=[...new Set([...(s.order||[]),...Object.keys(s.sets)])];
 const dval=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
 return `<section class="box runhead"><div><h3>${esc(s.planName)}</h3>${ed?`<label class="amt">Datum<input type="date" id="sdate" value="${dval}" max="${(t=>t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"))(new Date())}"></label><p class="note">Ändere Gewichte, Wiederholungen oder Sätze. Nur abgehakte Sätze (✓) werden gespeichert.</p>`
  :`<p class="note">Gestartet ${dstr(s.start)} um ${tstr(s.start)} Uhr. Die Gewichte vom letzten Mal sind schon eingetragen, die Wiederholungen vom letzten Mal stehen grau als Hinweis im Feld. Trägst du Wiederholungen ein, wird der Satz grün. Gleiche Werte wie letztes Mal bestätigst du mit ✓. Nicht gemachte Sätze werden beim Beenden einfach weggelassen.</p>`}</div></section>
 ${order.map(k=>{const e=ex(k),last=lastSets(k,s.id,ed?(s.end||s.start):0),sets=s.sets[k]||[];
  return `<section class="box exr" data-ex="${esc(k)}"><div class="mhead"><h3>${esc(e.name)}</h3><span>${esc(e.group)}</span></div>
  <p class="last">${last?`${ed?"Davor":"Letztes Mal"} (${dstr(last.date)}): ${last.sets.map(x=>setText(e,x)).join(" · ")}`:"Noch kein früheres Training mit dieser Übung."}</p>
  <div class="sets"><div class="sh"><span>Satz</span><span>Vorher</span><span>${e.type==="z"?"":"kg"}</span><span>${unitR(e)}</span><span></span></div>
  ${sets.map((x,i)=>{const pv=last&&last.sets[i];return `<div class="set${x.done?" done":""}" data-i="${i}"><span class="sn">${i+1}</span><span class="pv">${pv?esc(setText(e,pv)):"–"}</span>
   ${e.type==="z"?"<span></span>":`<input data-f="w" readonly inputmode="none" data-wheel data-wdef="${e.type==="k"?0:20}" aria-label="Satz ${i+1} Gewicht in kg" placeholder="${pv&&pv.w?String(pv.w).replace(".",","):e.type==="k"?"0":""}" value="${x.w!=null?String(x.w).replace(".",","):""}">`}
   <input data-f="r" inputmode="numeric" aria-label="Satz ${i+1} ${unitR(e)}" placeholder="${pv?pv.r:""}" value="${x.r!=null?x.r:""}">
   <button class="chk" data-done="${i}" aria-pressed="${!!x.done}" aria-label="Satz ${i+1} geschafft">✓</button></div>`}).join("")}</div>
  <div class="acts"><button class="mini" data-addset="${esc(k)}">+ Satz</button>${sets.length>1?`<button class="mini" data-rmset="${esc(k)}">Letzten Satz entfernen</button>`:""}${(()=>{const n=sets.filter(x=>x.done).length,ask=rmAsk===k&&n;return `<button class="mini rmex${ask?" warn":""}" data-rmex="${esc(k)}" aria-label="${ask?"":`${esc(e.name)} aus diesem Training entfernen`}">${ask?`Wirklich entfernen? ${n} ${n===1?"Satz ist":"Sätze sind"} abgehakt`:"Übung entfernen"}</button>`})()}</div></section>`}).join("")}
 ${order.length?"":`<p class="note">Keine Übungen mehr in diesem Training.</p>`}
 <button class="addbtn" id="runadd">+ Übung hinzufügen</button>
 <div class="acts runacts">${ed?`<button class="gbtn" id="ssave">Änderungen speichern</button><button class="mini" id="sback">Abbrechen</button><button class="mini" data-delsess="${esc(s.id)}">Training löschen</button>`:`<button class="gbtn" id="finish">Training beenden</button><button class="mini" id="cancel">Training abbrechen</button>`}</div>`;
}

/* ===== Aktionen ===== */
/* Startsätze: Gewichte vom letzten Training (Wiederholungen nur als Hinweis im Feld), sonst Startwerte aus dem Trainingstag, sonst 3 leere Sätze */
function initSets(k,p,skipId,before){const l=lastSets(k,skipId,before),t=((p&&p.target)||{})[k]||{};
 return l?l.sets.map(x=>({w:x.w!=null?x.w:null,r:null,done:false})):[...Array(t.s||3)].map(()=>({w:t.w!=null?t.w:null,r:t.r!=null?t.r:null,done:false}))}
function startPlan(id){
 const p=T.plans.find(x=>x.id===id);if(!p||!p.ex.length)return;
 const s={id:uid(),planId:p.id,planName:p.name,start:Date.now(),order:[...p.ex],sets:{}};
 p.ex.forEach(k=>{s.sets[k]=initSets(k,p)});
 T.active=s;save();V="run";draw();window.scrollTo(0,0);
}
function onClick(e){
 const b=e.target.closest("button");if(!b||b.disabled)return;const d=b.dataset;
 if(rmAsk&&d.rmex!==rmAsk){rmAsk=null;const w=app().querySelector(".rmex.warn");if(w){w.classList.remove("warn");w.textContent="Übung entfernen"}}
 if(d.main){const p=T.plans.find(x=>x.id===d.main);if(!p)return;
  if(!p.main&&T.plans.filter(x=>x.main).length>=3){toast("Du hast schon drei Haupttrainings. Entferne zuerst bei einem den Stern.");return}
  p.main=!p.main;save();draw();toast(p.main?`„${p.name}“ ist jetzt ein Haupttraining.`:`„${p.name}“ ist kein Haupttraining mehr.`)}
 else if(d.start){if(T.active){toast("Es läuft schon ein Training. Beende es zuerst.");return}startPlan(d.start)}
 else if(d.edit){editId=d.edit;V="edit";draw();window.scrollTo(0,0)}
 else if(b.id==="newplan"||b.id==="newplan1"){const p={id:uid(),name:T.plans.length?"Trainingstag "+(T.plans.length+1):"Mein Training",ex:[]};T.plans.push(p);save();editId=p.id;V="edit";draw();window.scrollTo(0,0)}

 else if(d.delsess){const i=T.sessions.findIndex(s=>s.id===d.delsess);if(i<0)return;const [gone]=T.sessions.splice(i,1);save();if(V==="esess"){V="home";draft=null;window.scrollTo(0,0)}draw();toast("Training gelöscht.",()=>{T.sessions.splice(i,0,gone);save();draw()})}
 else if(d.editsess){if(T.active){toast("Beende zuerst das laufende Training.");return}const s=T.sessions.find(x=>x.id===d.editsess);if(!s)return;
  draft=JSON.parse(JSON.stringify(s));Object.values(draft.sets).forEach(l=>l.forEach(x=>{x.done=true}));V="esess";draw();window.scrollTo(0,0)}
 else if(b.id==="ssave"){if(!doneCount(draft)){toast("Mindestens ein Satz muss abgehakt sein. Sonst lösche das Training.");return}
  const bad=Object.entries(draft.sets).some(([k,l])=>l.some(x=>x.done&&(!(x.r>0)||(ex(k).type==="g"&&!(x.w>=0&&x.w!=null)))));
  if(bad){toast("Bei einem abgehakten Satz fehlen Gewicht oder Wiederholungen.");return}
  Object.keys(draft.sets).forEach(k=>{draft.sets[k]=draft.sets[k].filter(x=>x.done);if(!draft.sets[k].length)delete draft.sets[k]});
  const i=T.sessions.findIndex(x=>x.id===draft.id),old=T.sessions[i];T.sessions[i]=draft;sortSessions();save();V="home";draft=null;draw();window.scrollTo(0,0);
  toast("Training gespeichert.",()=>{const j=T.sessions.findIndex(x=>x.id===old.id);if(j>=0)T.sessions[j]=old;sortSessions();save();draw()})}
 else if(b.id==="sback"){V="home";draft=null;draw();window.scrollTo(0,0)}
 else if(b.id==="eback"){V="home";draw();window.scrollTo(0,0)}
 else if(d.up||d.down||d.rm){const p=T.plans.find(x=>x.id===editId);const i=+(d.up||d.down||d.rm);
  if(d.up){[p.ex[i-1],p.ex[i]]=[p.ex[i],p.ex[i-1]]}else if(d.down){[p.ex[i+1],p.ex[i]]=[p.ex[i],p.ex[i+1]]}
  else{const [k]=p.ex.splice(i,1);save();draw();toast(`„${ex(k).name}“ entfernt.`,()=>{p.ex.splice(i,0,k);save();draw()});return}
  save();draw()}
 else if(b.id==="pick")openPicker();
 else if(b.id==="runadd")openPicker(true);
 else if(d.rmex){const s=cur(),k=d.rmex,n=exDone(s,k);
  if(n&&rmAsk!==k){rmAsk=k;b.classList.add("warn");b.textContent=`Wirklich entfernen? ${n} ${n===1?"Satz ist":"Sätze sind"} abgehakt`;b.setAttribute("aria-label","");return}
  rmAsk=null;const ord=s.order||(s.order=[...new Set(Object.keys(s.sets))]),oi=ord.indexOf(k),sets=s.sets[k];
  if(oi>=0)ord.splice(oi,1);delete s.sets[k];save();const y=window.scrollY;draw();window.scrollTo(0,y);
  toast(`„${ex(k).name}“ aus diesem Training entfernt.`,()=>{const o=s.order||(s.order=[]);if(!o.includes(k))o.splice(oi<0?o.length:Math.min(oi,o.length),0,k);s.sets[k]=sets;save();const y2=window.scrollY;draw();window.scrollTo(0,y2)})}
 else if(b.id==="delplan"){const i=T.plans.findIndex(x=>x.id===editId);if(i<0)return;const [gone]=T.plans.splice(i,1);save();V="home";draw();
  toast(`„${gone.name}“ gelöscht.`,()=>{T.plans.splice(i,0,gone);save();draw()})}
 else if(d.addset){const s=cur(),list=s.sets[d.addset]||(s.sets[d.addset]=[]);const pr=list[list.length-1];list.push({w:pr?pr.w:null,r:pr?pr.r:null,done:false});save();draw()}
 else if(d.rmset){const list=cur().sets[d.rmset];if(list&&list.length>1){list.pop();save();draw()}}
 else if(d.done!=null){const row=b.closest(".set"),k=b.closest(".exr").dataset.ex,i=+d.done,x=cur().sets[k][i],e=ex(k);
  if(!x.done){const wi=row.querySelector('[data-f="w"]'),ri=row.querySelector('[data-f="r"]');
   if(x.r==null&&ri.placeholder)x.r=num(ri.placeholder);
   if(wi&&x.w==null&&wi.placeholder)x.w=num(wi.placeholder)||null;
   if(!(x.r>0)){toast(`Bitte erst die ${e.type==="z"?"Sekunden":"Wiederholungen"} eintragen.`);ri.focus();return}
   if(e.type==="g"&&!(x.w>=0&&x.w!=null)){toast("Bitte erst das Gewicht wählen.");wi.click();return}
   if(wi)wi.value=x.w!=null?String(x.w).replace(".",","):"";ri.value=x.r}
  x.done=!x.done;save();row.classList.toggle("done",x.done);b.setAttribute("aria-pressed",x.done);if(x.done)afterSet(k)}
 else if(b.id==="finish"){const s=T.active;if(!doneCount(s)){T.active=null;save();V="home";draw();window.scrollTo(0,0);toast("Es war kein Satz eingetragen, darum wurde nichts gespeichert.",()=>{T.active=s;save();V="run";draw()});return}
  s.end=Date.now();Object.keys(s.sets).forEach(k=>{s.sets[k]=s.sets[k].filter(x=>x.done)});T.sessions.push(s);T.active=null;save();V="home";draw();window.scrollTo(0,0);
  toast(`Training gespeichert: ${doneCount(s)} Sätze. Stark!`);if(window.rbBackup)window.rbBackup.afterTraining()}
 else if(b.id==="cancel"){const s=T.active;T.active=null;save();V="home";draw();window.scrollTo(0,0);toast("Training abgebrochen.",()=>{T.active=s;save();V="run";draw()})}
}
function onInput(e){
 const t=e.target;
 if(t.dataset.tk){const p=T.plans.find(x=>x.id===editId);if(!p)return;const tg=p.target||(p.target={}),o=tg[t.dataset.tk]||(tg[t.dataset.tk]={}),v=num(t.value);
  const f=t.dataset.tf,max=f==="w"?1000:f==="s"?10:f==="r"?(ex(t.dataset.tk).type==="z"?3600:100):0;
  if(t.value.trim()===""||!(v>=0&&v<=max))delete o[f];else o[f]=f==="w"?Math.round(v*100)/100:Math.max(f==="s"?1:0,Math.round(v));
  save();return}
 if(t.id==="pmain"){const p=T.plans.find(x=>x.id===editId);if(p){p.main=t.checked;save()}return}
 if(t.id==="pname"){const p=T.plans.find(x=>x.id===editId);if(p){p.name=t.value.trim()||"Trainingstag";save()}return}
 if(t.id==="sdate"&&draft){const [y,m,dd]=t.value.split("-").map(Number);if(!y)return;const set=ts=>{const o=new Date(ts);o.setFullYear(y,m-1,dd);return o.getTime()};const len=(draft.end||draft.start)-draft.start;draft.start=set(draft.start);draft.end=draft.start+len;return}
 if(!t.dataset.f||!cur())return;
 const k=t.closest(".exr").dataset.ex,i=+t.closest(".set").dataset.i,x=cur().sets[k][i],v=num(t.value);
 x[t.dataset.f]=t.value.trim()===""||!isFinite(v)?null:(t.dataset.f==="r"?Math.round(v):v);
 if(t.dataset.f==="r"){const row=t.closest(".set"),e=ex(k),wi=row.querySelector('[data-f="w"]');
  if(x.r>0){if(wi&&x.w==null&&wi.placeholder&&e.type==="g"){x.w=num(wi.placeholder);if(isFinite(x.w))wi.value=wi.placeholder;else x.w=null}
   x.done=e.type!=="g"||x.w!=null}else x.done=false;
  row.classList.toggle("done",x.done);row.querySelector(".chk").setAttribute("aria-pressed",x.done)}
 save();
}
/* Zur nächsten offenen Übung springen: nach abgeschlossener Übung und beim (Wieder-)Öffnen */
const exDone=(s,k)=>(s.sets[k]||[]).filter(x=>x.done).length;
const exFull=(s,k)=>{const l=s.sets[k]||[];return l.length>0&&l.every(x=>x.done)};
function goEx(k){const el=k&&app()&&[...app().querySelectorAll(".exr")].find(x=>x.dataset.ex===k);if(!el)return;
 const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
 el.classList.remove("jump");void el.offsetWidth;el.classList.add("jump");setTimeout(()=>el.classList.remove("jump"),1600)}
function nextOpen(from){const s=T.active;if(!s||V!=="run")return null;
 const order=[...new Set([...(s.order||[]),...Object.keys(s.sets)])],i=order.indexOf(from);
 const rest=i<0?order:[...order.slice(i+1),...order.slice(0,i)];
 return rest.find(k=>!exDone(s,k))||null}
function afterSet(k){const s=T.active;if(V!=="run"||!s||!exFull(s,k))return;const n=nextOpen(k);if(n)setTimeout(()=>goEx(n),350)}
function resume(){const s=T.active;if(V!=="run"||!s)return;
 const order=[...new Set([...(s.order||[]),...Object.keys(s.sets)])];
 if(!order.some(k=>exDone(s,k)))return; /* frisch gestartet: oben bleiben */
 const half=order.find(k=>exDone(s,k)&&!exFull(s,k)),n=half||order.find(k=>!exDone(s,k));
 if(n)goEx(n)}
let hiddenAt=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden){hiddenAt=Date.now();return}
 if(hiddenAt&&Date.now()-hiddenAt>60000&&document.activeElement&&!document.activeElement.matches("input")&&!document.querySelector(".wsheet,.sheet")&&app())resume();hiddenAt=0});
function bind(){draw();const b=app();b.addEventListener("click",onClick);b.addEventListener("input",onInput);
 b.addEventListener("change",e=>{const t=e.target;if(t.dataset.f==="r"&&t.closest(".exr"))afterSet(t.closest(".exr").dataset.ex)});
 if(V==="run")setTimeout(resume,60)}

/* ===== Übungen auswählen (Blatt) ===== */
let sheet=null,P=null,unfit=null;
function closePicker(){if(!sheet)return;if(unfit)unfit();unfit=null;sheet.remove();sheet=null;document.body.classList.remove("noscroll");document.removeEventListener("keydown",onKey)}
const onKey=e=>{if(e.key==="Escape")closePicker()};
function openPicker(run){
 const s=run?cur():null,p=run?(s&&T.plans.find(x=>x.id===s.planId)):T.plans.find(x=>x.id===editId);if(run?!s:!p)return;
 const tplOk=run&&V==="run"&&p;
 P={q:"",g:"Alle",sel:new Set(),form:false,run:!!run,tpl:false,has:k=>run?((s.order||[]).includes(k)||!!s.sets[k]):p.ex.includes(k)};
 sheet=document.createElement("div");sheet.className="sheet";sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-label","Übungen auswählen");
 sheet.innerHTML=`<div class="sbox"><div class="shead"><b class="smeal">${run?"Übung zum Training hinzufügen":`Übungen für ${esc(p.name)}`}</b><button class="sclose" id="pclose" aria-label="Schließen">×</button></div><div class="sinner" id="pinner"></div>
 <div class="sfoot">${tplOk?`<label class="mainck tplck"><input type="checkbox" id="ptpl"> Auch dauerhaft in „${esc(p.name)}“ übernehmen</label>`:""}<button class="gbtn wide" id="padd" disabled>Hinzufügen</button></div></div>`;
 document.body.appendChild(sheet);unfit=window.rbFitSheet(sheet);document.body.classList.add("noscroll");document.addEventListener("keydown",onKey);
 sheet.addEventListener("click",e=>{if(e.target===sheet)closePicker()});
 sheet.querySelector("#pclose").addEventListener("click",closePicker);
 const tc=sheet.querySelector("#ptpl");if(tc)tc.addEventListener("change",()=>{P.tpl=tc.checked});
 sheet.querySelector("#padd").addEventListener("click",()=>{const n=P.sel.size,keys=[...P.sel];
  if(run){const ed=V==="esess",o=s.order||(s.order=[...new Set(Object.keys(s.sets))]);
   keys.forEach(k=>{if(!o.includes(k))o.push(k);if(!s.sets[k])s.sets[k]=initSets(k,p,s.id,ed?(s.end||s.start):0);if(P.tpl&&p&&!p.ex.includes(k))p.ex.push(k)});
   const tpl=P.tpl;save();closePicker();draw();setTimeout(()=>goEx(keys[0]),80);
   toast(`${n} ${n===1?"Übung":"Übungen"} hinzugefügt${tpl?` und in „${p.name}“ gespeichert`:" (nur für dieses Training)"}.`);return}
  P.sel.forEach(k=>{if(!p.ex.includes(k))p.ex.push(k)});save();closePicker();draw();toast(`${n} ${n===1?"Übung":"Übungen"} hinzugefügt.`)});
 const inner=sheet.querySelector("#pinner");
 inner.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.g){P.g=b.dataset.g;paintPicker()}
  else if(b.id==="pform"){P.form=!P.form;paintPicker()}
  else if(b.id==="csave"){const name=inner.querySelector("#xn").value.trim(),g=inner.querySelector("#xg").value,t=inner.querySelector("#xt").value,m=inner.querySelector("#xmsg");
   if(!name){m.textContent="Bitte einen Namen eingeben.";return}
   if(allEx().some(x=>x.name.toLowerCase()===name.toLowerCase())){m.textContent="Diese Übung gibt es schon.";return}
   const it={key:"eigen:"+uid(),name,group:g,type:t};T.custom.push(it);save();P.sel.add(it.key);P.form=false;P.q="";P.g="Alle";paintPicker()}});
 inner.addEventListener("change",e=>{const c=e.target.closest("[data-k]");if(!c)return;c.checked?P.sel.add(c.dataset.k):P.sel.delete(c.dataset.k);updateAdd()});
 paintPicker();
}
function updateAdd(){const b=sheet.querySelector("#padd"),n=P.sel.size;b.disabled=!n;b.textContent=n?`${n} ${n===1?"Übung":"Übungen"} hinzufügen`:"Hinzufügen"}
/* Suche ohne Rücksicht auf Groß-/Kleinschreibung, Umlaute, Leer- und Bindestriche: "preacher curl" findet "Preacher Curls" */
const fold=t=>String(t).toLowerCase().replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
function list(){
 const q=fold(P.q);
 const items=allEx().filter(e=>(P.g==="Alle"||e.group===P.g)&&(!q||fold(e.name+" "+e.group+" "+(e.aka||"")).includes(q)));
 return items.length?`<ul class="rlist">${items.map(e=>{const has=P.has(e.key);return `<li><label class="pitem${has?" has":""}"><input type="checkbox" data-k="${esc(e.key)}"${P.sel.has(e.key)?" checked":""}${has?" disabled":""}><span><b>${esc(e.name)}</b><small>${esc(e.group)}${e.type==="k"?", Körpergewicht":e.type==="z"?", auf Zeit":""}${has?(P.run?", schon im Training":", schon im Plan"):""}${q&&e.aka&&!fold(e.name+" "+e.group).includes(q)?` · auch: ${esc(e.aka)}`:""}</small></span></label></li>`}).join("")}</ul>`:`<p class="empty">Keine Übung gefunden. Leg sie unten als eigene Übung an.</p>`;
}
function paintPicker(){
 const inner=sheet.querySelector("#pinner");
 inner.innerHTML=`<div class="stick"><div class="search sfind"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="pq" type="search" placeholder="Übung suchen" aria-label="Übung suchen" value="${esc(P.q)}"></div>
 <div class="stabs" role="group" aria-label="Muskelgruppe">${["Alle",...GROUPS].map(g=>`<button class="chip" data-g="${g}" aria-pressed="${P.g===g}">${g}</button>`).join("")}</div></div>
 <div id="plist">${list()}</div>
 <button class="mini" id="pform" aria-expanded="${P.form}">Eigene Übung anlegen</button>
 ${P.form?`<div class="form"><label>Name<input id="xn" maxlength="60" placeholder="z. B. Rudern an der Maschine"></label>
  <label>Muskelgruppe<select id="xg">${GROUPS.map(g=>`<option>${g}</option>`).join("")}</select></label>
  <label>Art<select id="xt"><option value="g">Mit Gewicht</option><option value="k">Körpergewicht</option><option value="z">Auf Zeit (Sekunden)</option></select></label></div>
  <p class="gmsg" id="xmsg" role="alert"></p><button class="gbtn" id="csave">Übung anlegen</button>`:""}`;
 const pq=inner.querySelector("#pq");pq.addEventListener("input",()=>{P.q=pq.value;inner.querySelector("#plist").innerHTML=list()});
 updateAdd();
}
/* Für den Kalender */
const dk=ts=>{const d=new Date(ts);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
return {view,bind,close:closePicker,active:()=>!!T.active,
 plans:()=>T.plans.map(p=>({id:p.id,name:p.name,count:p.ex.length})),
 doneOn:k=>T.sessions.filter(s=>dk(s.end||s.start)===k).map(s=>s.planId),
 start:id=>{if(T.active)return "aktiv";const p=T.plans.find(x=>x.id===id);if(!p||!p.ex.length)return "leer";startPlan(id);return "ok"}};
};
