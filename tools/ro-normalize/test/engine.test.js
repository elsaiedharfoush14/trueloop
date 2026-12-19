// Engine check with hand-worked numbers:  node tools/ro-normalize/test/engine.test.js   (prints ALL OK)
const path = require('path'), E = require(path.join(__dirname, '..', 'engine.js')), SAMPLE = require(path.join(__dirname, '..', 'sample.js'));
let ok = true;
const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i != null ? '  ' + i : '')); ok = ok && !!c; };
const near = (n, got, exp, tol) => check(n, got != null && Math.abs(got - exp) <= (tol == null ? 1e-3 : tol), 'got ' + (got == null ? got : +got.toFixed(6)) + ', expected ' + exp);

// --- TCF: exp(K (1/(273.15+T) - 1/298.15)), K = 2640 at/above 25 degC, 3020 below (default) ---
near('TCF(25) = 1', E.tcf(25), 1, 1e-12);
// 1/308.15 - 1/298.15 = -1.08843e-4 ; x 2640 = -0.287345 ; e^ = 0.75025
near('TCF(35, default K 2640) = 0.75025', E.tcf(35), 0.75025, 1e-5);
// 1/288.15 - 1/298.15 = 1.16396e-4 ; x 3020 = 0.351516 ; e^ = 1.42123
near('TCF(15, default K 3020) = 1.42123', E.tcf(15), 1.42123, 1e-5);
near('TCF(35, membrane K 2700) = 0.74537', E.tcf(35, 2700), 0.74537, 1e-5);
// --- TDS and osmotic pressure ---
near('TDS = 2000 uS/cm x 0.67 = 1340 mg/L', E.tds(2000, 0.67), 1340, 1e-9);
// 0.69 bar per 1000 mg/L at 25 degC, x (273.15+35)/298.15
near('pi(2000 mg/L, 35 degC) = 0.69 x 2 x 308.15/298.15 = 1.42628 bar', E.osmotic(2000, 35, 0.69, 'linear'), 1.42628, 1e-5);
// log-mean feed-concentrate concentration: Cf ln(1/(1-R))/R ; R = 2/3 -> 1340 x 1.098612 x 1.5
near('Cfc log-mean (1340, R 2/3) = 2208.21', E.logMean(1340, 2 / 3), 2208.21, 0.01);

// --- reference day (s) and an actual day (a) ---
const P = { tdsFactor: 0.67, osmK: 0.69, osmModel: 'linear', dpExp: 1.5 };   // the hand calculations below use the linear model
const S = { date: '2026-01-01', t: 25, qp: 10, qc: 5, pf: 12, pc: 11, pp: 0.5, ecf: 2000, ecp: 30 };
const A = { date: '2026-02-01', t: 35, qp: 11, qc: 4.5, pf: 12.5, pc: 11.2, pp: 0.6, ecf: 2200, ecp: 40 };
const s = E.state(S, P), a = E.state(A, P);
check('reference state valid', s.ok);
near('ref recovery 10/15 = 0.6667', s.R, 0.666667, 1e-6);
// Cfc 2208.21 -> pi_fc = 0.69 x 2.20821 = 1.52367 ; pi_p = 0.69 x 0.0201 = 0.01387
// NDP = 12 - 1/2 - 0.5 - (1.52367 - 0.01387) = 9.49020
near('ref NDP = 9.4902 bar', s.NDP, 9.49020, 1e-4);
near('ref salt passage = 30/2000 = 1.5 %', s.SP, 1.5, 1e-9);
// a: R = 11/15.5 = 0.709677 ; Cf 1474 ; Cfc = 1474 ln(1/0.290323)/0.709677 = 2568.76
// pi_fc = 0.69 x 2.56876 x 308.15/298.15 = 1.83189 ; pi_p = 0.69 x 0.0268 x 1.03354 = 0.01911
// NDP = 12.5 - 1.3/2 - 0.6 - (1.83189 - 0.01911) = 9.43722
near('actual Cfc = 2568.76 mg/L', a.Cfc, 2568.756, 0.01);
near('actual NDP = 9.4372 bar', a.NDP, 9.43722, 1e-4);
const n = E.normalize(a, s, P);
// NPF = 11 x (9.49020/9.43722) x (0.750251/1) = 8.2991 m3/h -> -17.0 % vs the 10 m3/h reference
near('NPF = 11 x 9.4902/9.4372 x 0.75025 = 8.2991 m3/h', n.npf, 8.29910, 1e-4);
near('NPF change = -17.01 %', n.dNpf, -17.0091, 1e-3);
// NSP = 1.81818 x (11/10) x 0.750251 x (2208.21/1340) / (2568.76/1474) = 1.41889 %
near('NSP = 1.8182 x 1.1 x 0.75025 x 1.64792 / 1.74271 = 1.4189 %', n.nsp, 1.418885, 1e-5);
near('normalized rejection = 98.581 %', n.nrej, 98.581115, 1e-5);
// feed-concentrate average flow (15.5 + 4.5)/2 = 10 = reference (15 + 5)/2 -> NdP = dP = 1.3 bar, +30 %
near('NdP = 1.3 x (10/10)^1.5 = 1.30 bar', n.ndp, 1.3, 1e-9);
near('NdP change = +30 %', n.dNdp, 30, 1e-9);

// --- cold day with concentrate EC logged: arithmetic Cfc, K 3020 ---
const B = { t: 15, qp: 9, qc: 5, pf: 13, pc: 11.8, pp: 0.4, ecf: 1800, ecp: 25, ecc: 5200 };
const b = E.state(B, P);
check('concentrate EC logged -> arithmetic Cfc', b.cfcMethod === 'arith');
near('Cfc = (1206 + 3484)/2 = 2345 mg/L', b.Cfc, 2345, 1e-9);
near('NDP = 13 - 0.6 - 0.4 - (1.56378 - 0.01117) = 10.4474 bar', b.NDP, 10.44739, 1e-4);
const nb = E.normalize(b, s, P);
// NPF = 9 x 9.49020/10.44739 x 1.42123 = 11.6192
near('cold day NPF = 9 x 0.90838 x 1.42123 = 11.6192 m3/h', nb.npf, 11.619158, 1e-4);
// NdP = 1.2 x (10/9.5)^1.5 = 1.29597
near('cold day NdP = 1.2 x (10/9.5)^1.5 = 1.2960 bar', nb.ndp, 1.295973, 1e-5);
check('qf given instead of qc -> qc = qf - qp', Math.abs(E.state({ t: 25, qp: 10, qf: 15, pf: 12, pc: 11, ecf: 2000, ecp: 30 }, P).qc - 5) < 1e-12);
check('missing pressures -> not ok, lists them', (function () { const r = E.state({ t: 25, qp: 10, qc: 5, ecf: 1, ecp: 1 }); return !r.ok && r.miss.indexOf('pf') > -1 && r.miss.indexOf('pc') > -1; })());

// --- identity: the reference normalized against itself ---
const ns = E.normalize(s, s, P);
check('reference vs itself: 0 % changes', Math.abs(ns.dNpf) < 1e-12 && Math.abs(ns.dNsp) < 1e-12 && Math.abs(ns.dNdp) < 1e-12);

// --- physics invariance: a clean membrane (fixed A, B) at other T / pressure gives NPF = ref flow and NSP = ref SP ---
(function () {
  // model: qp = Aw x NDP / TCF(T) ; salt mass flow = Bs x Cfc / TCF(T)  (Aw, Bs fitted to the reference day)
  const Aw = s.qp / s.NDP, Bs = s.Cp * s.qp / s.Cfc;
  const T = 32, qc = 5, cf = 2600 * 0.67;
  let d = { t: T, qp: 10, qc: qc, pf: 14, pc: 13, pp: 0.5, tdsf: cf, tdsp: 20 };
  for (let i = 0; i < 300; i++) {
    const st = E.state(d, P);
    d = Object.assign({}, d, { qp: Aw * st.NDP / E.tcf(T), tdsp: Bs * st.Cfc / (E.tcf(T) * d.qp) });
  }
  const nd = E.normalize(E.state(d, P), s, P);
  near('clean membrane at 32 degC, 14 bar: NPF = 10.000 (no change)', nd.npf, 10, 1e-6);
  near('clean membrane at 32 degC, 14 bar: NSP = 1.500 % (no change)', nd.nsp, 1.5, 1e-6);
})();

// --- series + reference selection + triggers ---
const proj = { baseDate: '2026-01-01', tdsFactor: 0.67, osmK: 0.69, osmModel: 'linear', dpExp: 1.5, array: '2:1', elemPerVessel: 6 };
const ser = E.series([A, S], proj, { tcfK: '', areaM2: 37 });
check('series sorts by date and picks the baseline day', ser.refLog === S && ser.rows.length === 2 && ser.rows[0].isRef);
near('flux = 10 m3/h x 1000 / (18 x 37 m2) = 15.02 LMH', ser.rows[0].flux, 15.015, 1e-3);
const as = E.assess(ser.rows[1], proj);
check('NPF -17 % -> act (default -7 / -10)', as.levels.npf === 'act');
check('NSP -5.4 % -> ok', as.levels.nsp === 'ok');
check('NdP +30 % -> act (default +10 / +15)', as.levels.ndp === 'act' && as.level === 'act');
check('levelOf watch band', E.levelOf(-12, [-10, -15], -1) === 'watch' && E.levelOf(6, [5, 10], 1) === 'watch' && E.levelOf(4, [5, 10], 1) === 'ok');
const man = E.series([A], Object.assign({}, proj, { refMode: 'manual', ref: S }), null);
check('manual reference conditions', man.ref && Math.abs(man.rows[0].n.npf - 8.29910) < 1e-4);

// --- instrument plausibility (review) ---
check('feed EC 0 -> sensor fault, not ok', E.state(Object.assign({}, S, { ecf: 0 }), proj).bad === 'sensor');
check('permeate EC 0 -> sensor fault', E.state(Object.assign({}, S, { ecp: 0 }), proj).bad === 'sensor');
check('temperature 77 (degF typed) -> range', E.state(Object.assign({}, S, { t: 77 }), proj).bad === 'range');
check('Pc above Pf -> press', E.state(Object.assign({}, S, { pc: 13 }), proj).bad === 'press');
check('negative permeate pressure -> press', E.state(Object.assign({}, S, { pp: -1 }), proj).bad === 'press');
check('flow balance 25 % off -> warn flow', E.state(Object.assign({}, S, { qf: 20 }), proj).warn.indexOf('flow') > -1);
check('flow balance closed -> no warn', E.state(Object.assign({}, S, { qf: 15 }), proj).warn.length === 0);
(function () {
  const B = Object.assign({}, S, { date: '2026-01-02', pp: '' });
  const r = E.series([S, B], Object.assign({}, proj, { refN: 1 }), null);
  near('blank permeate pressure carries the last value (0.5 bar)', r.rows[1].s.pp, 0.5, 1e-12);
  const c1 = Object.assign({}, S, { date: '2026-01-02', ecc: 5500 });
  const r2 = E.series([S, c1], Object.assign({}, proj, { refN: 1 }), null);
  check('concentration method fixed per series (log-mean when not every log has concentrate EC)', r2.rows.every(x => x.s.cfcMethod === 'log'));
  const d2 = Object.assign({}, S, { date: '2026-01-02', qp: 10.6 }), d3 = Object.assign({}, S, { date: '2026-01-03', qp: 9.4 });
  const r3 = E.series([S, d2, d3, A], proj, null);
  near('baseline = mean of the first 3 logs within 3 days (NPF ref 10.0)', r3.ref.qp, 10, 1e-9);
  check('the 3 baseline logs are marked', r3.rows.filter(x => x.isRef).length === 3 && !r3.rows[3].isRef);
  const spike = r3.rows.slice(0, 3).concat([{ n: { dNpf: -20, dNsp: 0, dNdp: 0 } }]);
  check('one -20 % reading is act on its own', E.assess(spike[3], proj).levels.npf === 'act');
  check('but not on the trailing mean of 3 logs', E.assessTrail(spike, proj).levels.npf !== 'act');
})();

// --- array / units / consumption ---
check('array 2:1 x 6 = 18 elements', E.totalElements({ array: '2:1', elemPerVessel: 6 }) === 18);
check('positions S1-V01-E1 .. S2-V01-E6', (function () { const p = E.positions({ array: '2:1', elemPerVessel: 6 }); return p.length === 18 && p[0] === 'S1-V01-E1' && p[17] === 'S2-V01-E6'; })());
near('400 ft2 = 37.16 m2', E.conv.ft2ToM2(400), 37.161, 1e-3);
near('10,000 GPD = 37.85 m3/d', E.conv.gpdToM3d(10000), 37.854, 1e-3);
const mt = E.monthTotals([{ date: '2026-01-02', v: { a: 2, ph: 7 } }, { date: '2026-01-03', v: { a: 3, ph: 8 } }, { date: '2026-02-01', v: { a: 1 } }],
  [{ k: 'a', agg: 'sum' }, { k: 'ph', agg: 'avg' }]);
check('month totals: Jan sum 5, pH avg 7.5', mt.length === 2 && mt[1].val.a === 5 && mt[1].val.ph === 7.5 && mt[0].val.a === 1);
check('Excel serial 46023.5 -> 2026-01-01 12:00', (function () { const d = E.excelDate(46023.5); return d.date === '2026-01-01' && d.time === '12:00'; })());
check('num(): "1,5" -> 1.5 ; "12,500" -> 12500', E.num('1,5') === 1.5 && E.num('12,500') === 12500 && E.num('') === null);

// --- sample dataset ---
const db = SAMPLE();
const sp = db.projects[0], sl = db.logs.filter(l => l.projectId === sp.id), sm = db.membranes.find(m => m.id === sp.membraneId);
const ss = E.series(sl, sp, sm);
check('sample: all logs valid', ss.skipped.length === 0 && ss.rows.length === sl.length, ss.rows.length + ' rows');
const last = ss.rows[ss.rows.length - 1], la = E.assess(last, sp);
check('sample: latest day shows fouling (NPF below -10 %)', last.n.dNpf < -10, last.n.dNpf.toFixed(1) + ' %');
check('sample: verdict is not "ok"', la.level !== 'ok', la.level);
check('sample membranes are all marked as examples', db.membranes.every(m => m.example));


// --- DuPont FilmTec manual 45-D01504 Rev 20, normalization worked example (section 8.3.2) ---
// osmotic pressure Eq. 75/76 and the defaults (FilmTec model, dP exponent 1.7)
near('FilmTec pi: Cfc 3671 mg/L at 15 degC = 2.50 bar', E.osmotic(3671, 15, null, 'filmtec'), 2.505, 0.01);
near('FilmTec pi: Cfc 4052 mg/L at 10 degC = 2.72 bar', E.osmotic(4052, 10, null, 'filmtec'), 2.723, 0.01);
near('FilmTec pi: both branches meet at 20,000 mg/L', E.osmotic(20000, 25, null, 'filmtec'), E.osmotic(20000.001, 25, null, 'filmtec'), 0.01);
check('default osmotic model is FilmTec', E.opt({}).osmModel === 'filmtec' && E.opt({}).dpExp === 1.7);
// start-up: 15 degC, 25 bar, 150 m3/h at 75 %, dP 3 bar, Pp 1 bar, Cf 1986, Cp 83 mg/L
// after 3 months: 10 degC, 28 bar, 127 m3/h at 72 %, dP 4 bar, Pp 2 bar, Cf 2292, Cp 80 mg/L  ->  Qs = 144 m3/h (FilmTec)
const fs0 = E.state({ t: 15, qp: 150, qc: 50, pf: 25, pc: 22, pp: 1, tdsf: 1986, tdsp: 83 }, {});
const fa0 = E.state({ t: 10, qp: 127, qc: 127 / 0.72 - 127, pf: 28, pc: 24, pp: 2, tdsf: 2292, tdsp: 80 }, {});
near('FilmTec example Cfc start-up 3671', fs0.Cfc, 3671, 1);
near('FilmTec example Cfc after 3 months 4052', fa0.Cfc, 4052, 1);
near('FilmTec example: normalized permeate 144 m3/h', E.normalize(fa0, fs0, {}).npf, 144, 1.5);
near('num: decimal comma 1,5', E.num('1,5'), 1.5, 1e-12);
near('num: thousands 1,500', E.num('1,500'), 1500, 1e-12);
near('num: Arabic-Indic digits', E.num('١٢٠٫٥'), 120.5, 1e-12);
// per-stage dP from the interstage pressure; verdict on the worst stage
const S2 = Object.assign({}, S, { pi: 11.6 }), A2 = Object.assign({}, A, { pf: 12.5, pi: 11.9, pc: 11.2 });
const s2 = E.state(S2, P), a2 = E.state(A2, P), n2 = E.normalize(a2, s2, P);
near('stage dP1 = Pf - Pi', s2.dP1, 0.4, 1e-9); near('stage dP2 = Pi - Pc', s2.dP2, 0.6, 1e-9);
near('NdP1 uses the train flow correction', n2.ndp1, 0.6 * Math.pow(s2.qavg / a2.qavg, 1.5), 1e-9);
const as2 = E.assess({ n: { dNpf: 0, dNsp: 0, dNdp: 8, dNdp1: 20, dNdp2: 0 } }, {});
check('stage-1 dP rise acts even when the total is under the limit', as2.levels.ndp === 'act' && as2.dpStage === 1);
check('interstage pressure outside Pf..Pc -> warning, ignored', (function () { const x = E.state(Object.assign({}, S, { pi: 13 }), P); return x.dP1 == null && x.warn.indexOf('pi') > -1; })());
near('permeate TDS factor used for Cp', E.state(S, Object.assign({}, P, { tdsFactorP: 0.5 })).Cp, 15, 1e-9);
near('blank permeate factor -> feed factor', E.state(S, P).Cp, 30 * 0.67, 1e-9);

console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
