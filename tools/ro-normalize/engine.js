/* TrueLoop RO Normalize - calculation engine (browser + Node, no dependencies).
   ASTM D4516 style standardisation of RO performance data against a reference (baseline) day:
     normalized permeate flow (NDP + temperature), normalized salt passage (flux + temperature + concentration),
     normalized differential pressure (corrected to the reference feed-concentrate flow).
   Units: flow m3/h, pressure bar, temperature degC, conductivity uS/cm, TDS mg/L.
   TCF convention used everywhere here: TCF(T) = exp(K * (1/(273.15+T) - 1/298.15)) = the factor that converts
   a flow measured at T to 25 degC (TCF < 1 above 25 degC, TCF = 1 at 25 degC). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.RONorm = factory();
})(this, function () {
  'use strict';
  // Default membrane constant when the membrane record has none: 2640 K at/above 25 degC, 3020 K below,
  // the values published in the DuPont FilmTec RO technical manual (temperature correction factor). Suppliers differ
  // (e.g. Hydranautics uses about 2700 K) - put the value from your element's datasheet / supplier software in the membrane record.
  var K_HI = 2640, K_LO = 3020;
  var T0 = 298.15, KELVIN = 273.15;
  var DEF = {
    tdsFactor: 0.67,   // mg/L per uS/cm (typical brackish water 0.55-0.75; set it from a lab TDS / EC pair)
    tdsFactorP: null,  // permeate factor (low-TDS water is mostly NaCl/HCO3: often 0.45-0.55); blank = tdsFactor
    tdsFactorC: null,  // concentrate factor (often 0.70-0.80); blank = tdsFactor
    osmModel: 'filmtec', // 'filmtec' = DuPont FilmTec manual 45-D01504 Eq. 75/76 (normalization section); 'linear' = osmK below
    osmK: 0.69,        // linear model only: bar per 1000 mg/L TDS at 25 degC (~1 psi per 100 mg/L; NaCl-rich seawater ~0.77)
    dpExp: 1.7,        // exponent of the feed-concentrate average flow in the dP correction (FilmTec manual Eq. 67: dP ~ qfc^1.7)
    cfc: 'auto',       // 'auto' = arithmetic (Cf+Cc)/2 when concentrate EC/TDS is logged, else log-mean from recovery; 'log'; 'arith'
    limits: { npf: [-7, -10], nsp: [5, 10], ndp: [10, 15] }, // [watch, act] in % against the baseline (FilmTec 45-D01504 sec. 6.3: clean at -10 % NPF)
    refN: 3,           // baseline = average of up to this many valid logs from the baseline date, within 3 days of the first (FilmTec: first 24-72 h)
    trail: 3,          // verdict on the mean of the last this-many logs, so one spike or bad reading does not flip it
    balTol: 5          // % : flow balance |Qf - Qp - Qc| / Qf and salt balance tolerance (FilmTec Eq. 79/80)
  };
  var FT2_M2 = 0.09290304, GAL_M3 = 0.003785411784;

  function num(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v).trim().replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); }).replace(/\u066B/g, '.').replace(/[\s\u066C]/g, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); else if (/^-?\d*,\d+$/.test(s)) s = s.replace(',', '.');
    var x = parseFloat(s);
    return isFinite(x) ? x : null;
  }
  function opt(o) {
    o = o || {}; var r = {};
    Object.keys(DEF).forEach(function (k) { r[k] = o[k] != null && o[k] !== '' ? o[k] : DEF[k]; });
    ['refN', 'trail'].forEach(function (k) { var x = num(r[k]); r[k] = x != null && x >= 1 ? Math.round(x) : DEF[k]; });
    ['tdsFactor', 'osmK', 'dpExp', 'balTol'].forEach(function (k) { var x = num(r[k]); r[k] = x != null && x > 0 ? x : DEF[k]; });
    ['tdsFactorP', 'tdsFactorC'].forEach(function (k) { var x = num(r[k]); r[k] = x != null && x > 0 ? x : r.tdsFactor; });
    if (r.osmModel !== 'linear') r.osmModel = 'filmtec';
    r.K = num(o.K);           // membrane TCF constant; null -> default 2640 / 3020
    return r;
  }

  /* ---- basic relations ---- */
  function kOf(T, K) { return K != null && K > 0 ? K : (T >= 25 ? K_HI : K_LO); }
  function tcf(T, K) { return Math.exp(kOf(T, K) * (1 / (KELVIN + T) - 1 / T0)); }
  function tds(ec, factor) { return ec == null ? null : ec * (factor == null ? DEF.tdsFactor : factor); }
  // 'filmtec' (default): DuPont FilmTec manual 45-D01504 Rev 20, normalization Eq. 75/76, T in degC, result in bar:
  //    C < 20,000 mg/L: pi = C (T + 320) / 491,000 ;  C > 20,000 mg/L: pi = (0.0117 C - 34) / 14.23 x (T + 320) / 345
  //    (the two meet at 20,000 mg/L). 'linear': van 't Hoff type, osmK bar per 1000 mg/L at 25 degC.
  function osmotic(tdsMgL, T, osmK, model) {
    if (model === 'linear') return (osmK == null ? DEF.osmK : osmK) * tdsMgL / 1000 * (KELVIN + T) / T0;
    if (tdsMgL == null) return null;
    return tdsMgL <= 20000 ? tdsMgL * (T + 320) / 491000 : (0.0117 * tdsMgL - 34) / 14.23 * (T + 320) / 345;
  }
  function logMean(Cf, R) { return R > 0 && R < 1 ? Cf * Math.log(1 / (1 - R)) / R : Cf; }

  /* ---- one log -> operating state ---- */
  var NEED = ['t', 'qp', 'pf', 'pc'];
  function state(log, o) {
    var ppFill = o && num(o.ppFill);
    o = opt(o);
    var g = function (k) { return num(log[k]); };
    var T = g('t'), qp = g('qp'), qc = g('qc'), qf = g('qf'), pf = g('pf'), pc = g('pc'), pp = g('pp');
    var miss = [];
    NEED.forEach(function (k) { if (g(k) == null) miss.push(k); });
    if (qc == null && qf != null && qp != null) qc = qf - qp;
    if (qf == null && qc != null && qp != null) qf = qp + qc;
    if (qc == null) miss.push('qc');
    var Cf = g('tdsf') != null ? g('tdsf') : tds(g('ecf'), o.tdsFactor);
    var Cp = g('tdsp') != null ? g('tdsp') : tds(g('ecp'), o.tdsFactorP);
    var Cc = g('tdsc') != null ? g('tdsc') : tds(g('ecc'), o.tdsFactorC);
    if (Cf == null) miss.push('ecf');
    if (Cp == null) miss.push('ecp');
    if (miss.length) return { ok: false, miss: miss };
    if (!(qp > 0) || !(qc > 0)) return { ok: false, miss: ['qp', 'qc'], bad: 'flow' };
    // instrument plausibility: a dead 4-20 mA loop reads 0; conductivity and TDS must be > 0, temperature 0-45 degC,
    // concentrate pressure below feed pressure, permeate pressure not negative
    var sens = [];
    if (!(Cf > 0)) sens.push('ecf'); if (!(Cp > 0)) sens.push('ecp'); if (Cc != null && !(Cc > 0)) sens.push('ecc');
    if (sens.length) return { ok: false, miss: sens, bad: 'sensor' };
    if (T < 0 || T > 45) return { ok: false, miss: ['t'], bad: 'range' };
    if (!(pf > pc) || (pp != null && pp < 0)) return { ok: false, miss: pp != null && pp < 0 ? ['pp'] : ['pf', 'pc'], bad: 'press' };
    var ppMissing = pp == null;
    if (pp == null) pp = ppFill != null ? ppFill : 0;
    var warn = [];
    if (qf != null && g('qf') != null && g('qc') != null && Math.abs(qf - qp - qc) / qf * 100 > o.balTol) warn.push('flow');
    if (Cc != null) { var sb = (qp * Cp + qc * Cc) / ((qp + qc) * Cf); if (Math.abs(sb - 1) * 100 > o.balTol) warn.push('salt'); }
    var R = qp / qf, dP = pf - pc, pi = g('pi'), dP1 = null, dP2 = null;
    // interstage pressure (stage-1 concentrate = stage-2 feed): splits the dP, so fouling at the lead end (biofouling,
    // particles) and scaling at the tail end show separately instead of averaging out in the total
    if (pi != null) { if (pi < pf && pi > pc) { dP1 = pf - pi; dP2 = pi - pc; } else warn.push('pi'); }
    var method = o.cfc === 'auto' ? (Cc != null ? 'arith' : 'log') : o.cfc;
    if (method === 'arith' && Cc == null) method = 'log';
    var Cfc = method === 'arith' ? (Cf + Cc) / 2 : logMean(Cf, R);
    var pifc = osmotic(Cfc, T, o.osmK, o.osmModel), pip = osmotic(Cp, T, o.osmK, o.osmModel);
    var NDP = pf - dP / 2 - pp - (pifc - pip);
    return {
      ok: NDP > 0, miss: [], bad: NDP > 0 ? null : 'ndp', warn: warn, ppMissing: ppMissing,
      T: T, qp: qp, qc: qc, qf: qf, R: R, pf: pf, pc: pc, pp: pp, dP: dP, dP1: dP1, dP2: dP2,
      Cf: Cf, Cp: Cp, Cc: Cc, Cfc: Cfc, cfcMethod: method, pifc: pifc, pip: pip, NDP: NDP,
      TCF: tcf(T, o.K), K: kOf(T, o.K), SP: Cp / Cf * 100, rej: (1 - Cp / Cf) * 100, qavg: (qf + qc) / 2
    };
  }

  /* ---- a against the reference state s (both from state()) ----
     NPF  = Qp,a * (NDPs / NDPa) * (TCFa / TCFs)
     NSP  = SPa * (Qp,a / Qp,s) * (TCFa / TCFs) * (Cfc,s / Cf,s) / (Cfc,a / Cf,a)
     NdP  = dPa * (Qavg,s / Qavg,a)^n,  Qavg = (Qfeed + Qconc) / 2 */
  function normalize(a, s, o) {
    o = opt(o);
    var npf = a.qp * (s.NDP / a.NDP) * (a.TCF / s.TCF);
    var nsp = a.SP * (a.qp / s.qp) * (a.TCF / s.TCF) * (s.Cfc / s.Cf) / (a.Cfc / a.Cf);
    var fq = Math.pow(s.qavg / a.qavg, o.dpExp), ndp = a.dP * fq;
    var out = {
      npf: npf, nsp: nsp, nrej: 100 - nsp, ndp: ndp,
      dNpf: (npf / s.qp - 1) * 100, dNsp: (nsp / s.SP - 1) * 100, dNdp: s.dP > 0 ? (ndp / s.dP - 1) * 100 : null,
      ndp1: null, ndp2: null, dNdp1: null, dNdp2: null
    };
    // per stage: the same flow correction (the stage flows move together with the train flow)
    [1, 2].forEach(function (i) {
      var x = a['dP' + i], b = s['dP' + i];
      if (x != null && b > 0) { out['ndp' + i] = x * fq; out['dNdp' + i] = (x * fq / b - 1) * 100; }
    });
    return out;
  }

  // Baseline from several logs: the mean of each quantity the normalization uses.
  var AVG = ['T', 'qp', 'qc', 'qf', 'R', 'pf', 'pc', 'pp', 'dP', 'Cf', 'Cp', 'Cfc', 'pifc', 'pip', 'NDP', 'TCF', 'SP', 'rej', 'qavg'];
  function avgState(list) {
    if (list.length === 1) return list[0];
    var r = Object.assign({}, list[0], { n: list.length });
    AVG.forEach(function (k) { r[k] = list.reduce(function (t, s) { return t + s[k]; }, 0) / list.length; });
    ['dP1', 'dP2'].forEach(function (k) { var v = list.map(function (s) { return s[k]; }).filter(function (x) { return x != null; }); r[k] = v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; });
    return r;
  }
  function stamp(l) { return String(l.date || '') + 'T' + String(l.time || '00:00'); }
  function sortLogs(logs) { return logs.slice().sort(function (a, b) { return stamp(a) < stamp(b) ? -1 : stamp(a) > stamp(b) ? 1 : 0; }); }

  /* project + its logs (+ membrane) -> {ref, rows[], skipped[]}.
     Reference = project.ref when refMode = 'manual', else the first valid log on/after project.baseDate (else the first valid log). */
  function series(logs, project, membrane) {
    project = project || {};
    var o = opt(Object.assign({}, project, { K: membrane && membrane.tcfK }));
    var sorted = sortLogs(logs);
    // One concentration method for the whole series: switching per log (arithmetic on days with concentrate EC,
    // log-mean on the others) moves NPF/NSP by several % with no change in the membranes.
    if (o.cfc === 'auto') o.cfc = sorted.length && sorted.every(function (l) { return num(l.tdsc) != null || num(l.ecc) != null; }) ? 'arith' : 'log';
    // A blank permeate pressure carries the last logged value forward (0 only before any value was logged).
    var lastPp = null, st = sorted.map(function (l) {
      var s = state(l, Object.assign({}, o, { ppFill: lastPp }));
      if (num(l.pp) != null) lastPp = num(l.pp);
      return { log: l, s: s };
    });
    var good = st.filter(function (x) { return x.s.ok; }), skipped = st.filter(function (x) { return !x.s.ok; });
    var ref = null, refLog = null, refLogs = [];
    if (project.refMode === 'manual' && project.ref) {
      var rs = state(project.ref, o);
      if (rs.ok) { ref = rs; refLog = Object.assign({ manual: true }, project.ref); }
    }
    if (!ref && good.length) {
      var bd = project.baseDate || '', from = good.filter(function (x) { return !bd || String(x.log.date) >= bd; });
      if (!from.length) from = good;
      var d0 = Date.parse(from[0].log.date), pick = from.slice(0, o.refN).filter(function (x, i) {   // within 3 days of the first one
        return i === 0 || !(d0 >= 0) || Date.parse(x.log.date) - d0 <= 3 * 864e5;
      });
      ref = avgState(pick.map(function (x) { return x.s; })); refLog = pick[0].log; refLogs = pick.map(function (x) { return x.log; });
    }
    var area = membrane ? (num(membrane.areaM2) || (num(membrane.areaFt2) ? num(membrane.areaFt2) * FT2_M2 : null)) : null;
    var nEl = totalElements(project);
    var rows = ref ? good.map(function (x) {
      var n = normalize(x.s, ref, o), r = { log: x.log, s: x.s, n: n, isRef: x.log === refLog || refLogs.indexOf(x.log) > -1 };
      r.flux = area && nEl ? x.s.qp * 1000 / (area * nEl) : null;     // L/m2/h
      return r;
    }) : [];
    return { ref: ref, refLog: refLog, refLogs: refLogs, rows: rows, skipped: skipped, opts: o };
  }

  /* ---- cleaning triggers ---- */
  function levelOf(v, lim, dir) {
    if (v == null || !lim) return 'ok';
    var w = num(lim[0]), a = num(lim[1]);
    var hit = function (L) { return L != null && (dir < 0 ? v <= L : v >= L); };
    return hit(a) ? 'act' : hit(w) ? 'watch' : 'ok';
  }
  function limitsOf(project) {
    var L = (project && project.limits) || {}, d = DEF.limits, r = {};
    ['npf', 'nsp', 'ndp'].forEach(function (k) { var x = L[k] || d[k]; r[k] = [num(x[0]) != null ? num(x[0]) : d[k][0], num(x[1]) != null ? num(x[1]) : d[k][1]]; });
    return r;
  }
  function assess(row, project) {
    if (!row) return null;
    var L = limitsOf(project), n = row.n;
    // dP: the worst of the total and the per-stage values (a stage-1 rise can hide in the total)
    var dps = [[n.dNdp, 0], [n.dNdp1, 1], [n.dNdp2, 2]].filter(function (x) { return x[0] != null && isFinite(x[0]); });
    var dw = dps.length ? dps.reduce(function (a, b) { return b[0] > a[0] ? b : a; }) : [n.dNdp, 0];
    var lv = { npf: levelOf(n.dNpf, L.npf, -1), nsp: levelOf(n.dNsp, L.nsp, 1), ndp: levelOf(dw[0], L.ndp, 1) };
    var all = [lv.npf, lv.nsp, lv.ndp];
    return { levels: lv, limits: L, level: all.indexOf('act') > -1 ? 'act' : all.indexOf('watch') > -1 ? 'watch' : 'ok',
      dNpf: n.dNpf, dNsp: n.dNsp, dNdp: n.dNdp, dNdp1: n.dNdp1, dNdp2: n.dNdp2, dpWorst: dw[0], dpStage: dw[1] };
  }

  // Verdict on the mean change of the last n rows: one spike or one bad reading cannot flip it.
  function assessTrail(rows, project, n) {
    if (!rows || !rows.length) return null;
    n = num(n) || (project && num(project.trail)) || DEF.trail;
    var last = rows.slice(-Math.max(1, Math.round(n))), m = function (k) {
      var v = last.map(function (r) { return r.n[k]; }).filter(function (x) { return x != null && isFinite(x); });
      return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
    };
    var a = assess({ n: { dNpf: m('dNpf'), dNsp: m('dNsp'), dNdp: m('dNdp'), dNdp1: m('dNdp1'), dNdp2: m('dNdp2') } }, project);
    a.trail = last.length;
    return a;
  }

  /* ---- array: "2:1" -> [2,1] vessels per stage ---- */
  function parseArray(s) {
    var a = String(s == null ? '' : s).split(/[:\-x×,\/ ]+/).map(function (v) { return parseInt(v, 10); }).filter(function (v) { return v > 0; });
    return a;
  }
  function totalElements(p) {
    var v = parseArray(p && p.array), e = num(p && p.elemPerVessel);
    if (!v.length || !(e > 0)) return num(p && p.totalElements) || null;
    return v.reduce(function (t, x) { return t + x; }, 0) * e;
  }
  function positions(p) {   // ['S1-V01-E1', ...]
    var v = parseArray(p && p.array), e = num(p && p.elemPerVessel) || 0, out = [];
    v.forEach(function (nv, si) { for (var j = 1; j <= nv; j++) for (var k = 1; k <= e; k++) out.push('S' + (si + 1) + '-V' + (j < 10 ? '0' : '') + j + '-E' + k); });
    return out;
  }

  /* ---- daily consumption: month totals ---- */
  function monthTotals(rows, fields) {
    var by = {};
    rows.forEach(function (r) {
      var m = String(r.date || '').slice(0, 7); if (!m) return;
      var b = by[m] || (by[m] = { month: m, days: 0, sum: {}, cnt: {} }); b.days++;
      fields.forEach(function (f) { var x = num(r.v && r.v[f.k]); if (x != null) { b.sum[f.k] = (b.sum[f.k] || 0) + x; b.cnt[f.k] = (b.cnt[f.k] || 0) + 1; } });
    });
    return Object.keys(by).sort().reverse().map(function (m) {
      var b = by[m], val = {};
      fields.forEach(function (f) { if (b.cnt[f.k]) val[f.k] = f.agg === 'avg' ? b.sum[f.k] / b.cnt[f.k] : b.sum[f.k]; });
      return { month: m, days: b.days, val: val };
    });
  }

  /* ---- unit helpers ---- */
  var conv = {
    ft2ToM2: function (x) { return x * FT2_M2; }, m2ToFt2: function (x) { return x / FT2_M2; },
    gpdToM3d: function (x) { return x * GAL_M3; }, m3dToGpd: function (x) { return x / GAL_M3; },
    psiToBar: function (x) { return x * 0.0689475729; }, barToPsi: function (x) { return x / 0.0689475729; },
    fToC: function (x) { return (x - 32) * 5 / 9; }, cToF: function (x) { return x * 9 / 5 + 32; }
  };
  // Excel serial date (1900 system) -> 'YYYY-MM-DD' and 'HH:MM'
  function excelDate(v) {
    var x = num(v); if (x == null || x < 1) return null;
    var ms = Math.round((x - 25569) * 86400000), d = new Date(ms);
    return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
  }

  return { K_HI: K_HI, K_LO: K_LO, DEF: DEF, num: num, opt: opt, tcf: tcf, kOf: kOf, tds: tds, osmotic: osmotic, logMean: logMean,
    state: state, normalize: normalize, series: series, sortLogs: sortLogs, assess: assess, assessTrail: assessTrail, avgState: avgState, levelOf: levelOf, limitsOf: limitsOf,
    parseArray: parseArray, totalElements: totalElements, positions: positions, monthTotals: monthTotals, conv: conv, excelDate: excelDate };
});
