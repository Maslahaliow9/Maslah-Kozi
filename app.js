const SUPABASE_URL="https://asvynnmsullvthvykoas.supabase.co",SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzdnlubm1zdWxsdnRodnlrb2FzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NzE0MTIsImV4cCI6MjExMzQ0NzQxMn0.o949ikvhks2MKuBlkK9X4-vkGJ1-X0ZnAyPBABN_y8E";
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY),$=i=>document.getElementById(i);
const S=[["ENG","English"],["KIS","Kiswahili"],["MAT","Mathematics"],["BIO","Biology"],["CHE","Chemistry"],["PHY","Physics"],["HIS","History"],["GEO","Geography"],["CRE","CRE / IRE / HRE"],["BUS","Business Studies"],["AGR","Agriculture"],["CMP","Computer Studies"]];
const GR=["A","A-","B+","B","B-","C+","C","C-","D+","D","D-","E"],PT=g=>12-GR.indexOf(g);
const BANDS=[[81,"A"],[74,"A-"],[67,"B+"],[60,"B"],[53,"B-"],[46,"C+"],[39,"C"],[32,"C-"],[25,"D+"],[18,"D"],[11,"D-"],[7,"E"]];
const LV={Degree:"C+",Diploma:"C-",Certificate:"D",Artisan:"E"},LC={Degree:"D",Diploma:"Dp",Certificate:"C",Artisan:"A"};
let DATA=null,R=null,USER=null,CRED=0,HIST=[],AUM="login",SBOK=false;
const norm=p=>{p=(p||"").replace(/\D/g,"");if(p[0]=="0")p="254"+p.slice(1);else if(p.length==9)p="254"+p;return p};
const say=(id,t,c)=>{$(id).innerHTML=`<span class="${c||""}">${t}</span>`};
$("subs").innerHTML=S.map(([k,n])=>`<div><label>${n}</label><select id="s_${k}"><option value="">—</option>${GR.map(g=>`<option>${g}</option>`).join("")}</select></div>`).join("");
const cnt=n=>{const e=$("cnt");if(e)e.textContent=n};
fetch("courses.json").then(r=>r.json()).then(d=>{if(!SBOK){DATA=d;cnt(d.c.length)}});
sb.from("kozi_courses").select("*").limit(3000).then(({data})=>{if(data&&data.length){SBOK=true;DATA={c:data.map(r=>[r.name,r.level,r.slots,r.cut_hi!=null?[Math.min(r.cut_lo??r.cut_hi,r.cut_hi),Math.max(r.cut_lo??r.cut_hi,r.cut_hi)]:null,r.institutions])};cnt(DATA.c.length)}}).catch(()=>{});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
let dp;addEventListener("beforeinstallprompt",e=>{e.preventDefault();dp=e;$("inst").style.display="inline-block"});
function install(){dp&&dp.prompt()}
const mean=t=>{for(const[b,g]of BANDS)if(t>=b)return g;return"E"},ge=(a,b)=>GR.indexOf(a)<=GR.indexOf(b);
/* ---------- results ---------- */
function build(gl,name){const g={};for(const k in gl)g[k]=PT(gl[k]);const pts=Object.values(g).sort((a,b)=>b-a);
if(pts.length<7){alert("Enter at least 7 subjects.");return null}if(!(g.ENG&&g.KIS&&g.MAT)){alert("English, Kiswahili and Mathematics are compulsory.");return null}
if(!DATA){alert("Still loading courses, try again in a second.");return null}
const t=pts.slice(0,7).reduce((a,b)=>a+b,0),mg=mean(t);
const out=DATA.c.map(([n,l,slots,cut,uni])=>{if(!ge(mg,LV[l]))return null;let cp=null,st="";
if(slots){let r=0;for(const sl of slots){const b=Math.max(0,...sl.split("|").map(k=>g[k]||0));if(!b)return null;r+=b}
cp=Math.sqrt(r/48*t/84)*48;const lo=cut[0],hi=cut[1];st=cp>=hi?"Likely":cp>=lo?"Possible":cp>=lo-3?"Reach":"Below";if(st=="Below")return null}
return{n,l,cp,cut,uni,st}}).filter(Boolean);
return{name,gl,t,mg,out,hid:null,unlocked:false}}
async function calc(){const gl={};S.forEach(([k])=>{const v=$("s_"+k).value;if(v)gl[k]=v});const r=build(gl,$("nm").value.trim()||"Student");if(!r)return;R=r;
if(USER){const{data}=await sb.from("kozi_history").insert({name:R.name,grades:gl,total:R.t,mean:R.mg}).select().single();if(data){R.hid=data.id;loadHist()}}
else say("pm","Log in to save this result and unlock the full guide.","m");show()}
const rk={Likely:0,Possible:1,Reach:2,"":3},sh=u=>u.split(" ").slice(0,3).join(" ");
function plan(){const d=R.out.filter(c=>c.l=="Degree"),L=d.filter(c=>c.st=="Likely"),P=d.filter(c=>c.st=="Possible"),X=d.filter(c=>c.st=="Reach");
const nm=a=>a.slice(0,5).map(c=>`${c.n} (${sh(c.uni)})`).join("; ")||"none yet";
const lvn=l=>[...new Set(R.out.filter(c=>c.l==l).map(c=>c.n))].slice(0,6).join(", ");
const top=L.concat(P);
return[["Plan A – go for your strongest options",top.length?`Put these first: ${nm(top)}. Choose them in order of preference, with your dream course first.`:"Your estimated points are below the past degree cut-offs we track, so start with Plan C and keep Plan B open."],
["Plan B – if Plan A fails",`If you miss your first choices, KUCCPS lets unplaced applicants apply in a revision window for courses that still have vacancies and lower cut-offs. Consider: ${nm(X)}. Also try the same course at newer or smaller universities, which often have lower cut-offs.`],
["Plan C – if Plan B fails",R.out.some(c=>c.l=="Diploma")?`Take a diploma and upgrade later to a degree. Options: ${lvn("Diploma")}. Apply through KUCCPS to colleges, KMTC and TVETs.`:"Take a certificate course and build up from there."],
["Plan D – if Plan C fails",`Start a certificate or artisan course (${lvn("Certificate")||lvn("Artisan")}), earn skills and income, then upgrade. You can also consider self-sponsored places if you meet the minimum entry grade, or retake KCSE to improve your points.`],
["Timeline","Now: shortlist 6 to 10 courses and keep your index number safe. Results day: log in to the KUCCPS student portal and select courses in order of preference. After placement: accept your place and apply for HELB. If unhappy: use the revision window."]]}
function show(){const lv=["Degree","Diploma","Certificate","Artisan"].filter(l=>ge(R.mg,LV[l])),U=R.unlocked;
let h=`<div class="box"><h2 style="font-size:1.6rem">${R.name}'s results</h2><div class="big"><div class="stat"><b>${R.mg}</b>Mean grade</div><div class="stat"><b>${R.t}/84</b>Best 7 subjects</div></div><p>You qualify for: ${lv.map(l=>`<span class="pill ${LC[l]}">${l}</span>`).join("")}</p></div>`;
for(const l of lv){const cs=R.out.filter(c=>c.l==l).sort((x,y)=>(rk[x.st]-rk[y.st])||((y.cut?y.cut[1]:0)-(x.cut?x.cut[1]:0))).slice(0,100);if(!cs.length)continue;
h+=`<div class="box"><h3>${l} courses</h3>`+(U?`<table><tr><th>Course</th>${l=="Degree"?"<th>Your cluster</th><th>Cut-off 2024–25</th>":""}<th>Institution</th></tr>`+cs.map(c=>`<tr><td><b>${c.n}</b>${c.st?`<br><span class="${{Likely:"like",Possible:"poss",Reach:"reach"}[c.st]}">${c.st}</span>`:""}</td>${l=="Degree"?`<td>${c.cp.toFixed(1)}</td><td>${c.cut[0]==c.cut[1]?c.cut[0]:c.cut[0]+"–"+c.cut[1]}</td>`:""}<td class="m">${c.uni}</td></tr>`).join("")+"</table>":
`<ul>${[...new Set(cs.map(c=>c.n))].map(n=>`<li>${n}</li>`).join("")}</ul><p class="m">🔒 Unlock to see cluster points, cut-offs and institutions.</p>`)+"</div>"}
if(U)h+=`<div class="box"><h3>🧭 Your full career plan</h3>${plan().map(([a,b])=>`<div class="plan"><b>${a}</b><p>${b}</p></div>`).join("")}</div><div class="box"><button onclick="pdfReport()">⬇ Report (PDF)</button><button class="y" onclick="pdfSlip()">⬇ Result slip (PDF)</button></div>`;
else h+=`<div class="box"><b>Want the full guide?</b> Log in and use one code to unlock this report.<br><button class="y" onclick="location.hash='#pay';$('pay').scrollIntoView()">Unlock this report</button></div>`;
$("res").innerHTML=h;$("res").classList.remove("hide");$("pay").classList.toggle("hide",U);$("res").scrollIntoView({behavior:"smooth"})}
/* ---------- PDFs ---------- */
function hdr(d,t,sub){d.setFillColor(10,31,92);d.rect(0,0,210,36,"F");d.setTextColor(245,183,0);d.setFontSize(22);d.text("Maslah Kozi",14,18);d.setTextColor(255);d.setFontSize(11);d.text(t,14,27);d.setFontSize(9);d.text(sub,196,27,{align:"right"})}
function pdfReport(){const{jsPDF}=window.jspdf,d=new jsPDF();hdr(d,"KCSE Career Guidance Report",new Date().toLocaleDateString("en-KE"));
d.setTextColor(20);d.setFontSize(16);d.text(R.name,14,50);d.setFontSize(11);d.text(`Mean grade: ${R.mg}    Points (best 7): ${R.t}/84`,14,58);
let y=70;const sec=t=>{if(y>262){d.addPage();y=20}d.setFillColor(245,183,0);d.rect(14,y-5,182,8,"F");d.setTextColor(10,31,92);d.setFontSize(11);d.text(t,16,y+1);y+=11;d.setTextColor(30)};
const para=(t,s=9)=>{d.setFontSize(s);const ls=d.splitTextToSize(t,176);if(y+ls.length*4.5>280){d.addPage();y=20}d.text(ls,16,y);y+=ls.length*4.5+2};
sec("Your career plan");plan().forEach(([a,b])=>{d.setFont(undefined,"bold");para(a,10);d.setFont(undefined,"normal");para(b)});
for(const l of["Degree","Diploma","Certificate","Artisan"]){const cs=R.out.filter(c=>c.l==l).sort((x,y)=>(rk[x.st]-rk[y.st])||((y.cut?y.cut[1]:0)-(x.cut?x.cut[1]:0))).slice(0,60);if(!cs.length)continue;sec(`${l} options`);
cs.forEach(c=>{if(y>270){d.addPage();y=20}d.setFontSize(9);d.setFont(undefined,"bold");d.text(c.n+(c.st?`  [${c.st}]`:""),16,y);d.setFont(undefined,"normal");
if(c.cp)d.text(`cluster ${c.cp.toFixed(1)} | cut-off ${c.cut[0]==c.cut[1]?c.cut[0]:c.cut[0]+"-"+c.cut[1]}`,196,y,{align:"right"});y+=4.5;d.setFontSize(8);d.setTextColor(90);d.text(d.splitTextToSize(c.uni,176),16,y);y+=4.5;d.setTextColor(30)})}
d.setFontSize(8);d.setTextColor(120);d.text("Generated by Maslah Kozi. Cluster points are estimates from the published KUCCPS formula and 2024-25 cut-offs.",14,290);d.save(`Maslah-Kozi-Report-${R.name}.pdf`)}
function pdfSlip(){const{jsPDF}=window.jspdf,d=new jsPDF();d.setDrawColor(10,31,92);d.setLineWidth(1.5);d.rect(8,8,194,281);hdr(d,"Result Slip",new Date().toLocaleDateString("en-KE"));
d.setTextColor(20);d.setFontSize(15);d.text(R.name,16,52);let y=66;d.setFillColor(10,31,92);d.rect(16,y-6,178,9,"F");d.setTextColor(255);d.setFontSize(10);d.text("SUBJECT",20,y);d.text("GRADE",120,y);d.text("POINTS",165,y);y+=10;d.setTextColor(20);
S.forEach(([k,n])=>{const v=R.gl[k];if(!v)return;d.text(n,20,y);d.text(v,120,y);d.text(String(PT(v)),165,y);d.setDrawColor(200);d.line(16,y+2,194,y+2);y+=9});
y+=6;d.setFontSize(13);d.setFont(undefined,"bold");d.text(`MEAN GRADE: ${R.mg}      TOTAL (best 7): ${R.t}/84`,20,y);
d.setFontSize(9);d.setFont(undefined,"normal");d.setTextColor(192,57,43);d.text("Self-entered slip generated by Maslah Kozi. Not a KNEC-issued document.",16,282);d.save(`Maslah-Kozi-Slip-${R.name}.pdf`)}
/* ---------- auth ---------- */
function openAu(m){AUM=m||"login";auUI();$("au").classList.add("o")}function closeAu(){$("au").classList.remove("o")}
function auUI(){const m=AUM;$("aut").textContent={login:"Welcome back",signup:"Create your account",forgot:"Reset your password",reset:"Set a new password"}[m];
$("aem").classList.toggle("hide",m=="reset");$("apw").classList.toggle("hide",m=="forgot");$("apw").placeholder=m=="reset"?"New password (min 6 characters)":"Password (min 6 characters)";
$("ago").textContent={login:"Log in",signup:"Sign up",forgot:"Send reset link",reset:"Save new password"}[m];
$("alk").innerHTML=m=="login"?'<a onclick="AUM=\'signup\';auUI()">Create account</a> · <a onclick="AUM=\'forgot\';auUI()">Forgot password?</a>':'<a onclick="AUM=\'login\';auUI()">Back to login</a>';$("aum").textContent=""}
async function auGo(){const e=$("aem").value.trim(),p=$("apw").value,m=AUM;$("aum").className="m";$("aum").textContent="Please wait...";
if(m=="login"){const{error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)say("aum",error.message,"er");else{closeAu()}}
else if(m=="signup"){if(p.length<6)return say("aum","Password must be at least 6 characters.","er");const{data,error}=await sb.auth.signUp({email:e,password:p,options:{emailRedirectTo:location.origin}});
if(error)say("aum",error.message,"er");else if(data.session)closeAu();else say("aum","Check your email and tap the confirmation link, then log in.","ok")}
else if(m=="forgot"){const{error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin});say("aum",error?error.message:"Reset link sent. Check your email.",error?"er":"ok")}
else{if(p.length<6)return say("aum","Password must be at least 6 characters.","er");const{error}=await sb.auth.updateUser({password:p});if(error)say("aum",error.message,"er");else{say("aum","Password updated.","ok");setTimeout(closeAu,1200)}}}
function navAuth(){$("lb").textContent=USER?"Log out":"Login";$("lb").onclick=USER?async()=>{await sb.auth.signOut()}:()=>openAu();$("who").textContent=USER?USER.email:""}
sb.auth.onAuthStateChange((ev,s)=>{USER=s?s.user:null;navAuth();setTimeout(loadHist,0);if(ev=="PASSWORD_RECOVERY")openAu("reset");if(ev=="SIGNED_OUT"){R=null;$("res").classList.add("hide");$("pay").classList.remove("hide")}});
/* ---------- history, payments ---------- */
async function loadHist(){if(!USER){HIST=[];CRED=0;$("hist").classList.add("hide");updPay();return}
const{data}=await sb.from("kozi_history").select("*").order("created_at",{ascending:false}).limit(30);HIST=data||[];const c=await sb.rpc("kozi_credits");CRED=c.data||0;
$("hist").classList.toggle("hide",!HIST.length);$("hist").innerHTML=`<h3>📚 My history</h3>`+HIST.map(r=>`<div class="hrow"><div><b>${r.name||"Student"}</b> · ${r.mean} (${r.total}/84)<br><small class="m">${new Date(r.created_at).toLocaleDateString("en-KE")} ${r.premium?"· 🔓 Full guide":"· 🔒 Free"}</small></div><button onclick="openHist(${r.id})">Open</button></div>`).join("");updPay()}
function openHist(id){const r=HIST.find(x=>x.id==id);if(!r)return;S.forEach(([k])=>$("s_"+k).value=r.grades[k]||"");$("nm").value=r.name||"";const b=build(r.grades,r.name||"Student");if(!b)return;R=b;R.hid=id;R.unlocked=r.premium;show()}
function updPay(){$("pst").innerHTML=USER?`Logged in as <b>${USER.email}</b>. Paid codes ready to use: <b>${CRED}</b>.`:'Please <a href="#" onclick="openAu();return false"><b>log in</b></a> before paying, so your payment and history are saved to your account.'}
async function submitPay(){if(!USER)return openAu();const phone=norm($("ph").value),code=$("cd").value.trim().toUpperCase();
if(phone.length<12||code.length<8)return say("pm","Enter a valid phone and M-Pesa code.","er");
const{error}=await sb.from("kozi_payments").insert({phone,mpesa_code:code});say("pm",error?(error.code=="23505"?"That code was already used.":"Could not submit. Try again."):"Received! Once confirmed, tap “Unlock this report”.",error?"er":"ok")}
async function check(){if(!USER)return openAu();if(!R||!R.hid)return say("pm","First enter your grades and tap “See my results” while logged in.","er");
const{data}=await sb.rpc("kozi_unlock",{hid:R.hid});if(data){R.unlocked=true;loadHist();show()}else say("pm","No approved payment yet. Each M-Pesa code unlocks one report. Try again shortly.","er")}
sb.auth.getSession().then(({data})=>{USER=data.session?data.session.user:null;navAuth();loadHist()});
