/* TrueLoop Reverse engineering - RO pressure-vessel adaptor (permeate adaptor): pure geometry, checks and drawing layout.
   Works in the browser (window.REAdaptor) and in Node (require). No DOM here: the page turns the layout into SVG / PDF.
   Part (turned, one axis): spigot (narrow end, O-ring grooves near its tip) -> collar -> lower body (wide end),
   one through bore. All values in mm. Drawing coordinates: x across (0 = axis), y along the axis from the tip, down. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.REAdaptor = factory();
})(this, function () {
  'use strict';

  /* Table rows in order. wall is linked to hole: wall = (sD - hole) / 2. */
  var FIELDS = [
    { k: 'sD', g: 'spigot' }, { k: 'sL', g: 'spigot' }, { k: 'hole', g: 'spigot' }, { k: 'wall', g: 'spigot', linked: true },
    { k: 'cD', g: 'collar' }, { k: 'cL', g: 'collar' },
    { k: 'bD', g: 'body' }, { k: 'bL', g: 'body' },
    { k: 'gN', g: 'grooves', int: true }, { k: 'gTip', g: 'grooves' }, { k: 'gPitch', g: 'grooves' }, { k: 'gW', g: 'grooves' }, { k: 'gDepth', g: 'grooves' }
  ];
  var GROUPS = ['spigot', 'collar', 'body', 'grooves'];
  var STORED = ['sD', 'sL', 'hole', 'cD', 'cL', 'bD', 'bL', 'gN', 'gTip', 'gPitch', 'gW', 'gDepth'];
  /* Labels for the PDF table and the WhatsApp text (drawings and PDF are in English, like shop drawings). */
  var EN = { sD: 'Spigot diameter (narrow end)', sL: 'Spigot length', hole: 'Hole diameter (bore)', wall: 'Wall thickness (spigot)',
    cD: 'Collar diameter', cL: 'Collar length', bD: 'Lower body diameter (wide end)', bL: 'Lower body length',
    gN: 'O-ring grooves (count)', gTip: 'First groove from tip', gPitch: 'Groove pitch', gW: 'Groove width', gDepth: 'Groove depth', L: 'Overall length' };

  /* Starting values. Spigot / collar / body from the common 8" vessel permeate adaptor the tool was asked for.
     Grooves: starting values for a 2.62 mm cross-section O-ring (AS568 1xx series): groove 3.6 wide x 2.1 deep,
     first groove 6 mm from the tip, pitch 7 mm. The user measures the real part and types his own. */
  var BASE = { sD: 28.3, sL: 70, hole: 20, cD: 46, cL: 22, bD: 36.6, bL: 86, gN: 2, gTip: 6, gPitch: 7, gW: 3.6, gDepth: 2.1 };
  function defaults() {
    var a = Object.assign({ title: 'Existing adaptor' }, BASE), b = Object.assign({ title: 'Required adaptor' }, BASE, { bL: 97 });
    return [a, b];
  }
  function copy(d) { return JSON.parse(JSON.stringify(d)); }

  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  /* "28,3", "٢٨٫٣", " 28.3 " -> 28.3 ; anything else -> null */
  function parse(s) {
    if (typeof s === 'number') return isFinite(s) ? s : null;
    if (s == null) return null;
    var t = String(s).trim().replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); }).replace(/[٫,]/g, '.');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
    return parseFloat(t);
  }
  /* 4.150000001 -> "4.15", 70 -> "70" */
  function fmt(v, dp) {
    if (v == null || !isFinite(v)) return '–';
    var p = Math.pow(10, dp == null ? 3 : dp), x = Math.round(v * p) / p;
    if (Object.is(x, -0)) x = 0;
    return String(x);
  }
  function fmtD(v) { if (v == null || !isFinite(v)) return '–'; var s = fmt(v); return (v > 1e-9 ? '+' : '') + s; }

  function num(v) { return typeof v === 'number' && isFinite(v); }
  function get(d, k) {
    if (k === 'wall') return num(d.sD) && num(d.hole) ? r6((d.sD - d.hole) / 2) : null;
    if (k === 'L') return overall(d);
    return num(d[k]) ? d[k] : null;
  }
  /* Set one value; keeps hole and wall linked. Editing the spigot diameter keeps the hole and recalculates the wall. */
  function set(d, k, v) {
    if (k === 'wall') { d.hole = num(v) && num(d.sD) ? r6(d.sD - 2 * v) : d.hole; if (!num(v)) d._wallBad = true; else delete d._wallBad; return d; }
    if (k === 'title') { d.title = v; return d; }
    delete d._wallBad;
    d[k] = num(v) ? v : null;
    return d;
  }
  function overall(d) { return num(d.sL) && num(d.cL) && num(d.bL) ? r6(d.sL + d.cL + d.bL) : null; }
  function delta(a, b, k) { var x = get(a, k), y = get(b, k); return x == null || y == null ? null : r6(y - x); }
  function changed(ref, d, k) { if (!ref || ref === d) return false; var x = get(ref, k), y = get(d, k); return x == null || y == null ? x !== y : Math.abs(x - y) > 1e-9; }

  /* Engineering checks. lv 'bad' = cannot be made / drawn, 'warn' = possible but check it. */
  var MIN_WALL = 1.5, MIN_UNDER_GROOVE = 1;
  function validate(d) {
    var out = [], bad = function (code, k, p) { out.push({ lv: 'bad', code: code, k: k, p: p || {} }); }, warn = function (code, k, p) { out.push({ lv: 'warn', code: code, k: k, p: p || {} }); };
    var miss = false;
    ['sD', 'sL', 'hole', 'cD', 'cL', 'bD', 'bL', 'gN'].forEach(function (k) {
      if (!num(d[k])) { bad('req', k); miss = true; } else if (k !== 'gN' && d[k] <= 0) { bad('pos', k); miss = true; }
    });
    if (d._wallBad) { bad('req', 'wall'); miss = true; }
    if (miss) return out;
    if (d.hole >= d.sD) bad('holeSpigot', 'hole', { hole: d.hole, d: d.sD });
    if (d.hole >= d.cD) bad('holeCollar', 'hole', { hole: d.hole, d: d.cD });
    if (d.hole >= d.bD) bad('holeBody', 'hole', { hole: d.hole, d: d.bD });
    var wall = get(d, 'wall');
    if (d.hole < d.sD && wall < MIN_WALL) warn('thinWall', 'wall', { t: wall, min: MIN_WALL });
    if (d.cD <= Math.max(d.sD, d.bD)) warn('noShoulder', 'cD', { d: d.cD });
    var bw = r6((d.bD - d.hole) / 2), cw = r6((d.cD - d.hole) / 2);   // the part sits in a vessel at up to ~83 bar: every wall counts
    if (d.hole < d.bD && bw < MIN_WALL) warn('thinBody', 'bD', { t: bw, min: MIN_WALL });
    if (d.hole < d.cD && cw < MIN_WALL) warn('thinBody', 'cD', { t: cw, min: MIN_WALL });
    if (!(d.gN >= 0 && d.gN <= 12 && Math.round(d.gN) === d.gN)) bad('gCount', 'gN');
    else if (d.gN > 0) {
      var gm = false;
      ['gW', 'gDepth'].forEach(function (k) { if (!num(d[k])) { bad('req', k); gm = true; } else if (d[k] <= 0) { bad('pos', k); gm = true; } });
      if (!num(d.gTip)) { bad('req', 'gTip'); gm = true; } else if (d.gTip < 0) { bad('neg', 'gTip'); gm = true; }
      if (d.gN > 1) { if (!num(d.gPitch)) { bad('req', 'gPitch'); gm = true; } else if (d.gPitch <= d.gW) { bad('gOverlap', 'gPitch', { p: d.gPitch, w: d.gW }); gm = true; } }
      if (!gm) {
        if (d.gDepth >= wall) bad('gDeep', 'gDepth', { dep: d.gDepth, t: wall });
        else if (wall - d.gDepth < MIN_UNDER_GROOVE) warn('gThin', 'gDepth', { left: r6(wall - d.gDepth), min: MIN_UNDER_GROOVE });
        var end = grooveEnd(d);
        if (end > d.sL) bad('gFit', 'gTip', { end: end, l: d.sL });
        if (d.gTip < 1) warn('gAtTip', 'gTip');
      }
    }
    return out;
  }
  function grooveEnd(d) { return d.gN > 0 ? r6(d.gTip + (d.gN - 1) * (d.gN > 1 ? d.gPitch : 0) + d.gW) : 0; }
  function ok(d) { return !validate(d).some(function (m) { return m.lv === 'bad'; }); }

  /* Outer radius along the axis: [{y0,y1,r,part}] from the tip (y = 0) down. Only for valid parts. */
  function segments(d) {
    var L1 = d.sL, L2 = d.sL + d.cL, L = overall(d), rs = d.sD / 2, cuts = [];
    for (var i = 0; i < d.gN; i++) { var a = d.gTip + i * (d.gPitch || 0); cuts.push([a, a + d.gW]); }
    var seg = [], y = 0;
    cuts.forEach(function (c) {
      if (c[0] > y) seg.push({ y0: y, y1: c[0], r: rs, part: 'spigot' });
      seg.push({ y0: c[0], y1: c[1], r: rs - d.gDepth, part: 'groove' }); y = c[1];
    });
    if (L1 > y) seg.push({ y0: y, y1: L1, r: rs, part: 'spigot' });
    seg.push({ y0: L1, y1: L2, r: d.cD / 2, part: 'collar' });
    seg.push({ y0: L2, y1: L, r: d.bD / 2, part: 'body' });
    return seg.map(function (s) { return { y0: r6(s.y0), y1: r6(s.y1), r: r6(s.r), part: s.part }; });
  }
  /* Closed half profile for a lathe (revolve): [[r, y]...] outer from the tip down, then the bore back up. */
  function profile(d) {
    var seg = segments(d), pts = [], rh = d.hole / 2;
    pts.push([rh, 0]);
    seg.forEach(function (s) { pts.push([s.r, s.y0]); pts.push([s.r, s.y1]); });
    pts.push([rh, overall(d)]);
    pts.push([rh, 0]);
    return pts;
  }
  /* Outline of one side (x >= 0) as a polyline down the part, for the 2D drawing. */
  function sidePts(seg, sgn) {
    var p = [];
    seg.forEach(function (s) { p.push([sgn * s.r, s.y0]); p.push([sgn * s.r, s.y1]); });
    return p;
  }
  /* 45-degree hatch lines (x + y = c) clipped to rectangles [x0,x1,y0,y1]; c on a common grid so they line up. */
  function hatch(rects, s) {
    var out = [];
    rects.forEach(function (q) {
      var x0 = q[0], x1 = q[1], y0 = q[2], y1 = q[3]; if (x1 - x0 <= 1e-9 || y1 - y0 <= 1e-9) return;
      var c = Math.ceil((x0 + y0) / s) * s;
      for (; c < x1 + y1; c += s) {
        var xa = Math.max(x0, c - y1), xb = Math.min(x1, c - y0);
        if (xb - xa > 1e-6) out.push([xa, c - xa, xb, c - xb]);
      }
    });
    return out;
  }

  /* Drawing layout of one part as primitives in part mm.
     opts.u = size unit (font = 3.5u, arrow = 2u); opts.ref = part to compare with (changed dimensions flagged);
     opts.overlay = also draw ref as a dashed ghost and write "new (old)" on changed dimensions.
     Items: {t:'fill',pts,c} {t:'line',x1,y1,x2,y2,c} {t:'pl',pts,c,closed} {t:'arrow',x,y,dx,dy} {t:'text',x,y,s,rot,a,k}
     k = the dimension key (for hover / click), chg = differs from ref. */
  function layout(d, opts) {
    opts = opts || {};
    var u = opts.u || 1, fs = 3.5 * u, ar = 2 * u, ref = opts.ref, ov = !!opts.overlay, it = [];
    var seg = segments(d), L = overall(d), rh = d.hole / 2, rs = d.sD / 2;
    var R = Math.max(d.sD, d.cD, d.bD) / 2, L1 = d.sL, L2 = d.sL + d.cL;
    var chg = function (k) { return changed(ref, d, k); };
    var lab = function (k, s) { if (ov && chg(k)) { var o = get(ref, k); return s + ' (' + (k === 'wall' ? 't=' : '') + fmt(o) + ')'; } return s; };
    var tw = function (s) { return s.length * fs * 0.58; };
    var push = function (o) { it.push(o); return o; };
    var line = function (x1, y1, x2, y2, c, k) { return push({ t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, c: c, k: k, chg: k ? chg(k) : false }); };
    var arrow = function (x, y, dx, dy, k) { return push({ t: 'arrow', x: x, y: y, dx: dx, dy: dy, len: ar, k: k, chg: k ? chg(k) : false }); };
    var text = function (x, y, s, k, rot, a) { return push({ t: 'text', x: x, y: y, s: s, k: k, rot: rot || 0, a: a || 'middle', size: fs, chg: k ? chg(k) : false }); };
    /* vertical dimension at x from ya to yb; text on the side 'l' or 'r'; extension lines from exA / exB (x of the feature) */
    function dimV(x, ya, yb, k, val, side, exA, exB) {
      var sg = x >= 0 ? 1 : -1;
      if (exA != null) line(exA + sg * 0.8 * u, ya, x + sg * 1.5 * u, ya, 'ext', k);
      if (exB != null) line(exB + sg * 0.8 * u, yb, x + sg * 1.5 * u, yb, 'ext', k);
      line(x, ya, x, yb, 'dim', k);
      if (yb - ya > 2.6 * ar) { arrow(x, ya, 0, -1, k); arrow(x, yb, 0, 1, k); }
      else { arrow(x, ya, 0, 1, k); arrow(x, yb, 0, -1, k); line(x, ya - ar * 1.8, x, ya, 'dim', k); line(x, yb, x, yb + ar * 1.8, 'dim', k); }
      text(x + (side === 'r' ? 1 : -1) * (fs * 0.62), (ya + yb) / 2, lab(k, val), k, -90);
    }
    /* horizontal dimension at y from xa to xb, text above (or below) */
    function dimH(y, xa, xb, k, val, ya, below) {
      if (ya != null) { var sg = y < ya ? -1 : 1; line(xa, ya + sg * 0.8 * u, xa, y + sg * 1.5 * u, 'ext', k); line(xb, ya + sg * 0.8 * u, xb, y + sg * 1.5 * u, 'ext', k); }
      line(xa, y, xb, y, 'dim', k);
      if (xb - xa > 2.6 * ar) { arrow(xa, y, -1, 0, k); arrow(xb, y, 1, 0, k); }
      else { arrow(xa, y, 1, 0, k); arrow(xb, y, -1, 0, k); line(xa - ar * 1.8, y, xa, y, 'dim', k); line(xb, y, xb + ar * 1.8, y, 'dim', k); }
      text((xa + xb) / 2, y + (below ? 1 : -1) * fs * 0.75, lab(k, val), k);
    }

    /* left half: outside view; right half: section (hatched) */
    var left = [[0, 0]].concat(sidePts(seg, -1), [[0, L]]);
    push({ t: 'fill', pts: left, c: 'part' });
    var right = [[rh, 0]].concat(sidePts(seg, 1), [[rh, L]]);
    push({ t: 'fill', pts: right, c: 'sec' });
    hatch(seg.map(function (s) { return [rh, s.r, s.y0, s.y1]; }), 2.2 * u).forEach(function (h) { line(h[0], h[1], h[2], h[3], 'hatch'); });
    push({ t: 'pl', pts: left, c: 'edge' });
    push({ t: 'pl', pts: right, closed: true, c: 'edge' });
    /* steps seen in the outside view: horizontal edges across the left half */
    seg.forEach(function (s, i) { if (i) line(-Math.min(s.r, seg[i - 1].r), s.y0, 0, s.y0, 'edge'); });
    line(-rh, 0, -rh, L, 'hid', 'hole');
    line(0, -4 * u, 0, L + 4 * u, 'ctr');
    /* ghost of the reference part (overlay view), on top of this part */
    if (ov && ref && ref !== d && ok(ref)) {
      var gs = segments(ref), gr = sidePts(gs, 1), gl = sidePts(gs, -1).reverse();
      push({ t: 'pl', pts: gr.concat(gl), closed: true, c: 'ghost' });
      push({ t: 'line', x1: -ref.hole / 2, y1: 0, x2: -ref.hole / 2, y2: overall(ref), c: 'ghost' });
      push({ t: 'line', x1: ref.hole / 2, y1: 0, x2: ref.hole / 2, y2: overall(ref), c: 'ghost' });
    }

    var xR1 = R + 7 * u, xR2 = R + 15 * u;
    /* lengths: chain on the right, overall further out */
    dimV(xR1, 0, L1, 'sL', fmt(d.sL), 'r', rs, d.cD / 2);
    dimV(xR1, L1, L2, 'cL', fmt(d.cL), 'r', null, d.cD / 2);
    dimV(xR1, L2, L, 'bL', fmt(d.bL), 'r', null, d.bD / 2);
    dimV(xR2, 0, L, 'L', fmt(L), 'r', rs, d.bD / 2);
    /* diameters */
    dimH(-6 * u, -rs, rs, 'sD', 'Ø' + fmt(d.sD), 0);
    var cy, cyRef;
    if (d.cD > d.bD) { cy = L2 + 5 * u; cyRef = L2; }
    else if (d.cD > d.sD) { cy = L1 - 5 * u; cyRef = L1; }
    else { cy = (L1 + L2) / 2; cyRef = null; }
    dimH(cy, -d.cD / 2, d.cD / 2, 'cD', 'Ø' + fmt(d.cD), cyRef, cy > L1 + 1e-9 && cyRef != null);
    dimH(L + 6 * u, -d.bD / 2, d.bD / 2, 'bD', 'Ø' + fmt(d.bD), L, true);
    var hy = L2 + d.bL * 0.55;
    dimH(hy, -rh, rh, 'hole', 'Ø' + fmt(d.hole), null);
    /* wall thickness at the tip */
    var ty = -12.5 * u, wall = get(d, 'wall');
    line(rh, -0.8 * u, rh, ty - 1.5 * u, 'ext', 'wall'); line(rs, -0.8 * u, rs, ty - 1.5 * u, 'ext', 'wall');
    line(rh - 3.5 * u, ty, rs + 1.2 * u, ty, 'dim', 'wall');
    arrow(rh, ty, 1, 0, 'wall'); arrow(rs, ty, -1, 0, 'wall');
    text(rs + 2.2 * u, ty, lab('wall', 't=' + fmt(wall)), 'wall', 0, 'start');
    /* grooves: chain from the tip on the left, note with a leader */
    if (d.gN > 0) {
      var xg = -rs - 6 * u, g0 = d.gTip;
      if (g0 > 1e-9) dimV(xg, 0, g0, 'gTip', fmt(d.gTip), 'l', -rs, -rs);
      if (d.gN > 1) dimV(xg, g0, g0 + d.gPitch, 'gPitch', fmt(d.gPitch), 'l', g0 > 1e-9 ? null : -rs, -rs);
      var nx = -R - 15 * u, ny1 = -17 * u, ny2 = ny1 + fs * 1.25;
      var px = -rs + d.gDepth / 2, py = g0 + d.gW / 2;
      line(px, py, nx + tw(d.gN + '× O-ring groove') * 0.55, ny2 + fs * 0.6, 'lead');
      push({ t: 'dot', x: px, y: py, r: 0.6 * u });
      text(nx, ny1, lab('gN', d.gN + '× O-ring groove'), 'gN', 0, 'start');
      var sW = lab('gW', 'W ' + fmt(d.gW)), sD2 = lab('gDepth', 'depth ' + fmt(d.gDepth));
      text(nx, ny2, sW, 'gW', 0, 'start');
      text(nx + tw(sW) + fs * 0.9, ny2, sD2, 'gDepth', 0, 'start');
    }
    return { items: it, bounds: bounds(it, fs), u: u, fs: fs, L: L };
  }
  function bounds(it, fs) {
    var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }, add = function (x, y) { if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; };
    it.forEach(function (o) {
      if (o.t === 'line') { add(o.x1, o.y1); add(o.x2, o.y2); }
      else if (o.pts) o.pts.forEach(function (p) { add(p[0], p[1]); });
      else if (o.t === 'text') {
        var w = o.s.length * fs * 0.58, h = fs * 0.7;
        if (o.rot) { add(o.x - h, o.y - w / 2); add(o.x + h, o.y + w / 2); }
        else { var xa = o.a === 'start' ? o.x : o.a === 'end' ? o.x - w : o.x - w / 2; add(xa, o.y - h); add(xa + w, o.y + h); }
      } else add(o.x, o.y);
    });
    var m = fs * 0.6; b.x0 -= m; b.x1 += m; b.y0 -= m; b.y1 += m;
    return b;
  }

  /* SVG string for a layout. vb = {x0,y0,x1,y1} (optional, to share a scale between drawings). attrs = extra svg attributes, style = extra CSS. */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n2(x) { return Math.round(x * 100) / 100; }
  function svg(lay, vb, attrs, style) {
    var b = vb || lay.bounds, w = b.x1 - b.x0, h = b.y1 - b.y0, u = lay.u, o = [];
    var ka = function (it) { return it.k ? ' data-k="' + it.k + '"' : ''; };
    var cl = function (base, it) { return base + (it.chg ? ' chg' : '') + (it.k ? ' k-' + it.k : ''); };
    lay.items.forEach(function (it) {
      if (it.t === 'fill') o.push('<path class="f-' + it.c + '" d="M' + it.pts.map(function (p) { return n2(p[0]) + ' ' + n2(p[1]); }).join('L') + 'Z"/>');
      else if (it.t === 'pl') o.push('<path class="' + it.c + '" d="M' + it.pts.map(function (p) { return n2(p[0]) + ' ' + n2(p[1]); }).join('L') + (it.closed ? 'Z' : '') + '"/>');
      else if (it.t === 'line') o.push('<line class="' + cl(it.c, it) + '"' + ka(it) + ' x1="' + n2(it.x1) + '" y1="' + n2(it.y1) + '" x2="' + n2(it.x2) + '" y2="' + n2(it.y2) + '"/>');
      else if (it.t === 'dot') o.push('<circle class="dot" cx="' + n2(it.x) + '" cy="' + n2(it.y) + '" r="' + n2(it.r) + '"/>');
      else if (it.t === 'arrow') {
        var l = it.len, wd = l * 0.33, bx = it.x - it.dx * l, by = it.y - it.dy * l;
        o.push('<path class="' + cl('arw', it) + '"' + ka(it) + ' d="M' + n2(it.x) + ' ' + n2(it.y) + 'L' + n2(bx - it.dy * wd) + ' ' + n2(by + it.dx * wd) + 'L' + n2(bx + it.dy * wd) + ' ' + n2(by - it.dx * wd) + 'Z"/>');
      } else if (it.t === 'text') {
        o.push('<text class="' + cl('dt', it) + '"' + ka(it) + ' x="' + n2(it.x) + '" y="' + n2(it.y) + '" font-size="' + n2(it.size) + '" text-anchor="' + it.a + '"' +
          (it.rot ? ' transform="rotate(' + it.rot + ' ' + n2(it.x) + ' ' + n2(it.y) + ')"' : '') + '>' + esc(it.s) + '</text>');
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + n2(b.x0) + ' ' + n2(b.y0) + ' ' + n2(w) + ' ' + n2(h) + '" style="--u:' + u + ';' + (style || '') + '"' + (attrs || '') + '>' + o.join('') + '</svg>';
  }
  /* Shared viewBox: every drawing gets the same top / bottom so side-by-side drawings are at one scale. */
  function shareY(lays) {
    var y0 = Math.min.apply(null, lays.map(function (l) { return l.bounds.y0; })), y1 = Math.max.apply(null, lays.map(function (l) { return l.bounds.y1; }));
    return lays.map(function (l) { return { x0: l.bounds.x0, x1: l.bounds.x1, y0: y0, y1: y1 }; });
  }

  /* Largest standard drawing scale 1:S that fits: fn(S) -> {w,h} paper mm needed. */
  var SCALES = [1, 2, 5, 10, 20];
  function pickScale(fn, availW, availH) {
    for (var i = 0; i < SCALES.length; i++) { var s = SCALES[i], z = fn(s); if (z.w <= availW && z.h <= availH) return s; }
    return SCALES[SCALES.length - 1];
  }

  /* Rows for the dimension table (PDF): [[label, values..., change of each drawing vs the first]] */
  function tableRows(ds) {
    var keys = FIELDS.map(function (f) { return f.k; }).concat(['L']);
    return keys.map(function (k) {
      return { k: k, label: EN[k], vals: ds.map(function (d) { return get(d, k); }), deltas: ds.map(function (d, i) { return i ? delta(ds[0], d, k) : null; }) };
    });
  }

  /* WhatsApp request text (English, so a machine shop can read it). */
  function waText(ds, idx) {
    var d = ds[idx == null ? ds.length - 1 : idx], ref = ds[0], f = function (k) { return fmt(get(d, k)); };
    var dl = ref !== d ? delta(ref, d, 'L') : null;
    var s = ['TrueLoop - RO adaptor part request', 'Part: ' + (d.title || 'Adaptor'),
      'Spigot (narrow end): OD ' + f('sD') + ' x L ' + f('sL') + ' mm',
      'Bore (through): ' + f('hole') + ' mm (wall ' + f('wall') + ')',
      'Collar: OD ' + f('cD') + ' x L ' + f('cL') + ' mm',
      'Lower body (wide end): OD ' + f('bD') + ' x L ' + f('bL') + ' mm'];
    if (d.gN > 0) s.push('O-ring grooves: ' + f('gN') + ' x (width ' + f('gW') + ', depth ' + f('gDepth') + '), first ' + f('gTip') + ' from tip' + (d.gN > 1 ? ', pitch ' + f('gPitch') : ''));
    s.push('Overall length: ' + f('L') + ' mm' + (dl ? ' (' + fmtD(dl) + ' vs ' + (ref.title || 'existing') + ')' : ''));
    return s.join('\n');
  }

  function clean(d) {
    var o = { title: typeof d.title === 'string' ? d.title.slice(0, 80) : '' };
    STORED.forEach(function (k) { var v = parse(d[k]); o[k] = v; });
    return o;
  }

  return { FIELDS: FIELDS, GROUPS: GROUPS, STORED: STORED, EN: EN, BASE: BASE, SCALES: SCALES, MIN_WALL: MIN_WALL,
    defaults: defaults, copy: copy, parse: parse, fmt: fmt, fmtD: fmtD, get: get, set: set, overall: overall, delta: delta, changed: changed,
    validate: validate, ok: ok, grooveEnd: grooveEnd, segments: segments, profile: profile, hatch: hatch,
    layout: layout, svg: svg, shareY: shareY, pickScale: pickScale, tableRows: tableRows, waText: waText, clean: clean };
});
