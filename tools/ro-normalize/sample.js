/* Demo data for TrueLoop RO Normalize (EXAMPLE DATA, not a real plant). SAMPLE() returns a fresh database:
   one 2:1 x 6 brackish RO train, daily logs Sep-Dec 2026 with seasonal temperature, fouling, a CIP in October and
   fouling again after it; daily consumption; element serials. The three membrane rows are generic EXAMPLES with
   typical values for that element class - check the datasheet of your element before using them. */
(function (r, f) { typeof module === 'object' ? module.exports = f() : r.RONORM_SAMPLE = f(); })(this, function () {
  'use strict';
  var FIELDS = function () {
    return {
      chem: [{ k: 'as', label: 'Antiscalant', unit: 'L', agg: 'sum' }, { k: 'sbs', label: 'SBS', unit: 'kg', agg: 'sum' },
        { k: 'acid', label: 'Acid (HCl)', unit: 'L', agg: 'sum' }, { k: 'naocl', label: 'NaOCl', unit: 'L', agg: 'sum' },
        { k: 'naoh', label: 'Caustic (NaOH)', unit: 'kg', agg: 'sum' }, { k: 'cf', label: 'Cartridge filters replaced', unit: 'pcs', agg: 'sum' }],
      prod: [{ k: 'feed', label: 'Feed volume', unit: 'm³', agg: 'sum' }, { k: 'perm', label: 'Permeate volume', unit: 'm³', agg: 'sum' },
        { k: 'rej', label: 'Reject volume', unit: 'm³', agg: 'sum' }, { k: 'hrs', label: 'Running hours', unit: 'h', agg: 'sum' }],
      elec: [{ k: 'hp', label: 'HP pump', unit: 'kWh', agg: 'sum' }, { k: 'fp', label: 'Feed pump', unit: 'kWh', agg: 'sum' },
        { k: 'pp', label: 'Product pump', unit: 'kWh', agg: 'sum' }, { k: 'tot', label: 'Total', unit: 'kWh', agg: 'sum' }],
      feed: [{ k: 'ph', label: 'pH', unit: '', agg: 'avg' }, { k: 'ec', label: 'EC', unit: 'µS/cm', agg: 'avg' },
        { k: 'tds', label: 'TDS', unit: 'mg/L', agg: 'avg' }, { k: 'ntu', label: 'Turbidity', unit: 'NTU', agg: 'avg' },
        { k: 'cl', label: 'Free Cl₂', unit: 'mg/L', agg: 'avg' }, { k: 't', label: 'Temp', unit: '°C', agg: 'avg' }],
      tank: [{ k: 'ph', label: 'pH', unit: '', agg: 'avg' }, { k: 'ec', label: 'EC', unit: 'µS/cm', agg: 'avg' },
        { k: 'tds', label: 'TDS', unit: 'mg/L', agg: 'avg' }, { k: 'cl', label: 'Free Cl₂', unit: 'mg/L', agg: 'avg' },
        { k: 'th', label: 'Total hardness', unit: 'mg/L CaCO₃', agg: 'avg' }, { k: 'alk', label: 'Alkalinity', unit: 'mg/L CaCO₃', agg: 'avg' }]
    };
  };
  var MEMBRANES = function () {
    var note = 'EXAMPLE row with typical values for this element class - check the datasheet of your element.';
    return [
      { id: 'ex-bw-8040', example: true, model: 'Example BW 8040 (400 ft²)', maker: 'Example', areaFt2: 400, areaM2: 37.2, gpd: 10500, m3d: 39.7, rej: 99.5,
        testP: 15.5, testTds: 2000, testT: 25, testRec: 15, maxP: 41, tcfK: '', dims: '8 × 40 in (201 × 1016 mm)', note: note },
      { id: 'ex-sw-8040', example: true, model: 'Example SW 8040 (400 ft²)', maker: 'Example', areaFt2: 400, areaM2: 37.2, gpd: 9000, m3d: 34.1, rej: 99.75,
        testP: 55.2, testTds: 32000, testT: 25, testRec: 8, maxP: 82.7, tcfK: '', dims: '8 × 40 in (201 × 1016 mm)', note: note },
      { id: 'ex-bw-4040', example: true, model: 'Example BW 4040 (85 ft²)', maker: 'Example', areaFt2: 85, areaM2: 7.9, gpd: 2400, m3d: 9.1, rej: 99.5,
        testP: 15.5, testTds: 2000, testT: 25, testRec: 15, maxP: 41, tcfK: '', dims: '4 × 40 in (99 × 1016 mm)', note: note }
    ];
  };
  var SAMPLE = function () {
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var jit = function (x, pct) { return x * (1 + (rnd() * 2 - 1) * pct / 100); };
    var r1 = function (x, d) { var m = Math.pow(10, d); return Math.round(x * m) / m; };
    var day = function (d0, i) { var d = new Date(Date.UTC(2026, d0[0], d0[1]) + i * 864e5); return d.toISOString().slice(0, 10); };
    var tcf = function (T) { return Math.exp((T >= 25 ? 2640 : 3020) * (1 / (273.15 + T) - 1 / 298.15)); };
    var PID = 'demo-p1', logs = [], cons = [], N = 109, CIP = 50;
    var A0 = 14 / 9, f = 0.67, osm = 0.69;
    for (var i = 0; i < N; i++) {
      var date = day([8, 1], i);                                   // 2026-09-01 ..
      var T = 33 - 9 * i / N + 0.6 * Math.sin(i * 1.3);
      var foul = i < 8 ? 0 : i < CIP ? 0.0028 * (i - 8) : 0.025 + 0.0023 * (i - CIP);
      var age = 1 + 0.0009 * i;                                   // slow salt passage rise (B)
      var qp = jit(14, 1), qc = jit(6, 1), qf = qp + qc, R = qp / qf;
      var ecf = 2550 + 150 * Math.sin(i / 9) + (rnd() - 0.5) * 40, Cf = ecf * f, Cfc = Cf * Math.log(1 / (1 - R)) / R;
      var tc = tcf(T), A = A0 * (1 - foul);
      var Cp = 0.130 * age * Cfc / (qp * tc);                     // salt mass flow ~ B Cfc, temperature like water
      var ndp = qp * tc / A, dP = 1.6 * (1 + 0.9 * foul) * Math.pow((qf + qc) / 2 / 13, 1.5), pp = jit(0.8, 3);
      var pf = ndp + dP / 2 + pp + osm * (Cfc - Cp) / 1000 * (273.15 + T) / 298.15;
      logs.push({ id: 'demo-l' + i, projectId: PID, date: date, time: '08:00', recorder: i % 2 ? 'Operator B' : 'Operator A',
        t: r1(T, 1), qf: r1(qf, 2), qp: r1(qp, 2), qc: r1(qc, 2), ecf: Math.round(ecf), ecp: r1(Cp / f, 1), ecc: '', tdsf: '', tdsp: '',
        pf: r1(pf, 2), pc: r1(pf - dP, 2), pp: r1(pp, 2), ph: r1(jit(7.1, 2), 2), sdi: r1(2.4 + rnd() * 1.4, 1), ntu: r1(0.1 + rnd() * 0.2, 2),
        cip: i === CIP ? 1 : '', notes: i === CIP ? 'After CIP (example)' : '' });
      var hrs = i === CIP - 1 ? 14 : r1(jit(23.5, 1), 1), perm = qp * hrs, rej = qc * hrs;
      if (i >= N - 75) {
        var hp = perm * jit(0.95, 3), fp = (perm + rej) * 0.12, pr = perm * 0.1;
        cons.push({ id: 'demo-c' + i + 'p', projectId: PID, tab: 'prod', date: date, v: { feed: r1(perm + rej, 1), perm: r1(perm, 1), rej: r1(rej, 1), hrs: hrs } });
        cons.push({ id: 'demo-c' + i + 'e', projectId: PID, tab: 'elec', date: date, v: { hp: r1(hp, 0), fp: r1(fp, 0), pp: r1(pr, 0), tot: r1(hp + fp + pr, 0) } });
        cons.push({ id: 'demo-c' + i + 'c', projectId: PID, tab: 'chem', date: date, v: { as: r1(jit(1.6, 6), 2), sbs: r1(jit(0.9, 8), 2), acid: '', naocl: r1(jit(2.2, 8), 2),
          naoh: i === CIP - 1 ? 25 : '', cf: i % 30 === 0 ? 6 : '' } });
        cons.push({ id: 'demo-c' + i + 'f', projectId: PID, tab: 'feed', date: date, v: { ph: r1(jit(7.6, 2), 2), ec: Math.round(ecf), tds: Math.round(ecf * f), ntu: r1(0.3 + rnd() * 0.4, 2), cl: r1(0.05 * rnd(), 2), t: r1(T, 1) } });
        cons.push({ id: 'demo-c' + i + 't', projectId: PID, tab: 'tank', date: date, v: { ph: r1(jit(7.8, 2), 2), ec: r1(Cp / f * 1.05, 0), tds: r1(Cp * 1.05, 0), cl: r1(jit(0.4, 15), 2), th: r1(jit(60, 5), 0), alk: r1(jit(45, 5), 0) } });
      }
    }
    var pos = {}, k = 0;
    ['1', '2'].forEach(function (s) {
      var nv = s === '1' ? 2 : 1;
      for (var v = 1; v <= nv; v++) for (var e = 1; e <= 6; e++) {
        k++; if (k > 14) continue;
        pos['S' + s + '-V0' + v + '-E' + e] = { sn: 'EXA' + (24070100 + k * 37), date: '2026-08-20' };
      }
    });
    var now = '2026-12-18T09:00:00.000Z';
    return {
      v: 1,
      projects: [{ id: PID, demo: true, name: 'Demo BWRO Train A (example data)', code: 'DEMO-01', company: 'Example Water Co.', location: 'Riyadh',
        water: 'bw', membraneId: 'ex-bw-8040', elemPerVessel: 6, array: '2:1', baseDate: '2026-09-01', refMode: 'log', ref: {},
        tdsFactor: 0.67, osmK: 0.69, dpExp: 1.5, cfc: 'auto', limits: { npf: [-10, -15], nsp: [5, 10], ndp: [10, 15] },
        notes: 'Example data to try the tool. CIP on 2026-10-20 (example).', created: now, modified: now }],
      logs: logs,
      membranes: MEMBRANES(),
      cons: { fields: FIELDS(), rows: cons },
      arrays: { 'demo-p1': { pos: pos } }
    };
  };
  SAMPLE.fields = FIELDS; SAMPLE.membranes = MEMBRANES;
  return SAMPLE;
});
