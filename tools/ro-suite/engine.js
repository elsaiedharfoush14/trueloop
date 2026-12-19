/* TrueLoop RO Suite — calculation engine (pure functions, browser + Node).
   Recovery, RO array sizing with DuPont FilmTec 8-inch design guidelines, pressure vessels, LSI (feed and concentrate),
   SDI (ASTM D4189), chemical dosing, MBR modules, tank volume, unit conversion.
   Every function returns numbers + messages [level, key, vars]; the page turns the key into Arabic / English text. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ROE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var E = {};
  function ok(x) { return typeof x === 'number' && isFinite(x); }
  function pos(x) { return ok(x) && x > 0; }
  function r(x, d) { var m = Math.pow(10, d == null ? 2 : d); return Math.round(x * m) / m; }
  E.r = r;

  /* ---------- 1. Recovery ---------- */
  // Flow method: any two of feed, permeate, recovery (%) and concentrate give the rest.
  // `order` = the fields the user typed, newest first; the two newest win.
  E.flows = function (v, order) {
    var keys = (order || []).filter(function (k) { return ok(v[k]); });
    ['feed', 'perm', 'rec', 'conc'].forEach(function (k) { if (keys.indexOf(k) < 0 && ok(v[k])) keys.push(k); });
    var a = keys.slice(0, 2), has = function (k) { return a.indexOf(k) >= 0; };
    var f = v.feed, p = v.perm, R = ok(v.rec) ? v.rec / 100 : null, c = v.conc;
    if (a.length < 2) return null;
    if (has('feed') && has('perm')) { c = f - p; R = p / f; }
    else if (has('feed') && has('rec')) { p = f * R; c = f - p; }
    else if (has('feed') && has('conc')) { p = f - c; R = p / f; }
    else if (has('perm') && has('rec')) { f = p / R; c = f - p; }
    else if (has('perm') && has('conc')) { f = p + c; R = p / f; }
    else if (has('rec') && has('conc')) { f = c / (1 - R); p = f - c; }
    if (!(f > 0) || !(R > 0) || R >= 1 || p < 0 || c < 0) return { bad: true, from: a };
    return { feed: f, perm: p, rec: R * 100, conc: c, cf: 1 / (1 - R), from: a };
  };
  // TDS method (assumes ~100 % salt rejection): R = 1 - TDSfeed / TDSconc
  E.recTds = function (tf, tc) {
    if (!pos(tf) || !pos(tc)) return null;
    if (tc <= tf) return { bad: true };
    return { rec: (1 - tf / tc) * 100, cf: tc / tf };
  };
  E.tdsFromRec = function (tf, rec) { if (!pos(tf) || !(rec > 0 && rec < 100)) return null; return tf / (1 - rec / 100); };

  /* ---------- 2. RO array sizing ---------- */
  // DuPont FilmTec "Design guidelines for 8-inch FilmTec elements in water treatment applications"
  // (Form 45-D01695-en Rev 14, Feb 2026, Table 1): average design flux (LMH), minimum concentrate flow per vessel (m3/h),
  // maximum element recovery (%), maximum element flux (LMH, the lead element), maximum feed flow per vessel (m3/h)
  // for BW elements of 365 ft2 / 400-440 ft2 and SW elements of 370 ft2 / 380-400 ft2 (null = not recommended).
  E.FEEDS = {
    ro_permeate:   { sdi: '< 1',   flux: [36, 43], minConc: 2.3, maxElRec: 30, maxElFlux: 48, feedBW: [15, 17], feedSW: [15, 16] },
    well:          { sdi: '< 3',   flux: [27, 34], minConc: 3.0, maxElRec: 19, maxElFlux: 39, feedBW: [15, 17], feedSW: null },
    surface_uf:    { sdi: '< 2.5', flux: [27, 34], minConc: 3.0, maxElRec: 19, maxElFlux: 39, feedBW: [15, 17], feedSW: null },
    surface_adv:   { sdi: '< 3',   flux: [22, 29], minConc: 3.0, maxElRec: 17, maxElFlux: 34, feedBW: [14, 17], feedSW: null },
    surface_conv:  { sdi: '< 5',   flux: [20, 27], minConc: 3.4, maxElRec: 15, maxElFlux: 31, feedBW: [13, 15], feedSW: null },
    waste_uf:      { sdi: '< 2.5', flux: [19, 26], minConc: 3.2, maxElRec: 15, maxElFlux: 29, feedBW: [12, 14], feedSW: null },
    waste_mf:      { sdi: '< 3',   flux: [17, 24], minConc: 3.2, maxElRec: 14, maxElFlux: 27, feedBW: [12, 14], feedSW: null },
    waste_conv:    { sdi: '< 5',   flux: [14, 20], minConc: 3.6, maxElRec: 13, maxElFlux: 24, feedBW: [12, 14], feedSW: null },
    sea_uf:        { sdi: '< 2.5', flux: [15, 19], minConc: 3.0, maxElRec: 15, maxElFlux: 36, feedBW: null, feedSW: [14, 16] },
    sea_open_mf:   { sdi: '< 3',   flux: [14, 17], minConc: 3.2, maxElRec: 14, maxElFlux: 34, feedBW: null, feedSW: [13.5, 15] },
    sea_open_conv: { sdi: '< 5',   flux: [12, 17], minConc: 3.4, maxElRec: 13, maxElFlux: 32, feedBW: null, feedSW: [13, 14] }
  };
  // Physical limits (FilmTec manual 45-D01504 Rev 20, sections 6 and 8): pressure drop max 1 bar per 8-inch element
  // and 3.5 bar per multi-element vessel; keep new elements at least 20 % below. 4-inch elements: max feed 3.6 m3/h.
  E.DP_EL = 1.0; E.DP_PV = 3.5;
  // Max feed flow per vessel for this element: SW elements on seawater (and RO permeate), BW elsewhere;
  // the smaller row for 365 ft2 BW / 370 ft2 SW (area < 35 m2). 4-inch (area < 10 m2): 3.6 m3/h. null = no guideline.
  E.maxFeedPV = function (feedType, area) {
    var g = E.FEEDS[feedType]; if (!g || !pos(area)) return null;
    if (area < 10) return 3.6;
    var row = /^sea_/.test(feedType) ? g.feedSW : g.feedBW;
    if (!row) return null;
    return area < 35 ? row[0] : row[1];
  };
  // 2.5/4-inch elements (area < 10 m2): FilmTec 45-D01504 Table 23 - minimum concentrate and max element recovery per source.
  E.FEEDS4 = {
    ro_permeate: [0.5, 30], well: [0.7, 19], surface_uf: [0.7, 17], surface_adv: [0.7, 17], surface_conv: [0.7, 15],
    waste_uf: [0.9, 14], waste_mf: [0.9, 14], waste_conv: [1.1, 12], sea_uf: [0.7, 15], sea_open_mf: [0.7, 15], sea_open_conv: [0.9, 13]
  };
  E.guide = function (feedType, area) {
    var g = E.FEEDS[feedType] || E.FEEDS.well, s = E.FEEDS4[feedType] || E.FEEDS4.well;
    if (!(pos(area) && area < 10)) return g;
    return Object.assign({}, g, { minConc: s[0], maxElRec: s[1], small: true });
  };
  // Number of stages FilmTec suggests for 6-element vessels (45-D01504 Tables 25/26): BW 40-60 % -> 1, 70-80 % -> 2,
  // 85-90 % -> 3; seawater 35-45 % -> 1 (2 above 50 %).
  E.stagesFor = function (rec, feedType) {
    if (/^sea_/.test(feedType)) return rec <= 50 ? 1 : 2;
    return rec <= 65 ? 1 : rec <= 82 ? 2 : 3;
  };
  E.VESSEL_PSI = [300, 450, 600, 1000, 1200];
  E.GRADES = { 41: 'BW30, ECO, NF270, NF90, Fortilife CR / XC-N / NF1000', 83: 'SW30, SEAMAXX', 120: 'Fortilife XC, XC-N HP, NF1000 HP, XC120UHP' };

  // Usual taper of vessels per stage (first stage gets the most).
  E.stageSplit = function (total, stages, last) {
    total = Math.round(total); stages = Math.max(1, Math.min(3, Math.round(stages || 1)));
    if (!(total > 0)) return [];
    if (stages === 1) return [total];
    if (total < stages) return null;
    var s;
    if (pos(last) && last < total) {
      last = Math.round(last);
      var rest = total - last;
      if (stages === 2) s = [rest, last];
      else { var s1 = Math.round(rest * 2 / 3); s1 = Math.min(Math.max(s1, 1), rest - 1); s = [s1, rest - s1, last]; }
    } else if (stages === 2) { var a = Math.round(total * 2 / 3); a = Math.min(Math.max(a, 1), total - 1); s = [a, total - a]; }
    else {
      var b = Math.round(total * 4 / 7), c = Math.round(total * 2 / 7); b = Math.max(b, 1); c = Math.max(c, 1);
      var d = total - b - c; if (d < 1) { d = 1; b = total - c - d; } s = [b, c, d];
    }
    return s.some(function (x) { return !(x >= 1); }) ? null : s;
  };

  /* inp: feed, perm, rec, conc (m3/h, %) — already solved by E.flows; flux (LMH), area (m2), perPV, vessels (optional:
     when given the array is fixed and the flux is calculated), stages, last (last-stage vessels, optional), feedType, grade (bar), pressure (bar, optional) */
  E.deploy = function (inp) {
    var out = { msgs: [] }, m = out.msgs;
    var fl = E.flows({ feed: inp.feed, perm: inp.perm, rec: inp.rec, conc: inp.conc }, inp.order);
    if (!fl || fl.bad) { m.push(['bad', 'dFlows']); return out; }
    out.flows = fl;
    var Qp = fl.perm, A = inp.area, n = Math.round(inp.perPV || 0);
    if (!pos(A) || !(n >= 1)) { m.push(['bad', 'dArea']); return out; }
    var N, V, J;
    if (pos(inp.vessels)) { V = Math.round(inp.vessels); N = V * n; J = Qp * 1000 / (N * A); out.fixed = true; }
    else {
      if (!pos(inp.flux)) { m.push(['bad', 'dFlux']); return out; }
      var need = Qp * 1000 / (inp.flux * A);
      V = Math.max(1, Math.ceil(need / n - 1e-9)); N = V * n; J = Qp * 1000 / (N * A); out.needEl = need;
    }
    if (!(V <= E.MAX_PV)) { m.push(['bad', 'dBig', { v: E.MAX_PV }]); return out; }
    out.vessels = V; out.elements = N; out.flux = J; out.area = N * A;
    var S = Math.max(1, Math.min(3, Math.round(inp.stages || 2)));
    var split = E.stageSplit(V, S, inp.last);
    if (!split || !split.length) { m.push(['bad', 'dSplit', { v: V, s: S }]); return out; }
    out.split = split; out.stages = S;
    var lastV = split[split.length - 1];
    out.concPerPV = fl.conc / lastV;
    out.feedPerPV = fl.feed / split[0];
    out.elRec = (1 - Math.pow(1 - fl.rec / 100, 1 / (S * n))) * 100;
    var g = E.guide(inp.feedType, A); out.guide = g;
    if (J < g.flux[0]) m.push(['info', 'dFluxLow', { j: r(J, 1), a: g.flux[0], b: g.flux[1] }]);
    else if (J > g.flux[1]) m.push(['warn', 'dFluxHigh', { j: r(J, 1), a: g.flux[0], b: g.flux[1] }]);
    else m.push(['ok', 'dFluxOk', { j: r(J, 1), a: g.flux[0], b: g.flux[1] }]);
    m.push([out.concPerPV >= g.minConc ? 'ok' : 'bad', 'dConc', { q: r(out.concPerPV, 2), min: g.minConc }]);
    // average element recovery: above the max it is bad for sure; below it the lead element can still exceed it (see the projection)
    m.push([out.elRec <= g.maxElRec ? 'info' : 'bad', 'dElRec', { e: r(out.elRec, 1), max: g.maxElRec }]);
    var adv = E.stagesFor(fl.rec, inp.feedType);
    if (n === 6 && adv !== S) m.push(['info', 'dStgAdv', { s: adv, r: r(fl.rec, 0) }]);
    if (n > 8) m.push(['warn', 'dPerPV', { n: n }]);
    if (pos(inp.pressure)) {
      var gmax = +inp.grade || 41;
      m.push([inp.pressure <= gmax ? 'ok' : 'bad', 'dPress', { p: r(inp.pressure, 1), max: gmax }]);
    }
    var mf = E.maxFeedPV(inp.feedType, A); out.maxFeedPV = mf;
    if (mf != null) m.push([out.feedPerPV <= mf ? 'ok' : 'bad', 'dFeedPV', { q: r(out.feedPerPV, 2), max: mf }]);
    return out;
  };

  /* ---------- 3. Pressure vessels ---------- */
  E.MAX_PV = 2000;   // input sanity limit: no real skid set has more vessels; stops runaway 3D/SVG drawing
  E.vessels = function (perPV, count, stages) {
    if (!(perPV >= 1) || !(count >= 1)) return null;
    if (!(count <= E.MAX_PV) || !(perPV <= 8)) return { big: true };
    var res = { total: Math.round(perPV) * Math.round(count), arrays: {} };
    [1, 2, 3].forEach(function (s) { var sp = E.stageSplit(count, s); if (sp) res.arrays[s] = sp; });
    if (stages) res.split = E.stageSplit(count, stages);
    return res;
  };

  /* ---------- 3b. Element-by-element projection (DuPont FilmTec manual 45-D01504 Rev 20, section 3.12.2) ----------
     Each element i, in US units as printed (gpd, psi, ft2, gpm):
       Qi = Ai(pi_avg) S TCF FF (Pfi - dPfci/2 - Ppi - pi_avg + pi_pi)                                    Eq. 47
       pi_avg = pi_fi (Cfc/Cf) pf,  pi_pi = pi_fi (1 - Ri),  Cfc/Cf = 1/2 (1 + Cc/Cf),
       Cc/Cf = (1 - Yi (1 - Ri)) / (1 - Yi),  pf = exp(0.7 Yi),  pi_f = 1.12 (273 + T) sum(mj)            Eq. 48-55
       TCF = exp[2640 (1/298 - 1/(273 + T))] at T >= 25 degC, exp[3020 (...)] at T <= 25 degC            Eq. 56-57
       dPfc = 0.01 qfc^1.7 per 8-inch element, qfc = (feed + concentrate)/2 in gpm                         Eq. 67
       A(pi_avg) for BW elements: 0.125 up to 25 psi, 0.125 - 0.011 (pi - 25)/35 up to 200 psi,
                                  0.070 - 0.0001 (pi - 200) up to 400 psi                                  Eq. 68-70
     SW elements are taken with a constant A. Each preset is scaled so that one element at its standard test conditions
     (data sheet) makes exactly its rated permeate; salt passage uses a B value fitted to the rated rejection
     (salt flux = B (Cfc pf - Cp), the solution-diffusion model of Eq. 45-46). Osmotic pressure from the full ion analysis
     when given (Eq. 53, sum of all molalities), else from TDS as NaCl (higher, so conservative for brackish water rich in SO4 / Ca).
     This is a screening projection with the published equations, not a replacement for WAVE. */
  var GPM = 4.402868, PSI = 14.50377, LMH_GFD = 1.69779, FT2 = 10.76391;
  E.MEMB = {   // rated permeate gpd, test pressure psi, test NaCl mg/L, test recovery, rated rejection %, area ft2, A shape
    'BW30-400':     { q: 10500, p: 225, c: 2000,  y: 0.15, rej: 99.5,  s: 400, shape: 'bw', grade: 41 },
    'BW30LE-440':   { q: 11500, p: 150, c: 2000,  y: 0.15, rej: 99.3,  s: 440, shape: 'bw', grade: 41 },
    'XLE-440':      { q: 13000, p: 100, c: 500,   y: 0.15, rej: 99.0,  s: 440, shape: 'bw', grade: 41 },
    'SW30HR-380':   { q: 6000,  p: 800, c: 32000, y: 0.08, rej: 99.7,  s: 380, shape: 'sw', grade: 83 },
    'SW30HRLE-400': { q: 7500,  p: 800, c: 32000, y: 0.08, rej: 99.75, s: 400, shape: 'sw', grade: 83 },
    'SW30XLE-400':  { q: 9000,  p: 800, c: 32000, y: 0.08, rej: 99.7,  s: 400, shape: 'sw', grade: 83 }
  };
  E.tcfFT = function (t) { return Math.exp((t >= 25 ? 2640 : 3020) * (1 / 298 - 1 / (273 + t))); };
  E.osmNaCl = function (tds, t) { return 1.12 * (273 + t) * (2 * tds / 58443); };   // psi, sum(mj) as NaCl
  function aShape(shape, pi) {
    if (shape !== 'bw') return 1;
    var a = pi <= 25 ? 0.125 : pi <= 200 ? 0.125 - 0.011 * (pi - 25) / 35 : 0.070 - 0.0001 * (pi - 200);
    return Math.max(a, 0.05) / 0.125;
  }
  // one element: feed q (gpm), pressure P (psi), concentration C (mg/L); m = membrane with k (A scale) and B (gfd)
  // Solved on the element recovery Y: for a given Y the permeate flow, the flux and (from the B value) the permeate
  // concentration are fixed, Eq. 47 then gives the flow the driving pressure supports; the root of
  // Q_eq(Y) - Y q is unique because Q_eq falls as Y rises.
  function element(m, q, P, C, t, ff, pp, piF) {
    var tcf = E.tcfFT(t), pif = piF != null ? piF : E.osmNaCl(C, t);
    function at(Y) {
      var Q = Y * q * 1440, J = Q / m.s, R = 0.99, cp, ccr, cfcr, pf = Math.exp(0.7 * Y);
      for (var it = 0; it < 30; it++) {   // R only enters through Cc/Cf: converges in a few steps at fixed flux
        ccr = (1 - Y * (1 - R)) / (1 - Y); cfcr = (1 + ccr) / 2;
        var cw = C * cfcr * pf; cp = J > 0 ? cw * m.B * tcf / (J + m.B * tcf) : cw;
        var Rn = Math.min(Math.max(1 - cp / C, 0), 1); if (Math.abs(Rn - R) < 1e-10) { R = Rn; break; } R = Rn;
      }
      var piAvg = pif * cfcr * pf, qfc = q * (1 - Y / 2), dp = 0.01 * Math.pow(qfc, 1.7);
      var ndp = P - dp / 2 - pp - piAvg + pif * (1 - R), Qeq = m.k * aShape(m.shape, piAvg) * m.s * tcf * ff * ndp;
      return { Y: Y, Q: Q, Qeq: Qeq, J: J, dp: dp, piAvg: piAvg, pif: pif, ndp: ndp, cp: cp, R: R, cc: C * ccr, pf: pf };
    }
    var lo = 0, hi = 0.6, e;
    for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; e = at(mid); if (e.Qeq > e.Q) lo = mid; else hi = mid; }
    return at((lo + hi) / 2);
  }
  E.calibrate = function (name) {
    var d = E.MEMB[name]; if (!d) return null;
    var m = { s: d.s, shape: d.shape, k: 1, B: 1 }, q = d.q / d.y / 1440;
    // k: the element makes its rated flow at test conditions (25 degC, FF 1, no permeate pressure)
    var lo = 0.001, hi = 1, rej = function () { return 1 - element(m, q, d.p, d.c, 25, 1, 0).cp / d.c; };
    for (var it = 0; it < 6; it++) {
      lo = 0.001; hi = 1;
      for (var i = 0; i < 50; i++) { m.k = (lo + hi) / 2; if (element(m, q, d.p, d.c, 25, 1, 0).Q < d.q) lo = m.k; else hi = m.k; }
      var bl = 1e-4, bh = 5;   // B from the rated rejection
      for (i = 0; i < 50; i++) { m.B = Math.sqrt(bl * bh); if (rej() * 100 > d.rej) bl = m.B; else bh = m.B; }
    }
    return m;
  };
  /* inp: memb (E.MEMB key), feed and perm (m3/h, whole train), tds (mg/L), t (degC), stages [vessels per stage],
     perPV (elements per vessel), ff (flow factor, 1 new; 0.85 typical after 3 years), pp (permeate pressure, bar),
     piF (optional feed osmotic pressure, bar, instead of TDS) */
  E.project = function (inp) {
    var d = E.MEMB[inp.memb]; if (!d || !pos(inp.feed) || !pos(inp.perm) || inp.perm >= inp.feed || !ok(inp.t)) return null;
    if (!pos(inp.tds) && !pos(inp.piF) && !inp.ions) return null;
    var st = (inp.stages || []).map(Math.round).filter(function (v) { return v >= 1; });
    // perPV: one number for every stage, or a list per stage (e.g. [4, 3] for a 2:1 array with 4 and 3 elements per vessel)
    var nS = st.map(function (v, s) { return Math.round(Array.isArray(inp.perPV) ? inp.perPV[s] || 0 : inp.perPV || 0); });
    if (!st.length || !nS.every(function (v) { return v >= 1; })) return null;
    if (inp.t < 1 || inp.t > 45) return { bad: 'temp' };            // FilmTec elements: 1-45 degC feed (TCF data range)
    if (ok(inp.ff) && inp.ff <= 0) return { bad: 'ff' };
    if (ok(inp.pp) && inp.pp < 0) return { bad: 'pp' };
    var m = E.calibrate(inp.memb), ff = pos(inp.ff) ? inp.ff : 1, pp = (ok(inp.pp) ? inp.pp : 0) * PSI;
    var piF0 = pos(inp.piF) ? inp.piF * PSI : null, tds = pos(inp.tds) ? inp.tds : inp.piF * PSI / E.osmNaCl(1, inp.t), osm = piF0 != null ? 'given' : 'nacl';
    if (piF0 == null && inp.ions) {   // FilmTec Eq. 53 with the real analysis: sum of the molalities of all ions (and silica)
      var an = E.ionic(inp.ions), sm = 0;
      Object.keys(an.mol).forEach(function (k) { sm += an.mol[k]; });
      sm += (pos(inp.ions.sio2) ? inp.ions.sio2 : 0) / 60084;
      if (sm > 0) { if (!pos(inp.tds)) tds = an.tds; piF0 = 1.12 * (273 + inp.t) * sm * tds / an.tds; osm = 'ions'; }
    }
    var target = inp.perm * GPM * 1440;   // gpd
    function run(Pf) {
      var q = inp.feed * GPM, P = Pf, C = tds, els = [], tot = 0, salt = 0, stg = [];
      for (var s = 0; s < st.length; s++) {
        var qv = q / st[s], sp = 0, s0 = { vessels: st[s], feedPV: qv / GPM, pin: P / PSI, dp: 0 };
        for (var j = 0; j < nS[s]; j++) {
          var piF = piF0 != null ? piF0 * C / tds : null, e = element(m, qv, P, C, inp.t, ff, pp, piF);
          e.stage = s + 1; e.pos = j + 1; e.qf = qv; e.pin = P; e.cf = C;
          els.push(e); sp += e.Q; salt += e.Q * e.cp * st[s];
          var qc = qv - e.Q / 1440; C = qc > 0 ? (qv * C - e.Q / 1440 * e.cp) / qc : C;
          P -= e.dp; s0.dp += e.dp; qv = qc;
        }
        s0.perm = sp * st[s]; s0.concPV = qv / GPM; s0.dp /= PSI; stg.push(s0);
        tot += sp * st[s]; q = qv * st[s];
        if (!(q > 0)) break;
      }
      return { perm: tot, els: els, stages: stg, cp: tot > 0 ? salt / tot : 0, conc: C, pout: P };
    }
    var lo = pp + 1, hi = 1500, res;
    if (run(hi).perm < target) return { bad: 'pressure' };
    for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; res = run(mid); if (res.perm < target) lo = mid; else hi = mid; }
    res = run(hi);
    // Hydraulics: the pressure drop must leave the concentrate above the permeate pressure, or the array cannot pass the flow.
    if (!(res.pout > pp + 0.5 * PSI) || res.els.some(function (e) { return !(e.ndp > 0); })) return { bad: 'hyd', pConc: res.pout / PSI };
    var out = { osm: osm, pif: (piF0 != null ? piF0 : E.osmNaCl(tds, inp.t)) / PSI, pf: hi / PSI, perm: res.perm / 1440 / GPM, cp: res.cp, cc: res.conc, pConc: res.pout / PSI, memb: d, area: d.s / FT2, ff: ff };
    out.rej = (1 - res.cp / tds) * 100;
    out.stages = res.stages;
    out.els = res.els.map(function (e) {
      return { stage: e.stage, pos: e.pos, feed: e.qf / GPM, perm: e.Q / 1440 / GPM, permD: e.Q / 264.172, rec: e.Y * 100,
        flux: e.J * LMH_GFD, pin: e.pin / PSI, dp: e.dp / PSI, piAvg: e.piAvg / PSI, ndp: e.ndp / PSI, cp: e.cp, beta: e.pf };
    });
    var g = E.FEEDS[inp.feedType] || null, msg = out.msgs = [], lead = out.els[0];
    out.lead = lead;
    out.maxRec = Math.max.apply(null, out.els.map(function (e) { return e.rec; }));
    out.maxDpEl = Math.max.apply(null, out.els.map(function (e) { return e.dp; }));
    out.maxDpPV = Math.max.apply(null, out.stages.map(function (s) { return s.dp; }));
    if (g) {
      msg.push([lead.flux <= g.maxElFlux ? 'ok' : 'bad', 'pLead', { j: r(lead.flux, 1), max: g.maxElFlux }]);
      msg.push([out.maxRec <= g.maxElRec ? 'ok' : 'bad', 'pElRec', { e: r(out.maxRec, 1), max: g.maxElRec }]);
    }
    msg.push([out.maxDpEl <= E.DP_EL ? 'ok' : 'bad', 'pDpEl', { d: r(out.maxDpEl, 2), max: E.DP_EL }]);
    msg.push([out.maxDpPV <= E.DP_PV ? 'ok' : 'bad', 'pDpPV', { d: r(out.maxDpPV, 2), max: E.DP_PV }]);
    msg.push([out.pf <= d.grade ? 'ok' : 'bad', 'pPress', { p: r(out.pf, 1), max: d.grade }]);
    // every stage against the FilmTec max feed and min concentrate per vessel (not only stage 1 / the last stage)
    var gg = E.guide(inp.feedType, d.s / FT2), mfv = g ? E.maxFeedPV(inp.feedType, d.s / FT2) : null, stBad = 0;
    out.stages.forEach(function (sg, i) {
      sg.concPV = sg.feedPV - sg.perm / 1440 / GPM / sg.vessels;
      if (mfv != null && sg.feedPV > mfv) { stBad++; msg.push(['bad', 'pStgFeed', { s: i + 1, q: r(sg.feedPV, 2), max: mfv }]); }
      if (g && sg.concPV < gg.minConc) { stBad++; msg.push(['bad', 'pStgConc', { s: i + 1, q: r(sg.concPV, 2), min: gg.minConc }]); }
    });
    if (g && !stBad) msg.push(['ok', 'pStgOk']);
    // flux balance: the lead elements carry too much when the last stage makes far less (FilmTec 45-D01504 sec. 3.11, design step 9)
    var last = out.els.filter(function (e) { return e.stage === st.length; }), lastJ = last.reduce(function (t, e) { return t + e.flux; }, 0) / last.length;
    out.fluxRatio = lastJ > 0 ? lead.flux / lastJ : null;
    if (st.length > 1 && ((g && lead.flux > g.maxElFlux) || out.fluxRatio > 2.5)) msg.push(['info', 'pBal', { r: r(out.fluxRatio, 1) }]);
    if (pos(inp.vesselPsi)) { var vb = inp.vesselPsi / PSI; msg.push([out.pf <= vb ? 'ok' : 'bad', 'pVessel', { p: r(out.pf, 1), max: r(vb, 1), psi: inp.vesselPsi }]); }
    if (d.shape === 'bw' && /^sea_/.test(inp.feedType || '')) msg.push(['warn', 'pBwSea']);
    if (inp.t > 35) msg.push(['warn', 'pHot', { t: inp.t }]);
    if (ff > 1) msg.push(['warn', 'pFf']);
    if (pp / PSI > 0.3) msg.push(['info', 'pPp', { p: r(pp / PSI, 2) }]);
    return out;
  };

  /* ---------- 4. LSI ---------- */
  // Langelier Saturation Index (Carrier method, as used in RO projections):
  // pHs = (9.3 + A + B) - (C + D); A=(log10 TDS - 1)/10; B=-13.12 log10(T+273.15) + 34.55; C=log10(Ca as CaCO3) - 0.4; D=log10(Alk as CaCO3)
  E.CA_TO_CACO3 = 2.497; E.HCO3_TO_CACO3 = 0.8202;
  E.phs = function (tds, t, caCO3, alkCO3) {
    if (!pos(tds) || !ok(t) || !pos(caCO3) || !pos(alkCO3)) return null;
    var A = (Math.log10(tds) - 1) / 10, B = -13.12 * Math.log10(t + 273.15) + 34.55, C = Math.log10(caCO3) - 0.4, D = Math.log10(alkCO3);
    return (9.3 + A + B) - (C + D);
  };
  E.lsiBand = function (lsi) {
    var x = Math.round(lsi * 100) / 100;
    if (x <= -2) return ['bad', 'lsiSevereCorr'];
    if (x < -0.5) return ['bad', 'lsiSerious'];
    if (x < 0) return ['warn', 'lsiSlightCorr'];
    if (x === 0) return ['ok', 'lsiBalanced'];
    if (x < 0.5) return ['warn', 'lsiSlightScale'];
    if (x <= 2) return ['warn', 'lsiScale'];
    return ['bad', 'lsiSevereScale'];
  };
  /* ---------- 4b. Stiff & Davis stability index (TDS > 10,000 mg/L) ----------
     DuPont FilmTec manual 45-D01504 Rev 20, section 2.4.2.2: S&DSI = pH - pHs, pHs = pCa + pAlk + K.
     pCa = log10(100,087 / Ca as CaCO3 mg/L), pAlk = log10(50,044 / Alk as CaCO3 mg/L) (Figure 19).
     K(I, T) read point by point from Figure 20 ("K versus ionic strength and temperature", 0-50 degC, I 0-2),
     interpolated linearly in I and T. (The USBR curve fit of ASTM D4582 disagrees with this chart by up to 0.5, so it is not used.) */
  E.KSD = {
    T: [0, 10, 20, 25, 30, 40, 50],
    I: [0, 0.05, 0.075, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.6, 1.8, 2.0],
    K: [
      [2.523, 2.278, 2.059, 1.963, 1.861, 1.707, 1.549],
      [2.846, 2.627, 2.405, 2.325, 2.208, 2.009, 1.851],
      [2.955, 2.723, 2.506, 2.425, 2.315, 2.106, 1.948],
      [3.050, 2.810, 2.598, 2.517, 2.407, 2.197, 2.035],
      [3.190, 2.946, 2.744, 2.663, 2.552, 2.342, 2.171],
      [3.294, 3.057, 2.862, 2.777, 2.670, 2.459, 2.281],
      [3.366, 3.142, 2.951, 2.867, 2.760, 2.552, 2.364],
      [3.430, 3.222, 3.035, 2.951, 2.844, 2.637, 2.441],
      [3.517, 3.341, 3.164, 3.077, 2.973, 2.764, 2.555],
      [3.580, 3.429, 3.258, 3.170, 3.069, 2.859, 2.637],
      [3.641, 3.508, 3.341, 3.259, 3.156, 2.944, 2.709],
      [3.674, 3.557, 3.402, 3.313, 3.212, 2.998, 2.757],
      [3.705, 3.601, 3.443, 3.363, 3.259, 3.043, 2.797],
      [3.728, 3.630, 3.477, 3.395, 3.291, 3.070, 2.817],
      [3.747, 3.652, 3.504, 3.421, 3.319, 3.095, 2.835],
      [3.763, 3.676, 3.535, 3.439, 3.328, 3.100, 2.838],
      [3.770, 3.672, 3.532, 3.448, 3.351, 3.118, 2.852],
      [3.777, 3.672, 3.535, 3.456, 3.351, 3.118, 2.852],
      [3.777, 3.672, 3.532, 3.453, 3.351, 3.117, 2.850],
      [3.771, 3.653, 3.513, 3.435, 3.332, 3.100, 2.838],
      [3.753, 3.619, 3.479, 3.403, 3.298, 3.071, 2.820],
      [3.716, 3.619, 3.473, 3.392, 3.265, 3.071, 2.790]
    ]
  };
  function seg(arr, x) { // index i with arr[i] <= x <= arr[i+1] (clamped) and the fraction
    if (x <= arr[0]) return [0, 0]; var n = arr.length - 1; if (x >= arr[n]) return [n - 1, 1];
    for (var i = 0; i < n; i++) if (x <= arr[i + 1]) return [i, (x - arr[i]) / (arr[i + 1] - arr[i])];
    return [n - 1, 1];
  }
  E.kSD = function (I, t) {
    if (!ok(I) || !ok(t)) return null;
    var a = seg(E.KSD.I, I), b = seg(E.KSD.T, t), K = E.KSD.K;
    var k0 = K[a[0]][b[0]] + (K[a[0]][b[0] + 1] - K[a[0]][b[0]]) * b[1];
    var k1 = K[a[0] + 1][b[0]] + (K[a[0] + 1][b[0] + 1] - K[a[0] + 1][b[0]]) * b[1];
    return k0 + (k1 - k0) * a[1];
  };
  E.pCa = function (caCO3) { return Math.log10(100087 / caCO3); };
  E.pAlk = function (alkCO3) { return Math.log10(50044 / alkCO3); };
  E.sdsiPhs = function (caCO3, alkCO3, I, t) {
    if (!pos(caCO3) || !pos(alkCO3) || !pos(I) || !ok(t)) return null;
    var K = E.kSD(I, t);
    return { phs: E.pCa(caCO3) + E.pAlk(alkCO3) + K, K: K, outside: I > 2 || t < 0 || t > 50 };
  };
  // Ionic strength from TDS when no full analysis is available: I = 2.5e-5 x TDS for fresh / brackish water (Langelier),
  // 2.0e-5 x TDS for seawater (I = 0.7 at 35,000 mg/L); the factor moves linearly between 5,000 and 20,000 mg/L.
  E.ionicFromTds = function (tds) {
    if (!pos(tds)) return null;
    var f = tds <= 5000 ? 2.5e-5 : tds >= 20000 ? 2.0e-5 : 2.5e-5 - 0.5e-5 * (tds - 5000) / 15000;
    return f * tds;
  };
  E.SDSI_TDS = 10000;   // FilmTec: LSI below 10,000 mg/L TDS, S&DSI above (judged on the stream itself)

  /* inp: ph, tds, t, ca, alk, caUnit ('caco3'|'ca'), alkUnit ('caco3'|'hco3'), rec (% optional, for the concentrate),
     I (optional feed ionic strength, mol/L; else estimated from TDS) */
  E.lsi = function (inp) {
    var ca = inp.ca * (inp.caUnit === 'ca' ? E.CA_TO_CACO3 : 1), alk = inp.alk * (inp.alkUnit === 'hco3' ? E.HCO3_TO_CACO3 : 1);
    var s = E.phs(inp.tds, inp.t, ca, alk);
    if (s == null || !ok(inp.ph) || inp.ph <= 0) return null;
    var out = { phs: s, lsi: inp.ph - s, caCO3: ca, alkCO3: alk };
    out.band = E.lsiBand(out.lsi);
    // inputs outside the range the method and the water make sense for: still calculated, but flagged
    var w = out.warn = [];
    if (inp.ph < 4 || inp.ph > 11) w.push('lsiPh');
    if (inp.t < 0 || inp.t > 50) w.push('lsiT');
    if (ca + alk > 2 * inp.tds) w.push('lsiSum');      // Ca and alkalinity (as CaCO3) cannot be most of the TDS
    if (inp.tds > 70000) w.push('lsiTds');
    var If = pos(inp.I) ? inp.I : E.ionicFromTds(inp.tds); out.I = If; out.Iest = !pos(inp.I);
    out.index = inp.tds > E.SDSI_TDS ? 'sdsi' : 'lsi';
    var sd = E.sdsiPhs(ca, alk, If, inp.t);
    if (sd) { out.sd = { phs: sd.phs, K: sd.K, v: inp.ph - sd.phs, outside: sd.outside }; out.sd.band = E.lsiBand(out.sd.v); }
    if (inp.rec > 0 && inp.rec < 100) {
      // Concentrate: salts x CF (full rejection), CO2 passes the membrane so pH_c = pH_f + log10(CF) (bicarbonate buffer,
      // the FilmTec "Alk / free CO2 ratio" step with Cc = Cf for CO2).
      var cf = 1 / (1 - inp.rec / 100), phc = inp.ph + Math.log10(cf), sc = E.phs(inp.tds * cf, inp.t, ca * cf, alk * cf);
      out.conc = { cf: cf, ph: phc, phs: sc, lsi: phc - sc, tds: inp.tds * cf, I: If * cf };
      var cb = function (v) { return v < 0 ? ['ok', 'lsiNoScale'] : E.lsiBand(v); };
      out.conc.band = cb(out.conc.lsi);
      out.conc.index = out.conc.tds > E.SDSI_TDS ? 'sdsi' : 'lsi';
      var sdc = E.sdsiPhs(ca * cf, alk * cf, If * cf, inp.t);
      if (sdc) { out.conc.sd = { phs: sdc.phs, K: sdc.K, v: phc - sdc.phs, outside: sdc.outside }; out.conc.sd.band = cb(out.conc.sd.v); }
      // The decision uses the index FilmTec prescribes for the concentrate: LSI below 10,000 mg/L, S&DSI above.
      var L = out.conc.index === 'sdsi' && out.conc.sd ? out.conc.sd.v : out.conc.lsi;
      out.conc.decide = L;
      out.conc.need = L <= 0 ? 'none' : (L <= 1.8 ? 'antiscalant' : 'acid');
    }
    return out;
  };

  /* ---------- 4c. Full water analysis: ion balance, ionic strength, sparingly soluble salts, silica ----------
     DuPont FilmTec manual 45-D01504 Rev 20, sections 2.4.1 - 2.4.7:
       I = 1/2 sum(mi zi^2); Ic = If / (1 - Y); IPc = product of feed molarities x CF^n (100 % rejection);
       scaling if IPc >= Ksp(Ic) - FilmTec asks for adjustment above 0.8 Ksp for CaSO4 and SrSO4, above Ksp for BaSO4 and CaF2.
     Ksp at 25 degC versus ionic strength:
       CaSO4, BaSO4 - curve fits of the DuPont charts published by US Bureau of Reclamation (WQeval documentation, Eq. 4 and 5),
                      checked against the charts (Figures 21, 22) and the USBR worked example;
       SrSO4, CaF2  - read point by point from the DuPont charts (Figures 23, 24); log-log interpolation, held flat outside the chart.
     Silica (section 2.4.7): solubility vs temperature from Figure 25 (straight line, 76.0 + 2.089 T mg/L, 0-38 degC),
       times the pH correction factor of the concentrate from Figure 26. */
  E.ION = { // mg/L key: [molar mass g/mol, charge]
    ca: [40.078, 2], mg: [24.305, 2], na: [22.990, 1], k: [39.098, 1], nh4: [18.038, 1], ba: [137.327, 2], sr: [87.62, 2],
    hco3: [61.017, -1], co3: [60.009, -2], so4: [96.06, -2], cl: [35.453, -1], f: [18.998, -1], no3: [62.004, -1]
  };
  E.ionic = function (ions) {
    var I = 0, cat = 0, an = 0, sum = 0, mol = {};
    Object.keys(E.ION).forEach(function (k) {
      var c = ions[k]; if (!ok(c) || c <= 0) { mol[k] = 0; return; }
      var M = E.ION[k][0], z = E.ION[k][1], m = c / 1000 / M;
      mol[k] = m; I += m * z * z; sum += c;
      if (z > 0) cat += m * z * 1000; else an += -m * z * 1000;
    });
    I /= 2;
    var sio2 = ok(ions.sio2) && ions.sio2 > 0 ? ions.sio2 : 0;
    return { I: I, mol: mol, cat: cat, an: an, bal: cat + an > 0 ? (cat - an) / (cat + an) * 100 : null, sumIons: sum, tds: sum + sio2 };
  };
  function logInterp(tab, x) { // tab = [[x, y], ...] ascending x, log-log, flat outside
    if (x <= tab[0][0]) return tab[0][1]; var n = tab.length - 1; if (x >= tab[n][0]) return tab[n][1];
    for (var i = 0; i < n; i++) if (x <= tab[i + 1][0]) {
      var f = (Math.log(x) - Math.log(tab[i][0])) / (Math.log(tab[i + 1][0]) - Math.log(tab[i][0]));
      return Math.exp(Math.log(tab[i][1]) + f * (Math.log(tab[i + 1][1]) - Math.log(tab[i][1])));
    }
    return tab[n][1];
  }
  E.SRSO4 = [[0.01, 4.644e-7], [0.015, 5.701e-7], [0.02, 6.709e-7], [0.03, 8.730e-7], [0.05, 1.284e-6], [0.07, 1.720e-6], [0.1, 2.420e-6],
    [0.15, 3.718e-6], [0.2, 5.127e-6], [0.3, 8.079e-6], [0.5, 1.346e-5], [0.7, 1.762e-5], [1.0, 2.169e-5], [1.5, 2.485e-5], [2.0, 2.594e-5]];
  E.CAF2 = [[0.01, 4.470e-11], [0.015, 5.504e-11], [0.02, 6.400e-11], [0.03, 7.891e-11], [0.05, 1.028e-10], [0.07, 1.218e-10], [0.1, 1.446e-10],
    [0.15, 1.733e-10], [0.2, 1.953e-10], [0.3, 2.284e-10], [0.5, 2.727e-10], [0.7, 3.017e-10], [1.0, 3.321e-10], [1.5, 3.659e-10]];
  function clampI(I) { return Math.min(Math.max(I, 0.01), 2); }
  E.ksp = {
    caso4: function (I) { var L = Math.log10(clampI(I)); return Math.pow(10, 1 / (-0.022 * Math.pow(L + 2.2954, 2) - 0.2478)); },
    baso4: function (I) { var L = Math.log10(clampI(I)); return Math.pow(10, 1 / (-0.0026 * Math.pow(L + 2.8747, 2) - 0.1015)); },
    srso4: function (I) { return logInterp(E.SRSO4, I); },
    caf2: function (I) { return logInterp(E.CAF2, I); }
  };
  E.SALT_LIMIT = { caso4: 0.8, baso4: 1.0, srso4: 0.8, caf2: 1.0, sio2: 1.0 };   // FilmTec adjustment thresholds (IP / Ksp)
  E.silicaSol = function (t) { var T = Math.min(Math.max(t, 0), 40); return 76.0 + 2.089 * T; };
  E.SIPH = [[4, 1.357], [4.5, 1.30], [5, 1.241], [5.5, 1.181], [6, 1.123], [6.5, 1.063], [7, 1.0], [7.7, 1.0], [7.8, 1.035], [7.9, 1.085],
    [8, 1.14], [8.25, 1.29], [8.5, 1.50], [8.75, 1.74], [9, 2.05], [9.25, 2.42], [9.5, 2.87], [9.75, 3.37], [10, 3.87]];
  E.silicaPhFactor = function (ph) {
    var t = E.SIPH; if (ph <= t[0][0]) return t[0][1]; var n = t.length - 1; if (ph >= t[n][0]) return t[n][1];
    for (var i = 0; i < n; i++) if (ph <= t[i + 1][0]) return t[i][1] + (t[i + 1][1] - t[i][1]) * (ph - t[i][0]) / (t[i + 1][0] - t[i][0]);
    return 1;
  };
  /* inp: ions {ca, mg, na, k, nh4, ba, sr, hco3, co3, so4, cl, f, no3, sio2} mg/L, ph, t, rec (%), tdsMeas (optional) */
  E.scaleAt = function (a, inp, rec) {
    var Y = rec / 100, cf = 1 / (1 - Y), mol = a.mol, Ic = a.I * cf, out = { rec: rec, cf: cf, I: Ic };
    var tdsF = pos(inp.tdsMeas) ? inp.tdsMeas : a.tds;
    out.tds = tdsF * cf; out.ph = inp.ph + Math.log10(cf);
    var sat = function (ip, k) { return { ip: ip, ksp: k, ratio: ip / k }; };
    out.caso4 = sat(mol.ca * mol.so4 * cf * cf, E.ksp.caso4(Ic));
    out.baso4 = sat(mol.ba * mol.so4 * cf * cf, E.ksp.baso4(Ic));
    out.srso4 = sat(mol.sr * mol.so4 * cf * cf, E.ksp.srso4(Ic));
    out.caf2 = sat(mol.ca * mol.f * mol.f * cf * cf * cf, E.ksp.caf2(Ic));
    // silica: the pH factor of Fig. 26 has its minimum around pH 7-7.8 and rises fast above 7.7, so pH_f + log CF
    // (safe for CaCO3) can overstate the limit; use a measured concentrate pH when given, else the smaller factor
    // of the feed pH and the estimated concentrate pH (the real concentrate pH lies between them)
    var si = ok(inp.ions.sio2) ? inp.ions.sio2 : 0, sol = E.silicaSol(inp.t) * (ok(inp.phc) ? E.silicaPhFactor(inp.phc) : Math.min(E.silicaPhFactor(inp.ph), E.silicaPhFactor(out.ph)));
    out.sio2 = { c: si * cf, sol: sol, ratio: si * cf / sol };
    // CaCO3: LSI below 10,000 mg/L in the concentrate, S&DSI above
    var caCO3 = inp.ions.ca * E.CA_TO_CACO3 * cf, alkCO3 = ((inp.ions.hco3 || 0) * E.HCO3_TO_CACO3 + (inp.ions.co3 || 0) * 1.6675) * cf;
    if (pos(caCO3) && pos(alkCO3)) {
      out.lsi = out.ph - E.phs(out.tds, inp.t, caCO3, alkCO3);
      var sd = E.sdsiPhs(caCO3, alkCO3, Ic, inp.t); out.sdsi = sd ? out.ph - sd.phs : null;
      out.ccIndex = out.tds > E.SDSI_TDS ? 'sdsi' : 'lsi';
      out.cc = out.ccIndex === 'sdsi' ? out.sdsi : out.lsi;
    }
    return out;
  };
  E.scale = function (inp) {
    if (!inp || !inp.ions || !ok(inp.ph) || !ok(inp.t)) return null;
    // Acid before the RO: lower the pH, turn bicarbonate into CO2 and add the acid's anion (sulfate from H2SO4 raises
    // CaSO4/BaSO4/SrSO4 saturation - FilmTec 45-D01504 sec. 2.3.2), then check the salts on the acidified water.
    if (inp.acid && (inp.acid.type === 'h2so4' || inp.acid.type === 'hcl') && ok(inp.acid.ph) && inp.acid.ph < inp.ph) {
      var io = inp.ions, a0 = E.ionic(io);
      var ad = E.acidDose({ ph: inp.ph, target: inp.acid.ph, alk: (io.hco3 || 0) * E.HCO3_TO_CACO3 + (io.co3 || 0) * 1.6675, t: inp.t, tds: a0.tds, acid: inp.acid.type });
      if (!ad || ad.bad) return E.scale(Object.assign({}, inp, { acid: null }));
      var ni = Object.assign({}, io, { hco3: ad.alkAfter / E.HCO3_TO_CACO3, co3: 0, so4: (io.so4 || 0) + ad.so4Add, cl: (io.cl || 0) + ad.clAdd });
      var ra = E.scale(Object.assign({}, inp, { ions: ni, ph: inp.acid.ph, acid: null }));
      if (ra) { ra.acid = ad; ra.acidType = inp.acid.type; ra.raw = E.scale(Object.assign({}, inp, { acid: null })); }
      return ra;
    }
    var a = E.ionic(inp.ions); if (!(a.I > 0)) return null;
    var out = { feed: a, Imeas: false };
    out.f = E.scaleAt(a, inp, 0);
    if (ok(inp.rec) && inp.rec > 0 && inp.rec < 95) out.c = E.scaleAt(a, inp, inp.rec);
    // Highest recovery with every salt under its FilmTec threshold (no antiscalant), and the salt that limits it.
    var lim = {};
    ['caso4', 'baso4', 'srso4', 'caf2', 'sio2', 'cc'].forEach(function (k) {
      var f = function (rec) { var s = E.scaleAt(a, inp, rec); return k === 'cc' ? (s.cc == null ? -9 : s.cc) : s[k].ratio - E.SALT_LIMIT[k]; };
      var lo = 0, hi = 95;
      if (f(lo) >= 0) { lim[k] = 0; return; }
      if (f(hi) < 0) { lim[k] = null; return; }   // never reached below 95 %
      for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
      lim[k] = lo;
    });
    out.maxRec = lim;
    return out;
  };

  /* ---------- 5. SDI (ASTM D4189) ---------- */
  // P% = (1 - ti/tf) x 100 ; SDI_T = P% / T ; valid only when P% <= 75
  E.sdi = function (ti, tf, T) {
    T = T || 15;
    if (!pos(ti) || !pos(tf)) return null;
    if (tf < ti) return { bad: 'order' };
    var P = (1 - ti / tf) * 100, s = P / T, out = { p: P, sdi: s, T: T };
    if (P > 75) out.band = ['bad', 'sdiPlug', { p: Math.round(P) }];
    else if (T !== 15) out.band = ['info', 'sdiShort', { t: T }];
    else if (s < 1) out.band = ['ok', 'sdiExc'];
    else if (s < 3) out.band = ['ok', 'sdiGood'];
    else if (s <= 5) out.band = ['warn', 'sdiRisk'];
    else out.band = ['bad', 'sdiBad'];
    return out;
  };

  /* ---------- 5b. HP pump power and specific energy ---------- */
  // Hydraulic kW = Q (m3/h) x dP (bar) / 36 ; shaft = hydraulic / pump eff. ; electrical = shaft / motor eff.
  // ERD 'px' (isobaric exchanger): the HP pump carries the permeate flow only; the exchanger returns the concentrate
  // flow at the concentrate pressure less its losses (pxLoss, bar, ~0.8 per side, about 95-96 % efficient) and a
  // booster pump lifts that flow to the feed pressure. Lubrication flow and the low-pressure side loss are left out.
  E.IEC_KW = [0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315,
    355, 400, 450, 500, 560, 630, 710, 800, 900, 1000, 1250, 1600, 2000];
  E.motorKw = function (shaft, margin) {
    var need = shaft * (1 + (ok(margin) ? margin : 10) / 100);
    for (var i = 0; i < E.IEC_KW.length; i++) if (E.IEC_KW[i] >= need - 1e-9) return E.IEC_KW[i];
    return null;
  };
  // PX defaults; confirm both with the ERD maker's sizing program for the selected model and flow
  E.PX = { mix: 5, lub: 1.5 };
  // Membrane feed salinity rise from volumetric mixing in an isobaric ERD (100 % rejection, balanced flow):
  //   PX outlet = Cf + mix (Cc - Cf), Cc = Cf Qf / Qc  ->  rise = mix x Qc/Qf x (Qf/Qc - 1) = mix x recovery
  E.pxInc = function (feed, perm, mix) {
    if (!pos(feed) || !pos(perm) || perm >= feed) return null;
    var m = (ok(mix) && mix >= 0 && mix <= 30 ? mix : E.PX.mix) / 100;
    return m * perm / feed;
  };
  /* NPSH available at the pump suction from the gauge pressure there (velocity head left out: conservative).
     NPSHa = (Ps,g + Patm - Pv(T)) / (rho g); Pv from the Antoine equation for water (1-100 degC), rho from T and TDS. */
  E.vapour = function (t) { return Math.pow(10, 8.07131 - 1730.63 / (233.426 + t)) * 0.00133322368; };   // bar
  E.rho = function (t, tds) { return 1000 * (1 - (t - 4) * (t - 4) / 180000) + 0.75 * (pos(tds) ? tds : 0) / 1000; };   // kg/m3
  E.npsha = function (ps, t, tds, patm) {
    if (!ok(ps) || !ok(t) || t < 0 || t > 100) return null;
    var pa = ok(patm) ? patm : 1.01325, h = (ps + pa - E.vapour(t)) * 1e5 / (E.rho(t, tds) * 9.80665);
    return { h: h, pv: E.vapour(t), rho: E.rho(t, tds) };
  };
  /* Pipe size per stream: the smallest nominal size that keeps the velocity at or under the usual RO design maximum.
     Inside diameters for ASME B36.19 Sch 40S up to DN 300, standard wall above (check the real schedule, material and
     pressure class). Velocity limits (m/s): pump suction 1.5, HP feed 3.0, permeate 2.0, HP concentrate 3.0. */
  E.PIPE_ID = [[15, 15.8], [20, 20.9], [25, 26.6], [32, 35.1], [40, 40.9], [50, 52.5], [65, 62.7], [80, 77.9], [100, 102.3], [125, 128.2],
    [150, 154.1], [200, 202.7], [250, 254.5], [300, 304.8], [350, 336.6], [400, 387.4], [450, 438.2], [500, 489.0], [600, 590.6]];
  E.VMAX = { suction: 1.5, hp: 3.0, perm: 2.0, conc: 3.0 };
  E.pipe = function (q, vmax) {
    if (!pos(q) || !pos(vmax)) return null;
    var v = function (id) { return q / 3600 / (Math.PI * id * id / 4e6); };
    for (var i = 0; i < E.PIPE_ID.length; i++) if (v(E.PIPE_ID[i][1]) <= vmax + 1e-9) return { dn: E.PIPE_ID[i][0], id: E.PIPE_ID[i][1], v: v(E.PIPE_ID[i][1]) };
    return { dn: null, idNeed: Math.sqrt(4e6 * q / 3600 / Math.PI / vmax), v: vmax };
  };
  // FilmTec 45-D01504 sec. 3.15: wetted HP metal by concentrate TDS (316L minimum below 7,000 mg/L; above it 904L pipe
  // and 254 SMO or similar >= 6 % Mo where crevices occur), and stainless pipe velocity above 1.5 m/s for the passive film.
  E.VMIN_SS = 1.5;
  E.pipeMat = function (concTds) { return pos(concTds) ? (concTds > 7000 ? 'hi' : 'lo') : null; };
  E.pipes = function (feed, perm) {
    if (!pos(feed) || !pos(perm) || perm >= feed) return null;
    return { suction: E.pipe(feed, E.VMAX.suction), hp: E.pipe(feed, E.VMAX.hp), perm: E.pipe(perm, E.VMAX.perm), conc: E.pipe(feed - perm, E.VMAX.conc) };
  };
  E.pump = function (inp) {
    if (!inp || !pos(inp.feed) || !pos(inp.perm) || inp.perm >= inp.feed || !pos(inp.pf)) return null;
    var ps = ok(inp.ps) ? inp.ps : 0, ep = (pos(inp.etaP) ? inp.etaP : 75) / 100, em = (pos(inp.etaM) ? inp.etaM : 93) / 100;
    if (ep > 1 || em > 1) return { bad: 'eta' };
    var loss = ok(inp.loss) && inp.loss >= 0 ? inp.loss : 0, pd = inp.pf + loss;   // pump discharge = membrane inlet + piping/valve/flowmeter losses
    if (ps >= pd) return { bad: 'suction' };
    var qc = inp.feed - inp.perm, erd = inp.erd === 'px' && pos(inp.pc) ? 'px' : 'none', out = { erd: erd, pd: pd, loss: loss };
    function unit(q, dp) { var h = q * dp / 36, sh = h / ep; return { q: q, dp: dp, hyd: h, shaft: sh, elec: sh / em, motor: E.motorKw(sh, inp.margin) }; }
    if (erd === 'px') {
      // Isobaric ERD (PX type): lubrication flow (high-pressure leakage, % of the PX flow) leaves with the LP brine,
      // so the HP pump makes it up and the booster carries the rest; mixing raises the membrane feed salinity.
      var loss = ok(inp.pxLoss) ? inp.pxLoss : 0.8, pout = inp.pc - loss;
      var lub = (ok(inp.pxLub) && inp.pxLub >= 0 && inp.pxLub < 20 ? inp.pxLub : E.PX.lub) / 100;
      out.hp = unit(inp.perm + lub * qc, pd - ps);
      out.boost = unit(qc * (1 - lub), Math.max(pd - pout, 0));
      out.pxOut = pout; out.lub = lub * qc;
      out.pxInc = E.pxInc(inp.feed, inp.perm, inp.pxMix);
      out.elec = out.hp.elec + out.boost.elec;
    } else { out.hp = unit(inp.feed, pd - ps); out.elec = out.hp.elec; }
    out.sec = out.elec / inp.perm;
    out.secNoErd = unit(inp.feed, pd - ps).elec / inp.perm;
    return out;
  };

  /* ---------- 6. Chemical dosing ---------- */
  // pure kg/d = Q (m3/d) x dose (mg/L = g/m3) / 1000 ; solution kg/d = pure / (conc/100) ; L/d = kg/d / density
  E.dose = function (Q, p) {
    if (!pos(Q) || !ok(p.dose) || p.dose < 0 || !pos(p.conc) || !pos(p.density)) return null;
    var pure = Q * p.dose / 1000, sol = pure / (p.conc / 100), Ld = sol / p.density;
    var sf = ok(p.sf) ? p.sf : 0, act = Ld * (1 + sf / 100), Lh = act / 24;
    var out = { pureKgD: pure, solKgD: sol, theoLd: Ld, actLd: act, actLh: Lh, mlMin: Lh * 1000 / 60, monthL: act * 30 };
    if (pos(p.pump)) { out.setPct = Ld / 24 / p.pump * 100; out.small = p.pump < Lh; }   // set point delivers the dose; pump must cover dose x (1 + SF)
    if (pos(p.tank)) out.days = p.tank / act;
    return out;
  };

  /* ---------- 6b. Acid dose to a target pH (closed carbonate system) ----------
     Total carbonate stays constant while acid turns HCO3- into CO2: Alk = CT(a1 + 2 a2) + [OH-] - [H+].
     Fresh / brackish water: K1, K2 of Plummer & Busenberg (1982), Kw of Harned & Owen, activity coefficients by Davies.
     Salinity 20 g/kg and above (Davies fails there): apparent seawater constants of Mehrbach et al. (1973), NBS scale.
     Ionic strength from the analysis when given, else from TDS (E.ionicFromTds). Result checked against the ASTM D3739 /
     USBR acid calculation (pH = 0.4275 ln(Alk/CO2) + 6.3066). The CO2 made stays in the water (no degasser before the RO). */
  E.carb = function (t, I, S) {
    var T = t + 273.15, lT = Math.log10(T);
    if (S >= 20) { // seawater: apparent constants of Mehrbach et al. (1973), NBS pH scale (as in CO2SYS), S 20-43
      S = Math.min(S, 45); var lS = Math.log10(S);
      return { sea: true, g1: 1, g2: 1, pKw: 13.2,   // [OH-] is negligible next to alkalinity at pH 6-8.5
        pK1: -13.7201 + 0.031334 * T + 3235.76 / T + 1.3e-5 * S * T - 0.1032 * Math.sqrt(S),
        pK2: 5371.9645 + 1.671221 * T + 0.22913 * S + 18.3802 * lS - 128375.28 / T - 2194.3055 * lT - 8.0944e-4 * S * T
          - 5617.11 * lS / T + 2.136 * S / T };
    }
    var pK1 = -(-356.3094 - 0.06091964 * T + 21834.37 / T + 126.8339 * lT - 1684915 / (T * T));
    var pK2 = -(-107.8871 - 0.03252849 * T + 5151.79 / T + 38.92561 * lT - 563713.9 / (T * T));
    var pKw = 4470.99 / T - 6.0875 + 0.01706 * T;
    var eps = 60954 / (T + 116) - 68.937, A = 1.82e6 * Math.pow(eps * T, -1.5), s = Math.sqrt(I || 0);
    var lg = -A * (s / (1 + s) - 0.3 * (I || 0));
    return { pK1: pK1, pK2: pK2, pKw: pKw, g1: Math.pow(10, lg), g2: Math.pow(10, 4 * lg) };
  };
  function carbAlk(c, ph, CT) { // returns alkalinity (eq/L) for total carbonate CT (mol/L) at pH
    var aH = Math.pow(10, -ph), r1 = Math.pow(10, -c.pK1) / (aH * c.g1), r2 = Math.pow(10, -c.pK2) * c.g1 / (aH * c.g2);
    var co2 = CT / (1 + r1 + r1 * r2);
    return { alk: co2 * (r1 + 2 * r1 * r2) + Math.pow(10, -c.pKw) / (aH * c.g1) - aH / c.g1, co2: co2 };
  }
  E.ACIDS = { h2so4: 49040, hcl: 36461 };   // mg per equivalent of the pure acid
  /* inp: ph (now), target (pH wanted), alk (mg/L as CaCO3), t (degC), tds or I, acid ('h2so4'|'hcl') */
  E.acidDose = function (inp) {
    if (!ok(inp.ph) || !ok(inp.target) || !pos(inp.alk) || !ok(inp.t)) return null;
    if (inp.target >= inp.ph) return { bad: 'target' };
    var I = pos(inp.I) ? inp.I : (pos(inp.tds) ? E.ionicFromTds(inp.tds) : 0);
    var sal = (pos(inp.tds) ? inp.tds : I / 2e-5) / 1000;   // salinity g/kg ~ TDS g/L
    var c = E.carb(inp.t, I, sal), alk0 = inp.alk / 50044;
    var aH = Math.pow(10, -inp.ph), r1 = Math.pow(10, -c.pK1) / (aH * c.g1), r2 = Math.pow(10, -c.pK2) * c.g1 / (aH * c.g2);
    var co2 = (alk0 - Math.pow(10, -c.pKw) / (aH * c.g1) + aH / c.g1) / (r1 + 2 * r1 * r2);
    var CT = co2 * (1 + r1 + r1 * r2), after = carbAlk(c, inp.target, CT);
    var eq = alk0 - after.alk, mw = E.ACIDS[inp.acid] || E.ACIDS.h2so4;
    if (!(eq > 0)) return { bad: 'alk' };
    var warn = [];
    if (inp.target < 5.5) warn.push('low');                         // below ~5.5 almost all alkalinity is gone; dose climbs fast
    if (after.alk * 50044 < 0.1 * inp.alk) warn.push('alk');        // less than 10 % alkalinity left: no buffer, pH control unstable
    return { warn: warn, I: I, eq: eq, dose: eq * mw, alkAfter: Math.max(after.alk * 50044, 0), co2Before: co2 * 44010, co2After: after.co2 * 44010,
      so4Add: inp.acid === 'hcl' ? 0 : eq / 2 * 96060, clAdd: inp.acid === 'hcl' ? eq * 35453 : 0, pK1: c.pK1, pK2: c.pK2, method: c.sea ? 'sea' : 'davies' };
  };

  /* ---------- 6c. Sodium metabisulfite for dechlorination ----------
     DuPont FilmTec manual 45-D01504 Rev 20, section 2.6.3: 1.34 mg Na2S2O5 removes 1 mg free chlorine in theory;
     in practice dose 3.0 mg per mg chlorine. Inject upstream of the cartridge filters (after the chlorine contact time) and
     control on ORP (about 175-200 mV) at the RO feed;
     and mix the stock to last: 10 wt% about 1 week, 20 wt% about 1 month, 30 wt% about 6 months (keep away from air). */
  E.SMBS = { theo: 1.34, prac: 3.0, life: [[10, '1w'], [20, '1m'], [30, '6m']] };
  E.smbs = function (cl2, factor) {
    if (!ok(cl2) || cl2 < 0) return null;
    var f = pos(factor) ? factor : E.SMBS.prac;
    return { theo: cl2 * E.SMBS.theo, dose: cl2 * f, factor: f };
  };

  /* ---------- 7. MBR ---------- */
  E.mbr = function (inp) {
    if (!pos(inp.flow) || !(inp.streams >= 1) || !pos(inp.flux) || !pos(inp.areaMod)) return null;
    var S = Math.round(inp.streams), perStream = inp.flow / S, needA = perStream / 24 * 1000 / inp.flux;
    var sf = ok(inp.sf) ? inp.sf : 0;
    var perS = Math.ceil(needA / inp.areaMod * (1 + sf / 100) - 1e-9), tot = perS * S, area = tot * inp.areaMod;
    return { perStreamFlow: perStream, needArea: needA * S, modsPerStream: perS, modules: tot, area: area,
      netFlux: inp.flow / 24 * 1000 / area, peakFlux: pos(inp.peak) ? inp.peak * inp.flow / 24 * 1000 / area : null };
  };

  /* ---------- 8. Tank ---------- */
  E.tank = function (inp) {
    var v = null, mode = inp.mode || 'cyl';
    if (mode === 'cyl') { if (pos(inp.d) && pos(inp.h)) v = Math.PI * inp.d * inp.d / 4 * inp.h; }
    else if (mode === 'rect') { if (pos(inp.l) && pos(inp.w) && pos(inp.h)) v = inp.l * inp.w * inp.h; }
    else if (mode === 'flow') { if (pos(inp.q) && pos(inp.hrt)) v = inp.q * inp.hrt; }
    if (v == null) return null;
    var fill = pos(inp.fill) ? Math.min(inp.fill, 100) : null;
    if (mode === 'flow' && fill) v = v / (fill / 100);              // Q x HRT is the useful volume; the tank holds it at the fill level
    var out = { vol: v, liters: v * 1000, fillCap: pos(inp.fill) && inp.fill > 100 };
    if (fill) out.useful = v * fill / 100;
    if (mode === 'flow' && pos(inp.d)) out.hNeed = v / (Math.PI * inp.d * inp.d / 4);
    if (pos(inp.q) && mode !== 'flow') out.hrt = v / inp.q;
    return out;
  };

  /* ---------- 9. Units ---------- */
  // factor = value of 1 unit in the base unit of the category.
  E.UNITS = {
    flow: { base: 'm3/h', u: [['m3/h', 1], ['m3/d', 1 / 24], ['L/s', 3.6], ['L/min', 0.06], ['L/h', 0.001], ['MLD', 1000 / 24],
      ['gpm (US)', 0.227124707], ['gpd (US)', 0.227124707 / 1440], ['MGD (US)', 157.725491], ['ft3/min', 1.699010796], ['Imp gpm', 0.272765400]] },
    pressure: { base: 'bar', u: [['bar', 1], ['mbar', 0.001], ['kPa', 0.01], ['MPa', 10], ['Pa', 1e-5], ['psi', 0.0689475729], ['kg/cm2', 0.980665],
      ['atm', 1.01325], ['m H2O', 0.0980665], ['mm Hg', 0.00133322368], ['in H2O', 0.00249088908]] },
    length: { base: 'm', u: [['m', 1], ['km', 1000], ['cm', 0.01], ['mm', 0.001], ['mi', 1609.344], ['yd', 0.9144], ['ft', 0.3048], ['in', 0.0254]] },
    volume: { base: 'm3', u: [['m3', 1], ['L', 0.001], ['mL', 1e-6], ['US gal', 0.003785411784], ['Imp gal', 0.00454609], ['ft3', 0.028316846592], ['bbl (oil)', 0.158987294928]] },
    area: { base: 'm2', u: [['m2', 1], ['cm2', 1e-4], ['mm2', 1e-6], ['km2', 1e6], ['ha', 1e4], ['ft2', 0.09290304], ['in2', 0.00064516], ['acre', 4046.8564224]] },
    weight: { base: 'kg', u: [['kg', 1], ['g', 0.001], ['mg', 1e-6], ['t', 1000], ['lb', 0.45359237], ['oz', 0.028349523125], ['short ton', 907.18474]] },
    power: { base: 'kW', u: [['kW', 1], ['W', 0.001], ['MW', 1000], ['hp', 0.745699872], ['PS (metric hp)', 0.73549875], ['BTU/h', 0.000293071070], ['kcal/h', 0.001163], ['TR (refrigeration)', 3.516852842]] },
    velocity: { base: 'm/s', u: [['m/s', 1], ['m/h', 1 / 3600], ['km/h', 1 / 3.6], ['ft/s', 0.3048], ['ft/min', 0.00508]] },
    flux: { base: 'LMH', u: [['LMH', 1], ['GFD', 1.69779], ['m3/m2/d', 1000 / 24], ['m/d', 1000 / 24]] },
    conductivity: { base: 'uS/cm', u: [['uS/cm', 1], ['mS/cm', 1000], ['S/m', 10000], ['mS/m', 10], ['uS/m', 0.01]] },
    concentration: { base: 'mg/L', u: [['mg/L', 1], ['ppm', 1], ['g/L', 1000], ['ppb', 0.001], ['ug/L', 0.001], ['%', 10000], ['gpg', 17.1180606], ['g/m3', 1]] },
    temperature: { base: 'C', u: [['C'], ['F'], ['K'], ['R']] }
  };
  function toC(v, u) { return u === 'C' ? v : u === 'F' ? (v - 32) * 5 / 9 : u === 'K' ? v - 273.15 : (v - 491.67) * 5 / 9; }
  function fromC(c, u) { return u === 'C' ? c : u === 'F' ? c * 9 / 5 + 32 : u === 'K' ? c + 273.15 : (c + 273.15) * 9 / 5; }
  E.convert = function (cat, v, from, to) {
    if (!ok(v)) return null;
    if (cat === 'temperature') return fromC(toC(v, from), to);
    var U = E.UNITS[cat]; if (!U) return null;
    var f = null, t = null; U.u.forEach(function (x) { if (x[0] === from) f = x[1]; if (x[0] === to) t = x[1]; });
    if (f == null || t == null) return null;
    return v * f / t;
  };
  E.fmt = function (x) {
    if (!ok(x)) return '';
    if (x === 0) return '0';
    var a = Math.abs(x);
    if (a >= 1e9 || a < 1e-6) return x.toExponential(6).replace(/\.?0+e/, 'e');
    return String(+x.toPrecision(10));
  };
  return E;
});
