// amb_reveal.jsx - NEW beat comp (first build) from a JSON cfg: dictation reveal of a prompt - input-coloured patches
// hide the prompt lines and pull back left->right in step with the words he reads. cfg path in reveal_cfgpath.txt
var LG=new File("/Volumes/1TB /Action Axis/Amboras/AE/scripts/reveal_log.txt");LG.open("w");LG.close();function log(s){LG.open("a");LG.writeln(s);LG.close();}
function F(n){for(var i=1;i<=app.project.numItems;i++)if(app.project.item(i).name==n)return app.project.item(i);}
app.beginUndoGroup("prompt reveal");
try{
 var pf=new File("/Volumes/1TB /Action Axis/Amboras/AE/scripts/reveal_cfgpath.txt");pf.open("r");var path=pf.read().replace(/\s+$/,"");pf.close();
 var f=new File(path);f.open("r");var C=eval("("+f.read()+")");f.close();
 if(F(C.name))throw new Error("exists "+C.name);
 var FPS=24000/1001,fd=1/FPS;var c=app.project.items.addComp(C.name,3840,2160,1,C.dur*fd,FPS);
 for(var i=1;i<=app.project.numItems;i++)if(app.project.item(i) instanceof FolderItem&&app.project.item(i).name=="FX")c.parentFolder=app.project.item(i);
 for(var k=0;k<C.rows.length;k++){var r=C.rows[k],w=r.right-r.left,h=r.y1-r.y0;
  var S=c.layers.addShape();S.name="hide line "+(k+1);var g=S.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
  var rc=g.addProperty("ADBE Vector Shape - Rect");rc.property("ADBE Vector Rect Size").setValue([w,h]);rc.property("ADBE Vector Rect Position").setValue([-w/2,0]);
  g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([r.bg[0]/255,r.bg[1]/255,r.bg[2]/255]);
  S.transform.anchorPoint.setValue([0,0]);S.transform.position.setValue([r.right,(r.y0+r.y1)/2]);
  var sc=S.transform.scale;for(var j=0;j<r.keys.length;j++)sc.setValueAtTime(r.keys[j][0]*fd,[r.keys[j][1],100]);
  for(var j=1;j<=sc.numKeys;j++)sc.setInterpolationTypeAtKey(j,KeyframeInterpolationType.LINEAR);}
 app.project.save();log("built "+C.name+" "+C.dur+"f");
}catch(e){log("ERR "+e+" "+e.line);}
app.endUndoGroup();
