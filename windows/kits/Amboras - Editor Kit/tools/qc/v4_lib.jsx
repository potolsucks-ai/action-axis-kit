function W(s){var f=new File(LOGF);f.open("a");f.writeln(s);f.close();}
function comp(n){for(var i=1;i<=app.project.numItems;i++){var it=app.project.item(i);if(it instanceof CompItem&&it.name==n)return it;}return null;}
// set layer position to [x,y] (null keeps); shifts keys if keyframed
function setPos(L,x,y){var p=L.transform.position;if(p.numKeys==0){var v=p.value;p.setValue([x==null?v[0]:x,y==null?v[1]:y]);return "static";}
 var v0=p.keyValue(p.numKeys);var dx=(x==null?0:x-v0[0]),dy=(y==null?0:y-v0[1]);for(var k=1;k<=p.numKeys;k++){var v=p.keyValue(k);p.setValueAtKey(k,[v[0]+dx,v[1]+dy]);}return "keys "+p.numKeys;}
