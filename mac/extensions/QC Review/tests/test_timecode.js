// node tests/test_timecode.js  -  the tcFromFrames copy inside index.html and review.html must match qc_timecode.py
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'QC_Review');
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'tc_fixtures.json'), 'utf8'));
let fails = 0;
for (const page of ['index.html', 'review.html']) {
  const src = fs.readFileSync(path.join(root, page), 'utf8');
  const a = src.indexOf('// @@TC-BEGIN'), b = src.indexOf('// @@TC-END');
  if (a < 0 || b < 0) { console.log('FAIL no TC block in ' + page); fails++; continue; }
  const tcFromFrames = new Function(src.slice(a, b) + '; return tcFromFrames;')();
  for (const c of cases) {
    const got = tcFromFrames(c.frame, c.tb);
    if (got !== c.tc) { fails++; console.log(`FAIL ${page} fps ${c.tb.fps} drop ${c.tb.drop_frame} start ${c.tb.start_frame} f${c.frame}: ${got} != ${c.tc}`); }
  }
}
console.log(`JS timecode: ${fails ? fails + ' FAILED' : 'ALL PASS'} (${cases.length} cases x 2 pages)`);
process.exit(fails ? 1 : 0);
