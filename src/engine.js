(function(){
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const PH = () => matchMedia("(max-width:820px)").matches;
const V = window.VARIANT || {};
function store(k,v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k,JSON.stringify(v)); }catch(e){ return null; } }
let YOU = store("rcp-you"); if(typeof YOU!=="number"){ YOU = 37; store("rcp-you",YOU); }

/*__STATES__*/
/*__NAT__*/
// 2024 grade 4 math, percent at or above Proficient, public schools (NAEP Data Service, retrieved 2026-11-18)
const PROF=/*__PROF__*/;
function cdf(x){ const p=NAT.pts; if(x<=p[0][0]) return p[0][1]; for(let i=1;i<p.length;i++){ if(x<=p[i][0]){const [x0,y0]=p[i-1],[x1,y1]=p[i]; return y0+(y1-y0)*(x-x0)/(x1-x0);} } return p[p.length-1][1]; }
function icdf(q){ const p=NAT.pts; for(let i=1;i<p.length;i++){ if(q<=p[i][1]){const [x0,y0]=p[i-1],[x1,y1]=p[i]; return x0+(x1-x0)*(q-y0)/(y1-y0);} } return p[p.length-1][0]; }
const pctAbove = x => 100 - cdf(x);

/* ---------- faces ---------- */
/*__FACES__*/
function gridPos(i,cols,cell,ox,oy){ return [ox+(i%cols)*cell+cell/2, oy+Math.floor(i/cols)*cell+cell/2]; }
const SW = V.faceSw || 1;
const YC = V.youWord || "blue";

/* ---------- answers ---------- */
const ans = Object.assign({state:null, guess:null, line:null}, store("rcp-ans")||{});
window.RC_ANS=()=>ans;  // read-only view for the optional analytics layer (rc-track.js)
function save(){ store("rcp-ans",ans); }
const sname = () => (STATES.find(s=>s[0]===ans.state)||["","the state you pick"])[1];
const realN = () => ans.state ? Math.round(PROF[ans.state]) : 0;

/* ---------- state picker ---------- */
/* tile map: one square per state, laid out roughly where each state sits */
const TILE={AK:[0,0],ME:[11,0],VT:[10,1],NH:[11,1],WA:[1,2],ID:[2,2],MT:[3,2],ND:[4,2],MN:[5,2],IL:[6,2],WI:[7,2],MI:[8,2],NY:[9,2],RI:[10,2],MA:[11,2],
  OR:[1,3],NV:[2,3],WY:[3,3],SD:[4,3],IA:[5,3],IN:[6,3],OH:[7,3],PA:[8,3],NJ:[9,3],CT:[10,3],CA:[1,4],UT:[2,4],CO:[3,4],NE:[4,4],MO:[5,4],KY:[6,4],WV:[7,4],VA:[8,4],MD:[9,4],DE:[10,4],
  AZ:[2,5],NM:[3,5],KS:[4,5],AR:[5,5],TN:[6,5],NC:[7,5],SC:[8,5],DC:[9,5],OK:[4,6],LA:[5,6],MS:[6,6],AL:[7,6],GA:[8,6],HI:[0,7],TX:[4,7],FL:[9,7]};
const mapG=d3.select("#map").append("g").attr("class","ink");
const T=50, G=4;
const tiles=mapG.selectAll("g.tile").data(STATES).join("g").attr("class","tile")
  .attr("transform",d=>`translate(${TILE[d[0]][0]*T},${TILE[d[0]][1]*T+12})`)
  .attr("tabindex",0).attr("role","button").attr("aria-label",d=>d[1]);
tiles.append("rect").attr("x",G/2).attr("y",G/2).attr("width",T-G).attr("height",T-G).attr("rx",7);
tiles.append("text").attr("class","ab").attr("x",T/2).attr("y",T/2+5).attr("text-anchor","middle").attr("font-size",14).text(d=>d[0]);
tiles.append("title").text(d=>d[1]);
let introS=0, introSeen=false;
function introDraw(){
  const ink=css("--face"), you=css("--you"), paper=css("--face-fill");
  const live = introS===2;
  if(!introSeen){ introSeen=true;
    tiles.attr("opacity",0).transition().delay(d=>TILE[d[0]][0]*45+TILE[d[0]][1]*25).duration(500).attr("opacity",1); }
  tiles.classed("same",introS===1);
  d3.select("#map").classed("live",live);
  tiles.attr("tabindex",live?0:-1).attr("aria-disabled",live?null:"true");
  $("#cap-map").textContent = introS===0 ? "50 states and D.C. Each one tests a sample of a few thousand fourth graders." : introS===1 ? "Same test, same rules, everywhere." : "Choose a state.";
  $("#map-label").textContent = introS===2 && ans.state ? `You picked ${sname()}` : "50 states and D.C.";
}
function pickState(c){
  if(ans.state!==c){ ans.guess=null; $("#guess-status").textContent=""; }
  ans.state=c; save(); paintMap(); syncNames(); gSync(); openDraw(); applyGates();
}
const sel=$("#state");
STATES.forEach(([c,n])=>{ const o=document.createElement("option"); o.value=c; o.textContent=n; sel.appendChild(o); });
sel.addEventListener("change",()=>{ if(sel.value) pickState(sel.value); });
tiles.on("click",(e,d)=>{ if(introS===2) pickState(d[0]); }).on("keydown",(e,d)=>{ if(introS===2 && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); pickState(d[0]); } });
function paintMap(){
  sel.value=ans.state||"";
  tiles.classed("on",d=>d[0]===ans.state).attr("aria-pressed",d=>String(d[0]===ans.state));
  const go=$("#pick-go");
  if(ans.state){ $("#pick-msg").innerHTML=`You picked <b>${sname()}</b>. You can change it any time.`; go.hidden=false; go.textContent=`Continue with ${sname()}`; }
  if(typeof introS!=="undefined" && introS===2) $("#map-label").textContent = ans.state ? `You picked ${sname()}` : "50 states and D.C.";
}
$("#pick-go").addEventListener("click",e=>{ e.preventDefault(); const c=$("#guess-step .card"); window.scrollTo({top:c.getBoundingClientRect().top+scrollY-innerHeight*0.35,behavior:"smooth"}); });
function syncNames(){
  $$(".sname").forEach(el=>el.textContent=sname());
  $("#real").textContent=realN(); $$(".real-n").forEach(el=>el.textContent=realN());
  $("#open-label").textContent=`100 fourth graders in ${sname()}`;
  $("#real-text").textContent = ans.guess==null ? `That is the share of fourth graders in ${sname()} at or above Proficient.` :
    `That is the share of fourth graders in ${sname()} at or above Proficient. You guessed ${ans.guess}, ${ans.guess===realN()?"exactly right.":`${Math.abs(ans.guess-realN())} points off the real number.`}`;
}

/* ---------- gates ---------- */
function setLock(btn, locked, ready){ btn.classList.toggle("is-locked",locked); btn.textContent = locked ? "Locked in" : ready; btn.disabled=locked; }
function applyGates(){
  $("#st-open").classList.toggle("gated", ans.guess==null);
  $("#st-open").classList.toggle("nostate", !ans.state);
  $("#st-line").classList.toggle("gated", ans.line==null);
  onScroll();
}

/* ---------- OPENING figure ---------- */
const og=d3.select("#fig-open").append("g").attr("class","ink");
const CELL=50, OX=10, OY=10;
const openDots=addFaces(og,d3.range(100),false).attr("transform",i=>`translate(${gridPos(i,10,CELL,OX,OY).join(",")})`);
const guessPath=og.append("path").attr("class","guess-edge").attr("fill","none").attr("stroke-linecap","round").attr("stroke-linejoin","round");
const guessLbl=og.append("text").attr("class","edge-lbl").attr("font-size",13);
function edge(k){ k=Math.max(0,Math.min(100,k)); const r=Math.floor(k/10), c=k%10, X=x=>OX+x*CELL, Y=y=>OY+y*CELL;
  if(k===100) return `M${X(0)},${Y(10)} L${X(10)},${Y(10)}`;
  if(c===0) return `M${X(0)},${Y(r)} L${X(10)},${Y(r)}`;
  return `M${X(0)},${Y(r+1)} L${X(c)},${Y(r+1)} L${X(c)},${Y(r)} L${X(10)},${Y(r)}`; }
let openS=0;
function openDraw(){
  const ink=css("--face"), you=css("--you"), prog=css("--above"), paper=css("--face-fill");
  const g = openS>=1 ? (openS===1 ? +$("#guess").value : ans.guess) : null;
  const reveal = openS>=2 && ans.guess!=null;
  const r = realN();
  paintFaces(openDots,i=>{
    const isReal = reveal && i<r;
    return {r:17, c: isReal?prog:ink, sw:(isReal?1.9:1.5)*SW, fill: isReal?prog:paper, fillOp: isReal?0.22:1, op: openS===0?0.55:(reveal&&!isReal?0.5:1)};
  });
  guessPath.attr("d", g==null?null:edge(g)).attr("stroke",you).attr("stroke-width",3.5*SW).attr("opacity",g==null?0:1);
  if(g!=null){ const rr=Math.floor(g/10); guessLbl.attr("x",OX+10*CELL-4).attr("y",Math.max(16,OY+rr*CELL-6)).attr("text-anchor","end").attr("fill",you).text(`your guess · ${g}`).attr("opacity",1); } else guessLbl.attr("opacity",0);
  $("#cap-open").textContent = openS===0 ? "Each face stands for 1 of every 100 fourth graders." :
    openS===1 ? `The ${YC} edge is your guess. Faces above it are the ones you'd call Proficient.` :
    reveal ? `Filled faces: the ${r} of every 100 NAEP reported. ${YC[0].toUpperCase()+YC.slice(1)} edge: your guess.` : "";
}
const gR=$("#guess");
if(ans.guess!=null) gR.value=ans.guess;
function gSync(){ $("#gval").textContent=gR.value; setLock($("#guess-lock"), ans.guess!=null && ans.guess===+gR.value, ans.guess!=null?"Update my guess":"Lock in my guess"); }
gR.addEventListener("input",()=>{ gSync(); if(openS===1) openDraw(); });
$("#guess-lock").addEventListener("click",()=>{ ans.guess=+gR.value; save(); gSync(); syncNames(); $("#guess-status").textContent=`Locked in at ${ans.guess}.`; applyGates(); });
if(ans.guess!=null) $("#guess-status").textContent=`Locked in at ${ans.guess}.`;

/* ---------- PROLOGUE figure ---------- */
const pg=d3.select("#fig-pro").append("g").attr("class","ink");
const proDots=addFaces(pg,d3.range(100),false).attr("transform",i=>`translate(${gridPos(i,10,CELL,OX,OY).join(",")})`);
let proS=0;
function proDraw(){ const you=css("--you"), ink=css("--face"), paper=css("--face-fill");
  paintFaces(proDots,i=>({r:i===YOU?19:16, c:i===YOU?you:ink, sw:(i===YOU?2.6:1.5)*SW, fill:i===YOU?you:paper, fillOp:i===YOU?0.18:1, op: proS===0 ? (i===YOU?1:0.07) : (i===YOU?1:0.75)}));
  $("#cap-pro").textContent = proS===0 ? "You." : proS===1 ? `100 students in the sample. You are the ${YC} face.` : proS===2 ? `One number for ${sname()}. One file for each of you.` : "Your answers join everyone else's.";
  $("#pro-tag").textContent = proS===0 ? "Test day · 9:02 am" : proS===1 ? "Selected: 100" : proS===2 ? "Two records" : "Test day · 3:15 pm";
}
/* chooser */
function curStyle(){ return MYSTYLE || {hair:(YOU*5)%HAIR.length, mouth:(YOU*7)%3, acc:[0,1,0,2,0,0,3,0][(YOU*3)%8]}; }
function miniOpt(svg,st){ const g=d3.select(svg).append("g"); const f=addFaces(g,[YOU],false); f.each(function(){ const el=d3.select(this); el.select(".hair").attr("d",HAIR[st.hair].d).attr("stroke-dasharray",HAIR[st.hair].dash||null); el.select(".mouth").attr("d",MOUTH[st.mouth].d); drawAcc(el,st.acc); });
  paintFaces(f,()=>({r:12,c:css("--ink"),sw:1.5*SW,fill:css("--face-fill")})); }
function buildChooser(){
  const cs=curStyle();
  [["#ch-hair","hair",HAIR],["#ch-mouth","mouth",MOUTH],["#ch-acc","acc",ACC]].forEach(([s,key,list])=>{
    const box=$(s); box.innerHTML="";
    list.forEach((o,k)=>{ const b=document.createElement("button"); b.type="button"; b.title=o.n; b.setAttribute("aria-label",o.n); b.setAttribute("aria-pressed",String(cs[key]===k));
      const sv=document.createElementNS("http://www.w3.org/2000/svg","svg"); sv.setAttribute("viewBox","-17 -20 34 34"); b.appendChild(sv); box.appendChild(b);
      miniOpt(sv,Object.assign({},cs,{[key]:k}));
      b.addEventListener("click",()=>{ MYSTYLE=Object.assign({},curStyle(),{[key]:k}); store("rc-style",MYSTYLE); buildChooser(); applyStyle(proDots); applyStyle(openDots); proDraw(); });
    }); });
  const pv=d3.select("#me-preview"); pv.selectAll("*").remove(); const g=pv.append("g").attr("class","ink"); const f=addFaces(g,[YOU],false);
  paintFaces(f,()=>({r:22,c:css("--you"),sw:2.4*SW,fill:css("--you"),fillOp:.14}));
}

/* ---------- THE LINE figure ---------- */
const a5=d3.select("#fig-line"); const a5g=a5.append("g").attr("class","ink");
const X5=d3.scaleLinear().domain([170,300]).range([40,600]);
const dots5=d3.range(100).map(i=>{ const q=i+0.5; if(q<10) return {i,zone:"lo",q}; if(q>NAT.pts[NAT.pts.length-1][1]) return {i,zone:"hi",q}; return {i,zone:"mid",q,x:icdf(q)}; });
(function(){ const bins={}; dots5.forEach(d=>{ if(d.zone==="mid"){ const b=Math.floor(d.x/4); bins[b]=(bins[b]||0); d.bx=X5(b*4+2); d.stack=bins[b]++; } });
  let lo=0,hi=0; dots5.forEach(d=>{ if(d.zone==="lo"){ d.bx=X5(176)+(lo%2)*14; d.stack=Math.floor(lo/2); lo++; } if(d.zone==="hi"){ d.bx=X5(290)+(hi%2)*14; d.stack=Math.floor(hi/2); hi++; } }); })();
// "you" sits near the middle of the crowd: the dot whose rank matches your face's number
const YOUDOT = dots5.find(d=>d.i===52) || dots5[50];
const BASE5=330;
const ax=a5g.append("g").attr("class","axis").attr("transform",`translate(0,${BASE5+14})`).call(d3.axisBottom(X5).tickValues([180,200,220,240,260,280,300]).tickSize(4));
ax.selectAll("text").attr("font-size",11);
a5g.append("text").attr("x",X5(176)+7).attr("y",BASE5+52).attr("text-anchor","middle").attr("font-size",10).attr("class","muted lbl-lo").text("lowest 10%: under 191");
a5g.append("text").attr("x",X5(290)+7).attr("y",BASE5+52).attr("text-anchor","middle").attr("font-size",10).attr("class","muted lbl-hi").text("top 9%: 282+");
const d5=a5g.append("g").selectAll("circle").data(dots5).join("circle").attr("r",6.2).attr("cx",X5(NAT.mean)).attr("cy",BASE5);
const meanG=a5g.append("g"); meanG.append("line").attr("y1",40).attr("y2",BASE5+10).attr("stroke-width",2);
meanG.append("text").attr("y",32).attr("text-anchor","middle").attr("font-size",12).attr("font-weight",600).text("average 237");
const lineG=a5g.append("g").attr("opacity",0); lineG.append("line").attr("y1",60).attr("y2",BASE5+10).attr("stroke-width",3);
lineG.append("text").attr("class","lt").attr("y",52).attr("text-anchor","middle").attr("font-size",12).attr("font-weight",600);
const realG=a5g.append("g").attr("opacity",0);
[["Basic",214],["Proficient",249],["Advanced",282]].forEach(([n,v],k)=>{ const g=realG.append("g").attr("transform",`translate(${X5(v)},0)`);
  g.append("line").attr("y1",80).attr("y2",BASE5+10).attr("stroke-width",n==="Proficient"?3:1.5).attr("stroke-dasharray",n==="Proficient"?null:"5 4").attr("class","rl");
  g.append("text").attr("y",72).attr("text-anchor","middle").attr("font-size",11).attr("font-weight",n==="Proficient"?700:400).text(`${n} ${v}`); });
let lineS=0;
function lineDraw(){
  const ink=css("--ink"), you=css("--you"), prog=css("--prog"), above=css("--above"), mut=css("--dot");
  meanG.attr("transform",`translate(${X5(NAT.mean)},0)`).select("line").attr("stroke",ink); meanG.select("text").attr("fill",ink);
  const spread=lineS>=1;
  d5.transition().duration(spread?900:500).attr("cx",d=>spread?d.bx:X5(NAT.mean)+(d.i%10-5)*1.2).attr("cy",d=>spread?BASE5-d.stack*13:BASE5-Math.floor(d.i/10)*1.5);
  a5g.selectAll(".lbl-lo,.lbl-hi").attr("opacity",spread?1:0);
  meanG.attr("opacity",lineS===0?1:.35);
  const userLine = lineS===2 ? +$("#pl").value : (lineS>=3 && ans.line!=null ? ans.line : null);
  lineG.attr("opacity",userLine!=null?1:0).attr("transform",`translate(${X5(userLine||237)},0)`);
  lineG.select("line").attr("stroke",you); lineG.select("text").attr("fill",you).text(userLine!=null?`your line ${userLine}`:"");
  const showReal = lineS>=3 && ans.line!=null;
  realG.attr("opacity",showReal?1:0); realG.selectAll("line.rl").attr("stroke",prog); realG.selectAll("text").attr("fill",prog);
  const cut = lineS===2 ? userLine : (showReal ? 249 : null);
  d5.attr("fill",d=>{ const ab = cut!=null && (d.zone==="hi" || (d.zone==="mid" && d.x>=cut)); return ab?above:mut; })
    .attr("stroke",d=> d===YOUDOT && spread ? you : "none").attr("stroke-width",3).attr("opacity",spread?1:.3);
  $("#cap-line").textContent = lineS===0 ? "One number." : lineS===1 ? "100 dots, each 1 of every 100 fourth graders. Ringed: you." : lineS===2 ? "Filled dots are at or above your line." : "Filled dots are at or above Proficient.";
  $("#line-tag").textContent = lineS>=3 && showReal ? "Board's line: 249" : userLine!=null ? `Your line: ${userLine}` : "Score scale";
}
const plR=$("#pl");
if(ans.line!=null) plR.value=ans.line;
function plHead(){ const v=+plR.value; $("#pl-head").innerHTML=`${Math.round(pctAbove(v))}<small> of every 100 would be Proficient</small>`; if(lineS===2) lineDraw(); }
function plSync(){ setLock($("#pl-lock"), ans.line!=null && ans.line===+plR.value, ans.line!=null?"Update my line":"Lock in my line"); }
function plCompare(){ const v=ans.line; if(v==null){ $("#pl-compare").textContent=""; return; } const p=Math.round(pctAbove(v)), d=Math.abs(p-39);
  $("#pl-compare").textContent = d===0 ? `Your line at ${v} lands on the same share as the Board's: ${p} of every 100.` : `Your line at ${v} would make ${p} of every 100 Proficient, ${d} ${p>39?"more":"fewer"} than the Board's line. Same students, same answers, a different headline.`; }
plR.addEventListener("input",()=>{ plHead(); plSync(); });
$("#pl-lock").addEventListener("click",()=>{ ans.line=+plR.value; save(); $("#pl-status").textContent=`Locked in at ${ans.line}.`; plSync(); plCompare(); applyGates(); });
if(ans.line!=null) $("#pl-status").textContent=`Locked in at ${ans.line}.`;

/* ---------- scroll engine ---------- */
const H={intro:s=>{introS=s;introDraw();}, open:s=>{openS=s;openDraw();}, prologue:s=>{proS=s;proDraw();}, line:s=>{lineS=s;lineDraw();plCompare();}};
const SECS=$$("section.sec").map(sec=>({id:sec.dataset.sec,sec,steps:Array.from(sec.querySelectorAll(".steps:not(#st-intro) .step"))}));
SECS.unshift({id:"intro",sec:$("#sc-intro"),steps:Array.from(document.querySelectorAll("#st-intro .step"))});
const cur={}; let ticking=false;
function syncScroll(){
  ticking=false;
  const vh=window.innerHeight, line=vh*(PH()?0.72:(V.readLine||0.62));
  let activeSec=null;
  SECS.forEach(({id,sec,steps})=>{
    const r=sec.getBoundingClientRect(); if(r.top<vh*0.5 && r.bottom>vh*0.5) activeSec=id;
    if(r.bottom<0||r.top>vh) return;
    let idx=null, el=null;
    steps.forEach((st,i)=>{ if(st.offsetParent===null) return; const c=st.querySelector(".card")||st; const n=+st.dataset.step;
      if(idx===null || c.getBoundingClientRect().top<line){ idx=n; el=st; } });
    if(idx===null) return;
    steps.forEach(st=>st.classList.toggle("is-active",st===el));
    if(cur[id]!==idx){ cur[id]=idx; if(H[id]) H[id](idx); }
  });
  const railSec = activeSec==="intro" ? "open" : activeSec;
  $$(".rail a").forEach(a=>a.classList.toggle("on",a.dataset.sec===railSec));
  document.body.classList.toggle("rail-on", activeSec!=null);
  document.body.classList.toggle("scrolled", window.scrollY>40);
  if(V.onScroll) V.onScroll(window.scrollY, vh);
}
function onScroll(){ if(!ticking){ ticking=true; requestAnimationFrame(syncScroll); } }
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",onScroll);

/*__CHAPTERS__*/
const _ps=pickState; pickState=function(c){ _ps(c); uncDefaults(); c7Draw(); endDraw(); endHooks.forEach(f=>f(c)); };
$("#pl-lock").addEventListener("click",endDraw);
/* ---------- start ---------- */
if(V.hero) V.hero({addFaces,paintFaces,css,YOU,SW});
paintMap(); introDraw(); buildChooser(); syncNames(); gSync(); plSync(); plHead(); openDraw(); proDraw(); lineDraw(); plCompare(); applyGates();
})();
