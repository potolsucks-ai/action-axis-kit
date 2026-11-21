// amb_tracking.jsx - targeted: tracking -50 on every text layer (user rule), then re-space rows that were built word by
// word so the word gaps stay 0.26 em and each row keeps its centre (or its left edge for left-set rows). Position only.
var TR=-50,LOG=[];
function F(n){for(var i=1;i<=app.project.numItems;i++)if(app.project.item(i).name==n)return app.project.item(i);}
function shiftX(L,dx){var p=L.transform.position;if(p.numKeys){for(var k=1;k<=p.numKeys;k++){var v=p.keyValue(k);p.setValueAtKey(k,[v[0]+dx,v[1]]);}}else{var v=p.value;p.setValue([v[0]+dx,v[1]]);}}
function ext(L,t){var r=L.sourceRectAtTime(t,false),p=L.transform.position.valueAtTime(t,false),a=L.transform.anchorPoint.valueAtTime(t,false);return [p[0]-a[0]+r.left,p[0]-a[0]+r.left+r.width,p[1]-a[1]];}
app.beginUndoGroup("tracking -50");
var S4OLD=null;(function(){var c=F("TXT_S04_AgenticCommerce");if(!c)return;var ag=null,cm=null;for(var i=1;i<=c.numLayers;i++){var L=c.layer(i);if(!(L instanceof TextLayer))continue;var s=L.property("Source Text").value.text;if(s=="agentic")ag=L;if(s=="commerce")cm=L;}if(ag&&cm){var te=c.duration-0.05;S4OLD=[ext(ag,te)[0],ext(cm,te)[1]];}})();
var nT=0,nRows=0;
for(var q=1;q<=app.project.numItems;q++){var c=app.project.item(q);if(!(c instanceof CompItem))continue;if(!/^(S\d|TXT_|CARD_|FX\d)/.test(c.name))continue;
 var T=[];
 for(var i=1;i<=c.numLayers;i++){var L=c.layer(i);if(!(L instanceof TextLayer))continue;
  var sp=L.property("Source Text");
  // measure before: extents at a settled time
  var t=Math.min(L.inPoint+0.6,L.outPoint-0.02,c.duration-0.02);
  T.push({L:L,t:t,b:ext(L,t),fs:sp.value.fontSize,just:sp.value.justification});
  var td=sp.value;if(td.tracking!=TR){td.tracking=TR;sp.setValue(td);nT++;}}
 // rows: same parent, same baseline, same size, overlapping lifetime, left-justified words
 var used={};
 for(var a=0;a<T.length;a++){if(used[a])continue;var A=T[a];if(A.just!=ParagraphJustification.LEFT_JUSTIFY)continue;var row=[A];used[a]=1;
  for(var b=0;b<T.length;b++){if(used[b])continue;var B=T[b];
   if(B.just!=ParagraphJustification.LEFT_JUSTIFY||B.L.parent!==A.L.parent||Math.abs(B.fs-A.fs)>0.5||Math.abs(B.b[2]-A.b[2])>2)continue;
   if(B.L.inPoint>=A.L.outPoint||A.L.inPoint>=B.L.outPoint)continue;row.push(B);used[b]=1;}
  if(row.length<2)continue;
  row.sort(function(x,y){return x.b[0]-y.b[0];});
  var ok=true;for(var k=1;k<row.length;k++)if(row[k].b[0]-row[k-1].b[1]>0.9*A.fs)ok=false;   // not one row of words
  if(!ok)continue;
  var oldL=row[0].b[0],oldR=row[row.length-1].b[1],gap=A.fs*0.26;
  var leftSet=(row[0].L.name.indexOf("Amboras:")==0);
  var x=null;for(k=0;k<row.length;k++){var e=ext(row[k].L,row[k].t);if(x===null){x=e[1];continue;}var dx=(x+gap)-e[0];if(Math.abs(dx)>0.3)shiftX(row[k].L,dx);x=e[1]+dx;}
  if(!leftSet){var nl=ext(row[0].L,row[0].t)[0],nr=x,dc=(oldL+oldR)/2-(nl+nr)/2;for(k=0;k<row.length;k++)shiftX(row[k].L,dc);}
  else{var dl=oldL-ext(row[0].L,row[0].t)[0];for(k=0;k<row.length;k++)shiftX(row[k].L,dl);}
  nRows++;LOG.push(c.name+" row: "+row[0].L.name+" .. "+row[row.length-1].L.name);}
}
// TXT_S04 swap words: "e-" + "commerce" -> "agentic" + "commerce" (keys recomputed with the new widths)
var s4=F("TXT_S04_AgenticCommerce");
if(s4){var eL=null,cm=null,ag=null;for(var i=1;i<=s4.numLayers;i++){var L=s4.layer(i);if(!(L instanceof TextLayer))continue;var s=L.property("Source Text").value.text;if(s=="e-")eL=L;if(s=="commerce")cm=L;if(s=="agentic")ag=L;}
 if(eL&&cm&&ag&&cm.transform.position.numKeys>=2){var k2=2,fs=cm.property("Source Text").value.fontSize,sp=fs*0.26,W=s4.width;
  function w(L){return L.sourceRectAtTime(s4.duration-0.05,false).width;}function lf(L){return L.sourceRectAtTime(s4.duration-0.05,false).left;}
  var we=w(eL),wc=w(cm),wa=w(ag),pp=cm.transform.position,Y=pp.keyValue(pp.numKeys)[1];
  var x1=W/2-(we+wc)/2,xf=W/2-(wa+sp+wc)/2;
  // parent offset (drift null) between parent space and comp space at scale 100
  var off=0;if(cm.parent){off=cm.parent.transform.position.valueAtTime(0,false)[0]-cm.parent.transform.anchorPoint.valueAtTime(0,false)[0];}
  var cS=x1+we-lf(cm)-off,cE=xf+wa+sp-lf(cm)-off;
  // commerce: last two keys are the slide; earlier keys belong to the word drop (start position)
  for(var k=1;k<=pp.numKeys;k++){var v=pp.keyValue(k);pp.setValueAtKey(k,[k==pp.numKeys?cE:cS,v[1]]);}
  var ep=eL.transform.position;for(k=1;k<=ep.numKeys;k++){var v=ep.keyValue(k);ep.setValueAtKey(k,[x1-lf(eL)-off,v[1]]);}if(!ep.numKeys){var v=ep.value;ep.setValue([x1-lf(eL)-off,v[1]]);}
  var ap=ag.transform.position;for(k=1;k<=ap.numKeys;k++){var v=ap.keyValue(k);ap.setValueAtKey(k,[xf-lf(ag)-off,v[1]]);}if(!ap.numKeys){var v=ap.value;ap.setValue([xf-lf(ag)-off,v[1]]);}
  var te=s4.duration-0.05,nA=ext(ag,te)[0],nC=ext(cm,te)[1];
  for(var i=1;i<=s4.numLayers;i++){var U=s4.layer(i);if(U.name!="underline")continue;var pr=U.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1).property("ADBE Vector Shape");var sh=pr.value,vv=sh.vertices;vv[0]=[vv[0][0]+(nA-S4OLD[0]),vv[0][1]];vv[1]=[vv[1][0]+(nC-S4OLD[1]),vv[1][1]];sh.vertices=vv;pr.setValue(sh);LOG.push("underline refit");}
  LOG.push("TXT_S04 swap re-laid");}}
app.endUndoGroup();app.project.save();
LOG.unshift("tracking set on "+nT+" text layers; rows re-spaced "+nRows);
var f=new File("/Volumes/1TB /Action Axis/Amboras/AE/scripts/tracking_log.txt");f.open("w");f.write(LOG.join("\n"));f.close();
