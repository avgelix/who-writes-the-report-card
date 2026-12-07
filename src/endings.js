/* ================= Endings: sandbox, the Board, your voice ================= */
/*__SBX__*/
let HOME=ans.state||"MA";
const allRows=[], uid=null;
const homeHooks=[];
const endHooks=[c=>{ HOME=c; homeHooks.forEach(f=>f(c)); }];
/* ------------ SANDBOX ------------ */
(function sandbox(){
const SJ=SBX.J, SD=SBX.D, SN=SJ.length;
const SUBJ_NAME={mathematics:"Math",reading:"Reading",science:"Science",writing:"Writing"};
const sname=c=>c==="NT"?"Nation":c==="DC"?"D.C.":(STATES.find(s=>s[0]===c)||[c,c])[1];
const subjSel=$("#sbx-subj"), gradeSel=$("#sbx-grade"), yearSel=$("#sbx-year"), homeSel=$("#sbx-home"), sortSel=$("#sbx-sort");
// selections NAEP reports for states that aren't embedded here; offered only when live data is on
// combinations NAEP has state results for that aren't embedded in the page; offered only when live data is on
const EXTRA={"reading|8":[1998,2002,2003,2005,2007,2009,2011,2013,2015,2017,2019,2022,2024],
  "mathematics|4":[1996],"mathematics|8":[1996],"science|4":[2000,2005],"science|8":[1996,2000,2005],
  "writing|4":[2002],"writing|8":[1998,2002,2007]};
const LIVE_ON=!!(window.RC&&window.RC.live);
const keys=Object.keys(SD).concat(LIVE_ON?Object.keys(EXTRA).filter(k=>!SD[k]):[]);
const yearsOf=k=>[...new Set([...(SD[k]?Object.keys(SD[k]).map(Number):[]),...(LIVE_ON&&EXTRA[k]||[])])];
[...new Set(keys.map(k=>k.split("|")[0]))].forEach(s=>{ const o=document.createElement("option"); o.value=s; o.textContent=SUBJ_NAME[s]||s; subjSel.appendChild(o); });
STATES.forEach(([c,n])=>{ const o=document.createElement("option"); o.value=c; o.textContent=n; homeSel.appendChild(o); });
subjSel.value="mathematics";
function fillGrades(){ const g=keys.filter(k=>k.startsWith(subjSel.value+"|")).map(k=>+k.split("|")[1]).sort((a,b)=>a-b);
  const prev=+gradeSel.value; gradeSel.innerHTML=""; g.forEach(x=>{ const o=document.createElement("option"); o.value=x; o.textContent=x===4?"Fourth":x===8?"Eighth":"Twelfth"; gradeSel.appendChild(o); });
  gradeSel.value=g.includes(prev)?prev:(g.includes(4)?4:g[0]); }
function fillYears(){ const ys=yearsOf(subjSel.value+"|"+gradeSel.value).sort((a,b)=>b-a);
  const prev=+yearSel.value; yearSel.innerHTML=""; ys.forEach(y=>{ const o=document.createElement("option"); o.value=y; o.textContent=y; yearSel.appendChild(o); });
  yearSel.value=ys.includes(prev)?prev:ys[0]; }
fillGrades(); fillYears(); gradeSel.value=4; fillYears(); yearSel.value=2024; homeSel.value=HOME;

// inverse of the standard normal CDF (Acklam), used only to place grains at even quantiles of each estimate's range
function ninv(p){ const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],
  b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],
  c=[-.00778489400243029,-.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],
  d=[.00778469570904146,.32246712907004,2.445134137143,3.75440866190742], pl=.02425;
  if(p<pl){ const q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if(p>1-pl){ const q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  const q=p-.5, r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
const NG=110, Z=d3.range(NG).map(i=>ninv((i+.5)/NG)), JIT=d3.range(NG).map(i=>((i*0.6180339887)%1));
function call(a,b,g){ if(!g) return null; let i=SJ.indexOf(a), k=SJ.indexOf(b), flip=false; if(i<0||k<0||i===k) return null; if(i>k){ [i,k]=[k,i]; flip=true; }
  const v=g[i*(2*SN-i-1)/2+(k-i-1)]; if(!v||v==="-") return null; return flip?(v==="H"?"L":v==="L"?"H":"E"):v; }

const fig=d3.select("#sbx-fig");
let hover=null;
// live NAEP data (GitHub version): rc-naep.js sets RC.live; the embedded data stays as the fallback
const LIVE={}; let curY=null;
function draw(){
  const key=subjSel.value+"|"+gradeSel.value, yr=+yearSel.value, home=homeSel.value, lk=`${key}|${yr}|${home}`;
  const live=window.RC&&window.RC.live;
  if(live&&!(lk in LIVE)){ LIVE[lk]=null; live.sandbox(subjSel.value,+gradeSel.value,yr,home).then(L=>{ LIVE[lk]=L; if(lk===`${subjSel.value}|${gradeSel.value}|${yearSel.value}|${homeSel.value}`) draw(); }).catch(()=>{ delete LIVE[lk]; }); }
  const Y=(LIVE[lk]&&Object.keys(LIVE[lk].m).length)?LIVE[lk]:(SD[key]&&SD[key][yr]);
  if(!Y){ fig.selectAll("*").remove(); fig.attr("viewBox","0 0 10 1"); $("#sbx-legend").innerHTML="";
    $("#sbx-read").textContent=""; $("#sbx-note").textContent=LIVE[lk]===null?"Loading these results from NAEP…":"NAEP didn't return results for this selection. Try another year."; return; }
  curY=Y;
  const ph=PH(), W=ph?380:1200, labW=ph?34:130, rh=ph?14:17, top=38, padR=ph?10:30;
  let rows=Object.keys(Y.m).filter(c=>c!=="NT");
  rows.sort(sortSel.value==="az"?(a,b)=>sname(a).localeCompare(sname(b)):(a,b)=>Y.m[b][0]-Y.m[a][0]);
  const H=top+rows.length*rh+30;
  fig.attr("viewBox",`0 0 ${W} ${H}`); fig.selectAll("*").remove();
  const lo=d3.min(rows,c=>Y.m[c][0]-2.6*Y.m[c][1]), hi=d3.max(rows,c=>Y.m[c][0]+2.6*Y.m[c][1]);
  const X=d3.scaleLinear().domain([Math.floor(lo/5)*5,Math.ceil(hi/5)*5]).range([labW+8,W-padR]);
  const ink=css("--ink"), ink3=css("--ink-3"), you=css("--you"), up=css("--school"), dn=css("--pair2"), sand=getComputedStyle($("#sandbox")).getPropertyValue("--sand").trim();
  const fs=ph?9:11;
  [ [top+rows.length*rh+6,"axisBottom"] ].forEach(([y,f])=>{
    fig.append("g").attr("class","axis").attr("transform",`translate(0,${y})`).call(d3[f](X).ticks(ph?5:10).tickSize(4)).selectAll("text").attr("font-size",fs); });
  // the nation, as a raked line in the sand
  if(Y.m.NT){ const nx=X(Y.m.NT[0]);
    fig.append("line").attr("x1",nx).attr("x2",nx).attr("y1",top-6).attr("y2",top+rows.length*rh).attr("stroke",ink3).attr("stroke-dasharray","3 4");
    fig.append("text").attr("x",nx+4).attr("y",top-12).attr("font-size",fs).attr("fill",ink3).attr("font-family","var(--f-mono)").text(`Nation ${Y.m.NT[0].toFixed(1)}`); }
  const g=Y.g||(Y.calls?"live":null);
  rows.forEach((c,r)=>{
    const [m,se]=Y.m[c], y=top+r*rh, isHome=c===home, cl=isHome?null:(Y.calls?(Y.calls[c]||null):call(c,home,g));
    const col=isHome?you:cl==="H"?up:cl==="L"?dn:sand;
    const row=fig.append("g").attr("class","sbx-row").attr("data-c",c).style("cursor","pointer");
    row.append("rect").attr("x",0).attr("y",y).attr("width",W).attr("height",rh).attr("fill",isHome?css("--hi"):"transparent").attr("opacity",isHome?.35:1);
    row.append("text").attr("x",labW).attr("y",y+rh*.75).attr("text-anchor","end").attr("font-size",fs).attr("font-family","var(--f-mono)")
      .attr("fill",isHome?you:ink).attr("font-weight",isHome?700:400).text(ph?c:sname(c));
    Z.forEach((z,i)=>{ row.append("circle").attr("cx",X(m+z*se)).attr("cy",y+2+JIT[i]*(rh-4)).attr("r",ph?1.2:1.8).attr("fill",col).attr("opacity",isHome?.95:.75); });
    // a little flag stuck in the middle of each pile
    row.append("line").attr("x1",X(m)).attr("x2",X(m)).attr("y1",y+1).attr("y2",y+rh-1).attr("stroke",isHome?you:ink).attr("stroke-width",1.4);
  });
  const tip=$("#sbx-tip"), tray=$(".sbx-tray");
  fig.selectAll(".sbx-row").on("mouseenter",function(){ read(this.dataset.c); })
    .on("mousemove",function(ev){ const c=this.dataset.c, [m,se]=Y.m[c], cl=c===home?null:(Y.calls?(Y.calls[c]||null):call(c,home,g));
      tip.innerHTML='<b></b><span class="v"></span><span class="r"></span>';
      tip.children[0].textContent=sname(c); tip.children[1].textContent=`${m.toFixed(1)}, give or take ${(1.96*se).toFixed(1)}`;
      tip.children[2].textContent=c===home?"The state you're comparing with":cl==="H"?`Measurably higher than ${sname(home)}`:cl==="L"?`Measurably lower than ${sname(home)}`:cl==="E"?`Can't tell apart from ${sname(home)}`:"";
      tip.hidden=false; const r=tray.getBoundingClientRect(); let x=ev.clientX-r.left-tray.clientLeft+16, y=ev.clientY-r.top-tray.clientTop+14;
      const w=tip.offsetWidth; if(x+w>r.width-40) x=ev.clientX-r.left-tray.clientLeft-w-16; tip.style.left=x+"px"; tip.style.top=y+"px"; })
    .on("mouseleave",()=>{ tip.hidden=true; })
    .on("click",function(){ read(this.dataset.c); });
  // legend and notes
  const hn=sname(home);
  $("#sbx-legend").innerHTML = g
    ? `<span><i style="background:${you}"></i>${hn}</span><span><i style="background:${up}"></i>Measurably higher than ${hn}</span><span><i style="background:${sand}"></i>Can't tell apart from ${hn}</span><span><i style="background:${dn}"></i>Measurably lower than ${hn}</span>`
    : `<span><i style="background:${you}"></i>${hn}</span><span><i style="background:${sand}"></i>Other states</span>`;
  const notes=[];
  if(!Y.m[home]) notes.push(`${hn} has no result for this subject, grade and year.`);
  const pending=window.RC&&window.RC.live&&LIVE[`${key}|${yr}|${home}`]===null;
  if(!g) notes.push(pending?"Loading NAEP's state-by-state comparisons. The piles will be colored in a few seconds."
    :window.RC&&window.RC.live?"NAEP didn't return state-by-state comparisons for this selection, so piles aren't colored. Where two piles overlap a lot, NAEP usually can't tell them apart."
    :"This copy of the page doesn't include NAEP's state-by-state comparisons for this year, so piles aren't colored. Where two piles overlap a lot, NAEP usually can't tell them apart.");
  if(Y.s==="R2") notes.push("In this year, students who needed accommodations, like extra time, weren't tested (Chapter 2), so results aren't directly comparable with later years.");
  if(subjSel.value==="science") notes.push(+yr<2009?"Science is on its own scale, 0 to 300. Before 2009 NAEP used an earlier science framework, so these results can't be compared with 2009 and later.":"Science is on its own scale, 0 to 300.");
  if(subjSel.value==="writing") notes.push("Writing is on its own scale, 0 to 300.");
  notes.push(`${rows.length} of 51 states and D.C. have a result. The width of each pile is that state's margin of error: the range where its true average most likely falls.`);
  $("#sbx-note").textContent=notes.join(" ");
  if(hover) read(hover,true); else $("#sbx-read").textContent="Point at a pile, or tap it, to read it.";
}
function read(c,quiet){
  hover=c; const Y=curY; if(!Y||!Y.m[c]){ hover=null; return; }
  const [m,se]=Y.m[c], home=homeSel.value, cl=c===home?null:(Y.calls?(Y.calls[c]||null):call(c,home,Y.g));
  const rel=c===home?"This is the state you're comparing with.":cl==="H"?`NAEP says it's measurably higher than ${sname(home)}.`:cl==="L"?`NAEP says it's measurably lower than ${sname(home)}.`:cl==="E"?`NAEP can't tell it apart from ${sname(home)}.`:"";
  $("#sbx-read").textContent=`${sname(c)}: ${m.toFixed(1)}, give or take ${(1.96*se).toFixed(1)} points. ${rel}`;
}
subjSel.addEventListener("change",()=>{ fillGrades(); fillYears(); hover=null; draw(); });
gradeSel.addEventListener("change",()=>{ fillYears(); hover=null; draw(); });
[yearSel,sortSel].forEach(s=>s.addEventListener("change",draw));
homeSel.addEventListener("change",()=>{ hover=null; draw(); });
homeHooks.push(c=>{ homeSel.value=c; hover=null; draw(); });
let wasPH=PH(); window.addEventListener("resize",()=>{ if(PH()!==wasPH){ wasPH=PH(); draw(); } });
draw();

/* ---- open query: search NAEP's questions, then show answers as jars of sand ---- */
const BY={student:"the student",school:"the school",NAEP:"NAEP, from school records"};
const tryBox=$("#sbx-try");
Object.entries(SBV.V).forEach(([code,v])=>{ const b=document.createElement("button"); b.type="button"; b.textContent=v.l; b.addEventListener("click",()=>{ $("#sbx-q").value=v.l; showVar(code); $("#sbx-hits").innerHTML=""; }); tryBox.appendChild(b); });
function search(q){
  const toks=q.toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>1);
  if(!toks.length) return [];
  const pool=[...Object.entries(SBV.V).map(([c,v])=>[c,v.l]),...SBV.C.filter(([c])=>!SBV.V[c])];
  return pool.map(([c,l])=>{ const s=(l+" "+c).toLowerCase(); const hit=toks.filter(t=>s.includes(t)).length; return [c,l,hit+(SBV.V[c]?0.5:0)]; })
    .filter(x=>x[2]>=1).sort((a,b)=>b[2]-a[2]).slice(0,8);
}
$("#sbx-q").addEventListener("input",()=>{ $("#sbx-qerr").textContent=""; });
$("#sbx-qform").addEventListener("submit",e=>{ e.preventDefault();
  const q=$("#sbx-q").value.trim(); const box=$("#sbx-hits"); box.innerHTML="";
  if(!q){ $("#sbx-qerr").textContent="Type a word or two first, like \"books\"."; return; }
  const hits=search(q);
  if(!hits.length){ $("#sbx-qerr").textContent="No NAEP question matched. Try a simpler word, or pick one of the suggestions."; return; }
  hits.forEach(([c,l])=>{ const b=document.createElement("button"); b.type="button"; b.className="sbx-hit"+(SBV.V[c]?" saved":"");
    b.innerHTML=`<span></span><span class="code"></span>`; b.firstChild.textContent=l.replace(/\s*\((student|school|teacher)-reported\)\s*$/i,""); b.lastChild.textContent=SBV.V[c]?"Results saved":c;
    b.addEventListener("click",()=>showVar(c,l)); box.appendChild(b); });
});
const jars=d3.select("#sbx-jars");
function qInfo(code){
  const box=$("#sbx-qinfo"); box.innerHTML="";
  const raw=((SBV.C.find(x=>x[0]===code)||[code,""])[1]||"").trim(), v=SBV.V[code];
  const m=raw.match(/\((student|school|teacher)-reported\)\s*$/i);
  const who=m?({student:"the student",school:"the school",teacher:"the teacher"})[m[1].toLowerCase()]:v?BY[v.by]:"NAEP, from school records";
  const text=raw.replace(/\s*\((student|school|teacher)-reported\)\s*$/i,"").replace(/\s*\(results from this sample cannot be generalized[^)]*\)/i,"");
  const isQ=/\?/.test(text);
  const row=(k,val)=>{ const d=document.createElement("div"); d.className="qi-row"; const a=document.createElement("span"); a.className="k"; a.textContent=k; const b=document.createElement("div"); b.className="qi-v";
    if(Array.isArray(val)){ const ul=document.createElement("ul"); val.forEach(s=>{ const li=document.createElement("li"); li.textContent=s; ul.appendChild(li); }); b.appendChild(ul); } else b.textContent=val;
    d.append(a,b); box.appendChild(d); };
  if(text) row(isQ?"The question":"What it records", isQ?`“${text}”`:text.charAt(0).toUpperCase()+text.slice(1));
  row("Answered by", who.charAt(0).toUpperCase()+who.slice(1));
  row("Answer options", v?v.c.map(c=>c[0]):showVar.loading===code?"Loading…":showVar.none[code]?"NAEP doesn't publish results for this question.":"Not saved in this page.");
}
showVar.tried={}; showVar.none={}; showVar.loading=null;
function showVar(code,label){
  const wrap=$("#sbx-jarwrap"); wrap.hidden=false; const v=SBV.V[code]; qInfo(code);
  const live=window.RC&&RC.live;
  if(!v&&live&&!showVar.tried[code]){ showVar.tried[code]=1; showVar.loading=code; qInfo(code); jars.selectAll("*").remove(); jars.attr("viewBox","0 0 10 1"); $("#sbx-jarhead").textContent=label||code; $("#sbx-jarnote").textContent="Loading this question's results from NAEP…";
    RC.live.variable(code).then(lv=>{ if(lv&&lv.c.length) SBV.V[code]=lv; else showVar.none[code]=1; })
      .catch(()=>{ delete showVar.tried[code]; showVar.err=code; })
      .then(()=>{ showVar.loading=null; showVar(code,label); }); return; }
  if(!v&&live){ jars.selectAll("*").remove(); jars.attr("viewBox","0 0 10 1"); $("#sbx-jarhead").textContent=label||code;
    if(showVar.err===code){ showVar.err=null; $("#sbx-jarnote").textContent="NAEP didn't answer just now. Pick the question again to retry."; }
    else $("#sbx-jarnote").textContent=`NAEP asked this (variable ${code}) but doesn't publish 2024 fourth-grade math results for it.`;
    return; }
  if(!v){ jars.selectAll("*").remove(); jars.attr("viewBox","0 0 10 1");
    $("#sbx-jarhead").textContent=label||code;
    $("#sbx-jarnote").textContent=`NAEP asked this (variable ${code}), but its results aren't saved in this page yet. The saved questions are the ones under the search box.`; return; }
  $("#sbx-jarhead").textContent=v.l;
  const ph=PH(), n=v.c.length, LAB=ph?64:140, W=ph?380:Math.max(420,n*150)+LAB, H=ph?300:320, b=46, t=24;
  jars.attr("viewBox",`0 0 ${W} ${H}`); jars.selectAll("*").remove();
  const Ylo=180, Yhi=270, Ys=d3.scaleLinear().domain([Ylo,Yhi]).range([H-b,t]);
  const ink=css("--ink"), ink3=css("--ink-3"), sand=getComputedStyle($("#sandbox")).getPropertyValue("--sand").trim(), wood=getComputedStyle($("#sandbox")).getPropertyValue("--wood").trim();
  jars.append("g").attr("class","axis").attr("transform",`translate(36,0)`).call(d3.axisLeft(Ys).tickValues([180,200,220,240,260]).tickSize(3)).selectAll("text").attr("font-size",ph?9:11);
  const vy=v.y||2024, nat=v.nat||((SD["mathematics|4"][vy]||SD["mathematics|4"][2024]).m.NT[0]);
  const slot=(W-LAB-50)/n, jw=Math.min(slot*.62,90);
  v.c.forEach(([lab,m,se],i)=>{
    const cx=50+slot*(i+.5), x0=cx-jw/2, yb=Ys(Ylo), ym=Ys(m);
    // jar
    jars.append("path").attr("d",`M${x0},${t-6} L${x0},${yb} L${x0+jw},${yb} L${x0+jw},${t-6}`).attr("fill","none").attr("stroke",wood).attr("stroke-width",2);
    // sand up to the average
    jars.append("rect").attr("x",x0+2).attr("y",ym).attr("width",jw-4).attr("height",yb-ym).attr("fill",sand).attr("opacity",.85);
    // fuzzy top: grains spread over the margin of error
    Z.forEach((z,k)=>{ jars.append("circle").attr("cx",x0+3+JIT[k]*(jw-6)).attr("cy",Ys(m+z*se)).attr("r",1.4).attr("fill",sand); });
    jars.append("text").attr("x",cx).attr("y",ym-10-1.96*se*(Ys(0)-Ys(1))).attr("text-anchor","middle").attr("font-size",ph?10:12).attr("font-family","var(--f-mono)").attr("fill",ink).text(m.toFixed(0));
    const words=lab.split(" "), lines=[]; let cur=""; words.forEach(w=>{ if((cur+" "+w).trim().length>(ph?10:16)){ lines.push(cur.trim()); cur=w; } else cur+=" "+w; }); lines.push(cur.trim());
    lines.slice(0,3).forEach((ln,j)=>jars.append("text").attr("x",cx).attr("y",yb+14+j*12).attr("text-anchor","middle").attr("font-size",ph?8.5:10.5).attr("fill",ink).text(ln));
  });
  // the all-students line stops past the last jar; its label sits at the line's end, clear of the jars
  const lx=W-LAB+4;
  jars.append("line").attr("x1",40).attr("x2",lx).attr("y1",Ys(nat)).attr("y2",Ys(nat)).attr("stroke",ink3).attr("stroke-dasharray","3 4");
  const nl=jars.append("text").attr("x",lx+6).attr("y",Ys(nat)).attr("font-size",ph?9:11).attr("fill",ink3).attr("font-family","var(--f-mono)");
  if(ph){ nl.append("tspan").attr("x",lx+6).attr("dy","-.2em").text("All students"); nl.append("tspan").attr("x",lx+6).attr("dy","1.2em").text(nat.toFixed(1)); }
  else nl.attr("dominant-baseline","middle").text(`All students ${nat.toFixed(1)}`);
  $("#sbx-jarnote").textContent=`National, fourth-grade math, 2024. Each jar is filled to the average score of students in that group; the loose grains on top show the margin of error. NAEP's scale has no true zero, so the jars start at 180. A gap between jars describes the groups, not why they differ (Chapter 5).`;
}
})();
/* ------------ YOU'RE ON THE BOARD: three settings, one class, one headline ------------ */
(function boardThree(){
const TODAY={acc:1,ask:["B013801","B034401","B018101"],cut:249,word:"Proficient",smp:2,fmt:"pct",who:0};
const SF=[0.5,0.75,1,1.5,2], SFL=["Half as many","A quarter fewer","Today's sample","Half again as many","Twice as many"];
// sampling: ranges shrink with the square root of the number tested; calibrated so today's sample gives NAEP's own count of state pairs told apart
const SK=STATES.map(s=>s[0]).filter(c=>MEANS[c]), PAIRS=[];
SK.forEach((a,i)=>SK.slice(i+1).forEach(b=>PAIRS.push([Math.abs(MEANS[a][0]-MEANS[b][0]),Math.hypot(MEANS[a][1],MEANS[b][1])])));
const REAL_DIFF=Object.keys(SIG).filter(k=>!k.startsWith("NT")&&k.slice(2)!=="NT"&&SIG[k]!=="E").length, NPAIRS=PAIRS.length;
const cntP=(z,f)=>PAIRS.filter(([d,s])=>d>z*s/Math.sqrt(f)).length;
let zlo=1,zhi=6; for(let k=0;k<50;k++){ const m=(zlo+zhi)/2; cntP(m,1)>REAL_DIFF?zlo=m:zhi=m; } const ZC=(zlo+zhi)/2;
const stN=()=>(STATES.find(x=>x[0]===HOME)||["",HOME])[1], moe=f=>1.96*(MEANS[HOME]||MEANS.IL)[1]/Math.sqrt(f);
const clone=o=>JSON.parse(JSON.stringify(o));
const C=Object.assign(clone(TODAY),(ans.board&&ans.board.v===4)?ans.board.c:{});
window.RC_BOARD=()=>C;
const ASK={books:["Books at home","more than 100 books, 247; ten or fewer, 221"],net:["Internet at home","with it, 240; without, 215"],absent:["Days absent","never absent, 246; more than 10 days, 212"]};
// ways to write the same share. National public, grade 4 math 2024: 39.4% at or above Proficient, standard error 0.38 (NAEP Data Service, retrieved 2026-12-06)
const NP_MOE=Math.round(1.96*0.378);
const FRAC=[[1,10],[1,5],[1,4],[1,3],[2,5],[1,2],[3,5],[2,3],[3,4],[4,5],[9,10]];
function fmts(p){ const pr=Math.round(p), out=[];
  out.push({k:"pct",lead:`${pr}%`,tail:" of "});
  if(C.cut===249) out.push({k:"moe",lead:`${pr}%, give or take ${NP_MOE},`,tail:" of "});
  out.push({k:"in100",lead:`${pr} in 100`,tail:" "});
  const [n,d]=FRAC.reduce((a,f)=>Math.abs(f[0]/f[1]*100-p)<Math.abs(a[0]/a[1]*100-p)?f:a);
  out.push({k:"frac",lead:`About ${n} in ${d}`,tail:" "});
  out.push({k:"half",lead:p<46?"Fewer than half":p>54?"More than half":"About half",tail:" of "});
  return out; }
function curFmt(p){ const f=fmts(p); let i=f.findIndex(x=>x.k===C.fmt); if(i<0){ i=0; } return f[i]; }
// the questionnaire: NAEP's own question list for 2024 grade 4 math; results saved for the ones in SBV.V
const QSHORT={B013801:"Books at home",B034401:"Internet at home",B018101:"Days absent",B034101:"Effort on the test",B034405:"A computer at home",B034406:"A tablet at home"};
// a question the reader writes in is stored as "U:" plus their words; NAEP has no results for it
const MINE=c=>typeof c==="string"&&c.startsWith("U:"), MINE_T=c=>c.slice(2);
const QLAB=c=>{ if(MINE(c)){ const t=MINE_T(c); return t.charAt(0).toUpperCase()+t.slice(1); } if(QSHORT[c]) return QSHORT[c]; if(SBV.V[c]) return SBV.V[c].l; const r=(SBV.C.find(x=>x[0]===c)||[c,c])[1].replace(/\s*\((student|school|teacher)-reported\)\s*$/i,"");
  const q=r.indexOf("? "); let s=(q>0&&r.length-q>6)?r.slice(q+2):r; s=s.replace(/\s*\([^)]*\)/g,"").replace(/[?.]\s*$/,"").replace(/[\u201c\u201d"]/g,"").trim(); s=s.charAt(0).toUpperCase()+s.slice(1); return s.length>80?s.slice(0,78)+"…":s; };
const QBY=c=>{ const r=(SBV.C.find(x=>x[0]===c)||["",""])[1]; return /school-reported/i.test(r)?"school":/teacher-reported/i.test(r)?"teacher":"student"; };
const STUDENT_Q=SBV.C.filter(([c,l])=>/student-reported/i.test(l));
const QSTOP=new Set("a an and are at be can did do does for from get got had has have how i if in is it its many much my no not of on or our so than that the their them there they this to was we were what when where which who why will with would you your".split(" "));
function qSearch(q){ const toks=q.toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>1&&!QSTOP.has(x)); if(!toks.length) return [];
  return STUDENT_Q.map(([c,l])=>{ const s=(QLAB(c)+" "+l).toLowerCase(); return [c,toks.filter(x=>s.includes(x)).length+(SBV.V[c]?.5:0)]; })
    .filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]); }
function spread(c){ const v=SBV.V[c]; if(!v) return null; const hi=v.c.reduce((a,x)=>x[1]>a[1]?x:a), lo=v.c.reduce((a,x)=>x[1]<a[1]?x:a);
  return `${hi[0].toLowerCase()}, ${Math.round(hi[1])}; ${lo[0].toLowerCase()}, ${Math.round(lo[1])}`; }
// who the headline says was tested. NAEP tests by grade: most fourth graders are 9 or 10
const WHO=[{w:"fourth graders",n:""},{w:"9-year-olds",n:"NAEP tests by grade, not age. Most fourth graders are 9 or 10, so \"9-year-olds\" is close but not exact."},
  {w:"elementary school students",n:"Only fourth graders took this test. It says nothing about first or fifth graders."},
  {w:"America's kids",n:"These are fourth graders in public schools. The headline now sounds like it covers every child."}];
const WORDS=["Proficient","on track","strong"];
const fig=d3.select("#b3-fig");
const ranked=d3.range(100).filter(i=>i!==YOU).sort((a,b)=>ORDER[a]-ORDER[b]);   // a fixed, arbitrary order for who is drawn where
const faces=addFaces(fig.append("g").attr("class","ink"),d3.range(100),false);
faces.attr("transform",d=>`translate(${24+(d%10)*41.5},${24+Math.floor(d/10)*41})`);
// legend
const lg=$("#b3-legend");
lg.innerHTML=`<span><svg width="18" height="18" viewBox="-9 -9 18 18"><circle r="7" fill="${css("--school")}" fill-opacity=".25" stroke="${css("--school")}" stroke-width="1.6"/></svg>Meets your bar</span><span><svg width="18" height="18" viewBox="-9 -9 18 18"><circle r="7" fill="none" stroke="${css("--ink-2")}" stroke-width="1.6"/></svg>Below your bar</span><span><svg width="18" height="18" viewBox="-9 -9 18 18"><circle r="7" fill="none" stroke="${css("--ink-2")}" stroke-width="1.6" stroke-dasharray="3 2"/></svg>In class, not in the results</span><span><svg width="18" height="18" viewBox="-9 -9 18 18"><circle r="7" fill="none" stroke="${css("--you")}" stroke-width="2.4"/></svg>You</span>`;
function render(){
  const out=new Set(ranked.slice(0,C.acc?2:6));
  const inRes=d3.range(100).filter(i=>!out.has(i));
  const p=pctAbove(C.cut), nMeet=Math.round(p*inRes.length/100);
  const meet=new Set(inRes.slice().sort((a,b)=>ORDER[b]-ORDER[a]).slice(0,nMeet));   // which faces fill is arbitrary; how many is real
  const school=css("--school"), ink2=css("--ink-2"), ink3=css("--ink-3"), you=css("--you");
  paintFaces(faces,d=>{ const o=out.has(d), m=meet.has(d);
    return {r:13, c:d===YOU?you:m?school:ink2, sw:d===YOU?2.4:1.6, fill:m?school:null, fillOp:m?.22:1, dash:o?"3 2":null, you:false}; });
  faces.filter(d=>out.has(d)).selectAll(".eye,.mouth,.hair,.acc path,.acc circle").attr("opacity",1);   // dashed, never faded
  renderAsk();
  $("#b3-cut").value=C.cut; $("#b3-cutv").textContent=C.cut;
  const off=TODAY.ask.filter(c=>!C.ask.includes(c)), added=C.ask.filter(c=>!TODAY.ask.includes(c));
  const sp=C.ask.map(c=>spread(c)?`${QLAB(c)} (${spread(c)})`:null).filter(Boolean), unsaved=C.ask.filter(c=>!spread(c)&&!MINE(c)), mine=C.ask.filter(MINE);
  $("#b3-c2").textContent=!C.ask.length?"No questions: the whole session goes to the test, and reports can only describe students by what schools already record, like sex or disability status."
    :`Each question takes time from the test, and lets reports split students by the answer.`+(sp.length?` Grade 4 math averages, 2024: ${sp.join("; ")}.`:"")+(unsaved.length?` ${unsaved.length===1?"One question you picked has":`${unsaved.length} questions you picked have`} no results saved in this page.`:"")+(mine.length?(mine.length===1?" The question you wrote is new, so NAEP has no answers to it yet.":" The questions you wrote are new, so NAEP has no answers to them yet."):"");
  const pr=Math.round(p);
  $("#b3-c3").textContent=`${pr} in 100 tested students meet your bar. ${C.cut===249?"That's today's line.":`Same answers, ${Math.abs(pr-39)} points ${pr>39?"more":"fewer"} than today's 39.`} The Board says Proficient is not the same as grade level.`;
  const F=curFmt(p); $("#b3-pct").textContent=F.lead; $("#b3-tail").textContent=F.tail; const Wh=WHO[C.who||0]; $("#b3-who").textContent=Wh.w;
  $("#b3-word").textContent=C.word;
  { const f=SF[C.smp], parts=[];
    parts.push(`To count as “${C.word}”, a fourth grader needed at least ${C.cut} points on NAEP's 500-point scale${C.cut===249?", the same bar as in 2024":C.cut>249?`, ${C.cut-249} points higher than in 2024`:`, ${249-C.cut} points lower than in 2024`}.`);
    const lj=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+(a.length>2?",":"")+" and "+a[a.length-1];
    const low=c=>MINE(c)?`“${MINE_T(c).replace(/[?.!]+$/,"")}”`:QLAB(c).charAt(0).toLowerCase()+QLAB(c).slice(1);
    const naepQ=C.ask.filter(c=>!MINE(c)), ownQ=C.ask.filter(MINE), addedN=added.filter(c=>!MINE(c));
    parts.push(!C.ask.length?"This year, students answered no questions beyond the test itself."
      :(naepQ.length?`Alongside the test, students answered questions about ${lj(naepQ.map(low))}${addedN.length?`, ${addedN.length===1?"one":"some"} of them new this year`:""}.`:"")
       +(ownQ.length?(t=>/[?.!]”$/.test(t)?t:t+".")(`${naepQ.length?" ":""}They were also asked ${ownQ.length===1?"a new question":"new questions"} written by a Board member: ${lj(ownQ.map(c=>`“${MINE_T(c).charAt(0).toUpperCase()+MINE_T(c).slice(1)}”`))}`):""));
    if(off.length) parts.push(off.length===1?`The question about ${low(off[0])} was dropped.`:`Questions about ${lj(off.map(low))} were dropped.`);
    if(f!==1) parts.push(`States tested ${f<1?"fewer":"more"} students than in 2024, so ${stN()}'s average is known only to within about ${moe(f).toFixed(1)} points, an estimate.`);
    $("#b3-dek").textContent=parts.join(" "); }
  const fmtNote={pct:"",moe:" The \"give or take\" is NAEP's own margin of error for this number.",in100:"",frac:" Rounded to a simple fraction.",half:" The exact share is gone; only the side of half is left."}[F.k]||"";
  $("#b3-wordnote").textContent=(C.word==="Proficient"&&F.k==="pct"&&!C.who)?"Tap the number, the students or the word to write the headline another way. ◆ Today: 39% of fourth graders, Proficient"
    :`Same students, same scores: only the words parents read have changed.${fmtNote}${Wh.n?" "+Wh.n:""} ◆ Today: 39% of fourth graders, Proficient`;
}
let saveT=null; function changed(){ render(); clearTimeout(saveT); saveT=setTimeout(()=>{ ans.board={v:4,c:C}; save(); },600); }
function renderAsk(){ const box=$("#b3-asked"); box.innerHTML="";
  C.ask.forEach(c=>{ const b=document.createElement("button"); b.type="button"; b.className="cf-chip on"+(TODAY.ask.includes(c)?" is-today":""); b.setAttribute("aria-pressed","true");
    b.innerHTML='<span></span><span class="x" aria-hidden="true">×</span>'; b.firstChild.textContent=QLAB(c); b.setAttribute("aria-label",`Remove: ${QLAB(c)}`);
    b.addEventListener("click",()=>{ C.ask=C.ask.filter(x=>x!==c); changed(); }); box.appendChild(b); });
  TODAY.ask.filter(c=>!C.ask.includes(c)).forEach(c=>{ const b=document.createElement("button"); b.type="button"; b.className="cf-chip is-today off"; b.setAttribute("aria-pressed","false");
    b.textContent="+ "+QLAB(c); b.addEventListener("click",()=>{ C.ask.push(c); changed(); }); box.appendChild(b); });
}
function showSugg(codes,q){ const box=$("#b3-sugg"); box.innerHTML="";
  if(!codes.length){ const p=document.createElement("p"); p.className="note"; p.textContent="NAEP doesn't ask students that. Add it as your own question:"; box.appendChild(p); }
  codes.forEach(c=>{ const have=C.ask.includes(c), b=document.createElement("button"); b.type="button"; b.className="b3-hit"+(have?" have":"");
    b.innerHTML='<span></span><span class="tag"></span>'; b.firstChild.textContent=QLAB(c); b.lastChild.textContent=have?"On the questionnaire":SBV.V[c]?"Add · results saved":"Add";
    b.addEventListener("click",()=>{ if(!C.ask.includes(c)) C.ask.push(c); else C.ask=C.ask.filter(x=>x!==c); changed(); showSugg(codes,q); }); box.appendChild(b); });
  // always offer the reader's own wording as a question of their own
  const t=q.replace(/\s+/g," ").trim().slice(0,80), mc="U:"+t, have=C.ask.includes(mc), w=document.createElement("button");
  w.type="button"; w.className="b3-hit mine"+(have?" have":""); w.innerHTML='<span></span><span class="tag"></span>';
  w.firstChild.textContent=`“${t.charAt(0).toUpperCase()+t.slice(1)}”`; w.lastChild.textContent=have?"On the questionnaire":"Add as my own question";
  w.addEventListener("click",()=>{ if(!C.ask.includes(mc)) C.ask.push(mc); else C.ask=C.ask.filter(x=>x!==mc); changed(); showSugg(codes,q); }); box.appendChild(w);
}
$("#b3-askform").addEventListener("submit",e=>{ e.preventDefault(); const q=$("#b3-askq").value.trim(); if(!q){ $("#b3-sugg").innerHTML=""; return; } showSugg(qSearch(q),q); });
["computer","teachers","effort","mother"].forEach(w=>{ const b=document.createElement("button"); b.type="button"; b.textContent=w; b.addEventListener("click",()=>{ $("#b3-askq").value=w; showSugg(qSearch(w),w); }); $("#b3-try").appendChild(b); });
$("#b3-cut").addEventListener("input",e=>{ C.cut=+e.target.value; changed(); });
homeHooks.push(()=>render());
$("#b3-pct").addEventListener("click",()=>{ const f=fmts(pctAbove(C.cut)), i=f.findIndex(x=>x.k===C.fmt); C.fmt=f[(i+1)%f.length].k; changed(); });
$("#b3-who").addEventListener("click",()=>{ C.who=((C.who||0)+1)%WHO.length; changed(); });
$("#b3-word").addEventListener("click",()=>{ C.word=WORDS[(WORDS.indexOf(C.word)+1)%WORDS.length]; changed(); });
$("#b3-reset").addEventListener("click",()=>{ Object.assign(C,clone(TODAY)); $("#b3-sugg").innerHTML=""; $("#b3-askq").value=""; changed(); });
render();
})();
/* ------------ YOUR VOICE: one minute, spoken or typed. Only the transcript is kept, never audio ------------ */
/* Storage is pluggable. The GitHub version sets window.RC_VOICE = {upload(text, meta), counts(), geoState()} (Supabase).
   In the artifact there is no audio storage: nothing is uploaded; only {sent, kind, seconds, state} joins your ans. */
var renderWall=function(){};
(function voice(){
const backend=window.RC_VOICE||null;
const TILES={AK:[0,0],ME:[10,0],VT:[9,1],NH:[10,1],WA:[0,2],ID:[1,2],MT:[2,2],ND:[3,2],MN:[4,2],IL:[5,2],WI:[6,2],MI:[7,2],NY:[8,2],RI:[9,2],MA:[10,2],
  OR:[0,3],NV:[1,3],WY:[2,3],SD:[3,3],IA:[4,3],IN:[5,3],OH:[6,3],PA:[7,3],NJ:[8,3],CT:[9,3],CA:[0,4],UT:[1,4],CO:[2,4],NE:[3,4],MO:[4,4],KY:[5,4],WV:[6,4],VA:[7,4],MD:[8,4],DE:[9,4],
  AZ:[1,5],NM:[2,5],KS:[3,5],AR:[4,5],TN:[5,5],NC:[6,5],SC:[7,5],DC:[8,5],OK:[3,6],LA:[4,6],MS:[5,6],AL:[6,6],GA:[7,6],HI:[0,7],TX:[3,7],FL:[8,7]};
const MAX=60; let rec=null, t0=0, tick=null, secs=0, listening=false, finalText="", consented=false, method="typed";
const mic=$("#vc-mic"), status=$("#vc-status"), dlg=$("#vc-dialog"), txt=$("#vc-text");
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function showType(note){ $("#vc-stage").hidden=true; $("#vc-type").hidden=false; $("#vc-totype").textContent="Speak instead"; if(note) status.textContent=note; txt.focus(); }
function showRec(){ $("#vc-stage").hidden=false; $("#vc-type").hidden=true; $("#vc-totype").textContent="Type instead"; status.textContent=""; }
$("#vc-totype").addEventListener("click",()=>{ if(listening) stop(); if($("#vc-type").hidden) { method="typed"; showType(); } else showRec(); });
function fmt(s){ s=Math.max(0,Math.ceil(s)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; }
function prog(f){ $("#vc-prog").style.strokeDashoffset=String(339.3*(1-f)); }
// consent: shown the first time the microphone is turned on
function askConsent(){ return new Promise(res=>{
  if(consented) return res(true);
  if(!dlg||!dlg.showModal){ res(confirm("Your words are turned into text as you talk. Your voice is never recorded, only the text, saved anonymously. Start?")); return; }
  const done=v=>{ dlg.close(); $("#vc-dlg-ok").onclick=$("#vc-dlg-no").onclick=null; if(window.RC&&RC.track) RC.track("voice",v?"consent_yes":"consent_no",{}); res(v); };
  $("#vc-dlg-ok").onclick=()=>done(true); $("#vc-dlg-no").onclick=()=>done(false); dlg.oncancel=e=>{ e.preventDefault(); done(false); };
  dlg.showModal(); $("#vc-dlg-ok").focus(); }); }
async function start(){
  if(!(await askConsent())) return;
  consented=true;
  if(!SR){ method="typed"; showType("This browser can't turn speech into text, so you can type your minute instead."); return; }
  rec=new SR(); rec.lang="en-US"; rec.continuous=true; rec.interimResults=true; finalText="";
  rec.onresult=e=>{ let interim=""; for(let i=e.resultIndex;i<e.results.length;i++){ const r=e.results[i]; if(r.isFinal) finalText+=r[0].transcript+" "; else interim+=r[0].transcript; }
    txt.value=(finalText+interim).trim(); };
  rec.onerror=e=>{ const blocked=e.error==="not-allowed"||e.error==="service-not-allowed"; stop(); if(blocked){ method="typed"; showType("The microphone isn't available on this page, so you can type your minute instead."); } };
  rec.onend=()=>{ if(listening) stop(); };
  try{ rec.start(); }catch(err){ method="typed"; showType("The microphone isn't available on this page, so you can type your minute instead."); return; }
  listening=true; method="speech"; t0=Date.now(); txt.value=""; $("#vc-type").hidden=false; $("#vc-redo").hidden=true;
  mic.classList.add("rec"); mic.setAttribute("aria-label","Stop"); status.textContent="Listening. Your words appear below. Tap again to stop.";
  if(window.RC&&RC.track) RC.track("voice","speak_start",{method:"speech"});
  tick=setInterval(()=>{ secs=(Date.now()-t0)/1000; $("#vc-time").textContent=fmt(MAX-secs); prog(Math.min(1,secs/MAX)); if(secs>=MAX) stop(); },250);
}
function stop(){ if(!listening) return; listening=false; clearInterval(tick); try{ rec.stop(); }catch(e){} mic.classList.remove("rec"); mic.setAttribute("aria-label","Start speaking");
  $("#vc-redo").hidden=false; status.textContent=txt.value.trim()?"Fix anything that came out wrong, then send it.":"Nothing came through. Try again, or type instead.";
  if(window.RC&&RC.track) RC.track("voice","speak_stop",{method:"speech",seconds:Math.round(secs)}); }
mic.addEventListener("click",()=>{ if(listening) stop(); else start(); });
$("#vc-redo").addEventListener("click",()=>{ txt.value=""; prog(0); $("#vc-time").textContent="1:00"; showRec(); start(); });
async function send(text){
  let st=ans.state||null; if(!st&&backend&&backend.geoState){ try{ st=await backend.geoState(); }catch(e){} } // no state picked: leave it empty rather than guessing
  const meta={kind:"text",method,seconds:Math.round(secs),state:st,at:Date.now()};
  try{ if(backend) await backend.upload(text,meta); }catch(e){ status.textContent="That didn't send. Please try again in a moment."; return; }
  ans.voice={sent:true,kind:"text",method,seconds:meta.seconds,state:st}; save();
  status.textContent=backend?"Sent. Thank you for your minute.":(st?`Thank you. In this version your message stays on your device; only ${stName(st)} is added to the count.`:"Thank you. In this version your message stays on your device.");
  $("#vc-type").hidden=true; $("#vc-stage").hidden=true; $(".vc-switch").hidden=true; renderWall();
}
const stName=c=>(STATES.find(s=>s[0]===c)||[c,c])[1];
txt.addEventListener("input",()=>{ if(!listening) status.textContent=""; });
$("#vc-tsend").addEventListener("click",()=>{ if(listening) stop(); const t=txt.value.trim(); if(!t){ status.textContent="Say or write something first."; return; } send(t); });
if(ans.voice&&ans.voice.sent){ $("#vc-stage").hidden=true; $(".vc-switch").hidden=true; status.textContent="You've already left your minute. Thank you."; }
// the wall: counts by state, never voices
const map=d3.select("#vc-map");
renderWall=async function(){
  let counts={};
  if(backend&&backend.counts){ try{ counts=await backend.counts(); }catch(e){} }
  else { (allRows||[]).forEach(r=>{ if(r.voice&&r.voice.sent&&r.voice.state) counts[r.voice.state]=(counts[r.voice.state]||0)+1; });
    if(ans.voice&&ans.voice.sent&&!(allRows||[]).some(r=>r.id===uid)) counts[ans.voice.state]=(counts[ans.voice.state]||0)+1; }
  const total=d3.sum(Object.values(counts)), nStates=Object.keys(counts).length, mx=d3.max(Object.values(counts))||1;
  $("#vc-wall-sub").textContent=total?`${total} message${total>1?"s":""} from ${nStates} place${nStates>1?"s":""} so far.`:"No messages yet. Yours could be the first.";
  const s=50, ink=css("--ink"), paper=css("--paper"), you=css("--you"), rule=css("--rule");
  map.selectAll("*").remove();
  Object.entries(TILES).forEach(([c,[x,y]])=>{
    const n=counts[c]||0, g=map.append("g").attr("transform",`translate(${x*s+2},${y*s+2})`);
    g.append("rect").attr("width",s-4).attr("height",s-4).attr("rx",4).attr("fill",n?ink:paper).attr("fill-opacity",n?0.18+0.72*n/mx:1)
      .attr("stroke",c===HOME?you:rule).attr("stroke-width",c===HOME?2.5:1);
    g.append("text").attr("x",(s-4)/2).attr("y",19).attr("text-anchor","middle").attr("font-family","var(--f-mono)").attr("font-size",11)
      .attr("fill",n&&n/mx>0.45?paper:ink).text(c);
    if(n) g.append("text").attr("x",(s-4)/2).attr("y",36).attr("text-anchor","middle").attr("font-family","var(--f-display)").attr("font-weight",800).attr("font-size",13)
      .attr("fill",n/mx>0.45?paper:ink).text(n);
    g.append("title").text(`${stName(c)}: ${n} message${n===1?"":"s"}`);
  });
};
homeHooks.push(()=>renderWall());
renderWall();
})();

/* ================= Data scope badge: which state, or the nation, the figure on screen describes ================= */
(function scopeBadge(){
const el=$("#scope"), codeEl=$("#scope-code"), code2=$("#scope-code2"), nameEl=$("#scope-name"), pick=$("#scope-pick");
const NAME=c=>(STATES.find(s=>s[0]===c)||[c,c])[1];
const none=document.createElement("option"); none.value=""; none.textContent="Choose a state"; none.disabled=true; pick.appendChild(none);
STATES.forEach(([c,n])=>{ const o=document.createElement("option"); o.value=c; o.textContent=n; pick.appendChild(o); });
const SCOPE={prologue:"state",c1:"nation",c2:"nation",c3:"nation",line:"nation",c5:"nation",c6:"pair",c7:"state",end:"state",sandbox:"compare",board:"nation",voice:"state"};
function current(){
  const y=innerHeight*0.5, secs=$$("main section[data-sec]").filter(s=>s.getBoundingClientRect().top<=y);
  if(!secs.length) return null;
  const id=secs[secs.length-1].dataset.sec, st=ans.state;
  if(id==="open"){
    const intro=$("#sc-intro"); if(intro.getBoundingClientRect().bottom>y) return (introS===2&&st)?{c:st}:{nation:1};
    return st?{c:st}:{nation:1};
  }
  const k=SCOPE[id];
  if(k==="nation") return (id==="c2"&&c2S>0&&A3[c2S-1]&&A3[c2S-1].detroit)?{c:"DET",n:"Detroit"}:{nation:1};
  if(k==="pair"){ if(c6S<2||c6S>3) return {nation:1}; const a=uncSel[0].value,b=uncSel[1].value; return {c:a,c2:b,n:`${NAME(a)} and ${NAME(b)}`}; }
  if(k==="compare"){ const q=$(".sbx-query"); if(q&&q.getBoundingClientRect().top<=y) return {nation:1}; const h=$("#sbx-home").value; return h?{c:h}:{nation:1}; }
  return st?{c:st}:{nation:1};
}
let last="";
function update(){
  const s=current(), key=JSON.stringify(s); if(key===last) return; last=key;
  if(!s){ el.hidden=true; return; }
  el.hidden=false;
  el.classList.toggle("nation",!!s.nation); el.classList.toggle("pair",!!s.c2);
  const shown=s.nation?"the nation":(s.n||NAME(s.c));
  nameEl.textContent=s.nation?"National":shown;
  if(!s.nation){ codeEl.textContent=s.c; code2.textContent=s.c2||""; }
  pick.value=(s.c&&s.c.length===2&&!s.c2&&STATES.some(x=>x[0]===s.c))?s.c:(ans.state||"");
  pick.setAttribute("aria-label",`Data on screen: ${shown}. Choose a different state`);
}
// picking here changes the reader's state everywhere: the story, Chapter 6's first state, the sandbox comparison
pick.addEventListener("change",e=>{ e.stopPropagation(); const c=pick.value; if(c) pickState(c); last=""; update(); });
let tk=false; addEventListener("scroll",()=>{ if(!tk){ tk=true; requestAnimationFrame(()=>requestAnimationFrame(()=>{ tk=false; update(); })); } },{passive:true});
addEventListener("resize",update);
document.addEventListener("change",()=>{ last=""; update(); });
document.addEventListener("click",()=>setTimeout(()=>{ last=""; update(); },0));
endHooks.push(()=>{ last=""; update(); });
update();
})();
