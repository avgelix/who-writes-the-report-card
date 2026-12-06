/* ================= shared for the chapters ================= */
/*__DATA__*/
Object.assign(ans, Object.assign({subjects:[], excl:null, sigTries:0, sigRight:0}, ans));
const ORDER=(function(){ let a=d3.range(100), s=7; const r=()=>{s=(s*16807)%2147483647;return s/2147483647}; for(let i=99;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];} const rank=[];a.forEach((v,i)=>rank[v]=i);return rank;})();
const GFULL=["White","Black","Hispanic","Asian","American Indian and Alaska Native","Native Hawaiian and Pacific Islander","Two or more races"];
const listJoin=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+(a.length>2?",":"")+" and "+a[a.length-1];
const stName=c=>(STATES.find(s=>s[0]===c)||["",c])[1];
function legendFace(parent,x,o){ const g=parent.append("g").attr("transform",`translate(${x+9},9)`); const f=addFaces(g,[0],true); paintFaces(f,()=>Object.assign({r:8,sw:1.6},o)); return g; }

const CH=[
 {id:"open",n:"Start",t:"Your state's number",d:"Pick a state and guess its 2024 math result."},
 {id:"prologue",n:"Prologue",t:"You are nine years old",d:"Test day, from inside the classroom."},
 {id:"c1",n:"1",t:"What's on the test",d:"Pick five subjects, then see which ones NAEP actually tests."},
 {id:"c2",n:"2",t:"Picked, but not tested",d:"Some students are picked for the test but never take it. Guess how many."},
 {id:"c3",n:"3",t:"The file about you",d:"Every line NAEP keeps about a student, and where each one comes from."},
 {id:"line",n:"4",t:"Where Proficient begins",d:"Draw the Proficient line yourself, then see where it was actually drawn."},
 {id:"c5",n:"5",t:"One number, two groups",d:"Two groups of students, one gap, and how much they overlap."},
 {id:"c6",n:"6",t:"How sure are we?",d:"Pick two states and decide whether their averages are really different."},
 {id:"c7",n:"7",t:"Too few to count",d:"Groups of students whose results are never published."},
 {id:"end",n:"End",t:"The number, again",d:"Your state's number, with everything behind it."},
 {id:"sandbox",n:"+",t:"Dig into the numbers",d:"Every state, subject, grade and year, plus NAEP's questions about students."},
 {id:"board",n:"+",t:"You're on the Board",d:"Change four of the Board's settings for 2028 and see the headline move."},
 {id:"voice",n:"+",t:"Put a voice to a number",d:"One minute to say what the numbers leave out."}
];
const goTo=id=>{ const el=document.getElementById(id); const h=el.querySelector(".sec-head,.beat-title")||el; window.scrollTo({top:h.getBoundingClientRect().top+scrollY-20,behavior:"smooth"}); };

/* rail, menu and the end-of-chapter blocks */
(function(){
  const rail=$("#rail");
  CH.forEach(c=>{ const a=document.createElement("a"); a.href="#"+c.id; a.dataset.sec=c.id; a.innerHTML=`<span class="rn">${c.n==="Prologue"?"P":c.n==="Start"?"S":c.n==="End"?"E":c.id==="explore"?"X":c.id==="define"?"D":c.n}</span><span class="rt">${c.t}</span>`;
    a.addEventListener("click",e=>{ e.preventDefault(); goTo(c.id); }); rail.appendChild(a); });
  const mb=document.createElement("button"); mb.type="button"; mb.className="rail-menu"; mb.textContent="All chapters"; mb.addEventListener("click",openMenu); rail.appendChild(mb);
  const list=$("#menu-list");
  CH.forEach(c=>{ const li=document.createElement("li"); const b=document.createElement("button"); b.type="button";
    b.innerHTML=`<span class="mn">${c.n}</span><span><b>${c.t}</b><br><span class="note">${c.d}</span></span>`;
    b.addEventListener("click",()=>{ closeMenu(); goTo(c.id); }); li.appendChild(b); list.appendChild(li); });

})();
function openMenu(){ const m=$("#menu"); m.hidden=false; m.querySelector("button").focus(); }
function closeMenu(){ $("#menu").hidden=true; }
$("#menu-x").addEventListener("click",closeMenu);
$("#menu").addEventListener("click",e=>{ if(e.target.id==="menu") closeMenu(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeMenu(); });

/* ================= Chapter 1: subjects ================= */
const chipBox=$("#pick-chips"); let draft=ans.subjects.slice();
SUBJ.forEach(s=>{ const b=document.createElement("button"); b.type="button"; b.textContent=s.n; b.dataset.k=s.k; chipBox.appendChild(b); });
function syncPicks(){
  $$("#pick-chips button").forEach(b=>b.setAttribute("aria-pressed",String(draft.includes(b.dataset.k))));
  const locked = ans.subjects.length===5 && [...draft].sort().join()===[...ans.subjects].sort().join();
  setLock($("#pick-lock"), locked, ans.subjects.length===5 ? "Update my picks" : "Lock in my 5");
  $("#pick-lock").disabled = draft.length!==5 || locked;
  $("#pick-status").textContent = locked ? "Locked in." : draft.length<5 ? `Pick ${5-draft.length} more.` : "Ready.";
}
chipBox.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const k=b.dataset.k;
  if(draft.includes(k)) draft=draft.filter(x=>x!==k); else if(draft.length<5) draft.push(k); syncPicks(); });
$("#pick-lock").addEventListener("click",()=>{ ans.subjects=draft.slice(); save(); syncPicks(); c1Compare(); applyGates(); c1Draw(); endDraw(); });
let c1Grade=4, c1S=0;
const c1=d3.select("#fig-c1");
function c1Draw(){
  c1.selectAll("*").remove();
  const ph=PH(), F=ph?{yr:16,lab:19,n:19}:{yr:10,lab:12,n:12};
  const A = ph ? {l:150,t:34,cw:(640-150-40)/YEARS.length,rh:38} : {l:164,t:26,cw:(640-164-44)/YEARS.length,rh:32};
  c1.attr("viewBox",ph?`0 0 640 ${A.t+SUBJ.length*A.rh+10}`:"0 0 640 380");
  const gold=css("--you"), ink=css("--ink"), rule=css("--rule"), s=c1S-1, pre=c1S===0||ans.subjects.length!==5;
  const post=YEARS.indexOf(2013);
  if(s===3 && !pre) c1.append("rect").attr("x",A.l+post*A.cw).attr("y",A.t-6).attr("width",(YEARS.length-post)*A.cw).attr("height",SUBJ.length*A.rh+8).attr("fill",css("--hi")).attr("opacity",.55);
  YEARS.forEach((y,i)=>{ if([1990,1996,2002,2009,2015,2024].includes(y)) c1.append("text").attr("x",A.l+i*A.cw+A.cw/2).attr("y",ph?20:14).attr("text-anchor","middle").attr("font-size",F.yr).attr("class","muted").text(ph?"'"+String(y).slice(2):y); });
  SUBJ.forEach((sb,r)=>{
    const yrs=testedYrs(sb,c1Grade), old=(sb.o||{})[c1Grade]||[], y=A.t+r*A.rh;
    const hl = pre ? false : s===1 ? ["reading","math"].includes(sb.k) : s===2 ? sb.k==="writing" : s===3 ? ["reading","math","science"].includes(sb.k) : true;
    const dim = pre ? .25 : hl ? 1 : .3;
    const picked = !pre && s>=4 && ans.subjects.includes(sb.k);
    c1.append("text").attr("x",A.l-10).attr("y",y+A.rh/2+4).attr("text-anchor","end").attr("font-size",F.lab).attr("font-weight",picked?600:400).attr("fill",picked?gold:ink).attr("opacity",pre?.6:hl||picked?1:.4).text(ph&&sb.k==="tel"?"Tech & Eng.":sb.n);
    YEARS.forEach((yr,i)=>{ const on=yrs.includes(yr), r2=old.includes(yr);
      c1.append("rect").attr("x",A.l+i*A.cw+2).attr("y",y+4).attr("width",A.cw-4).attr("height",A.rh-8).attr("rx",2)
        .attr("fill",on&&!r2?(picked?gold:ink):"none").attr("stroke",on?(picked?gold:ink):rule).attr("stroke-width",on?(r2?2:1.4):1).attr("opacity",on?dim:.5); });
    c1.append("text").attr("x",634).attr("y",y+A.rh/2+5).attr("text-anchor","end").attr("font-size",F.n).attr("font-weight",600).attr("fill",picked?gold:ink).attr("opacity",pre?0:hl||picked?1:.4).text(yrs.length);
  });
  if(!pre) c1.append("text").attr("x",634).attr("y",A.t-8).attr("text-anchor","end").attr("font-size",ph?14:10).attr("class","muted").text("tests");
  $("#cap-c1").textContent = pre ? "Lock in your five to see the record." : `Grade ${c1Grade}. Filled: results comparable with later years. Hollow: an older version of the test.`;
  $$("[data-grade]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.grade===c1Grade)));
}
function c1Compare(){ const el=$("#c1-compare"); if(ans.subjects.length!==5){ el.textContent="Lock in your picks to see them here."; return; }
  const parts=ans.subjects.map(k=>{const s=SUBJ.find(x=>x.k===k); return `${s.n} (${testedYrs(s,4).length})`;});
  const never=ans.subjects.filter(k=>testedYrs(SUBJ.find(x=>x.k===k),4).length===0).length;
  el.textContent=`Your picks are marked in gold, with the number of fourth-grade tests since 1990: ${parts.join(", ")}.`+(never?` ${never} of your picks ${never>1?"have":"has"} never been tested in fourth grade.`:""); }
$$("[data-grade]").forEach(b=>b.addEventListener("click",()=>{ c1Grade=+b.dataset.grade; c1Draw(); }));
function c1Step(s){ c1S=s; c1Grade = s===6 ? 8 : 4; c1Draw(); c1Compare(); }

/* ================= Chapter 2: picked, but not tested ================= */
const exR=$("#ex-guess"); if(ans.excl!=null) exR.value=ans.excl; $("#ex-val").textContent=exR.value;
function exSync(){ const locked=ans.excl!=null && ans.excl===+exR.value; setLock($("#ex-lock"),locked,ans.excl!=null?"Update my guess":"Lock in my guess"); }
exR.addEventListener("input",()=>{ $("#ex-val").textContent=exR.value; exSync(); });
$("#ex-lock").addEventListener("click",()=>{ ans.excl=+exR.value; save(); $("#ex-status").textContent=`Locked in at ${ans.excl}.`; c2Guess(); exSync(); applyGates(); });
if(ans.excl!=null) $("#ex-status").textContent=`Locked in at ${ans.excl}.`;
function c2Guess(){ const g=ans.excl; $("#c2-guess").textContent = g==null ? "" : g===6 ? "You guessed 6. Exactly right." : `You guessed ${g}, ${Math.abs(g-6)} off.`; }
const A3=[{id:9,ex:6,y:"1992"},{id:14,ex:6,y:"1996 · no accommodations"},{id:15,ex:4,y:"1996 · accommodations"},{id:21,ex:4,y:"2003"},{id:27,ex:2,y:"2022"},{id:100,ex:31,y:"Detroit, 2022",detroit:true}];
const c2g=d3.select("#fig-c2").append("g").attr("class","ink");
const c2Dots=addFaces(c2g,d3.range(100),false).attr("transform",i=>`translate(${gridPos(i,10,48,20,10).join(",")})`);
const c2Leg=d3.select("#fig-c2").append("g").attr("transform","translate(20,505)");
let c2S=0;
function c2Draw(){
  const school=css("--school"), blank=css("--blank"), base=css("--face"), paper=css("--face-fill");
  const S={out:{c:blank,dash:"3 3",op:1,sw:1.8,fill:paper},tested:{c:school,fill:school,fillOp:.2,sw:2},not:{c:base,op:.75,fill:paper}};
  const pre = c2S===0 || ans.excl==null, st=A3[Math.max(0,c2S-1)];
  paintFaces(c2Dots,i=>{ if(pre) return {r:13.5,sw:1.5,c:base,fill:paper,op:.5,you:i===YOU}; const r=ORDER[i], k=r<st.ex?"out":r<st.id?"tested":"not"; return Object.assign({r:13.5,sw:1.6,you:i===YOU},S[k]); });
  c2Leg.selectAll("*").remove();
  if(!pre){ const items=st.detroit?[["Tested",S.tested],["Not tested",S.out]]:[["Other students",S.not],["Disability or learning English, tested",S.tested],["Disability or learning English, not tested",S.out]]; let lx=0, ly=0;
    items.forEach(it=>{ const est=24+it[0].length*(PH()?8.6:7.6); if(lx>0&&lx+est>500){ lx=0; ly+=24; } const g=c2Leg.append("g").attr("transform",`translate(${lx},${ly})`); legendFace(g,0,it[1]);
      const t=g.append("text").attr("x",24).attr("y",13).attr("font-size",PH()?15:13).text(it[0]); let w=0; try{w=t.node().getComputedTextLength();}catch(e){} lx+=24+(w||it[0].length*8)+26; }); }
  $("#c2-tag").textContent = pre ? "1992" : st.y;
  $("#cap-c2").textContent = pre ? "Lock in your guess to fill in the faces." : (st.detroit ? "Detroit fourth graders with a disability." : "Each school reports which of its students have a disability or are learning English.") + (ORDER[YOU]<st.ex ? ` Your face (${YC} ring) did not take the test.` : ` Your face has a ${YC} ring.`);
}
function c2Step(s){ c2S=s; c2Draw(); }

/* ================= Chapter 3: the file ================= */
const WHO={you:"you",school:"school",prog:"NAEP"};
const fb=$("#file-body");
FIELDS.forEach((f,i)=>{ const d=document.createElement("div"); d.className=`field ${f.w} pending`; d.dataset.i=i;
  d.innerHTML=`<span class="dot"></span><span><span class="fname"></span><br><span class="val"></span></span><span class="who"></span>`;
  d.querySelector(".fname").textContent=f.n; d.querySelector(".val").textContent=f.v; d.querySelector(".who").textContent=WHO[f.w]; fb.appendChild(d); });
function c3Step(s){
  const c={you:0,school:0,prog:0}; let n=0, first=null;
  $$("#file-body .field").forEach(el=>{ const f=FIELDS[+el.dataset.i], shown=f.st<=s; el.classList.toggle("pending",!shown); el.classList.toggle("fresh",f.st===s&&s<7); if(shown){c[f.w]++;n++;} if(f.st===s&&!first) first=el; });
  $("#file-count").textContent=`${n} line${n===1?"":"s"}`; ["you","school","prog"].forEach(k=>$("#c-"+k).textContent=c[k]);
  if(first&&s<7) fb.scrollTo({top:Math.max(0,first.offsetTop-fb.offsetTop-8),behavior:"smooth"}); if(s>=7) fb.scrollTo({top:0});
  const you=FIELDS.filter(f=>f.w==="you").length;
  $("#file-summary").textContent=`${you} of ${FIELDS.length} lines came from you: a nine-year-old's answers, kept as data. Everything else was written about you by your school or by NAEP.`;
}
const eraPick=[null,null,null];
ERAS.forEach((e,ei)=>{ const d=document.createElement("div"); d.className="era";
  d.innerHTML=`<span class="k"></span><span class="era-who"></span>`; d.querySelector(".k").textContent=e.t; d.querySelector(".era-who").textContent=e.who;
  [...e.o,"None of these fit me"].forEach(o=>{ const b=document.createElement("button"); b.type="button"; b.textContent=o; b.setAttribute("aria-pressed","false");
    b.addEventListener("click",()=>{ eraPick[ei]=o; d.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }); d.appendChild(b); });
  $("#eras").appendChild(d); });

/* ================= Chapter 5: two groups ================= */
const ECON2=ECON.map((d,i)=>Object.assign({},d,{c:i===0?"--ink-2":"--school"}));
const c5=d3.select("#fig-c5"); const X6=d3.scaleLinear().domain([170,300]).range([40,600]);
const c5Axis=c5.append("g").attr("class","axis");
c5Axis.attr("transform","translate(0,340)").call(d3.axisBottom(X6).tickValues([180,200,220,240,260,280,300]).tickSize(4)).selectAll("text").attr("font-size",11);
const overlap=c5.append("rect").attr("x",X6(232.41)).attr("width",X6(249.38)-X6(232.41)).attr("y",40).attr("height",280).attr("opacity",0);
const profL=c5.append("g").attr("transform",`translate(${X6(249)},0)`); profL.append("line").attr("y1",30).attr("y2",330).attr("stroke-dasharray","5 4");
profL.append("text").attr("y",24).attr("text-anchor","middle").attr("font-size",11).text("Proficient 249");
const rows6=c5.selectAll("g.r6").data(ECON2).join("g").attr("class","r6").attr("transform",(d,i)=>`translate(0,${110+i*150})`);
rows6.append("text").attr("class","nm").attr("x",40).attr("y",-26).attr("font-size",12).text(d=>d.n);
rows6.append("line").attr("class","wh").attr("stroke-width",2); rows6.append("rect").attr("class","bx").attr("y",-14).attr("height",28);
rows6.append("line").attr("class","md").attr("y1",-18).attr("y2",18).attr("stroke-width",3); rows6.append("circle").attr("class","pt").attr("r",9);
// step 2: the two quarters the card talks about, marked like a highlighter
const qG=rows6.append("g").attr("class","q4").attr("opacity",0);
qG.append("rect").attr("class","qb").attr("y",-20).attr("height",40).attr("rx",4);
qG.append("path").attr("class","qa");
qG.append("text").attr("class","ql").attr("y",34).attr("font-size",11.5).attr("font-weight",600);
rows6.append("text").attr("class","mv").attr("y",-22).attr("text-anchor","middle").attr("font-size",12).attr("font-weight",600);
let c5S=0;
function c5Draw(){
  const ink=css("--ink"); profL.select("line").attr("stroke",css("--prog")); profL.select("text").attr("fill",css("--prog"));
  overlap.attr("fill",css("--hi")).transition().duration(500).attr("opacity",c5S===1?.7:0);
  const q=c5S===2, cmp=c5S===3;
  compG.transition("c").duration(400).attr("opacity",cmp?1:0);
  [rows6,c5Axis,profL].forEach(s=>s.transition("c").duration(400).style("opacity",cmp?0:1));
  if(cmp) overlap.interrupt().attr("opacity",0);
  const bands=c5S>=1;
  rows6.each(function(d){ const g=d3.select(this), c=css(d.c);
    g.select(".wh").attr("stroke",c).transition().duration(600).attr("x1",bands?X6(d.p[0]):X6(d.p[2])).attr("x2",bands?X6(d.p[4]):X6(d.p[2])).attr("opacity",.7);
    g.select(".bx").attr("fill",c).attr("fill-opacity",.22).attr("stroke",c).transition().duration(600).attr("x",bands?X6(d.p[1]):X6(d.p[2])).attr("width",bands?X6(d.p[3])-X6(d.p[1]):0);
    g.select(".md").attr("stroke",c).attr("x1",X6(d.p[2])).attr("x2",X6(d.p[2])).attr("opacity",bands?1:0);
    g.select(".pt").attr("fill",c).attr("cx",X6(d.p[2])).attr("opacity",bands?0:1);
    { const top=d===ECON2[0], x0=top?X6(d.p[3]):X6(d.p[0])-14, x1=top?X6(d.p[4])+14:X6(d.p[1]), ink2=css("--ink");
      g.select(".qb").attr("x",x0).attr("width",x1-x0).attr("fill",css("--hi"));
      g.select(".qa").attr("d",top?`M${x1-8},-6 L${x1},0 L${x1-8},6`:`M${x0+8},-6 L${x0},0 L${x0+8},6`).attr("fill","none").attr("stroke",ink2).attr("stroke-width",2);
      g.select(".ql").attr("x",top?x0:x1).attr("text-anchor",top?"start":"end").attr("fill",ink2).text(top?`Top quarter: above ${Math.round(d.p[3])}`:`Bottom quarter: below ${Math.round(d.p[1])}`);
      g.select(".q4").lower().transition("q").duration(500).attr("opacity",q?1:0);
      g.selectAll(".bx,.wh").transition("q").duration(500).style("opacity",q?.45:1); }
    g.select(".mv").attr("fill",ink).attr("x",X6(d.p[2])).text(Math.round(d.p[2])); g.select(".nm").attr("fill",ink).attr("y",PH()?-44:-26); });
  $("#cap-c5").textContent = c5S===0 ? "The middle (median) score for each group." : (c5S===3?(refuseK===0?"National public schools, grade 4 math. Dots: averages. Lines: margin of error. Source: NAEP Data Service.":"A sketch of what changed between the two years. No scores are shown, because NAEP warns against putting them side by side."):c5S===2?"Highlighted: the top quarter of one group and the bottom quarter of the other. Box: the middle half. Line: 10th to 90th percentile.":"Box: the middle half of students. Line: 10th to 90th percentile. Shaded: where the boxes overlap.");
}
let refuseK=0; const compG=c5.append("g").attr("opacity",0);
function c5Step(s){ c5S=s; c5Draw(); }

/* ================= Chapter 6: how sure ================= */
const uncSel=[$("#unc-a"),$("#unc-b")];
STATES.forEach(([c,n])=>uncSel.forEach(sel=>{ const o=document.createElement("option"); o.value=c; o.textContent=n; sel.appendChild(o); }));
function uncDefaults(){ uncSel[0].value=ans.state||"NJ"; uncSel[1].value=(ans.state==="NY")?"NJ":"NY"; if(uncSel[0].value===uncSel[1].value) uncSel[1].value="TX"; }
uncDefaults();
function sigCall(a,b){ if(SIG[a+b]) return SIG[a+b]; const r=SIG[b+a]; if(r) return r==="H"?"L":r==="L"?"H":"E"; return null; }
(function(){ let e=0,t=0; Object.keys(SIG).forEach(k=>{ if(k.startsWith("NT")||k.slice(2)==="NT") return; t++; if(SIG[k]==="E") e++; }); $("#unc-half").textContent=`${e.toLocaleString()} of ${t.toLocaleString()}`; })();
const c6=d3.select("#fig-c6"); const XU=d3.scaleLinear().domain([218,252]).range([70,620]);
let c6S=0, uncPair=null; const uncSorted=STATES.map(s=>s[0]).sort((a,b)=>MEANS[b][0]-MEANS[a][0]);
function c6Draw(){
  c6.selectAll("*").remove();
  const ink=css("--ink"), you=css("--you"), pr=css("--prog"), hi=css("--hi");
  if(c6S===4){
    c6.attr("viewBox","0 0 640 640");
    const G=[["White · 46 in 100 fourth graders",246.92,0.321],["Asian · 6 in 100",258.67,0.922],["American Indian / Alaska Native · 1 in 100",217.61,2.232]];
    const X=d3.scaleLinear().domain([208,264]).range([70,620]); const c=css("--ink-2");
    c6.append("g").attr("class","axis").attr("transform","translate(0,560)").call(d3.axisBottom(X).tickValues([210,220,230,240,250,260]).tickSize(5)).selectAll("text").attr("font-size",15);
    G.forEach((g,i)=>{ const y=120+i*160, lo=g[1]-1.96*g[2], h2=g[1]+1.96*g[2];
      c6.append("text").attr("x",X(208)).attr("y",y-40).attr("font-size",18).attr("fill",ink).text(g[0]);
      c6.append("rect").attr("x",X(lo)).attr("y",y-20).attr("width",Math.max(4,X(h2)-X(lo))).attr("height",40).attr("fill",c).attr("fill-opacity",.3).attr("stroke",c).attr("stroke-width",1.5);
      c6.append("circle").attr("cx",X(g[1])).attr("cy",y).attr("r",8).attr("fill",c);
      const right=X(h2)+14<380; c6.append("text").attr("x",right?X(h2)+14:X(lo)-14).attr("y",y+6).attr("text-anchor",right?"start":"end").attr("font-size",17).attr("font-weight",600).attr("fill",ink).text(`${g[1].toFixed(1)}, give or take ${(1.96*g[2]).toFixed(1)}`); });
    $("#cap-c6").textContent="Average score for each group, by school-reported race. The width of each box is its margin of error: the wider the box, the less sure NAEP is."; $("#c6-label").textContent="Grade 4 math · national, by race"; return;
  }
  const ph=PH(), top=ph?48:40, rh=ph?20:11.2, nat=MEANS.NT, H=top+51*rh+44;
  c6.attr("viewBox",ph?`0 0 640 ${H}`:"0 0 640 640");
  c6.append("g").attr("class","axis").attr("transform",`translate(0,${top+51*rh+8})`).call(d3.axisBottom(XU).tickValues([220,225,230,235,240,245,250]).tickSize(4)).selectAll("text").attr("font-size",ph?19:13);
  c6.append("rect").attr("x",XU(nat[0]-1.96*nat[1])).attr("width",XU(nat[0]+1.96*nat[1])-XU(nat[0]-1.96*nat[1])).attr("y",top-8).attr("height",51*rh+12).attr("fill",pr).attr("opacity",c6S===0?.3:.12);
  c6.append("line").attr("x1",XU(nat[0])).attr("x2",XU(nat[0])).attr("y1",top-14).attr("y2",top+51*rh+4).attr("stroke",pr).attr("stroke-width",1.5);
  c6.append("text").attr("x",XU(nat[0])).attr("y",top-20).attr("text-anchor","middle").attr("font-size",ph?19:14).attr("font-weight",600).attr("fill",pr).text("nation 237.5");
  const pair2=css("--pair2");
  const fcol = c6S===2 && uncPair ? Object.fromEntries(uncPair.map(c=>[c,you])) : c6S===3 ? {NJ:you,NY:you,VT:pair2,WV:pair2} : null;
  const focus = fcol ? Object.keys(fcol) : null;
  uncSorted.forEach((c,i)=>{ const y=top+i*rh+rh/2, m=MEANS[c][0], se=MEANS[c][1], isF=!!focus&&focus.includes(c), on=!focus||isF, lo=m-1.96*se, h2=m+1.96*se;
    const col=isF?fcol[c]:ink, op=c6S===0?.15:(on?1:.28);
    if(isF) c6.append("rect").attr("x",0).attr("y",y-rh/2).attr("width",640).attr("height",rh).attr("fill",fcol[c]).attr("opacity",.13);
    c6.append("text").attr("x",58).attr("y",y+4).attr("text-anchor","end").attr("font-size",ph?17:10.5).attr("fill",col).attr("font-weight",isF?700:400).attr("opacity",c6S===0?.25:(on?1:.35)).text(c);
    c6.append("line").attr("x1",XU(lo)).attr("x2",XU(h2)).attr("y1",y).attr("y2",y).attr("stroke",col).attr("stroke-width",ph?5:3).attr("stroke-linecap","round").attr("opacity",op);
    c6.append("circle").attr("cx",XU(m)).attr("cy",y).attr("r",ph?5:3.4).attr("fill",col).attr("opacity",op); });
  $("#c6-label").textContent="Grade 4 math · state averages"; $("#cap-c6").textContent="State averages, highest to lowest. Lines: about a 95% range. Red band: the nation.";
}
function uncMark(g){ $("#unc-diff").classList.toggle("is-chosen",g==="diff"); $("#unc-same").classList.toggle("is-chosen",g==="same"); }
function uncAnswer(g){
  const a=uncSel[0].value,b=uncSel[1].value; if(a===b){ $("#unc-result").textContent="Pick two different states."; return; }
  const call=sigCall(a,b); if(!call){ $("#unc-result").textContent="NAEP's comparison for this pair isn't in the data."; return; }
  uncPair=[a,b]; uncMark(g); const diff=call!=="E", right=(g==="diff")===diff, gap=Math.abs(MEANS[a][0]-MEANS[b][0]).toFixed(1);
  ans.sigTries++; if(right) ans.sigRight++; save();
  $("#unc-result").textContent=`${right?"Right.":"Not quite."} ${stName(a)} (${MEANS[a][0].toFixed(1)}) and ${stName(b)} (${MEANS[b][0].toFixed(1)}) are ${gap} points apart. `+(diff?"NAEP says the difference is real.":"NAEP says it can't tell them apart.");
  c6Draw();
}
$("#unc-diff").addEventListener("click",()=>uncAnswer("diff")); $("#unc-same").addEventListener("click",()=>uncAnswer("same"));
uncSel.forEach(s=>s.addEventListener("change",()=>{ uncMark(null); uncPair=[uncSel[0].value,uncSel[1].value]; $("#unc-result").textContent="Make a call."; if(c6S===2) c6Draw(); }));
function c6Step(s){ c6S=s; if(s===2&&!uncPair) uncPair=[uncSel[0].value,uncSel[1].value]; c6Draw(); }

/* ================= Chapter 7: too few ================= */
const c7=d3.select("#fig-c7"); let c7S=0;
function c7Draw(){
  c7.selectAll("*").remove();
  const ph=PH(), A = ph ? {l:70,t:84,cw:80,rh:20} : {l:62,t:64,cw:80,rh:14};
  c7.attr("viewBox",ph?`0 0 640 ${A.t+51*A.rh+44}`:"0 0 640 830");
  const ink=css("--ink"), blank=css("--blank"), sel=ans.state, hi=css("--hi"), you=css("--you");
  GSHORT.forEach((g,j)=>{ const hl=c7S===1?j===5:c7S===2?j===4:true;
    c7.append("text").attr("x",A.l+j*A.cw+A.cw/2).attr("y",A.t-(ph?44:32)).attr("text-anchor","middle").attr("font-size",ph?20:14).attr("font-weight",hl&&c7S>0&&c7S<3?700:400).attr("opacity",hl?1:.35).text(g);
    const n=STATES.filter(s=>REP[s[0]][j]==="1").length;
    c7.append("text").attr("x",A.l+j*A.cw+A.cw/2).attr("y",A.t-14).attr("text-anchor","middle").attr("font-size",ph?17:12).attr("class","muted").attr("opacity",hl?1:.35).text(`${n}/51`); });
  STATES.forEach(([c],r)=>{ const y=A.t+r*A.rh, mine=c===sel;
    if(mine && c7S===3) c7.append("rect").attr("x",0).attr("y",y-1).attr("width",640).attr("height",A.rh).attr("fill",hi).attr("opacity",.7);
    c7.append("text").attr("x",A.l-8).attr("y",y+A.rh-(ph?4:2)).attr("text-anchor","end").attr("font-size",ph?16:10.5).attr("font-weight",mine?700:400).attr("fill",mine?you:ink).text(c);
    REP[c].split("").forEach((v,j)=>{ const hl=c7S===1?j===5:c7S===2?j===4:true;
      c7.append("rect").attr("x",A.l+j*A.cw+10).attr("y",y+1).attr("width",A.cw-20).attr("height",A.rh-2.5).attr("rx",1.5)
        .attr("fill",v==="1"?ink:"none").attr("stroke",v==="1"?ink:blank).attr("stroke-dasharray",v==="1"?null:"2 2").attr("opacity",hl?1:.2); }); });
  const g=c7.append("g").attr("transform",`translate(${A.l},${A.t+51*A.rh+18})`);
  g.append("rect").attr("width",16).attr("height",9).attr("fill",ink); g.append("text").attr("x",24).attr("y",10).attr("font-size",ph?18:13).text("result published");
  g.append("rect").attr("x",ph?226:200).attr("width",16).attr("height",9).attr("fill","none").attr("stroke",blank).attr("stroke-dasharray","2 2"); g.append("text").attr("x",ph?250:224).attr("y",10).attr("font-size",ph?18:13).text("too few to publish");
  $("#cap-c7").textContent="Race as reported by schools, using the 2011 categories.";
  $("#tf-yours").textContent = !sel ? "Pick a state at the start to see it highlighted." : (()=>{ const miss=REP[sel].split("").map((v,j)=>v==="0"?GFULL[j]:null).filter(Boolean);
    return miss.length ? `${stName(sel)} has no published 2024 fourth-grade math result for ${listJoin(miss)} students.` : `${stName(sel)} has a published result for every group.`; })();
}
function c7Step(s){ c7S=s; c7Draw(); }

/* ================= ending ================= */
function endDraw(){
  const st=ans.state, items=[];
  const today=["reading","math","science"];
  items.push(["c1","What's on the test", ans.subjects.length===5 ? `Math is one of three subjects a fourth grader can still be tested on. ${ans.subjects.filter(k=>today.includes(k)).length} of your five picks are among them.` : "Math is one of three subjects a fourth grader can still be tested on."]);
  items.push(["c2","Picked, but not tested","In 2022, schools kept 2 of every 100 fourth graders picked for the math test from taking it. Their scores aren't in the results. In 1992 it was 6."]);
  items.push(["c3","The file about you",`Each student's file here has ${FIELDS.length} lines. ${FIELDS.filter(f=>f.w==="you").length} of them come from the student.`]);
  items.push(["line","Where Proficient begins", ans.line!=null ? `Proficient starts at 249 on a 0 to 500 scale. Your line at ${ans.line} would have made ${Math.round(pctAbove(ans.line))} of every 100 fourth graders nationally Proficient, instead of 39.` : "Proficient starts at 249 on a 0 to 500 scale. Move the line and the number moves with it."]);
  items.push(["c5","One number, two groups","Behind a 26-point gap between two groups, their middle halves overlap from 232 to 249."]);
  if(st && MEANS[st]) items.push(["c6","How sure are we?",`${stName(st)}'s average of ${MEANS[st][0].toFixed(1)} could be ${(1.96*MEANS[st][1]).toFixed(1)} points higher or lower.`]);
  if(st){ const miss=REP[st].split("").map((v,j)=>v==="0"?GFULL[j]:null).filter(Boolean);
    items.push(["c7","Too few to count", miss.length ? `${miss.length} of 7 groups in ${stName(st)} had too few students to publish a result.` : `Every group in ${stName(st)} had a published result.`]); }
  const ol=$("#behind"); ol.innerHTML="";
  items.forEach(([id,t,d],k)=>{ const li=document.createElement("li"); li.innerHTML=`<span class="bn">${k+1}</span><div><b></b><p></p><button type="button" class="link">Revisit</button></div>`;
    li.querySelector("b").textContent=t; li.querySelector("p").textContent=d; li.querySelector("button").addEventListener("click",()=>goTo(id)); ol.appendChild(li); });
}
Object.assign(H,{c1:c1Step,c2:c2Step,c3:c3Step,c5:c5Step,c6:c6Step,c7:c7Step});
const _ag=applyGates;
applyGates=function(){ $("#st-c1").classList.toggle("gated",ans.subjects.length!==5); $("#st-c2").classList.toggle("gated",ans.excl==null); _ag(); };
syncPicks(); c1Draw(); c1Compare(); c2Guess(); exSync(); c2Draw(); c3Step(-1); c5Draw(); c6Draw(); c7Draw(); endDraw();

/*__ENDINGS__*/
