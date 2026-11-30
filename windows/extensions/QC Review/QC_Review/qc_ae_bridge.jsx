// QC Review live link for After Effects.
// Run once per AE session: File > Scripts > Run Script File... > this file.
// Needs: Edit > Preferences > Scripting & Expressions > "Allow Scripts to Write Files and Access Network".
// It checks %TEMP%\qc-ae-bridge for commands from the QC page 4 times a second (only reads the
// playhead, grabs a PNG of the current frame, or moves the playhead - it never edits the project).
(function () {
    // same temp folder as the QC server (Python tempfile) and the panel (Node os.tmpdir): %TEMP% / $TMPDIR
    var T = $.getenv('TEMP') || $.getenv('TMP') || $.getenv('TMPDIR') || Folder.temp.fsName;
    var DIR = T.replace(/[\\/]+$/, '') + '/qc-ae-bridge';
    var d = new Folder(DIR); if (!d.exists) d.create();
    var tickN = 0;
    $.global.__qcAeTick = function () {
        tickN++;
        if (tickN % 8 === 1) {
            var a = new File(DIR + '/alive.txt'); a.encoding = 'UTF-8'; a.open('w'); a.write(new Date().toString() + ' AE ' + app.version); a.close();
        }
        var files = new Folder(DIR).getFiles('cmd-*.jsx');
        for (var i = 0; i < files.length; i++) {
            var f = files[i];
            f.encoding = 'UTF-8'; f.open('r'); var src = f.read(); f.close(); f.remove();
            var id = f.name.replace(/^cmd-/, '').replace(/\.jsx$/, '');
            var res;
            try { res = String(eval(src)); } catch (e) { res = 'ERR ' + e.toString(); }
            var o = new File(DIR + '/res-' + id + '.txt.tmp'); o.encoding = 'UTF-8'; o.open('w'); o.write(res); o.close();
            o.rename('res-' + id + '.txt');
        }
    };
    if ($.global.__qcAeTask) { try { app.cancelTask($.global.__qcAeTask); } catch (e) {} }
    $.global.__qcAeTask = app.scheduleTask('__qcAeTick()', 250, true);
    $.global.__qcAeTick();
    if ($.global.__qcQuiet) { $.global.__qcQuiet = false; return; }
    alert('QC Review link is ON for After Effects ' + app.version + '.\nOpen the QC page and pick "After Effects".');
})();
