// Engine check: engine.js == claude-kit gen_alarms.py on the sample (fixtures made by the Python tool), byte for byte.
// Run from the repo root:  node tools/alarms/test/engine.test.js
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const DIR = path.join(__dirname, '..'), FX = path.join(__dirname, 'fixtures');
const E = require(path.join(DIR, 'engine.js')), { TLO } = require(path.join(DIR, '..', '..', 'assets', 'tl-opt.js')), SAMPLE = require(path.join(DIR, 'sample.js'));
let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i ? '  ' + i : '')); ok = ok && c; };
const rd = f => fs.readFileSync(path.join(FX, f), 'utf8'), objs = (txt, cols) => E.toObjects(TLO.parseText(txt), cols);
const LOGIC_COLS = E.MASTER.concat(['PLC_Cond']), KEEP_COLS = E.MASTER.concat(E.EXTRA);
const firstDiff = (a, b) => { const A = a.split(/\r?\n/), B = b.split(/\r?\n/); for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) return `line ${i + 1}\n js: ${A[i]}\n py: ${B[i]}`; return ''; };

const inp = { equipment: objs(rd('equipment.csv'), E.EQ_COLS), logic: objs(rd('logic.csv'), LOGIC_COLS), hmi: 'both', langs: ['en-US', 'ar-SA'] };
const R = E.build(inp), file = n => R.files.find(f => f.name === n);
check('42 alarms in 3 words', R.stats.n === 42 && R.stats.words === 3, `${R.stats.n}/${R.stats.words}`);
const csvPy = rd('expected_alarm_list.csv'), csvJs = file('alarm_list.csv').text;
check('alarm_list.csv = Python (byte for byte)', csvJs === csvPy, firstDiff(csvJs, csvPy));
const sclPy = rd('expected_PLC_Alarms.scl'), sclJs = file('PLC_Alarms.scl').text;
check('PLC_Alarms.scl = Python (byte for byte)', sclJs === sclPy, firstDiff(sclJs, sclPy));
const X = JSON.parse(rd('expected_xlsx.json'));
for (const n of Object.keys(X)) {
  const f = file(n), rows = [f.sheet.head].concat(f.sheet.data).map(r => r.map(v => v == null ? '' : v));
  check(`${n}: sheet + cells = Python`, f.sheet.sheet === X[n].sheet && JSON.stringify(rows) === JSON.stringify(X[n].rows),
    f.sheet.sheet + ' ' + JSON.stringify(rows[1]).slice(0, 200));
}
check('sample.js = fixtures', JSON.stringify(E.build({ equipment: E.toObjects(SAMPLE.equipment, E.EQ_COLS), logic: E.toObjects(SAMPLE.logic, LOGIC_COLS) }).G.rows) ===
  JSON.stringify(E.build({ equipment: inp.equipment, logic: inp.logic }).G.rows));

// keep: drop P-1001A, add P-1001C, keep the old Word / Bit (= Python)
const R2 = E.build({ equipment: objs(rd('equipment_v2.csv'), E.EQ_COLS), keep: objs(csvPy.replace(/^﻿/, ''), KEEP_COLS), hmi: 'none' });
const v2 = rd('expected_alarm_list_v2.csv'), v2js = R2.files[0].text;
check('--keep = Python (old bits kept, removed bits not reused)', v2js === v2, firstDiff(v2js, v2));
check('report lists freed bits', file('report.txt').text.includes('P1 share') && R2.files.find(f => f.name === 'report.txt').text.includes('PS-P1001A-TRIP'));

// like: header row + sample row of a TIA export drive the output
const L = E.like([['Name', 'Event text [en-US]', 'Event text [ar-SA]', 'Raised state tag', 'Trigger bit', 'Alarm class', 'Foo'],
  ['Old', '<body><p>x</p></body>', '<body><p>y</p></body>', 'T', 3, 'Alarm', 'keepme']], 'DiscreteAlarms');
const R3 = E.build(Object.assign({}, inp, { hmi: 'unified', likeAlarms: L })), r1 = R3.files[2].sheet.data[0];
check('like export: headers, <body> text, Arabic first, defaults kept',
  r1[0] === 'ALM_PS_P1001A_TRIP' && r1[1] === '<body><p>[EQP] P-1001A Lift pump A tripped</p></body>' && /^<body><p>فصل/.test(r1[2]) &&
  r1[3] === 'ALM_W00' && r1[4] === 0 && r1[5] === 'P2_Abnormal' && r1[6] === 'keepme', JSON.stringify(r1));

// project I/O list -> equipment -> alarms (= Python io_to_equipment.py + gen_alarms.py --io)
const ioRows = TLO.parseText(rd('io_list.csv'));
check('I/O list detected as I/O list, equipment list not', E.isIOList(ioRows) && !E.isIOList(TLO.parseText(rd('equipment.csv'))));
const RI = E.build({ io: ioRows, hmi: 'none' }), fI = n => RI.files.find(f => f.name === n);
check('I/O: equipment_from_io.csv = Python', fI('equipment_from_io.csv').text === rd('expected_io_equipment.csv'), firstDiff(fI('equipment_from_io.csv').text, rd('expected_io_equipment.csv')));
check('I/O: alarm_list.csv = Python (63 alarms)', RI.stats.n === 63 && fI('alarm_list.csv').text === rd('expected_io_alarm_list.csv'), firstDiff(fI('alarm_list.csv').text, rd('expected_io_alarm_list.csv')));
check('I/O: PLC_Alarms.scl = Python (I/O tags, no {Ref})', fI('PLC_Alarms.scl').text === rd('expected_io_PLC_Alarms.scl') && !fI('PLC_Alarms.scl').text.includes('{Ref}'));
const ioRep = fI('report.txt').text;
check('I/O: report lists skipped VFD alarms and the unused horn', ioRep.includes('BIO-B201A-VFD needs VfdFault') && ioRep.includes('ALARM-HORN'));

// errors and warnings
let err = ''; try { E.build({ equipment: [{ Tag: 'X-1', Area: 'PS', Equip: 'ROBOT' }] }); } catch (e) { err = e.message; }
check('unknown type -> clear error', /unknown Equip type "ROBOT"/.test(err), err);
check('option typo -> warning', E.build({ equipment: [{ Tag: 'P-1', Area: 'PS', Equip: 'PUMP', Options: 'VIBR' }] }).warns.some(w => /option VIBR/.test(w)));
check('TIME literal', E.tlit(35) === 'T#35S' && E.tlit(2.5) === 'T#2500MS');

// xlsx writer: openpyxl reads it back (when Python + openpyxl are there)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alm-')), fx = path.join(tmp, 'a.xlsx');
fs.writeFileSync(fx, file('HMI_Alarms_comfort.xlsx').bin);
const py = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const res = cp.spawnSync(py, ['-c', 'import sys,openpyxl,json;ws=openpyxl.load_workbook(sys.argv[1]).active;r=list(ws.iter_rows(values_only=True));print(json.dumps([ws.title,len(r),r[1][0],r[1][3]],ensure_ascii=False))', fx], { encoding: 'utf8' });
if (res.status === 0) check('xlsx opens in openpyxl (sheet, 43 rows, Arabic text)', JSON.stringify(JSON.parse(res.stdout)) === JSON.stringify(['DiscreteAlarms', 43, 1, 'فصل حماية - طلمبة الرفع A (P-1001A)']), res.stdout.trim());
else console.log('SKIP xlsx read-back (python3 + openpyxl not found)');
const z = R.zip(); check('zip of all files', z[0] === 0x50 && z[1] === 0x4b && z.length > 20000, String(z.length));
console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
