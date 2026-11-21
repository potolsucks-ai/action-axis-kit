var LOGF="/Volumes/1TB /Action Axis/Amboras/AE/scripts/v5_tease.txt";
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/AE/scripts/v4_lib.jsx"));
$.evalFile(new File("~/.claude/skills/smooth-motion/smooth_kit.jsx"));
var c;
function rrect(name,w,h,r,fill,stroke,sw,pos){var s=c.layers.addShape();s.name=name;var g=s.property("Contents").addProperty("ADBE Vector Group");
 var rc=g.property("Contents").addProperty("ADBE Vector Shape - Rect");rc.property("ADBE Vector Rect Size").setValue([w,h]);rc.property("ADBE Vector Rect Roundness").setValue(r);
 if(stroke){var st=g.property("Contents").addProperty("ADBE Vector Graphic - Stroke");st.property("ADBE Vector Stroke Color").setValue(stroke);st.property("ADBE Vector Stroke Width").setValue(sw);}
 if(fill){g.property("Contents").addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(fill);}
 s.transform.position.setValue(pos);return s;}
function main(){
 var NAME="TEASE_StoreClone_051",DUR=47;var ex=comp(NAME);if(ex){ex.remove();W("removed old");}
 c=app.project.items.addComp(NAME,3840,2160,1,DUR*1001/24000,24000/1001);
 var bg=rrect("BG mint",3840,2160,0,[0.871,0.980,0.882],null,0,[1920,1080]);
 var glow=c.layers.addShape();glow.name="BG glow";var gg=glow.property("Contents").addProperty("ADBE Vector Group");
 gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([3600,2000]);
 glow.property("Contents").property(1).property("Contents").addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.933,0.961,0.933]);
 glow.transform.position.setValue([1920,1080]);glow.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property(1).setValue(400);W("bg");
 // footage
 var ft=null;for(var i=1;i<=app.project.numItems;i++){var it=app.project.item(i);if(it instanceof FootageItem&&it.name=="RidgeCloner.mp4")ft=it;}
 if(!ft){ft=app.project.importFile(new ImportOptions(new File("/Volumes/1TB /Action Axis/Amboras/Screen Record/RidgeCloner.mp4")));W("imported footage");}
 var CX=1920,CY=1080,CW=3340,CH=1880;
 W("pre shadow");var shadow=rrect("card back",CW+16,CH+16,32,[1,1,1],null,0,[CX,CY]);
 W("shadow");var ds=shadow.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");ds.property("ADBE Drop Shadow-0002").setValue(0.45*255);ds.property("ADBE Drop Shadow-0003").setValue(135);ds.property("ADBE Drop Shadow-0004").setValue(26);ds.property("ADBE Drop Shadow-0005").setValue(60);
 W("ds");var L=c.layers.add(ft);L.name="build footage";L.transform.position.setValue([CX,CY]);L.transform.scale.setValue([CW/3840*100,CW/3840*100]);
 W("L");L.timeRemapEnabled=true;var tr=L.property("ADBE Time Remapping");
 tr.setValueAtKey(1,775);W('k1');tr.setValueAtTime(DUR*c.frameDuration,850);W('k2');for(var k=tr.numKeys;k>=1;k--){if(tr.keyTime(k)>DUR*c.frameDuration+0.001)tr.removeKey(k);}W('k3 '+tr.numKeys);
 for(var k=1;k<=tr.numKeys;k++)tr.setInterpolationTypeAtKey(k,KeyframeInterpolationType.LINEAR);
 L.outPoint=DUR*c.frameDuration;
 W("tr");var mo=L.property("ADBE Effect Parade").addProperty("ADBE Mosaic");mo.property(1).setValue(84);mo.property(2).setValue(48);W("footage");
 var matte=rrect("card matte",CW,CH,24,[1,1,1],null,0,[CX,CY]);matte.moveBefore(L);
 L.setTrackMatte(matte,TrackMatteType.ALPHA);W("matte");
 W("pill start");
 var pill=rrect("pill",1882,294,24,[0.682,0.757,0.682],null,0,[1919,1827]);
 var t=c.layers.addText("LATER IN THE VIDEO");t.name="pill text";var p=t.property("Source Text"),d=p.value;d.resetCharStyle();d.font="Inter-Black";d.fontSize=150;d.fillColor=[0.05,0.05,0.05];d.applyFill=true;d.applyStroke=false;d.tracking=-50;d.justification=ParagraphJustification.CENTER_JUSTIFY;p.setValue(d);
 var r=t.sourceRectAtTime(0,false);t.transform.anchorPoint.setValue([r.left+r.width/2,r.top+r.height/2]);t.transform.position.setValue([1919,1827]);
 W("text");
 var dn=c.layers.addNull();dn.name="card drift";dn.transform.anchorPoint.setValue([50,50]);dn.transform.position.setValue([CX,CY]);
 shadow.parent=dn;L.parent=dn;matte.parent=dn;
 SM.keys(dn.transform.scale,[[0,[100,100]],[DUR-1,[101.5,101.5]]]);
 SM.blurComp(c);
 W("audit "+SM.audit(c));app.project.save();W("saved");}
try{main();}catch(e){W("ERR "+e+" line "+e.line);}
