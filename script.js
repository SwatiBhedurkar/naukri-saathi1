const $ = (id) => document.getElementById(id);
let allJobs = [];
let recognition = null;
let saved = JSON.parse(localStorage.getItem("naukriSaathiSaved") || "[]");
const langLabels = {"en-IN":"English","hi-IN":"Hindi","mr-IN":"Marathi"};
async function loadJobs(){
  try{const r=await fetch("jobs.json"); if(!r.ok) throw new Error("Could not load jobs.json"); allJobs=await r.json();}
  catch(e){$("searchMessage").textContent="Could not load demo jobs. Start the app using start.bat or a local web server (not by double-clicking index.html).";}
  renderSaved();
}
function toast(message){$("toastText").textContent=message; bootstrap.Toast.getOrCreateInstance($("appToast")).show();}
function setStatus(message){$("voiceStatus").textContent=message;}
function startListening(){
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){toast("Voice recognition is not supported in this browser. Try the latest Chrome or Edge, or type your request.");setStatus("Voice recognition unavailable");return;}
  recognition=new SpeechRecognition();
  recognition.lang=$("language").value; recognition.interimResults=false; recognition.maxAlternatives=1;
  recognition.onstart=()=>setStatus("Listening… speak your job requirement");
  recognition.onresult=(event)=>{$("queryText").value=event.results[0][0].transcript;setStatus("I heard you. Review the text and find jobs.");$("searchMessage").textContent="Recognized in "+langLabels[recognition.lang]+". You can edit the text before searching.";runSearch();};
  recognition.onerror=(event)=>{setStatus("Voice input needs attention");toast("Voice input error: "+event.error+". Check microphone permission or type your request.");};
  recognition.onend=()=>{if($("voiceStatus").textContent==="Listening… speak your job requirement")setStatus("Ready when you are");};
  try{recognition.start();}catch(e){toast("Microphone is already active. Please try again.");}
}
function tokenize(text){return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s.-]/gu," ").split(/\s+/).filter(Boolean);}
function extractLocation(q){const s=q.toLowerCase();const locations=["pune","mumbai","nagpur","bengaluru","bangalore","remote","hyderabad","delhi"];return locations.find(x=>s.includes(x))||"";}
function extractRole(q){const s=q.toLowerCase();const roles=[["java",["java","backend"]],["testing",["testing","tester","qa"]],["web",["web developer","frontend","html","css"]],["sql",["sql","database"]],["support",["support","helpdesk"]],["python",["python"]],["data",["data operations","data entry"]]];return roles.find(([k,terms])=>terms.some(t=>s.includes(t)))?.[0]||"";}
function scoreJob(job,q){
 const s=q.toLowerCase();let score=0;const reasons=[];
 const loc=extractLocation(q);if(loc){if(job.location.toLowerCase().includes(loc)||(loc==="bangalore"&&job.location==="Bengaluru")){score+=3;reasons.push("location");}else if(job.location==="Remote"){score+=1;}}
 const role=extractRole(q);if(role){const blob=(job.role+" "+job.skills.join(" ")+" "+job.description).toLowerCase();if((role==="java"&&blob.includes("java"))||(role==="testing"&&/test|qa|quality/.test(blob))||(role==="web"&&/web|html|css|frontend/.test(blob))||(role==="sql"&&blob.includes("sql"))||(role==="support"&&/support|helpdesk/.test(blob))||(role==="python"&&blob.includes("python"))||(role==="data"&&/data|excel/.test(blob))){score+=4;reasons.push("role/skills");}}
 const tokens=tokenize(s);const skillMatches=job.skills.filter(skill=>tokens.some(t=>skill.toLowerCase().includes(t)||t.includes(skill.toLowerCase())));score+=Math.min(skillMatches.length,3);if(skillMatches.length)reasons.push("skills");
 if(/fresher|fresh graduate|0.?1 year|new graduate/.test(s)){if(job.experience.toLowerCase().includes("fresher")||job.experience.includes("0–1")){score+=2;reasons.push("fresher-friendly");}}
 if(/b\.?tech|btech|computer engineering|computer science|graduate/.test(s)){if(job.qualification.some(x=>/B.Tech|B.E.|Computer|Graduate/.test(x))){score+=1;reasons.push("qualification");}}
 return {score,reasons};
}
function runSearch(){
 const q=$("queryText").value.trim();if(!q){$("searchMessage").textContent="Please speak or enter your qualification, preferred role and location.";return;}
 const ranked=allJobs.map(job=>({...job,...scoreJob(job,q)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8);
 renderResults(ranked,q);
 $("searchMessage").textContent=ranked.length?`Found ${ranked.length} relevant sample opportunities. These are demo listings, not verified live vacancies.`:"No close match found in the sample dataset. Try a broader role or location.";
 if(ranked.length) speak(`${ranked.length} matching sample opportunities found. The top result is ${ranked[0].role} at ${ranked[0].company}, in ${ranked[0].location}.`);
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderResults(items,q){
 $("resultCount").textContent=items.length?`${items.length} matching demo listings for: “${q}”`:"No matching demo listings";
 if(!items.length){$("jobResults").innerHTML='<div class="col-12"><div class="empty-state">🔎<h5 class="mt-2">No close match in the demo dataset</h5><p class="text-secondary mb-0">Try another role or a nearby location.</p></div></div>';return;}
 $("jobResults").innerHTML=items.map(j=>`<div class="col-lg-6"><article class="job-card"><div class="d-flex gap-3 align-items-start"><div class="company-mark">${escapeHtml(j.company.slice(0,1))}</div><div class="flex-grow-1"><div class="d-flex justify-content-between gap-2"><div><h3 class="h6 fw-bold mb-1">${escapeHtml(j.role)}</h3><div class="job-meta">${escapeHtml(j.company)}</div></div><span class="match">Match ${Math.min(98,Math.round(55+j.score*5))}%</span></div></div></div><div class="job-meta mt-3">📍 ${escapeHtml(j.location)} &nbsp; · &nbsp; ${escapeHtml(j.experience)}</div><p class="small mt-3 mb-2">${escapeHtml(j.description)}</p><div>${j.skills.map(s=>`<span class="skill">${escapeHtml(s)}</span>`).join("")}</div><div class="d-flex justify-content-between align-items-center mt-3 gap-2"><span class="small fw-semibold">${escapeHtml(j.salary)}</span><div class="d-flex gap-2"><button class="btn btn-sm btn-outline-primary" onclick="explainJob('${j.id}')">🔊 Explain</button><button class="btn btn-sm btn-primary" onclick="saveJob('${j.id}')">Save</button></div></div><div class="small text-success mt-2">Why matched: ${escapeHtml(j.reasons.join(", ")||"entry-level profile")}</div><div class="small text-muted mt-1">Illustrative demo listing · Verify employers and vacancies independently.</div></article></div>`).join("");
}
function speak(text){if(!("speechSynthesis" in window)){toast("Speech output is not supported in this browser.");return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=$("language").value;window.speechSynthesis.speak(u);}
function explainJob(id){const j=allJobs.find(x=>x.id===id);if(!j)return;const text=`${j.role} at ${j.company}. Location ${j.location}. Experience ${j.experience}. Required skills: ${j.skills.join(", ")}. ${j.description} This is an illustrative sample listing.`;speak(text);toast("Speaking job details.");}
function saveJob(id){const j=allJobs.find(x=>x.id===id);if(!j)return;if(saved.some(x=>x.id===id)){toast("This job is already saved.");return;}saved.push(j);localStorage.setItem("naukriSaathiSaved",JSON.stringify(saved));renderSaved();toast("Job saved on this device.");}
function removeSaved(id){saved=saved.filter(x=>x.id!==id);localStorage.setItem("naukriSaathiSaved",JSON.stringify(saved));renderSaved();}
function renderSaved(){$("savedCount").textContent=saved.length;$("savedJobs").innerHTML=saved.length?saved.map(j=>`<div class="saved-item"><div><strong class="d-block text-dark">${escapeHtml(j.role)}</strong><span>${escapeHtml(j.company)} · ${escapeHtml(j.location)}</span></div><button class="btn btn-sm btn-outline-secondary" onclick="removeSaved('${j.id}')">Remove</button></div>`).join(""):"No saved jobs yet.";}
$("startVoice").addEventListener("click",startListening);
$("tryExample").addEventListener("click",()=>{$("queryText").value="I completed B.Tech Computer Engineering in 2025. Find fresher Java Developer jobs in Pune with Core Java and SQL.";runSearch();});
$("searchButton").addEventListener("click",runSearch);
$("clearSearch").addEventListener("click",()=>{$("queryText").value="";$("searchMessage").textContent="";$("resultCount").textContent="Try a voice search to see matching demo jobs.";$("jobResults").innerHTML='<div class="col-12"><div class="empty-state">🎯<h5 class="mt-2">Your next step starts here</h5><p class="text-secondary mb-0">Speak your qualification, preferred role and location to discover matching opportunities.</p></div></div>';});
document.querySelectorAll(".quick").forEach(b=>b.addEventListener("click",()=>{$("queryText").value=b.dataset.query;runSearch();}));
$("language").addEventListener("change",()=>{setStatus("Language set to "+langLabels[$("language").value]);});
loadJobs();