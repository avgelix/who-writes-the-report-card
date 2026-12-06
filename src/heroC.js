window.VARIANT={faceSw:1.15,readLine:.6,youWord:"gold",hero:function(h){
  const svg=d3.select("#rowfaces"); const g=svg.append("g").attr("class","ink");
  const ids=[4,19,26,h.YOU,41,58,63,72,85,97,8,30];
  const f=h.addFaces(g,ids,false).attr("transform",(d,k)=>`translate(${34+k*63},${48+(k%2?6:-4)})`);
  h.paintFaces(f,d=>({r:24,c:d===h.YOU?h.css("--you"):h.css("--face"),sw:d===h.YOU?2.6:1.8,fill:h.css("--face-fill")}));
}};
