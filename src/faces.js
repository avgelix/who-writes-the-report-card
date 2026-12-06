const TUFTS=(function(){ let d=""; for(let a=-155;a<=-25;a+=26){ const t=a*Math.PI/180; d+=`M${(Math.cos(t)*1.02).toFixed(2)},${(Math.sin(t)*1.02).toFixed(2)} L${(Math.cos(t)*1.34).toFixed(2)},${(Math.sin(t)*1.34).toFixed(2)} `; } return d; })();
const HAIR=[
 {n:"Spiky",d:"M-0.8,-0.6 L-0.62,-1.22 L-0.38,-0.9 L-0.12,-1.34 L0.12,-0.94 L0.38,-1.3 L0.6,-0.88 L0.82,-1.16 L0.86,-0.52"},
 {n:"Tufts",d:TUFTS},
 {n:"Curly",d:"M-0.94,-0.34 c-0.28,-0.22 0,-0.62 0.26,-0.44 c-0.06,-0.36 0.36,-0.5 0.46,-0.22 c0.08,-0.34 0.5,-0.34 0.46,-0.02 c0.24,-0.24 0.56,0.02 0.38,0.28 c0.22,0.02 0.24,0.3 0.08,0.4"},
 {n:"Bangs",d:"M-0.99,-0.1 C-0.9,-1.25 0.9,-1.25 0.99,-0.1 M-0.78,-0.62 Q-0.2,-0.32 0.22,-0.96 Q0.5,-0.55 0.86,-0.52"},
 {n:"Flick",d:"M0.05,-1 C0.1,-1.48 0.58,-1.52 0.78,-1.3 M0.05,-1 C-0.06,-1.38 -0.42,-1.42 -0.52,-1.2"},
 {n:"None",d:""},
 {n:"Cowlick",d:"M0,-1 C-0.06,-1.38 0.32,-1.48 0.38,-1.2"},
 {n:"Swoop",d:"M-0.96,-0.28 C-0.82,-1.22 0.32,-1.32 0.96,-0.5 C0.5,-0.82 -0.3,-0.88 -0.96,-0.28"},
 {n:"Puff",d:"M-1.02,-0.2 C-1.45,-0.6 -1.0,-1.35 -0.45,-1.22 C-0.25,-1.6 0.35,-1.6 0.5,-1.22 C1.05,-1.35 1.45,-0.6 1.02,-0.2"},
 {n:"Buzz",d:"M-0.86,-0.52 A1.06,1.06 0 0 1 0.86,-0.52",dash:"1 3"},
 {n:"Ridge",d:"M-0.22,-0.98 L-0.13,-1.4 L0,-1.02 L0.13,-1.42 L0.22,-0.98"},
 {n:"Long",d:"M-0.95,-0.3 C-0.9,-1.25 0.9,-1.25 0.95,-0.3 L1.06,0.75 M-0.95,-0.3 L-1.06,0.75"},
 {n:"Wavy",d:"M-0.92,-0.48 q0.16,-0.4 0.31,-0.12 q0.16,-0.44 0.31,-0.14 q0.16,-0.44 0.31,-0.12 q0.16,-0.44 0.31,-0.12 q0.18,-0.38 0.32,-0.02"},
 {n:"Beanie",d:"M-0.98,-0.32 C-0.98,-1.3 0.98,-1.3 0.98,-0.32 Z M-1.08,-0.32 L1.08,-0.32 M-0.13,-1.12 a0.13,0.13 0 1,0 0.26,0 a0.13,0.13 0 1,0 -0.26,0"}
];
const MOUTH=[{n:"Smile",d:"M-0.42,0.22 Q0,0.62 0.42,0.22"},{n:"Grin",d:"M-0.42,0.18 Q0,0.72 0.42,0.18 Z"},{n:"Small",d:"M-0.22,0.3 Q0,0.46 0.22,0.3"},{n:"Oh",d:"M-0.1,0.34 a0.1,0.12 0 1,0 0.2,0 a0.1,0.12 0 1,0 -0.2,0"}];
const ACC=[{n:"Nothing"},{n:"Glasses"},{n:"Freckles"},{n:"Bandage"}];
let MYSTYLE=store("rc-style");
const idOf=d=>typeof d==="number"?d:d.i;
function styleOf(id){ if(id===YOU && MYSTYLE) return MYSTYLE; return {hair:(id*5)%HAIR.length, mouth:(id*7)%3, acc:[0,1,0,2,0,0,3,0][(id*3)%8]}; }
function drawAcc(f,acc){
  const g=f.select(".acc"); g.selectAll("*").remove();
  if(acc===1){ [-0.32,0.32].forEach(x=>g.append("circle").attr("cx",x).attr("cy",-0.12).attr("r",0.22)); g.append("path").attr("d","M-0.1,-0.12 L0.1,-0.12 M-0.54,-0.14 L-0.96,-0.26 M0.54,-0.14 L0.96,-0.26"); }
  if(acc===2){ [[-0.55,0.1],[-0.45,0.2],[-0.62,0.22],[0.55,0.1],[0.45,0.2],[0.62,0.22]].forEach(([x,y])=>g.append("circle").attr("class","fk").attr("cx",x).attr("cy",y).attr("r",0.035)); }
  if(acc===3){ g.append("path").attr("d","M0.38,-0.62 L0.74,-0.42 M0.46,-0.72 L0.66,-0.32"); }
  g.selectAll("circle,path").attr("fill","none").attr("vector-effect","non-scaling-stroke").attr("stroke-linecap","round");
}
function applyStyle(g){
  g.each(function(d){ const el=d3.select(this), st=styleOf(idOf(d)), h=HAIR[st.hair];
    el.select(".hair").attr("d",h.d).attr("stroke-dasharray",h.dash||null);
    el.select(".mouth").attr("d",MOUTH[st.mouth].d);
    if(!el.select(".acc").empty()) drawAcc(el,st.acc); });
}
function addFaces(parent,data,mini){
  const g=parent.selectAll("g.face").data(data).join("g").attr("class","face");
  const f=g.append("g").attr("class","fi");
  f.append("circle").attr("class","ring").attr("r",mini?1.6:1.5).attr("fill","none").attr("opacity",0);
  f.append("circle").attr("class","head").attr("r",1);
  if(!mini){ f.append("path").attr("class","hair").attr("fill","none"); f.append("g").attr("class","acc"); }
  [-0.32,0.32].forEach(x=>f.append("circle").attr("class","eye").attr("cx",x).attr("cy",-0.12).attr("r",mini?0.14:0.1));
  f.append("path").attr("class","mouth").attr("fill","none");
  f.selectAll("circle.head,circle.ring,path").attr("vector-effect","non-scaling-stroke").attr("stroke-linecap","round").attr("stroke-linejoin","round");
  if(mini) g.each(function(){ d3.select(this).select(".mouth").attr("d",MOUTH[0].d); }); else applyStyle(g);
  return g;
}
function paintFaces(g,fn){
  g.each(function(d){ const o=fn(d), el=d3.select(this), you=css("--you"), sw=o.sw||1.8, faded=o.dash?0.5:1;
    if(!el.classed("pending")) el.select(".fi").attr("transform",`scale(${o.r})`);
    el.select(".head").attr("stroke",o.c).attr("stroke-width",sw).attr("fill",o.fill||css("--paper")).attr("fill-opacity",o.fillOp??1).attr("stroke-dasharray",o.dash||null);
    el.select(".hair").attr("stroke",o.c).attr("stroke-width",sw*0.9).attr("opacity",faded);
    el.selectAll(".acc path,.acc circle").attr("stroke",o.c).attr("stroke-width",sw*0.75).attr("opacity",faded);
    el.selectAll(".acc .fk").attr("fill",o.c).attr("stroke","none");
    el.selectAll(".eye").attr("fill",o.c).attr("opacity",faded);
    el.select(".mouth").attr("stroke",o.c).attr("stroke-width",sw).attr("opacity",faded);
    el.select(".ring").attr("stroke",you).attr("stroke-width",3).attr("opacity",o.you?1:0);
    el.transition().duration(500).attr("opacity",o.op??1);
  });
}
