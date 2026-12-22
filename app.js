
const SUPABASE_URL="https://asvynnmsullvthvykoas.supabase.co",SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzdnlubm1zdWxsdnRodnlrb2FzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NzE0MTIsImV4cCI6MjExMzQ0NzQxMn0.o949ikvhks2MKuBlkK9X4-vkGJ1-X0ZnAyPBABN_y8E";
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY),$=i=>document.getElementById(i);
const S=[["ENG","English"],["KIS","Kiswahili"],["MAT","Mathematics"],["BIO","Biology"],["CHE","Chemistry"],["PHY","Physics"],["HIS","History"],["GEO","Geography"],["CRE","CRE / IRE / HRE"],["BUS","Business Studies"],["AGR","Agriculture"],["CMP","Computer Studies"]];
const GR=["A","A-","B+","B","B-","C+","C","C-","D+","D","D-","E"],PT=g=>12-GR.indexOf(g);
const BANDS=[[81,"A"],[74,"A-"],[67,"B+"],[60,"B"],[53,"B-"],[46,"C+"],[39,"C"],[32,"C-"],[25,"D+"],[18,"D"],[11,"D-"],[7,"E"]];
const LV={Degree:"C+",Diploma:"C-",Certificate:"D",Artisan:"E"},LC={Degree:"D",Diploma:"Dp",Certificate:"C",Artisan:"A"};
let prem=localStorage.getItem("kz_ok")=="1",DATA=null,R=null;
const norm=p=>{p=(p||"").replace(/\D/g,"");if(p[0]=="0")p="254"+p.slice(1);else if(p.length==9)p="254"+p;return p};
$("subs").innerHTML=S.map(([k,n])=>`<div><label>${n}</label><select id="s_${k}"><option value="">—</option>${GR.map(g=>`<option>${g}</option>`).join("")}</select></div>`).join("");
fetch("courses.json").then(r=>r.json()).then(d=>{DATA=d;const e=document.getElementById("cnt");if(e)e.textContent=d.c.length});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
let dp;addEventListener("beforeinstallprompt",e=>{e.preventDefault();dp=e;$("inst").style.display="inline-block"});
function install(){dp&&dp.prompt()}
function mean(t){for(const[b,g]of BANDS)if(t>=b)return g;return"E"}
function ge(a,b){return GR.indexOf(a)<=GR.indexOf(b)}
function calc(){const g={};S.forEach(([k])=>{const v=$("s_"+k).value;if(v)g[k]=PT(v)});
const pts=Object.values(g).sort((a,b)=>b-a);if(pts.length<7){alert("Enter at least 7 subjects.");return}
if(!(g.ENG&&g.KIS&&g.MAT)){alert("English, Kiswahili and Mathematics are compulsory.");return}
const t=pts.slice(0,7).reduce((a,b)=>a+b,0),mg=mean(t);
const out=DATA.c.map(([n,l,slots,cut,uni])=>{if(!ge(mg,LV[l]))return null;let cp=null,st="";
if(slots){let r=0;for(const sl of slots){const b=Math.max(0,...sl.split("|").map(k=>g[k]||0));if(!b)return null;r+=b}
cp=Math.sqrt(r/48*t/84)*48;st=cp>=cut[1]?"Likely":cp>=cut[0]?"Possible":cp>=cut[0]-3?"Reach":"Below";if(st=="Below")return null}
return{n,l,cp,cut,uni,st}}).filter(Boolean);
R={name:$("nm").value.trim()||"Student",g,t,mg,out};show()}
function show(){const lv=["Degree","Diploma","Certificate","Artisan"].filter(l=>ge(R.mg,LV[l]));
let h=`<div class="box"><h2>2. Your results</h2><div class="big"><div class="stat"><b>${R.mg}</b>Mean grade</div><div class="stat"><b>${R.t}/84</b>Best 7 subjects</div></div>
<p>You qualify for: ${lv.map(l=>`<span class="pill ${LC[l]}">${l}</span>`).join("")}</p></div>`;
for(const l of lv){const cs=R.out.filter(c=>c.l==l);if(!cs.length)continue;
h+=`<div class="box"><h3>${l} courses (${cs.length})</h3>`+(prem?`<table><tr><th>Course</th>${l=="Degree"?"<th>Your cluster</th><th>Past band</th>":""}<th>Where</th></tr>`+cs.map(c=>`<tr><td><b>${c.n}</b>${c.st?`<br><span class="${{Likely:"like",Possible:"poss",Reach:"reach"}[c.st]}">${c.st}</span>`:""}</td>${l=="Degree"?`<td>${c.cp.toFixed(1)}</td><td>${c.cut[0]}–${c.cut[1]}</td>`:""}<td class="m">${c.uni}</td></tr>`).join("")+"</table>":
`<ul>${cs.map(c=>`<li>${c.n}</li>`).join("")}</ul><p class="m">🔒 Unlock to see cluster points, past cut-offs and institutions.</p>`)+"</div>"}
if(prem)h+=`<div class="box"><h3>📘 How KUCCPS placement works</h3><ol class="m"><li>Results out → KUCCPS opens the student portal (kuccps.net). Log in with your index number and year.</li><li>Your weighted cluster points come from your best 7 subjects. Use our estimate to plan which courses to choose.</li><li>Choose up to 6 degree programmes and up to 6 for TVET levels in order of preference.</li><li>KUCCPS places by merit (cluster points vs cut-off), your choices and institutional capacity.</li><li>Placement results come out later, then you revise or appeal if unhappy, and apply to HELB for loans.</li></ol>
</div>
<div class="box"><button onclick="pdfReport()">⬇ Report (PDF)</button><button class="y" onclick="pdfSlip()">⬇ Result slip (PDF)</button></div>`;
else h+=`<div class="box"><b>Want everything?</b> Scroll down to unlock for KES 100.</div>`;
$("res").innerHTML=h;$("res").classList.remove("hide");$("pay").classList.toggle("hide",prem);$("res").scrollIntoView({behavior:"smooth"})}
function hdr(d,t,sub){d.setFillColor(11,61,46);d.rect(0,0,210,36,"F");d.setTextColor(245,183,0);d.setFontSize(22);d.text("Maslah Kozi",14,18);d.setTextColor(255);d.setFontSize(11);d.text(t,14,27);d.setFontSize(9);d.text(sub,196,27,{align:"right"})}
function pdfReport(){const{jsPDF}=window.jspdf,d=new jsPDF();hdr(d,"KCSE Career Guidance Report",new Date().toLocaleDateString("en-KE"));
d.setTextColor(20);d.setFontSize(16);d.text(R.name,14,50);d.setFontSize(11);d.text(`Mean grade: ${R.mg}    Points (best 7): ${R.t}/84`,14,58);
let y=70;const sec=t=>{if(y>262){d.addPage();y=20}d.setFillColor(245,183,0);d.rect(14,y-5,182,8,"F");d.setTextColor(11,61,46);d.setFontSize(11);d.text(t,16,y+1);y+=11;d.setTextColor(30)};
for(const l of["Degree","Diploma","Certificate","Artisan"]){const cs=R.out.filter(c=>c.l==l);if(!cs.length)continue;sec(`${l} options (${cs.length})`);
cs.forEach(c=>{if(y>270){d.addPage();y=20}d.setFontSize(10);d.setFont(undefined,"bold");d.text(c.n+(c.st?`  [${c.st}]`:""),16,y);d.setFont(undefined,"normal");
if(c.cp)d.text(`Your cluster ${c.cp.toFixed(1)} | past band ${c.cut[0]}-${c.cut[1]}`,196,y,{align:"right"});y+=5;d.setFontSize(8);d.setTextColor(90);
d.text(d.splitTextToSize(c.uni,175),16,y);y+=5+4*Math.floor(c.uni.length/110);d.setTextColor(30)})}
sec("Next steps");d.setFontSize(9);["1. When KUCCPS opens, log in at kuccps.net with your index number.","2. Choose courses you like AND can reach; mix Likely and Possible options.","3. Apply to HELB for loans and bursaries after placement.","4. Choose a mix of Likely and Possible courses to protect your placement."].forEach(s=>{d.text(s,16,y);y+=6});
d.setFontSize(8);d.setTextColor(120);d.text("Estimates based on the published KUCCPS cluster formula and past cut-off bands. Generated by Maslah Kozi.",14,288);d.save(`Maslah-Kozi-Report-${R.name}.pdf`)}
function pdfSlip(){const{jsPDF}=window.jspdf,d=new jsPDF();d.setDrawColor(11,61,46);d.setLineWidth(1.5);d.rect(8,8,194,281);hdr(d,"Result Slip",new Date().toLocaleDateString("en-KE"));
d.setTextColor(20);d.setFontSize(15);d.text(R.name,16,52);let y=66;d.setFillColor(11,61,46);d.rect(16,y-6,178,9,"F");d.setTextColor(255);d.setFontSize(10);d.text("SUBJECT",20,y);d.text("GRADE",120,y);d.text("POINTS",165,y);y+=10;d.setTextColor(20);
S.forEach(([k,n])=>{const v=$("s_"+k).value;if(!v)return;d.text(n,20,y);d.text(v,120,y);d.text(String(PT(v)),165,y);d.setDrawColor(200);d.line(16,y+2,194,y+2);y+=9});
y+=6;d.setFontSize(13);d.setFont(undefined,"bold");d.text(`MEAN GRADE: ${R.mg}      TOTAL (best 7): ${R.t}/84`,20,y);
d.setFontSize(9);d.setFont(undefined,"normal");d.setTextColor(192,57,43);d.text("Self-entered slip generated by Maslah Kozi. Not a KNEC-issued document.",16,282);d.save(`Maslah-Kozi-Slip-${R.name}.pdf`)}
async function submitPay(){const phone=norm($("ph").value),code=$("cd").value.trim().toUpperCase();
if(phone.length<12||code.length<8){$("pm").innerHTML='<span class="er">Enter a valid phone and M-Pesa code.</span>';return}
const{error}=await sb.from("kozi_payments").insert({phone,mpesa_code:code});
$("pm").innerHTML=error?`<span class="er">${error.code=="23505"?"That code was already submitted.":"Could not submit. Try again."}</span>`:'<span class="ok">Received! After confirmation tap "I already paid".</span>'}
async function check(){const phone=norm($("ph").value);if(phone.length<12){$("pm").innerHTML='<span class="er">Enter your phone.</span>';return}
const{data}=await sb.rpc("kozi_is_premium",{p:phone});if(data){localStorage.setItem("kz_ok","1");prem=true;$("pm").innerHTML='<span class="ok">Unlocked 🎉</span>';R&&show()}else $("pm").innerHTML='<span class="er">Not approved yet. Try again shortly.</span>'}
