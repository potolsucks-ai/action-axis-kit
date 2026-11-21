// amb_textevo.jsx - Text-Evo-style smooth text reveal, built natively (the TextEvo2 panel is UI-only):
// per-character ramp reveal - each character rises 0.35 em, fades in and un-blurs, staggered left to right,
// one eased sweep. Replaces the layer's plain fade (opacity keys) and slide (position expression). Targeted edit.
// Reads textevo_cfg.txt lines "Comp|Layer name".
var SCR="/Volumes/1TB /Action Axis/Amboras/AE/scripts/",LOG=[],out=new File(SCR+"textevo_log.txt");
function F(n){for(var i=1;i<=app.project.numItems;i++)if(app.project.item(i).name==n)return app.project.item(i);}
function ease(p,o,i){for(var k=1;k<=p.numKeys;k++){var n=p.value instanceof Array?p.value.length:1,a=[],b=[];for(var d=0;d<n;d++){a.push(new KeyframeEase(0,o));b.push(new KeyframeEase(0,i));}try{p.setTemporalEaseAtKey(k,a,b);}catch(e){p.setTemporalEaseAtKey(k,[new KeyframeEase(0,o)],[new KeyframeEase(0,i)]);}}}
app.beginUndoGroup("text evo reveal");
try{
var f=new File(SCR+"textevo_cfg.txt");f.open("r");var rows=f.read().split("\n");f.close();
for(var r=0;r<rows.length;r++){if(!rows[r])continue;var a=rows[r].split("|"),c=F(a[0]),L=null;for(var i=1;i<=c.numLayers;i++)if(c.layer(i).name==a[1])L=c.layer(i);if(!L){LOG.push("missing "+rows[r]);continue;}
 if(L.property("ADBE Text Properties").property("ADBE Text Animators").numProperties&&L.property("ADBE Text Properties").property("ADBE Text Animators").property("TextEvo Reveal")){LOG.push("already "+a[1]);continue;}
 var op=L.transform.opacity,t0=op.numKeys?op.keyTime(1):L.inPoint;
 while(op.numKeys)op.removeKey(1);op.setValue(100);
 var pos=L.transform.position;if(pos.expression){pos.expression="";pos.expressionEnabled=false;}
 var fs=L.property("Source Text").value.fontSize,n=L.property("Source Text").value.text.length;
 var an=L.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");an.name="TextEvo Reveal";
 var pr=an.property("ADBE Text Animator Properties");
 pr.addProperty("ADBE Text Position 3D").setValue([0,fs*0.35,0]);
 pr.addProperty("ADBE Text Opacity").setValue(0);
 pr.addProperty("ADBE Text Blur").setValue([fs*0.08,fs*0.08]);
 var sel=an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
 var adv=sel.property("ADBE Text Range Advanced");
 adv.property("ADBE Text Range Shape").setValue(2);            // Ramp Up
 adv.property("ADBE Text Levels Max Ease").setValue(50);        // ease high
 adv.property("ADBE Text Levels Min Ease").setValue(50);        // ease low
 var off=sel.property("ADBE Text Percent Offset"),dur=Math.min(1.4,0.7+n*0.012);
 off.setValueAtTime(t0,-100);off.setValueAtTime(t0+dur,100);ease(off,25,90);   // smooth-motion: out 25 / in 90
 L.motionBlur=true;
 LOG.push(a[0]+" | "+a[1]+" reveal "+t0.toFixed(2)+"s +"+dur.toFixed(2)+"s");}
}catch(e){LOG.push("ERR "+e+" "+e.line);}
app.endUndoGroup();app.project.save();out.open("w");out.write(LOG.join("\n"));out.close();
