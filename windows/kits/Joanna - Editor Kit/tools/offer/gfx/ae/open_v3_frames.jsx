(function () { var G = "F:/Adobe PR X Claude/Joanna/";
  if (!app.project || !app.project.file || app.project.file.fsName !== new File(G + "ae/Joanna_V3_gfx.aep").fsName) { if (app.project) app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES); app.open(new File(G + "ae/Joanna_V3_gfx.aep")); }
  $.evalFile(new File(G + "_work/gfx/ae/frames.jsx")); })();
