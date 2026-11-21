(function(){
  var o=[];
  o.push("proj="+(app.project.file?app.project.file.fsName:"none")+" items="+app.project.numItems);
  function has(ps){try{var r=app.fonts.getFontsByPostScriptName(ps);return !!(r&&r.length);}catch(e){return "ERR "+e;}}
  var F=["Montserrat-Bold","Montserrat-ExtraBold","Montserrat-Black","Inter-Bold","Inter-ExtraBold","Inter-Black","Inter-Regular","Inter-Medium","Inter-SemiBold"];
  for(var i=0;i<F.length;i++)o.push(F[i]+"="+has(F[i]));
  for(var j=1;j<=app.project.numItems;j++){var it=app.project.item(j);o.push(" item "+it.name+" "+it.typeName);}
  return o.join("\n");
})();
