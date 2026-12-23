// tag_hierarchy.html + llm_context.md. Run from the repo root:  node tools/alarms/test/context.test.js
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), E = require(path.join(DIR, 'engine.js')), C = require(path.join(DIR, 'context.js')), SAMPLE = require(path.join(DIR, 'sample.js'));
const { TLO } = require(path.join(DIR, '..', '..', 'assets', 'tl-opt.js')), LOGIC = E.MASTER.concat(['PLC_Cond']);
let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i ? '  ' + i : '')); ok = ok && !!c; };
const text = (R, n) => R.files.find(f => f.name === n).text;
const run = (inp, meta) => { const io = inp.io ? E.fromIO(inp.io) : null, src = { equipment: io ? io.eq : inp.equipment, ioList: io && io.list }, R = E.build(Object.assign({ hmi: 'none' }, inp));
  return { R: C.add(R, src, meta), M: C.model(R, src, meta) }; };
const at = (M, t) => M.eqs.find(n => n.tag === t);

// I/O list: every signal once, on its equipment
const rows = TLO.parseText(fs.readFileSync(path.join(__dirname, 'fixtures', 'io_list.csv'), 'utf8')), io = run({ io: rows }, { project: 'STP', date: '2026-12-23' });
const tags = rows.slice(1).map(r => r[0]).filter(Boolean), got = io.M.eqs.flatMap(n => n.signals.map(x => x.tag));
check('I/O: all 86 signals once', got.length === 86 && new Set(got).size === 86 && tags.every(t => got.includes(t)));
check('I/O: only the horn is not grouped', io.M.eqs.filter(n => n.equip === 'OTHER').map(n => n.tag).join() === 'ALARM-HORN' && io.M.nEq === 33);
check('I/O: AUTO / SPEED / SPDFB / CLOSE / RATE have a role on their equipment', at(io.M, 'B-201A').signals.map(x => x.role).join() === 'RunFb,Trip,Mode,Cmd,SpeedRef,SpeedFb' &&
  at(io.M, 'MOV-504').signals.some(x => x.tag === 'MOV-504-CLOSE' && x.role === 'CmdClose') && at(io.M, 'P-701B').signals.some(x => x.role === 'Out'));
check('I/O: every alarm once', io.M.eqs.reduce((c, n) => c + n.alarms.length, 0) === 63);
const a = text(io.R, 'llm_context.md');
check('llm: every signal and alarm ID', tags.every(t => a.includes('- ' + t + ' | ')) && io.R.G.rows.every(r => a.includes('- ' + r.ID + ' | ')));
check('llm: missing limits said so, skipped VFD alarm listed', a.includes('Range: not recorded. Limits: not recorded.') && a.includes('Not generated: BIO-B201A-VFD needs VfdFault'));

// equipment list + logic: limits, Arabic, PLC variables, interlocks on their own node
const eq = { equipment: E.toObjects(SAMPLE.equipment, E.EQ_COLS), logic: E.toObjects(SAMPLE.logic, LOGIC) }, L = run(eq, {}), b = text(L.R, 'llm_context.md');
check('equipment list: limits, range and Arabic', b.includes('### LT-1001 - Wet well level / منسوب البيارة (Transmitter)') && b.includes('Range: 0 .. 6 m. Limits: HH 5.0, H 4.2, L 1.2, LL 0.8 m.'));
check('equipment list: PLC variables as signals + scope note', at(L.M, 'P-1001A').signals.some(x => x.tag === '"P1001A".RunFb' && x.role === 'RunFb') && b.includes('Only signals used by the alarms'));
check('interlock alarms kept (own node)', at(L.M, 'P-1001A/B').equip === 'LOGIC' && L.M.eqs.reduce((c, n) => c + n.alarms.length, 0) === 42);
check('suppress + cause codes', /PS-LT1001-HH .*\| C\d+ \| hidden by PS-LT1001-SIG/.test(b) && /- C1 \| Cause: Overload relay/.test(b));

// equipment_from_io.csv filled in and uploaded again
const eq2 = E.fromIO(rows).eq; Object.assign(eq2.find(e => e.Tag === 'LT-101'), { H: '4', Unit: 'm' }); const r2 = run({ equipment: eq2 }, {});
check('Signals column read back', at(r2.M, 'P-101A').signals.map(x => x.tag).join() === 'P-101A-RUN,P-101A-TRIP,P-101A-START');
check('limit shown even when its alarm is not generated', at(r2.M, 'LT-101').limits.H === '4', at(r2.M, 'LT-101').skipped.join());

// hostile / odd text stays data
const bad = run({ equipment: [{ Tag: 'P-1', Area: 'A', Equip: 'PUMP', Desc_EN: '</script><img src=x onerror=alert(1)> a|b\nc' }] }, { project: '</script>' }), h = text(bad.R, 'tag_hierarchy.html');
check('html: text cannot close the script', h.split('</script>').length === 2 && !h.includes('<img'));
check('md: one line, no extra column', text(bad.R, 'llm_context.md').includes('onerror=alert(1)> a/b c (Pump)'));
check('html: parses, no outside link', (() => { new Function(h.split('<script>')[1].split('</script>')[0]); return !/https?:/.test(h); })());
check('zip has both files', ['tag_hierarchy.html', 'llm_context.md'].every(n => Buffer.from(io.R.zip()).includes(n)));
console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
