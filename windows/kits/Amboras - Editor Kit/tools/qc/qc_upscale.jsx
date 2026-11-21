var LOGF="/Volumes/1TB /Action Axis/Amboras/AE/scripts/qc_ae.txt";
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/AE/scripts/v4_lib.jsx"));
function main(){var used={};
 for(var i=1;i<=app.project.numItems;i++){var c=app.project.item(i);if(!(c instanceof CompItem))continue;
  for(var j=1;j<=c.numLayers;j++){var L=c.layer(j);if(!L.enabled)continue;var s=L.source;if(!(s instanceof FootageItem)||!s.file)continue;
   var sc=L.transform.scale.value[0];var dispW=s.width*sc/100*(L.parent&&L.parent.transform?L.parent.transform.scale.value[0]/100:1);
   var k=c.name+"|"+L.name;if(s.width<1||s.mainSource instanceof SolidSource)continue;
   if(sc>100.5||dispW>s.width*1.05)W("UPSCALED "+c.name+" | "+L.name+" | "+s.name+" "+s.width+"x"+s.height+" scale "+sc.toFixed(0)+" disp~"+Math.round(dispW));}}
 W("done");}
try{main();}catch(e){W("ERR "+e+" line "+e.line);}
