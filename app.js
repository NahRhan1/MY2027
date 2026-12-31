const $=s=>document.querySelector(s);
const todayKey=()=>new Date().toISOString().slice(0,10);
const defaultMissions=[
 ["⌘","Belajar skill utama 30 menit","career"],["◈","Latihan English 15 menit","knowledge"],["⌬","Latihan logika / matematika 15 menit","mind"],["♡","Gerak atau olahraga ringan","health"],["✎","Refleksi diri dengan jujur","inner"],["☼","Lakukan satu hal baik untuk keluarga / orang lain","purpose"]
];
const habits=[["⌘","Deep work","Fokus tanpa distraksi"],["☼","Move your body","Aktif bergerak"],["◉","Read & learn","Baca atau belajar"],["♡","Mindful pause","Jeda dan atur napas"],["♧","Connect","Terhubung dengan orang terdekat"],["◌","Sleep routine","Persiapkan istirahat"]];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let state=load("my27-state",{date:todayKey(),missions:[],habits:[]});
if(state.date!==todayKey()){state.date=todayKey();state.missions=[];state.habits=[];save("my27-state",state)}
let journal=load("my27-journal",{});
function renderMissions(){
 const list=$("#missionList");list.innerHTML="";
 defaultMissions.forEach((m,i)=>{const label=document.createElement("label");label.className="mission-item"+(state.missions.includes(i)?" done":"");label.innerHTML=`<input type="checkbox" ${state.missions.includes(i)?"checked":""}><span>${m[1]}</span>`;label.querySelector("input").addEventListener("change",e=>{state.missions=e.target.checked?[...state.missions,i]:state.missions.filter(x=>x!==i);save("my27-state",state);renderMissions();updateStats()});list.append(label)});
 $("#missionCounter").textContent=`${state.missions.length} / ${defaultMissions.length}`;$("#missionCount").textContent=state.missions.length;
 $("#missionMessage").textContent=state.missions.length===6?"All missions complete. Proud of your effort.":state.missions.length>=3?"Nice work. Keep your pace sustainable.":"Mulai dari satu hal kecil.";
}
function renderHabits(){
 const grid=$("#habitGrid");grid.innerHTML="";
 habits.forEach((h,i)=>{const el=document.createElement("div");el.className="habit-card"+(state.habits.includes(i)?" checked":"");el.innerHTML=`<button class="habit-check" aria-label="Tandai ${h[1]}">${state.habits.includes(i)?"✓":"+"}</button><div><b>${h[1]}</b><small>${h[2]}</small></div>`;el.querySelector("button").addEventListener("click",()=>{state.habits=state.habits.includes(i)?state.habits.filter(x=>x!==i):[...state.habits,i];save("my27-state",state);renderHabits();updateStats()});grid.append(el)});
 $("#habitCount").innerHTML=`${state.habits.length}<span class="unit"> / 6</span>`;
}
function updateStats(){renderMissions();renderHabits()}
function dateLabels(){const d=new Date();$("#todayLabel").textContent=d.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();$("#dateChip").textContent=d.toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric"}).toUpperCase();const start=new Date(2027,0,1),end=new Date(2028,0,1),now=new Date();let pct=Math.max(0,Math.min(100,Math.floor((now-start)/(end-start)*100)));$("#yearProgress").textContent=pct+"%";$("#yearBar").style.width=pct+"%";$("#daysLeft").textContent=now<start?"365 days to shape":now>=end?"Year complete":`${Math.ceil((end-now)/86400000)} days left to grow`;}
$("#resetMissions").addEventListener("click",()=>{state.missions=[];save("my27-state",state);updateStats();toast("Misi hari ini direset.")});
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function fillJournal(){const j=journal[todayKey()]||{};$("#journalMood").value=j.mood||"";$("#journalWin").value=j.win||"";$("#journalLearn").value=j.learn||"";$("#journalTomorrow").value=j.tomorrow||""}
$("#saveJournal").addEventListener("click",()=>{journal[todayKey()]={mood:$("#journalMood").value,win:$("#journalWin").value,learn:$("#journalLearn").value,tomorrow:$("#journalTomorrow").value};save("my27-journal",journal);$("#journalStatus").textContent="Refleksi tersimpan di perangkat ini.";toast("Refleksi tersimpan ✦")});
const modal=$("#settingsModal");$("#settingsBtn").addEventListener("click",()=>modal.classList.add("open"));$("#closeSettings").addEventListener("click",()=>modal.classList.remove("open"));modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open")});
let reminderTimer=null;
$("#enableReminder").addEventListener("click",async()=>{if(!("Notification"in window)){ $("#reminderStatus").textContent="Browser ini tidak mendukung notifikasi.";return;}const permission=await Notification.requestPermission();if(permission!=="granted"){$("#reminderStatus").textContent="Izin notifikasi belum diberikan.";return;}const time=$("#reminderTime").value||"19:00";localStorage.setItem("my27-reminder",time);if(reminderTimer)clearInterval(reminderTimer);reminderTimer=setInterval(()=>{const now=new Date();const key=now.toISOString().slice(0,10)+"-"+time;if(now.getHours()+":"+String(now.getMinutes()).padStart(2,"0")===time&&localStorage.getItem("my27-last-notice")!==key){new Notification("MY2027 · Check in with yourself",{body:"Satu langkah kecil hari ini. Sudah lu lakukan sesuatu untuk masa depan dan diri lu?"});localStorage.setItem("my27-last-notice",key)}},15000);$("#reminderStatus").textContent=`Pengingat ${time} aktif selama halaman ini terbuka.`;toast("Pengingat browser diaktifkan")});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));a.classList.add("active")}));
dateLabels();updateStats();fillJournal();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
