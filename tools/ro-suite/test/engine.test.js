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
eq('dose theo', E.r(d.theoLd, 2), 4.17); eq('dose act', E.r(d.actLd, 2), 4.58); eq('setpoint', E.r(d.setPct, 1), 1.9);
d = E.dose(1000, { dose: 3, conc: 50, density: 1.2, sf: 10, pump: 10 });
eq('dose2 theo', E.r(d.theoLd, 2), 5.00); eq('dose2 act', E.r(d.actLd, 2), 5.50); eq('setpoint2', E.r(d.setPct, 1), 2.3);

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
eq('feeds table', E.FEEDS.waste_conv, { sdi: '< 5', flux: [14, 20], minConc: 3.6, maxElRec: 13 });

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

if (fails) { console.log(fails + ' of ' + n + ' checks FAILED'); process.exit(1); }
console.log('ALL OK (' + n + ' checks)');
