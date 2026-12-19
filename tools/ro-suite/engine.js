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
  // DuPont FilmTec design guidelines for 8-inch elements, by feed water source (average system flux, minimum
  // concentrate flow per vessel, maximum element recovery). Same table the reference tool shows.
  E.FEEDS = {
    ro_permeate:   { sdi: '< 1',   flux: [36, 43], minConc: 2.3, maxElRec: 30 },
    well:          { sdi: '< 3',   flux: [27, 34], minConc: 3.0, maxElRec: 19 },
    surface_uf:    { sdi: '< 2.5', flux: [27, 34], minConc: 3.0, maxElRec: 19 },
    surface_adv:   { sdi: '< 3',   flux: [22, 29], minConc: 3.0, maxElRec: 17 },
    surface_conv:  { sdi: '< 5',   flux: [20, 27], minConc: 3.4, maxElRec: 15 },
    waste_uf:      { sdi: '< 2.5', flux: [19, 26], minConc: 3.2, maxElRec: 15 },
    waste_mf:      { sdi: '< 3',   flux: [17, 24], minConc: 3.2, maxElRec: 14 },
    waste_conv:    { sdi: '< 5',   flux: [14, 20], minConc: 3.6, maxElRec: 13 },
    sea_uf:        { sdi: '< 2.5', flux: [15, 19], minConc: 3.0, maxElRec: 15 },
    sea_open_mf:   { sdi: '< 3',   flux: [14, 17], minConc: 3.2, maxElRec: 14 },
    sea_open_conv: { sdi: '< 5',   flux: [12, 17], minConc: 3.4, maxElRec: 13 }
  };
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
      V = Math.ceil(need / n - 1e-9); N = V * n; J = Qp * 1000 / (N * A); out.needEl = need;
    }
    out.vessels = V; out.elements = N; out.flux = J; out.area = N * A;
    var S = Math.max(1, Math.min(3, Math.round(inp.stages || 2)));
    var split = E.stageSplit(V, S, inp.last);
    if (!split) { m.push(['bad', 'dSplit', { v: V, s: S }]); return out; }
    out.split = split; out.stages = S;
    var lastV = split[split.length - 1];
    out.concPerPV = fl.conc / lastV;
    out.feedPerPV = fl.feed / split[0];
    out.elRec = (1 - Math.pow(1 - fl.rec / 100, 1 / (S * n))) * 100;
    var g = E.FEEDS[inp.feedType] || E.FEEDS.well; out.guide = g;
    if (J < g.flux[0]) m.push(['info', 'dFluxLow', { j: r(J, 1), a: g.flux[0], b: g.flux[1] }]);
    else if (J > g.flux[1]) m.push(['warn', 'dFluxHigh', { j: r(J, 1), a: g.flux[0], b: g.flux[1] }]);
    else m.push(['ok', 'dFluxOk', { j: r(J, 1), a: g.flux[0], b: g.flux[1] }]);
    m.push([out.concPerPV >= g.minConc ? 'ok' : 'bad', 'dConc', { q: r(out.concPerPV, 2), min: g.minConc }]);
    m.push([out.elRec <= g.maxElRec ? 'ok' : 'bad', 'dElRec', { e: r(out.elRec, 1), max: g.maxElRec }]);
    if (pos(inp.pressure)) {
      var gmax = +inp.grade || 41;
      m.push([inp.pressure <= gmax ? 'ok' : 'bad', 'dPress', { p: r(inp.pressure, 1), max: gmax }]);
    }
    return out;
  };

  /* ---------- 3. Pressure vessels ---------- */
  E.vessels = function (perPV, count, stages) {
    if (!(perPV >= 1) || !(count >= 1)) return null;
    var res = { total: Math.round(perPV) * Math.round(count), arrays: {} };
    [1, 2, 3].forEach(function (s) { var sp = E.stageSplit(count, s); if (sp) res.arrays[s] = sp; });
    if (stages) res.split = E.stageSplit(count, stages);
    return res;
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
  /* inp: ph, tds, t, ca, alk, caUnit ('caco3'|'ca'), alkUnit ('caco3'|'hco3'), rec (% optional, for the concentrate) */
  E.lsi = function (inp) {
    var ca = inp.ca * (inp.caUnit === 'ca' ? E.CA_TO_CACO3 : 1), alk = inp.alk * (inp.alkUnit === 'hco3' ? E.HCO3_TO_CACO3 : 1);
    var s = E.phs(inp.tds, inp.t, ca, alk);
    if (s == null || !ok(inp.ph) || inp.ph <= 0) return null;
    var out = { phs: s, lsi: inp.ph - s, caCO3: ca, alkCO3: alk };
    out.band = E.lsiBand(out.lsi);
    if (inp.rec > 0 && inp.rec < 100) {
      // Concentrate: salts x CF (full rejection), CO2 passes the membrane so pH_c = pH_f + log10(CF) (bicarbonate buffer).
      var cf = 1 / (1 - inp.rec / 100), phc = inp.ph + Math.log10(cf), sc = E.phs(inp.tds * cf, inp.t, ca * cf, alk * cf);
      out.conc = { cf: cf, ph: phc, phs: sc, lsi: phc - sc, tds: inp.tds * cf };
      out.conc.band = E.lsiBand(out.conc.lsi);
      var L = out.conc.lsi;
      out.conc.need = L <= 0 ? 'none' : (L <= 1.8 ? 'antiscalant' : 'acid');
    }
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

  /* ---------- 6. Chemical dosing ---------- */
  // pure kg/d = Q (m3/d) x dose (mg/L = g/m3) / 1000 ; solution kg/d = pure / (conc/100) ; L/d = kg/d / density
  E.dose = function (Q, p) {
    if (!pos(Q) || !ok(p.dose) || p.dose < 0 || !pos(p.conc) || !pos(p.density)) return null;
    var pure = Q * p.dose / 1000, sol = pure / (p.conc / 100), Ld = sol / p.density;
    var sf = ok(p.sf) ? p.sf : 0, act = Ld * (1 + sf / 100), Lh = act / 24;
    var out = { pureKgD: pure, solKgD: sol, theoLd: Ld, actLd: act, actLh: Lh, mlMin: Lh * 1000 / 60, monthL: act * 30 };
    if (pos(p.pump)) out.setPct = Lh / p.pump * 100;
    if (pos(p.tank)) out.days = p.tank / act;
    return out;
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
    var out = { vol: v, liters: v * 1000 };
    if (pos(inp.fill)) out.useful = v * inp.fill / 100;
    if (mode === 'flow' && pos(inp.d)) out.hNeed = v / (Math.PI * inp.d * inp.d / 4);
    if (pos(inp.q) && mode !== 'flow') out.hrt = v / inp.q;
    return out;
  };

  /* ---------- 9. Units ---------- */
  // factor = value of 1 unit in the base unit of the category.
  E.UNITS = {
    flow: { base: 'm3/h', u: [['m3/h', 1], ['m3/d', 1 / 24], ['L/s', 3.6], ['L/min', 0.06], ['L/h', 0.001], ['MLD', 1000 / 24],
      ['gpm (US)', 0.227124707], ['gpd (US)', 0.227124707 / 1440], ['MGD (US)', 157.725491], ['ft3/min', 1.699010796], ['Imp gpm', 0.27276]] },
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
    concentration: { base: 'mg/L', u: [['mg/L', 1], ['ppm', 1], ['g/L', 1000], ['ppb', 0.001], ['ug/L', 0.001], ['%', 10000], ['gpg', 17.1185], ['g/m3', 1]] },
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
