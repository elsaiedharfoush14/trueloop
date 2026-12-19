/* node tools/ro-suite/test/engine.test.js — checks the engine against hand calculations and against the values the
   reference tool (oneclick.support, captured 2026-12-19) shows for the same inputs. Prints ALL OK. */
'use strict';
var E = require('../engine.js');
var fails = 0, n = 0;
function eq(name, got, want, tol) {
  n++; tol = tol == null ? 0.006 : tol;
  var good = (typeof want === 'number') ? (typeof got === 'number' && Math.abs(got - want) <= tol) : JSON.stringify(got) === JSON.stringify(want);
  if (!good) { fails++; console.log('FAIL', name, 'got', got, 'want', want); }
}

// Recovery
var f = E.flows({ feed: 100, perm: 50 }, ['perm', 'feed']);
eq('rec 100/50', f.rec, 50); eq('conc', f.conc, 50); eq('cf', f.cf, 2);
f = E.flows({ perm: 60, rec: 75 }, ['rec', 'perm']); eq('feed from perm+rec', f.feed, 80); eq('conc from perm+rec', f.conc, 20);
f = E.flows({ rec: 40, conc: 30 }, ['rec', 'conc']); eq('feed from rec+conc', f.feed, 50);
eq('rec TDS', E.recTds(1000, 4000).rec, 75);
eq('tds conc', E.tdsFromRec(1000, 75), 4000);

// LSI — reference values (pH, TDS, T, Ca, Alk as CaCO3) -> pHs, LSI, band
[[7.5, 500, 25, 100, 100, 7.96, -0.46, 'lsiSlightCorr'], [8, 35000, 25, 400, 120, 7.46, 0.54, 'lsiScale'],
 [7, 2000, 10, 250, 200, 7.61, -0.61, 'lsiSerious'], [7.8, 1000, 40, 150, 150, 7.35, 0.45, 'lsiSlightScale'],
 [6, 500, 25, 100, 100, 7.96, -1.96, 'lsiSerious'], [7.96, 500, 25, 100, 100, 7.96, 0.00, 'lsiBalanced'],
 [8.2, 500, 25, 100, 100, 7.96, 0.24, 'lsiSlightScale']].forEach(function (c) {
  var o = E.lsi({ ph: c[0], tds: c[1], t: c[2], ca: c[3], alk: c[4] });
  eq('pHs ' + c, E.r(o.phs, 2), c[5]); eq('LSI ' + c, E.r(o.lsi, 2), c[6]); eq('band ' + c, o.band[1], c[7]);
});
// Ca as Ca2+ : 40 mg/L Ca = 99.9 mg/L as CaCO3
eq('Ca unit', E.lsi({ ph: 7.5, tds: 500, t: 25, ca: 40.05, alk: 100, caUnit: 'ca' }).caCO3, 100.0, 0.01);
// concentrate at 75 % recovery: CF 4, pH +0.602
var lc = E.lsi({ ph: 7.5, tds: 500, t: 25, ca: 100, alk: 100, rec: 75 }).conc;
eq('conc CF', lc.cf, 4); eq('conc pH', lc.ph, 8.102, 0.001);
eq('conc LSI', lc.lsi, (7.5 + Math.log10(4)) - E.phs(2000, 25, 400, 400), 1e-9);

// SDI — reference (ti, tf seconds) -> SDI15 and band
[[30, 60, 3.33, 'sdiRisk'], [20, 40, 3.33, 'sdiRisk'], [25, 150, 5.56, 'sdiPlug'], [30, 33, 0.61, 'sdiExc'],
 [30, 40, 1.67, 'sdiGood'], [30, 50, 2.67, 'sdiGood'], [30, 90, 4.44, 'sdiRisk'], [30, 140, 5.24, 'sdiPlug']].forEach(function (c) {
  var s = E.sdi(c[0], c[1], 15); eq('SDI ' + c, E.r(s.sdi, 2), c[2]); eq('SDI band ' + c, s.band[1], c[3]);
});

// Dosing — reference: Q 1000 m3/d, 5 ppm, 100 %, 1.2 kg/L, SF 10 % -> 4.17 / 4.58 L/d, set point 1.9 % (10 L/h pump)
var d = E.dose(1000, { dose: 5, conc: 100, density: 1.2, sf: 10, pump: 10 });
eq('dose theo', E.r(d.theoLd, 2), 4.17); eq('dose act', E.r(d.actLd, 2), 4.58); eq('setpoint on the theoretical flow (SF only sizes the pump)', E.r(d.setPct, 1), 1.7);
d = E.dose(1000, { dose: 3, conc: 50, density: 1.2, sf: 10, pump: 10 });
eq('dose2 theo', E.r(d.theoLd, 2), 5.00); eq('dose2 act', E.r(d.actLd, 2), 5.50); eq('setpoint2', E.r(d.setPct, 1), 2.1);

// MBR — reference
var m = E.mbr({ flow: 1000, streams: 2, flux: 20, areaMod: 34.4, sf: 10 });
eq('mbr per stream', m.modsPerStream, 34); eq('mbr total', m.modules, 68); eq('mbr area', E.r(m.area, 1), 2339.2);
m = E.mbr({ flow: 1000, streams: 1, flux: 20, areaMod: 34.4, sf: 0 }); eq('mbr0', m.modules, 61); eq('mbr0 area', E.r(m.area, 1), 2098.4);
m = E.mbr({ flow: 1500, streams: 3, flux: 17, areaMod: 30, sf: 15 }); eq('mbr2 per', m.modsPerStream, 47); eq('mbr2 tot', m.modules, 141); eq('mbr2 area', m.area, 4230);

// Pressure vessels — reference: 6 x 10 = 60, 7 x 12 = 84
eq('pv 60', E.vessels(6, 10).total, 60); eq('pv 84', E.vessels(7, 12).total, 84);
eq('split 2 stages 21', E.stageSplit(21, 2), [14, 7]); eq('split 3 stages 14', E.stageSplit(14, 3), [8, 4, 2]);
eq('split last 5', E.stageSplit(21, 2, 5), [16, 5]);

// RO deployment — reference: 100 / 60 m3/h, 20 LMH, 40 m2 -> 75 elements; element recovery by stages; FilmTec limits
var o = E.deploy({ feed: 100, perm: 60, flux: 20, area: 40, perPV: 6, stages: 2, feedType: 'well', order: ['perm', 'feed'] });
eq('needEl', o.needEl, 75); eq('vessels', o.vessels, 13); eq('elements', o.elements, 78);
eq('elRec 2 st', E.r(o.elRec, 1), 7.4); eq('split', o.split, [9, 4]); eq('conc/PV', o.concPerPV, 10);
eq('flux msg', o.msgs[0][1], 'dFluxLow');
eq('elRec 1 st', E.r(E.deploy({ feed: 100, perm: 60, flux: 20, area: 40, perPV: 6, stages: 1, feedType: 'well' }).elRec, 1), 14.2);
eq('elRec 3 st', E.r(E.deploy({ feed: 100, perm: 60, flux: 20, area: 40, perPV: 6, stages: 3, feedType: 'well' }).elRec, 1), 5.0);
o = E.deploy({ feed: 100, perm: 50, flux: 15, area: 40, perPV: 6, stages: 2, feedType: 'well' });
eq('elRec default', E.r(o.elRec, 1), 5.6);
o = E.deploy({ feed: 100, perm: 60, area: 40, perPV: 6, vessels: 21, stages: 2, feedType: 'sea_uf', grade: 83, pressure: 90 });
eq('fixed array flux', E.r(o.flux, 2), 11.9); eq('pressure msg', o.msgs[3], ['bad', 'dPress', { p: 90, max: 83 }]);
eq('feeds table', E.FEEDS.waste_conv, { sdi: '< 5', flux: [14, 20], minConc: 3.6, maxElRec: 13, maxElFlux: 24, feedBW: [12, 14], feedSW: null });

// Tank
eq('tank cyl', E.r(E.tank({ mode: 'cyl', d: 3, h: 4 }).vol, 3), 28.274);
eq('tank flow', E.tank({ mode: 'flow', q: 50, hrt: 2 }).vol, 100);
eq('tank rect', E.tank({ mode: 'rect', l: 2, w: 3, h: 4 }).liters, 24000);

// Units
eq('m->ft', E.fmt(E.convert('length', 1, 'm', 'ft')), '3.280839895');
eq('m->mi', E.fmt(E.convert('length', 1, 'm', 'mi')), '0.0006213711922');
eq('bar->psi', E.convert('pressure', 1, 'bar', 'psi'), 14.5038, 0.0001);
eq('gpm->m3/h', E.convert('flow', 100, 'gpm (US)', 'm3/h'), 22.7125, 0.0001);
eq('C->F', E.convert('temperature', 25, 'C', 'F'), 77, 1e-9);
eq('GFD->LMH', E.convert('flux', 10, 'GFD', 'LMH'), 16.9779, 1e-4);


// ---- P1: Stiff & Davis (FilmTec Fig. 19, 20) and the TDS > 10,000 mg/L switch
eq('pCa 100 mg/L CaCO3', E.pCa(100), 3.0004, 1e-4); eq('pAlk 100', E.pAlk(100), 2.6993, 1e-4);
eq('K I=0.7 25C', E.kSD(0.7, 25), 3.313, 1e-9); eq('K I=0 0C', E.kSD(0, 0), 2.523, 1e-9);
eq('K interp T', E.kSD(0.7, 22.5), (3.402 + 3.313) / 2, 1e-9);
eq('I from TDS 35000', E.ionicFromTds(35000), 0.7, 1e-9); eq('I from TDS 1000', E.ionicFromTds(1000), 0.025, 1e-9);
var sw = E.lsi({ ph: 8.1, tds: 38000, t: 25, ca: 450, alk: 130, caUnit: 'ca', rec: 45 });
eq('seawater uses S&DSI', sw.index, 'sdsi'); eq('conc decides by S&DSI', sw.conc.decide, sw.conc.sd.v, 1e-12);
eq('S&DSI value', sw.sd.v, 8.1 - (E.pCa(450 * 2.497) + E.pAlk(130) + E.kSD(E.ionicFromTds(38000), 25)), 1e-9);
var bw = E.lsi({ ph: 7.5, tds: 500, t: 25, ca: 100, alk: 100, rec: 75 });
eq('brackish uses LSI', bw.conc.index, 'lsi'); eq('brackish decides by LSI', bw.conc.decide, bw.conc.lsi, 1e-12);
eq('given I used', E.lsi({ ph: 7.5, tds: 500, t: 25, ca: 100, alk: 100, I: 0.02 }).Iest, false);

// ---- P2: max feed per vessel (FilmTec 45-D01695 Table 1) and the element-by-element projection
eq('max feed BW400 well', E.maxFeedPV('well', 37.2), 17); eq('max feed BW365 conv', E.maxFeedPV('surface_conv', 34), 13);
eq('max feed SW400 open', E.maxFeedPV('sea_open_conv', 37.2), 14); eq('max feed 4-inch', E.maxFeedPV('well', 7.9), 3.6);
eq('max feed SW on well', E.maxFeedPV('sea_uf', 37.2), 16);
var dp = E.deploy({ feed: 100, perm: 75, order: ['feed', 'perm'], area: 37.2, perPV: 6, flux: 22, stages: 2, last: 0, feedType: 'well' });
var fm = dp.msgs.filter(function (x) { return x[1] === 'dFeedPV'; })[0];
eq('feed/PV msg', fm && fm[0], dp.feedPerPV <= 17 ? 'ok' : 'bad');
eq('TCF 25', E.tcfFT(25), 1, 1e-12); eq('TCF 15', E.tcfFT(15), Math.exp(3020 * (1 / 298 - 1 / 288)), 1e-12);
eq('osm 2000 NaCl psi', E.osmNaCl(2000, 25), 22.85, 0.01);
['BW30-400', 'SW30HRLE-400', 'XLE-440'].forEach(function (nm) {   // each preset reproduces its data-sheet test
  var d = E.MEMB[nm], m = E.calibrate(nm), qf = d.q / d.y / 1440 / 4.402868;
  var p1 = E.project({ memb: nm, feed: qf, perm: qf * d.y, tds: d.c, t: 25, stages: [1], perPV: 1, ff: 1, pp: 0 });
  eq('test pressure ' + nm, p1.pf * 14.50377, d.p, d.p * 0.003); eq('rated rejection ' + nm, p1.rej, d.rej, 0.02);
});
// FilmTec manual Fig. 42: 2:1 array of 6-element vessels, 75 %, 25 degC, feed osmotic 20 psi, average 5,800 gpd per element:
// lead element about 7,500 gpd, last about 3,300 gpd, permeability down almost 15 % along the 12 elements.
var permF = 18 * 5800 / 1440 / 4.402868;
var pj = E.project({ memb: 'BW30-400', feed: permF / 0.75, perm: permF, piF: 20 / 14.50377, t: 25, stages: [2, 1], perPV: 6, ff: 0.85, pp: 0 });
eq('fig42 total', pj.perm, permF, permF * 0.001);
eq('fig42 lead ~7500 gpd', pj.els[0].permD * 264.172, 7500, 7500 * 0.08);
eq('fig42 last ~3300 gpd', pj.els[11].permD * 264.172, 3300, 3300 * 0.15);
eq('fig42 12 elements', pj.els.length, 12);
eq('fig42 dP < 1 bar', pj.maxDpEl < 1, true);
// Elements per vessel set per stage: [6, 6] is the same run as 6; [6, 4] lists 6 + 4 element positions
var pjA = E.project({ memb: 'BW30-400', feed: permF / 0.75, perm: permF, piF: 20 / 14.50377, t: 25, stages: [2, 1], perPV: [6, 6], ff: 0.85, pp: 0 });
eq('perPV list [6,6] = 6', pjA.pf, pj.pf, 1e-9);
var pjB = E.project({ memb: 'BW30-400', feed: permF / 0.75, perm: permF, piF: 20 / 14.50377, t: 25, stages: [2, 1], perPV: [6, 4], ff: 0.85, pp: 0 });
eq('perPV [6,4] 6 + 4 positions', pjB.els.length, 10); eq('perPV [6,4] stage 2 last pos 4', pjB.els[9].stage + ':' + pjB.els[9].pos, '2:4');
eq('perPV [6,4] needs more pressure', pjB.pf > pj.pf, true);
eq('perPV list missing a stage', E.project({ memb: 'BW30-400', feed: 10, perm: 7, tds: 1000, t: 25, stages: [2, 1], perPV: [6] }), null);

// Seawater (62.5 m3/h permeate of 156.3 m3/h feed, 41,000 mg/L): pressure must sit above
// the concentrate osmotic pressure (~50 bar); a constant-B salt passage once let the solver settle on a 15 bar branch.
var swp = E.project({ memb: 'SW30HRLE-400', feed: 156.3, perm: 62.5, tds: 41000, t: 25, stages: [20], perPV: 6, ff: 1, pp: 0.3, feedType: 'sea_open_conv' });
eq('SWRO 41,000 mg/L 40 % feed pressure 55-70 bar', swp.pf > 55 && swp.pf < 70, true);
eq('SWRO last element NDP positive', swp.els[5].ndp > 0, true);

// Osmotic pressure from a full analysis (FilmTec Eq. 53) is lower than TDS-as-NaCl for sulfate / calcium water,
// so the projected feed pressure drops (illustrative water, not a real site).
var gw = { na: 300, k: 5, mg: 60, ca: 200, hco3: 20, no3: 10, cl: 500, so4: 700, sio2: 20 };
var gNa = E.project({ memb: 'BW30-400', feed: 100, perm: 80, tds: E.ionic(gw).tds, t: 25, stages: [9, 5], perPV: 6, ff: 0.85, pp: 0 });
var gIo = E.project({ memb: 'BW30-400', feed: 100, perm: 80, ions: gw, t: 25, stages: [9, 5], perPV: 6, ff: 0.85, pp: 0 });
eq('ions path used', gIo.osm, 'ions'); eq('ions give lower feed pressure than NaCl', gIo.pf < gNa.pf - 0.5, true);

// ---- P3: scaling (FilmTec 2.4.3-2.4.7; USBR WQeval example water at 15 degC)
var uw = { na: 93, k: 9, ca: 196.3, mg: 120.4, ba: 0.1426, sr: 0.120, cl: 1.9, f: 0.5, hco3: 169.2, so4: 953, no3: 10, sio2: 13 };
var sc = E.scale({ ions: uw, ph: 7.5, t: 15, rec: 75 });
eq('USBR I', sc.feed.I, 0.0433, 0.0005);
eq('USBR Ksp CaSO4', E.ksp.caso4(0.0433), 1.80e-4, 0.03e-4); eq('USBR Ksp BaSO4', E.ksp.baso4(0.0433), 4.92e-10, 0.05e-10);
eq('CaSO4 feed ratio', sc.f.caso4.ratio, 0.27, 0.01); eq('BaSO4 feed ratio', sc.f.baso4.ratio, 20.9, 0.2);
eq('SrSO4 chart I=0.1', E.ksp.srso4(0.1), 2.42e-6, 1e-12); eq('CaF2 chart I=0.5', E.ksp.caf2(0.5), 2.727e-10, 1e-15);
eq('CaF2 flat above chart', E.ksp.caf2(1.9), 3.659e-10, 1e-15);
eq('conc CF 4', sc.c.cf, 4, 1e-12); eq('conc I', sc.c.I, sc.feed.I * 4, 1e-12);
eq('silica sol 25C', E.silicaSol(25), 128.225, 1e-9); eq('silica pH 8.5', E.silicaPhFactor(8.5), 1.5, 1e-9);
eq('silica pH 7.3 flat', E.silicaPhFactor(7.3), 1.0, 1e-9);
eq('CaSO4 limit at 0.8 Ksp', E.scaleAt(sc.feed, { ions: uw, ph: 7.5, t: 15 }, sc.maxRec.caso4).caso4.ratio, 0.8, 0.001);
eq('ion balance %', sc.feed.bal, 2.41, 0.05);

// ---- P4: acid to a target pH and SMBS
// ASTM D3739 / USBR: pH 8 -> 7 at Alk 100 mg/L as CaCO3 needs about 16.2 mg/L H2SO4 (its empirical pK 6.31);
// the full carbonate equilibrium (pK1 6.35 at 25 degC) gives 15.3.
var ac = E.acidDose({ ph: 8, target: 7, alk: 100, t: 25, tds: 500, acid: 'h2so4' });
eq('acid vs ASTM D3739', ac.dose, 16.2, 1.2); eq('acid method', ac.method, 'davies');
eq('pK1 25C', E.carb(25, 0).pK1, 6.352, 0.002); eq('pK2 25C', E.carb(25, 0).pK2, 10.329, 0.002);
eq('pK1 seawater Mehrbach', E.carb(25, 0.7, 35).pK1, 6.000, 0.002); eq('pK2 seawater Mehrbach', E.carb(25, 0.7, 35).pK2, 9.114, 0.003);
eq('HCl = H2SO4 eq', E.acidDose({ ph: 8, target: 7, alk: 100, t: 25, tds: 500, acid: 'hcl' }).dose, ac.dose * 36461 / 49040, 1e-9);
eq('acid target above pH', E.acidDose({ ph: 7, target: 7.5, alk: 100, t: 25 }).bad, 'target');
eq('SMBS practical', E.smbs(1).dose, 3.0); eq('SMBS theory', E.smbs(1).theo, 1.34);

// HP pump power: 100 m3/h at 57.1 bar net, 80 % / 95 % -> 158.6 kW hydraulic, 208.7 kWe, 4.64 kWh/m3 on 45 m3/h
var pw0 = E.pump({ feed: 100, perm: 45, pf: 59.1, ps: 2, etaP: 80, etaM: 95 });
eq('pump hydraulic kW', pw0.hp.hyd, 158.61, 0.01); eq('pump electrical kW', pw0.elec, 208.70, 0.01); eq('pump SEC', pw0.sec, 4.638, 0.001);
eq('pump IEC motor (198.3 kW shaft + 10 %)', pw0.hp.motor, 250);
var pw1 = E.pump({ feed: 100, perm: 45, pf: 59.1, ps: 2, etaP: 80, etaM: 95, erd: 'px', pc: 57.5, pxLub: 0 });
eq('PX: HP on permeate flow', pw1.hp.q, 45); eq('PX: booster lifts 56.7 -> 59.1 bar', pw1.boost.dp, 2.4, 1e-9);
eq('PX SEC', pw1.sec, 2.194, 0.001); eq('PX keeps the no-ERD SEC', pw1.secNoErd, pw0.sec, 1e-9);
eq('pump bad efficiency', E.pump({ feed: 10, perm: 5, pf: 10, etaP: 120 }).bad, 'eta');
eq('pump suction above feed', E.pump({ feed: 10, perm: 5, pf: 10, ps: 12 }).bad, 'suction');
eq('IEC motor rounding 7.6 -> 11', E.motorKw(7.0, 10), 11); eq('IEC motor 0.2 -> 0.37', E.motorKw(0.2), 0.37);

// --- review fixes: limits around the projection ---
var bw = { memb: 'BW30-400', tds: 2000, perPV: 6, ff: 0.85, pp: 0, feedType: 'well' };
function P(o) { return E.project(Object.assign({}, bw, o)); }
eq('55 degC refused', P({ feed: 20, perm: 10, t: 55, stages: [10] }).bad, 'temp');
eq('0 degC refused', P({ feed: 20, perm: 10, t: 0, stages: [10] }).bad, 'temp');
eq('38 degC warns', P({ feed: 40, perm: 30, t: 38, stages: [4, 2] }).msgs.some(function (m) { return m[1] === 'pHot'; }), true);
eq('negative permeate pressure refused', P({ feed: 40, perm: 30, t: 25, stages: [4, 2], pp: -2 }).bad, 'pp');
eq('flow factor 0 refused', P({ feed: 40, perm: 30, t: 25, stages: [4, 2], ff: 0 }).bad, 'ff');
var hy = P({ feed: 100, perm: 5, t: 25, stages: [8, 4] });
eq('impossible hydraulics (100 m3/h into 8:4) refused', hy.bad, 'hyd');
var st2 = P({ feed: 102, perm: 51, t: 25, stages: [6, 3], perPV: 7 });
eq('stage-2 feed above 17 m3/h flagged', st2.msgs.some(function (m) { return m[1] === 'pStgFeed' && m[2].s === 2; }), true);
var st1 = P({ feed: 100, perm: 85, t: 25, stages: [10, 5], perPV: 7 });
eq('stage-1 concentrate below 3.0 flagged', st1.msgs.some(function (m) { return m[1] === 'pStgConc' && m[2].s === 1; }), true);
var okp = P({ feed: 40, perm: 30, t: 25, stages: [4, 2] });
eq('normal 4:2 passes every stage', okp.msgs.some(function (m) { return m[1] === 'pStgOk'; }), true);
eq('450 psi vessel check', P({ feed: 40, perm: 30, t: 25, stages: [4, 2], vesselPsi: 450 }).msgs.filter(function (m) { return m[1] === 'pVessel'; })[0][0], 'ok');
eq('BW element on seawater warns', E.project({ memb: 'BW30-400', feed: 100, perm: 30, tds: 38000, t: 25, stages: [14], perPV: 7, feedType: 'sea_open_mf' }).msgs.some(function (m) { return m[1] === 'pBwSea'; }), true);
eq('4-inch well water min concentrate 0.7', E.guide('well', 7.9).minConc, 0.7); eq('8-inch keeps 3.0', E.guide('well', 37.2).minConc, 3.0);
var d4 = E.deploy({ feed: 4, perm: 3, order: ['feed', 'perm'], area: 7.9, perPV: 4, vessels: 4, stages: 2, last: 1, feedType: 'well' });
eq('4-inch 3:1 concentrate 1.0 m3/h ok', d4.msgs.filter(function (m) { return m[1] === 'dConc'; })[0][0], 'ok');
eq('stages advice BW 50 % -> 1', E.stagesFor(50, 'well'), 1); eq('BW 75 % -> 2', E.stagesFor(75, 'well'), 2); eq('BW 88 % -> 3', E.stagesFor(88, 'well'), 3); eq('SW 45 % -> 1', E.stagesFor(45, 'sea_open_mf'), 1);
eq('pump discharge adds losses', E.pump({ feed: 100, perm: 45, pf: 59.1, ps: 2, etaP: 80, etaM: 95, loss: 1.5 }).hp.dp, 58.6, 1e-9);

// --- review fixes: chemistry ---
var hw = { ca: 200, mg: 30, na: 150, k: 5, hco3: 400, so4: 500, cl: 150, sio2: 10 };
var sc0 = E.scale({ ions: hw, ph: 7.6, t: 25, rec: 75 }), scA = E.scale({ ions: hw, ph: 7.6, t: 25, rec: 75, acid: { type: 'h2so4', ph: 6.5 } });
eq('H2SO4 adds sulfate: CaSO4 saturation rises', scA.c.caso4.ratio > sc0.c.caso4.ratio, true);
eq('H2SO4 lowers the CaSO4 max recovery', scA.maxRec.caso4 < sc0.maxRec.caso4, true);
var scH = E.scale({ ions: hw, ph: 7.6, t: 25, rec: 75, acid: { type: 'hcl', ph: 6.5 } });
eq('HCl leaves CaSO4 about as it was (ionic strength only)', scH.c.caso4.ratio, sc0.c.caso4.ratio, 0.01);
eq('acid lowers the concentrate CaCO3 index', scA.c.cc < sc0.c.cc, true);
var sw = E.scale({ ions: { ca: 50, na: 100, hco3: 150, cl: 100, sio2: 45 }, ph: 8.0, t: 25, rec: 75 });
eq('silica at high pH uses the feed pH factor, not pH + log CF', sw.c.sio2.sol, E.silicaSol(25) * E.silicaPhFactor(8.0), 1e-9);
eq('acid to pH 4 warns', E.acidDose({ ph: 7.5, target: 4, alk: 100, t: 25 }).warn.indexOf('low') > -1, true);
eq('alkalinity after acid never negative', E.acidDose({ ph: 7.5, target: 4, alk: 100, t: 25 }).alkAfter >= 0, true);
eq('negative concentrate LSI reads as no scaling', E.lsi({ ca: 40, alk: 60, tds: 300, t: 25, ph: 5.6, rec: 75 }).conc.band[1], 'lsiNoScale');
eq('tank fill capped at 100 %', E.tank({ mode: 'cyl', d: 3, h: 4, fill: 150 }).useful, Math.PI * 9 / 4 * 4, 1e-9);
eq('tank flow mode: total = Q x HRT / fill', E.tank({ mode: 'flow', q: 100, hrt: 2, fill: 80 }).vol, 250, 1e-9);
eq('dosing pump smaller than dose x (1 + SF) flagged', E.dose(1000, { dose: 5, conc: 100, density: 1.2, sf: 10, pump: 0.18 }).small, true);
eq('deploy: absurd flux refused (dBig), no NaN', E.deploy({ feed: 100, perm: 50, order: ['perm', 'feed'], flux: 0.0001, area: 37.2, perPV: 6, stages: 2 }).msgs[0][1], 'dBig');
eq('deploy: huge flux still gives >= 1 vessel', E.deploy({ feed: 100, perm: 50, order: ['perm', 'feed'], flux: 1e12, area: 37.2, perPV: 6, stages: 1 }).vessels, 1);
eq('vessels: count over limit flagged', E.vessels(6, 1e12).big, true);
var pw2 = E.pump({ feed: 100, perm: 45, pf: 59.1, ps: 2, etaP: 80, etaM: 95, erd: 'px', pc: 57.5 });
eq('PX lubrication 1.5 % of 55: HP pump makes it up', pw2.hp.q, 45.825, 1e-9); eq('PX lubrication: booster carries the rest', pw2.boost.q, 54.175, 1e-9);
eq('PX mixing 5 % x recovery 45 % = 2.25 % feed salinity rise', pw2.pxInc, 0.0225, 1e-12);
eq('Antoine: water vapour pressure 25 degC = 0.0317 bar', E.vapour(25), 0.03167, 0.0002);
eq('NPSHa at 2 bar(g), 25 degC, fresh water = 30.6 m', E.npsha(2, 25, 0).h, (2 + 1.01325 - E.vapour(25)) * 1e5 / (E.rho(25, 0) * 9.80665), 1e-9);
eq('NPSHa ~30.6 m', E.npsha(2, 25, 0).h, 30.6, 0.15);
eq('pipe 100 m3/h at max 3 m/s -> DN 125', E.pipe(100, 3).dn, 125);
eq('pipe 100 m3/h at max 1.5 m/s -> DN 150 (1.49 m/s)', E.pipe(100, 1.5).dn, 150);
eq('LSI: pH 13 flagged', E.lsi({ ph: 13, tds: 1000, t: 25, ca: 200, alk: 150 }).warn.indexOf('lsiPh') > -1, true);
eq('LSI: Ca + alk above twice the TDS flagged', E.lsi({ ph: 7.5, tds: 100, t: 25, ca: 200, alk: 150 }).warn.indexOf('lsiSum') > -1, true);
eq('gpg = 64.79891 mg / US gal', E.convert('concentration', 1, 'gpg', 'mg/L'), 64.79891 / 3.785411784, 1e-6);
eq('Imp gpm = 4.54609 L/min', E.convert('flow', 1, 'Imp gpm', 'L/min'), 4.54609, 1e-6);
eq('pipe material: concentrate 5,000 mg/L -> 316L', E.pipeMat(5000), 'lo'); eq('pipe material: 60,000 mg/L -> 904L / 254 SMO', E.pipeMat(60000), 'hi');
var pjB = E.project({ memb: 'BW30-400', feed: 100, perm: 85, tds: 1500, t: 35, stages: [8, 4], perPV: 6, ff: 1, pp: 0, feedType: 'well' });
eq('flux balance: high-recovery 2-stage BW gives the remedy note', !!(pjB && pjB.msgs && pjB.msgs.some(function (m) { return m[1] === 'pBal'; })), true);

if (fails) { console.log(fails + ' of ' + n + ' checks FAILED'); process.exit(1); }
console.log('ALL OK (' + n + ' checks)');
