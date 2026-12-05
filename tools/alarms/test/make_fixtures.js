// Makes the .xlsx fixtures of e2e.js from equipment.csv (run once: node tools/alarms/test/make_fixtures.js).
// The .csv / .scl / expected_xlsx.json fixtures come from claude-kit skills/alarm-standard/gen_alarms.py (see the spec).
const fs = require('fs'), path = require('path'), E = require('../engine.js'), { TLO } = require('../../../assets/tl-opt.js');
const FX = path.join(__dirname, 'fixtures');
const eq = TLO.parseText(fs.readFileSync(path.join(FX, 'equipment.csv'), 'utf8'));
fs.writeFileSync(path.join(FX, 'equipment.xlsx'), E.xlsx('Equipment', eq[0], eq.slice(1).map(r => r.map(v => /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v))));
fs.writeFileSync(path.join(FX, 'tia_alarm_export.xlsx'), E.xlsx('DiscreteAlarms',
  ['Name', 'Event text [en-US]', 'Raised state tag', 'Trigger bit', 'Alarm class', 'Priority'], [['Old', '<body><p>x</p></body>', 'T', 3, 'Alarm', 12]]));
console.log('fixtures written');
