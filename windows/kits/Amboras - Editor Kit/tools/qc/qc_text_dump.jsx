var LOGF="/Volumes/1TB /Action Axis/Amboras/AE/scripts/qc_txt.txt";
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/AE/scripts/v4_lib.jsx"));
function main(){var f=new File("/PATH/TO/used_comps.txt");f.open("r");var names=f.read().split("\n");f.close();
 for(var n=0;n<names.length;n++){if(!names[n])continue;var c=comp(names[n]);if(!c){W("nocomp "+names[n]);continue;}var s=[];
  for(var i=1;i<=c.numLayers;i++){var L=c.layer(i);if(!(L instanceof TextLayer)||!L.enabled)continue;var t=L.property("Source Text").value.text;s.push(t.replace(/[\r\n]+/g," / "));}
  W(names[n]+": "+s.join(" | "));}}
try{main();}catch(e){W("ERR "+e+" line "+e.line);}
