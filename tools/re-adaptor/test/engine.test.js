// Engine check: node tools/re-adaptor/test/engine.test.js   (no dependencies)
const path = require('path'), E = require(path.join(__dirname, '..', 'engine.js'));
let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i !== undefined && !c ? '  ' + i : '')); ok = ok && !!c; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

/* defaults */
const [a, b] = E.defaults();
check('defaults: spigot Ø28.3 x 70, hole 20, collar Ø46 x 22, body Ø36.6', a.sD === 28.3 && a.sL === 70 && a.hole === 20 && a.cD === 46 && a.cL === 22 && a.bD === 36.6);
check('defaults: body 86 existing / 97 required', a.bL === 86 && b.bL === 97);
check('defaults: 2 grooves, starting values 6 / 7 / 3.6 / 2.1', a.gN === 2 && a.gTip === 6 && a.gPitch === 7 && a.gW === 3.6 && a.gDepth === 2.1);
check('wall = (28.3 - 20) / 2 = 4.15', E.get(a, 'wall') === 4.15, E.get(a, 'wall'));
check('overall 178 / 189, delta +11', E.overall(a) === 178 && E.overall(b) === 189 && E.delta(a, b, 'L') === 11);
check('fmt / fmtD', E.fmt(4.150000000001) === '4.15' && E.fmt(70) === '70' && E.fmtD(11) === '+11' && E.fmtD(-2.5) === '-2.5' && E.fmtD(0) === '0');
check('defaults are valid, no warnings', E.validate(a).length === 0 && E.validate(b).length === 0, JSON.stringify(E.validate(a)));
check('changed: only bL and L differ', E.FIELDS.filter(f => E.changed(a, b, f.k)).map(f => f.k).join() === 'bL' && E.changed(a, b, 'L') && !E.changed(a, a, 'bL'));

/* parse */
check('parse "28,3" / Arabic digits / spaces', E.parse('28,3') === 28.3 && E.parse('٢٨٫٣') === 28.3 && E.parse(' 70 ') === 70 && E.parse('.5') === 0.5);
check('parse rejects junk', E.parse('') === null && E.parse('abc') === null && E.parse('1.2.3') === null && E.parse(null) === null);

/* hole <-> wall link */
let d = E.copy(b);
E.set(d, 'hole', 22); check('hole 22 -> wall 3.15', E.get(d, 'wall') === 3.15);
E.set(d, 'wall', 5); check('wall 5 -> hole 18.3', d.hole === 18.3);
E.set(d, 'sD', 30); check('spigot Ø30 keeps the hole, wall 5.85', d.hole === 18.3 && E.get(d, 'wall') === 5.85);
E.set(d, 'wall', null); check('wall emptied -> "enter a number" error', E.validate(d).some(m => m.code === 'req' && m.k === 'wall'));
E.set(d, 'sD', 28.3); check('any other edit clears it', !E.validate(d).some(m => m.k === 'wall' && m.code === 'req'));

/* validation */
const codes = x => E.validate(x).map(m => m.lv + ':' + m.code + ':' + m.k);
d = E.copy(b); d.hole = 28.3; check('hole = spigot Ø -> bad holeSpigot', codes(d).includes('bad:holeSpigot:hole'), codes(d));
d = E.copy(b); d.hole = 40; check('hole > body -> bad holeBody too', codes(d).includes('bad:holeBody:hole') && codes(d).includes('bad:holeSpigot:hole'));
d = E.copy(b); d.gDepth = 4.15; check('groove depth = wall -> bad gDeep', codes(d).includes('bad:gDeep:gDepth') && !E.ok(d));
d = E.copy(b); d.gDepth = 3.5; check('0.65 mm left under groove -> warn gThin', codes(d).includes('warn:gThin:gDepth') && E.ok(d));
d = E.copy(b); d.sL = 0; check('zero length -> bad pos', codes(d).includes('bad:pos:sL'));
d = E.copy(b); d.bL = -5; check('negative length -> bad pos', codes(d).includes('bad:pos:bL'));
d = E.copy(b); d.cD = null; check('missing value -> bad req', codes(d).includes('bad:req:cD'));
d = E.copy(b); d.gPitch = 3.6; check('pitch = groove width -> bad gOverlap', codes(d).includes('bad:gOverlap:gPitch'));
d = E.copy(b); d.gTip = 66; check('grooves past the spigot -> bad gFit (end 76.6 > 70)', codes(d).includes('bad:gFit:gTip') && near(E.grooveEnd(d), 76.6));
d = E.copy(b); d.gN = 1.5; check('groove count 1.5 -> bad gCount', codes(d).includes('bad:gCount:gN'));
d = E.copy(b); d.gN = 0; d.gDepth = 99; check('no grooves -> groove values ignored', E.ok(d) && E.validate(d).length === 0);
d = E.copy(b); d.hole = 26; check('wall 1.15 -> warn thinWall (and groove too deep)', codes(d).includes('warn:thinWall:wall') && codes(d).includes('bad:gDeep:gDepth'));
d = E.copy(b); d.cD = 30; check('collar not wider than body -> warn noShoulder', codes(d).includes('warn:noShoulder:cD') && E.ok(d));
d = E.copy(b); d.gTip = 0.5; check('groove at the very tip -> warn gAtTip', codes(d).includes('warn:gAtTip:gTip'));

/* geometry */
const seg = E.segments(a);
check('segments cover 0..178 without gaps', seg[0].y0 === 0 && seg[seg.length - 1].y1 === 178 && seg.every((s, i) => !i || near(s.y0, seg[i - 1].y1)));
check('grooves: 6-9.6 and 13-16.6 at r 12.05', seg.filter(s => s.part === 'groove').map(s => s.y0 + '-' + s.y1 + '@' + s.r).join() === '6-9.6@12.05,13-16.6@12.05');
check('collar r 23 at 70-92, body r 18.3 at 92-178', seg.some(s => s.part === 'collar' && s.y0 === 70 && s.y1 === 92 && s.r === 23) && seg.some(s => s.part === 'body' && s.y0 === 92 && s.y1 === 178 && s.r === 18.3));
const pr = E.profile(a);
check('lathe profile is closed and starts / ends on the bore', pr[0][0] === 10 && pr[0][1] === 0 && pr[pr.length - 1][0] === 10 && pr[pr.length - 1][1] === 0);
// revolved volume (Pappus on the closed profile) = sum of rings
const vol = seg.reduce((t, s) => t + Math.PI * (s.r * s.r - 100) * (s.y1 - s.y0), 0);
let area2 = 0, cx = 0; for (let i = 0; i < pr.length - 1; i++) { const [x1, y1] = pr[i], [x2, y2] = pr[i + 1], c = x1 * y2 - x2 * y1; area2 += c; cx += (x1 + x2) * c; }
const pappus = Math.abs(2 * Math.PI * (cx / (3 * area2)) * (area2 / 2));
check('profile volume = sum of rings (Pappus)', near(pappus, vol, 1e-3), pappus + ' vs ' + vol);
const h = E.hatch([[0, 10, 0, 10]], 2);
check('hatch lines inside the rectangle, at 45°', h.length > 5 && h.every(l => l.every((v, i) => v >= -1e-9 && v <= 10 + 1e-9) && near(Math.abs(l[2] - l[0]), Math.abs(l[3] - l[1]))));

/* drawing layout */
const la = E.layout(a, { u: 1 }), lb = E.layout(b, { u: 1, ref: a });
const texts = l => l.items.filter(i => i.t === 'text').map(i => i.s);
check('drawing texts: 70 22 86 178 Ø28.3 Ø46 Ø36.6 Ø20 t=4.15', ['70', '22', '86', '178', 'Ø28.3', 'Ø46', 'Ø36.6', 'Ø20', 't=4.15', '2× O-ring groove', 'W 3.6', 'depth 2.1', '6', '7'].every(s => texts(la).includes(s)), texts(la));
check('required: 97 / 189 flagged as changed, 70 not', lb.items.some(i => i.t === 'text' && i.s === '97' && i.chg) && lb.items.some(i => i.t === 'text' && i.s === '189' && i.chg) && lb.items.some(i => i.t === 'text' && i.s === '70' && !i.chg));
const lo = E.layout(b, { u: 1, ref: a, overlay: true });
check('overlay: "97 (86)" and "189 (178)" + dashed ghost', texts(lo).includes('97 (86)') && texts(lo).includes('189 (178)') && lo.items.some(i => i.c === 'ghost'));
check('every dimension key appears in the drawing', ['sD', 'sL', 'hole', 'wall', 'cD', 'cL', 'bD', 'bL', 'gN', 'gTip', 'gPitch', 'gW', 'gDepth', 'L'].every(k => la.items.some(i => i.t === 'text' && i.k === k)));
const bb = la.bounds; check('bounds hold the part and its dims', bb.y0 < -10 && bb.y1 > 178 && bb.x0 < -23 && bb.x1 > 23);
const svg = E.svg(lb, E.shareY([la, lb])[1], ' data-i="1"', 'height:400px');
check('svg string: viewBox, data-k, changed class, style merged', /^<svg [^>]*viewBox="/.test(svg) && svg.includes('data-k="bL"') && svg.includes('class="dt chg k-bL"') && svg.includes('style="--u:1;height:400px"'));
const g0 = E.copy(a); g0.gN = 0; check('no grooves -> no groove note', !texts(E.layout(g0, { u: 1 })).some(s => /O-ring/.test(s)));
const wide = E.copy(a); wide.bD = 50; check('body wider than collar still lays out (collar Ø above it)', texts(E.layout(wide, { u: 1 })).includes('Ø46'));

/* scale + table + WhatsApp */
check('pickScale: 1:2 when 1:1 is too tall', E.pickScale(s => ({ w: 100 / s, h: 230 / s }), 170, 170) === 2 && E.pickScale(s => ({ w: 50 / s, h: 50 / s }), 170, 170) === 1);
const rows = E.tableRows([a, b]);
check('table rows: 13 + overall, delta +11 on bL and L', rows.length === 14 && rows.find(r => r.k === 'bL').deltas[1] === 11 && rows.find(r => r.k === 'L').vals.join() === '178,189');
const wa = E.waText([a, b]);
check('WhatsApp text has the required part + delta', wa.includes('Required adaptor') && wa.includes('OD 36.6 x L 97') && wa.includes('Overall length: 189 mm (+11 vs Existing adaptor)') && wa.includes('first 6 from tip, pitch 7'), wa);
check('clean() parses stored strings and drops junk', JSON.stringify(E.clean({ title: 'x', sD: '28,3', sL: 'abc', _wallBad: true })) === JSON.stringify({ title: 'x', sD: 28.3, sL: null, hole: null, cD: null, cL: null, bD: null, bL: null, gN: null, gTip: null, gPitch: null, gW: null, gDepth: null }));

console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
