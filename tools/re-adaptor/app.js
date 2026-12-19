/* TrueLoop RE adaptor - page logic: dimension table, live 2D drawings (SVG from engine.layout), 3D hand-off, PDF (jsPDF), storage. */
(function () {
'use strict';
var VER = '2026.12.19.4', KEY = 'tl_re_adaptor', WA = 'https://wa.me/966560861304?text=', MAXD = 6;
var E = window.REAdaptor;

var D = {
 ar: {short: 'هندسة عكسية · Adaptor', title: 'هندسة عكسية: Adaptor الـ pressure vessel',
  intro: 'قارن الـ adaptor الموجود (القديم أو المتآكل) باللي محتاجه. غيّر أي مقاس، والرسمة 2D والموديل 3D بيتحدثوا على طول، وطلّع PDF بكل المقاسات تروح بيه للمخرطة.',
  pdfShort: 'PDF', ovL: 'الطول الكلي · {t}', dimsH: 'المقاسات (mm)', add: 'رسمة جديدة', dup: 'نسخة من آخر رسمة', resetB: 'الأساسي', resetQ: 'اضغط تاني للتأكيد',
  colDim: 'المقاس', g_spigot: 'الـ Spigot (الطرف الضيق)', g_collar: 'الـ Collar (الكتف)', g_body: 'الجسم السفلي (الطرف الواسع)', g_grooves: 'مجاري الـ O-ring',
  f_sD: 'القطر', f_sL: 'الطول', f_hole: 'قطر الخرم', f_wall: 'سُمك الجدار', f_cD: 'القطر', f_cL: 'الطول', f_bD: 'القطر', f_bL: 'الطول',
  f_gN: 'العدد', f_gTip: 'أول مجرى من الطرف', f_gPitch: 'المسافة بين المجاري (pitch)', f_gW: 'العرض', f_gDepth: 'العمق', f_L: 'الطول الكلي',
  fl_sD: 'قطر الـ spigot', fl_sL: 'طول الـ spigot', fl_hole: 'قطر الخرم', fl_wall: 'سُمك الجدار', fl_cD: 'قطر الـ collar', fl_cL: 'طول الـ collar', fl_bD: 'قطر الجسم', fl_bL: 'طول الجسم',
  fl_gN: 'عدد المجاري', fl_gTip: 'بُعد أول مجرى من الطرف', fl_gPitch: 'الـ pitch', fl_gW: 'عرض المجرى', fl_gDepth: 'عمق المجرى',
  linked: 'مربوط بالتاني',
  note1: 'مقاسات الـ collar وقطر الخرم ومجاري الـ O-ring قيم بداية: قيس القطعة بتاعتك واكتب أرقامك. المجاري مبدئياً (عرض 3.6، عمق 2.1، أول مجرى على 6 من الطرف، pitch 7) محسوبة لـ O-ring مقطعه 2.62 مم (AS568 سلسلة 1xx).',
  note2: 'قطر الخرم وسُمك الجدار مربوطين (⇄): t = (قطر الـ spigot − الخرم) ÷ 2. تغيّر واحد، التاني يتحسب لوحده.',
  side: 'جنب بعض', over: 'فوق بعض', chgNote: 'المقاسات اللي اختلفت عن رسمة 1 باللون البرتقاني.',
  d2H: 'الرسمة 2D', pdf: 'PDF للمخرطة', zin: 'تكبير', zout: 'تصغير', zfit: 'ملء المساحة', fs: 'ملء الشاشة',
  tPh: 'اسم الرسمة (بيطلع في الـ PDF)', ovlOf: '{a}', ovlGhost: 'المنقّط: {b}',
  d2Hint: 'اكتب اسم كل رسمة فوقها، الاسم بيطلع في الـ PDF. قف بالماوس على صف في الجدول يتعلّم المقاس في الرسمة، ودوس على أي رقم في الرسمة عشان تعدّله. نص الرسمة الشمال شكل القطعة من بره، والنص اليمين قطاع (section) في الخرم.',
  d3H: 'الموديل 3D', d3Hint: 'اسحب عشان تلف، العجلة أو صباعين للتكبير، كليك يمين أو سحب بصباعين للتحريك. الجزء اللي اختلف عن رسمة 1 باللون البرتقاني.',
  no3d: 'الـ 3D مش شغال على الجهاز ده (WebGL مقفول). الرسمة 2D والـ PDF شغالين عادي.',
  req: 'اطلب القطعة دي (واتساب)', pdfBusy: 'بيجهّز الـ PDF…', pdfOk: 'الـ PDF اتنزل', pdfBad: 'فيه رسمة فيها غلط، مكانها في الـ PDF تحذير', pdfMissing: 'مكتبة الـ PDF ما اتحملتش، اعمل refresh',
  rm: 'شيل الرسمة', drawN: 'رسمة {n}', copyT: '{t} (نسخة)', who: 'رسمة {n} ({t}): ', maxD: 'أقصى عدد {n} رسومات',
  badDraw: 'مش هنرسم القطعة دي لحد ما الغلط يتصلح:',
  foot: 'الحساب والرسم في المتصفح · PDF بـ jsPDF (MIT) · 3D بـ three.js (MIT)',
  m_req: '{f}: اكتب رقم.', m_pos: '{f} لازم أكبر من صفر.', m_neg: '{f} مينفعش يكون بالسالب.',
  m_holeSpigot: 'الخرم Ø{hole} قد أو أكبر من قطر الـ spigot Ø{d}، كده مفيش جدار.', m_holeCollar: 'الخرم Ø{hole} قد أو أكبر من قطر الـ collar Ø{d}.', m_holeBody: 'الخرم Ø{hole} قد أو أكبر من قطر الجسم Ø{d}.',
  m_thinWall: 'جدار الـ spigot {t} مم رفيع (أقل من {min}). راجع الخامة والضغط.', m_thinBody: 'جدار الجسم أو الـ collar {t} مم رفيع (أقل من {min}). القطعة جوه vessel عليها ضغط: راجع الخامة والسُمك.', m_noShoulder: 'الـ collar Ø{d} مش أعرض من الـ spigot والجسم، يعني مفيش كتف. اتأكد من القياس.',
  m_gCount: 'عدد المجاري لازم رقم صحيح من 0 لـ 12.', m_gOverlap: 'الـ pitch {p} لازم أكبر من عرض المجرى {w}، وإلا المجاري هتدخل في بعض.',
  m_gDeep: 'عمق المجرى {dep} لازم أقل من سُمك الجدار {t}.', m_gThin: 'تحت المجرى فاضل {left} مم بس (أقل من {min}). المجرى هيضعّف الـ spigot.',
  m_gFit: 'المجاري بتخلص على {end} مم من الطرف، أطول من الـ spigot ({l} مم).', m_gAtTip: 'أول مجرى لازق في الطرف، الـ O-ring ممكن يتقطع وهو داخل.'},
 en: {short: 'Adaptor RE', title: 'Reverse engineering: RO pressure-vessel adaptor',
  intro: 'Compare the existing (worn) adaptor with the one you need. Edit any dimension and the 2D drawing and 3D model update at once; export a fully dimensioned PDF for the machine shop.',
  pdfShort: 'PDF', ovL: 'Overall length · {t}', dimsH: 'Dimensions (mm)', add: 'Add drawing', dup: 'Duplicate the last drawing', resetB: 'Defaults', resetQ: 'Tap again to confirm',
  colDim: 'Dimension', g_spigot: 'Spigot (narrow end)', g_collar: 'Collar', g_body: 'Lower body (wide end)', g_grooves: 'O-ring grooves',
  f_sD: 'Diameter', f_sL: 'Length', f_hole: 'Hole diameter', f_wall: 'Wall thickness', f_cD: 'Diameter', f_cL: 'Length', f_bD: 'Diameter', f_bL: 'Length',
  f_gN: 'Count', f_gTip: 'First groove from tip', f_gPitch: 'Pitch', f_gW: 'Width', f_gDepth: 'Depth', f_L: 'Overall length',
  fl_sD: 'Spigot diameter', fl_sL: 'Spigot length', fl_hole: 'Hole diameter', fl_wall: 'Wall thickness', fl_cD: 'Collar diameter', fl_cL: 'Collar length', fl_bD: 'Body diameter', fl_bL: 'Body length',
  fl_gN: 'Groove count', fl_gTip: 'First groove from tip', fl_gPitch: 'Groove pitch', fl_gW: 'Groove width', fl_gDepth: 'Groove depth',
  linked: 'linked to the other',
  note1: 'Collar size, hole diameter and O-ring grooves are starting values: measure your part and type your own. Starting grooves (3.6 wide, 2.1 deep, first at 6 from the tip, pitch 7) suit a 2.62 mm cross-section O-ring (AS568 1xx series).',
  note2: 'Hole diameter and wall thickness are linked (⇄): t = (spigot diameter − hole) ÷ 2. Change one and the other follows.',
  side: 'Side by side', over: 'Overlay', chgNote: 'Dimensions that differ from drawing 1 are in orange.',
  d2H: '2D drawing', pdf: 'Shop PDF', zin: 'Zoom in', zout: 'Zoom out', zfit: 'Fit', fs: 'Full screen',
  tPh: 'Drawing title (used in the PDF)', ovlOf: '{a}', ovlGhost: 'dashed: {b}',
  d2Hint: 'Type the title above each drawing; it goes in the PDF. Hover a table row to highlight that dimension; click any number on the drawing to edit it. Left half = outside view, right half = section through the bore.',
  d3H: '3D model', d3Hint: 'Drag to rotate, scroll or pinch to zoom, right-drag or two-finger drag to pan. Sections that differ from drawing 1 are orange.',
  no3d: '3D is not available on this device (WebGL is off). The 2D drawing and the PDF still work.',
  req: 'Request this part (WhatsApp)', pdfBusy: 'Preparing the PDF…', pdfOk: 'PDF downloaded', pdfBad: 'A drawing has an error; the PDF shows a warning in its place', pdfMissing: 'The PDF library did not load; refresh the page',
  rm: 'Remove drawing', drawN: 'Drawing {n}', copyT: '{t} (copy)', who: 'Drawing {n} ({t}): ', maxD: 'At most {n} drawings',
  badDraw: 'Not drawn until this is fixed:',
  foot: 'calculated and drawn in your browser · PDF by jsPDF (MIT) · 3D by three.js (MIT)',
  m_req: '{f}: enter a number.', m_pos: '{f} must be more than zero.', m_neg: '{f} cannot be negative.',
  m_holeSpigot: 'Hole Ø{hole} is not smaller than the spigot Ø{d}: no wall left.', m_holeCollar: 'Hole Ø{hole} is not smaller than the collar Ø{d}.', m_holeBody: 'Hole Ø{hole} is not smaller than the body Ø{d}.',
  m_thinWall: 'Spigot wall {t} mm is thin (under {min}). Check material and pressure.', m_thinBody: 'Body or collar wall {t} mm is thin (under {min}). The part sits in a pressurised vessel: check material and wall.', m_noShoulder: 'Collar Ø{d} is not wider than the spigot and the body, so there is no shoulder. Check the measurement.',
  m_gCount: 'Groove count must be a whole number from 0 to 12.', m_gOverlap: 'Pitch {p} must be more than the groove width {w}, or the grooves run into each other.',
  m_gDeep: 'Groove depth {dep} must be less than the wall thickness {t}.', m_gThin: 'Only {left} mm of wall is left under the groove (under {min}); the groove weakens the spigot.',
  m_gFit: 'The grooves end {end} mm from the tip, past the spigot length ({l} mm).', m_gAtTip: 'The first groove is right at the tip; the O-ring can be cut when it goes in.'}
};

var S, fsOn = '', resetArm = 0, t3 = 0, hlKey = '';
var $ = function (id) { return document.getElementById(id); }, esc = function (s) { return TL.esc(String(s == null ? '' : s)); };
var t = function (k, v) { return TL.t(k, v); };
function fresh() { return { ds: E.defaults(), view: 'side', ov: 1, zoom: 1 }; }
function load() {
  try {
    var j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && Array.isArray(j.ds) && j.ds.length >= 2) return { ds: j.ds.slice(0, MAXD).map(E.clean), view: j.view === 'over' ? 'over' : 'side', ov: Math.max(1, Math.min(j.ds.length - 1, +j.ov || 1)), zoom: Math.max(0.5, Math.min(4, +j.zoom || 1)) };
  } catch (e) {}
  return fresh();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ds: S.ds.map(E.clean), view: S.view, ov: S.ov, zoom: S.zoom })); } catch (e) {} }
function title(d, i) { return d.title && d.title.trim() ? d.title.trim() : t('drawN', { n: i + 1 }); }
function val(d, k) { var v = E.get(d, k); return v == null ? '' : E.fmt(v); }
function msgText(m) {
  var p = Object.assign({}, m.p);
  Object.keys(p).forEach(function (k) { if (typeof p[k] === 'number') p[k] = E.fmt(p[k]); });
  p.f = t('fl_' + m.k);
  return t('m_' + m.code, p);
}

/* ---------- table ---------- */
function renderTable() {
  var n = S.ds.length, h = '<table class="dims"><thead><tr><th>' + t('colDim') + '</th>';
  S.ds.forEach(function (d, i) {
    h += '<th class="dh' + (i ? ' cmp' : '') + '"><span class="tt" data-tt-i="' + i + '" title="' + esc(title(d, i)) + '">' + (i + 1) + '. ' + esc(title(d, i)) + '</span>' +
      (n > 2 ? '<button type="button" class="x" data-rm="' + i + '" aria-label="' + esc(t('rm')) + '" title="' + esc(t('rm')) + '">×</button>' : '') + '</th>';
  });
  h += '<th class="dlh">Δ</th></tr></thead><tbody>';
  E.GROUPS.forEach(function (g) {
    h += '<tr class="grp"><td colspan="' + (n + 2) + '">' + esc(t('g_' + g)) + '</td></tr>';
    E.FIELDS.filter(function (f) { return f.g === g; }).forEach(function (f) {
      var lk = f.k === 'hole' || f.k === 'wall' ? ' <span class="lk" title="' + esc(t('linked')) + '">⇄</span>' : '';
      h += '<tr data-k="' + f.k + '"><td class="lab">' + esc(t('f_' + f.k)) + lk + '</td>' + S.ds.map(function (d, i) {
        return '<td><input class="di" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-i="' + i + '" data-k="' + f.k + '" value="' + val(d, f.k) + '" aria-label="' + esc(t('fl_' + f.k) + ' · ' + (i + 1)) + '"></td>';
      }).join('') + '<td class="dl" data-dk="' + f.k + '"></td></tr>';
    });
  });
  h += '<tr class="tot" data-k="L"><td class="lab">' + esc(t('f_L')) + '</td>' + S.ds.map(function (d, i) { return '<td class="v" data-tl="' + i + '"></td>'; }).join('') + '<td class="dl" data-dk="L"></td></tr>';
  $('tbl').innerHTML = h + '</tbody></table>';
}
function refreshTable() {
  var ae = document.activeElement, ref = S.ds[0];
  var bad = S.ds.map(function (d) { var s = {}; E.validate(d).forEach(function (m) { if (m.lv === 'bad') s[m.k] = 1; }); return s; });
  $('tbl').querySelectorAll('input.di').forEach(function (el) {
    var i = +el.dataset.i, k = el.dataset.k, d = S.ds[i];
    if (el !== ae) { var v = val(d, k); if (E.parse(el.value) !== E.get(d, k) || (v === '' && el.value !== '')) el.value = v; }
    el.classList.toggle('chg', i > 0 && E.changed(ref, d, k));
    el.classList.toggle('err', !!bad[i][k]);
  });
  $('tbl').querySelectorAll('td.dl').forEach(function (c) {
    var k = c.dataset.dk, ds = S.ds.slice(1).map(function (d) { return E.delta(ref, d, k); });
    var any = ds.some(function (x) { return x != null && Math.abs(x) > 1e-9; });
    c.textContent = ds.map(function (x) { return x == null ? '–' : Math.abs(x) < 1e-9 ? '0' : E.fmtD(x); }).join(' · ');
    c.classList.toggle('chg', any);
  });
  $('tbl').querySelectorAll('td[data-tl]').forEach(function (c) { var i = +c.dataset.tl, L = E.overall(S.ds[i]); c.textContent = L == null ? '–' : E.fmt(L); c.classList.toggle('chg', i > 0 && E.changed(ref, S.ds[i], 'L')); });
  $('tbl').querySelectorAll('[data-tt-i]').forEach(function (c) { var i = +c.dataset.ttI; c.textContent = (i + 1) + '. ' + title(S.ds[i], i); c.title = title(S.ds[i], i); });
}

/* ---------- overall cards + messages ---------- */
function renderSummary() {
  var ref = S.ds[0];
  $('ovs').innerHTML = S.ds.map(function (d, i) {
    var L = E.overall(d), dl = i ? E.delta(ref, d, 'L') : null, okd = E.ok(d), chg = dl != null && Math.abs(dl) > 1e-9;
    return '<div class="ovc' + (chg ? ' chg' : '') + (okd ? '' : ' bad') + '" data-ov="' + i + '"><small>' + esc(t('ovL', { t: (i + 1) + '. ' + title(d, i) })) + '</small><div class="vv"><b class="n">' + (L == null ? '–' : E.fmt(L)) + ' mm</b>' +
      (i ? '<span class="dd n">(' + (dl == null ? '–' : Math.abs(dl) < 1e-9 ? '0' : E.fmtD(dl)) + ')</span>' : '') + '</div></div>';
  }).join('');
  var items = [];
  S.ds.forEach(function (d, i) { E.validate(d).forEach(function (m) { items.push('<div class="msg ' + m.lv + '">' + esc(t('who', { n: i + 1, t: title(d, i) }) + msgText(m)) + '</div>'); }); });
  $('msgs').innerHTML = items.join('');
}

/* ---------- 2D drawings ---------- */
function unitFor() { return window.innerWidth < 620 ? 1.45 : 1.25; }
function buildFigs() {
  var w = $('dwg'), sel = $('ovSel');
  document.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === S.view)); });
  sel.hidden = !(S.view === 'over' && S.ds.length > 2);
  sel.innerHTML = S.ds.slice(1).map(function (d, j) { return '<option value="' + (j + 1) + '"' + (S.ov === j + 1 ? ' selected' : '') + '>' + esc((j + 2) + '. ' + title(d, j + 1)) + '</option>'; }).join('');
  if (S.view === 'over') { w.innerHTML = '<div class="figs"><div class="fig" data-fi="' + S.ov + '"><div class="ovl"></div><div class="sv"></div></div></div>'; return; }
  w.innerHTML = '<div class="figs">' + S.ds.map(function (d, i) {
    return '<div class="fig' + (i ? ' cmp' : '') + '" data-fi="' + i + '"><input class="tin" type="text" maxlength="80" data-ti="' + i + '" value="' + esc(d.title) + '" placeholder="' + esc(t('tPh')) + '" aria-label="' + esc(t('tPh')) + '"><div class="sv"></div></div>';
  }).join('') + '</div>';
}
function renderDrawings() {
  var w = $('dwg'), u = unitFor(), ref = S.ds[0];
  if (!w.querySelector('.figs') || (S.view === 'side' && w.querySelectorAll('.fig').length !== S.ds.length) || (S.view === 'over') !== !!w.querySelector('.ovl')) buildFigs();
  var figs = [].slice.call(w.querySelectorAll('.fig'));
  var idx = S.view === 'over' ? [S.ov] : S.ds.map(function (d, i) { return i; });
  var lays = idx.map(function (i) { var d = S.ds[i]; return E.ok(d) ? E.layout(d, { u: u, ref: i ? ref : null, overlay: S.view === 'over' }) : null; });
  var good = lays.filter(Boolean), vbs = good.length ? E.shareY(good) : [];
  var H0 = good.length ? vbs[0].y1 - vbs[0].y0 : 300;
  var asp = lays.map(function (l, j) { return l ? (l.bounds.x1 - l.bounds.x0) / H0 : 0.45; });
  var cs = getComputedStyle(w), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  var avail = Math.max(200, w.clientWidth - pad - 4 - (2 + 12) * idx.length), sum = asp.reduce(function (a, b) { return a + b; }, 0);
  var maxH = fsOn === 'd2Card' ? Math.max(300, window.innerHeight - w.getBoundingClientRect().top - (S.view === 'over' ? 50 : 70)) : 600;
  var H = Math.max(280, Math.min(maxH, avail / sum)) * S.zoom;
  var gi = 0;
  idx.forEach(function (i, j) {
    var f = figs[j], sv = f.querySelector('.sv'), l = lays[j], d = S.ds[i], wpx = Math.max(110, H * asp[j]);
    f.dataset.fi = i;
    if (l) {
      sv.innerHTML = E.svg(l, vbs[gi++], ' data-i="' + i + '" role="img" aria-label="' + esc(title(d, i)) + '"', 'height:' + Math.round(H) + 'px;width:' + Math.round(H * asp[j]) + 'px');
    } else {
      var ms = E.validate(d).filter(function (m) { return m.lv === 'bad'; });
      sv.innerHTML = '<div class="bad" style="width:' + Math.round(wpx) + 'px;min-height:' + Math.round(H * 0.5) + 'px"><b>' + esc(t('badDraw')) + '</b>' + ms.map(function (m) { return '<span>' + esc(msgText(m)) + '</span>'; }).join('') + '</div>';
    }
    var ti = f.querySelector('.tin'); if (ti) ti.style.width = Math.round(wpx) + 'px';
    var ov = f.querySelector('.ovl'); if (ov) ov.innerHTML = esc((i + 1) + '. ' + title(d, i)) + ' <span>· ' + esc(t('ovlGhost', { b: '1. ' + title(ref, 0) })) + '</span>';
  });
  if (hlKey) highlight(hlKey);
}

function highlight(k) {
  hlKey = k || '';
  document.querySelectorAll('#dwg .hl').forEach(function (e) { e.classList.remove('hl'); });
  document.querySelectorAll('#tbl tr.hl').forEach(function (e) { e.classList.remove('hl'); });
  if (!k) return;
  document.querySelectorAll('#dwg [data-k="' + k + '"]').forEach(function (e) { e.classList.add('hl'); });
  var r = document.querySelector('#tbl tr[data-k="' + k + '"]'); if (r) r.classList.add('hl');
}

/* ---------- 3D ---------- */
function render3D(now) {
  var chips = $('chips'), ref = S.ds[0];
  chips.innerHTML = S.ds.map(function (d, i) {
    var okd = E.ok(d), chg = i > 0 && E.FIELDS.some(function (f) { return E.changed(ref, d, f.k); });
    return '<span class="chip' + (!okd ? ' bad' : chg ? ' chg' : '') + '">' + esc((i + 1) + '. ' + title(d, i)) + (okd ? '' : ' !') + '</span>';
  }).join('');
  clearTimeout(t3);
  var go = function () { if (window.RE3D) window.RE3D.update(S.ds); };
  if (now) go(); else t3 = setTimeout(go, 120);
}

/* ---------- all ---------- */
function waHref() { $('waLink').href = WA + encodeURIComponent(E.waText(S.ds)); }
function refresh(structural) {
  if (structural) renderTable();
  refreshTable(); renderSummary(); renderDrawings(); render3D(structural); waHref(); save();
}
function renderAll() { document.querySelector('.main').classList.toggle('many', S.ds.length > 2); buildFigs(); refresh(true); }

/* ---------- PDF (A4 landscape shop drawing) ---------- */
var INK = [7, 27, 43], MUTED = [70, 88, 100], ORANGE = [196, 106, 0], BLUE = [18, 104, 211];
function nonLatin(s) { return /[^\x20-\x7E\u00A0-\u00FF]/.test(s); }
function pdfText(doc, s, x, y, o) {   // o: {size(pt), bold, color, align}
  o = o || {}; s = String(s);
  doc.setFontSize(o.size || 9); doc.setFont('helvetica', o.bold ? 'bold' : 'normal'); doc.setTextColor.apply(doc, o.color || INK);
  if (!nonLatin(s)) { doc.text(s, x, y, { align: o.align || 'left', maxWidth: o.maxW }); return; }
  // Arabic / other scripts: draw with the browser (shaping + fonts) into an image
  var pt = o.size || 9, mm = pt * 0.3528, px = 8, c = document.createElement('canvas'), g = c.getContext('2d');
  var font = (o.bold ? '600 ' : '400 ') + (mm * px * 4) + 'px "IBM Plex Sans Arabic","IBM Plex Sans",Tahoma,sans-serif';
  g.font = font; var w = Math.ceil(g.measureText(s).width) + 8, h = Math.ceil(mm * px * 4 * 1.5);
  c.width = w; c.height = h; g.font = font; g.fillStyle = 'rgb(' + (o.color || INK).join(',') + ')'; g.textBaseline = 'middle';
  var rtl = /^[^A-Za-z\u0600-\u06FF]*[\u0600-\u06FF]/.test(s);   // base direction from the first strong letter
  g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left';
  g.fillText(s, rtl ? w - 4 : 4, h / 2);
  var wm = w / (px * 4), hm = h / (px * 4), x0 = o.align === 'center' ? x - wm / 2 : o.align === 'right' ? x - wm : x;
  if (o.maxW && wm > o.maxW) { hm = hm * o.maxW / wm; wm = o.maxW; x0 = o.align === 'center' ? x - wm / 2 : o.align === 'right' ? x - wm : x; }
  doc.addImage(c.toDataURL('image/png'), 'PNG', x0, y - hm * 0.62, wm, hm);
}
function markPng() {
  return new Promise(function (res) {
    try {
      var sym = document.getElementById('mark'), defs = sym && sym.parentNode;
      var grads = [].slice.call(defs.querySelectorAll('linearGradient')).map(function (g) { return g.outerHTML; }).join('');
      var src = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 100 104" width="200" height="208"><defs>' + grads + '</defs>' + sym.innerHTML + '</svg>';
      var img = new Image(); img.onload = function () { var c = document.createElement('canvas'); c.width = 200; c.height = 208; c.getContext('2d').drawImage(img, 0, 0); try { res(c.toDataURL('image/png')); } catch (e) { res(null); } };
      img.onerror = function () { res(null); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
      setTimeout(function () { res(null); }, 1500);
    } catch (e) { res(null); }
  });
}
function drawLayout(doc, lay, vb, S0, ox, oy) {
  var X = function (x) { return ox + (x - vb.x0) / S0; }, Y = function (y) { return oy + (y - vb.y0) / S0; };
  var style = {
    edge: [0.35, INK, null], hatch: [0.1, [120, 135, 146], null], hid: [0.18, INK, [1.4, 0.8]], ctr: [0.18, BLUE, [5, 1, 1, 1]],
    ext: [0.15, MUTED, null], dim: [0.15, MUTED, null], lead: [0.15, MUTED, null], ghost: [0.25, ORANGE, [1.2, 0.8]]
  };
  var setS = function (c, chg) { var s = style[c] || style.dim; doc.setLineWidth(s[0]); doc.setDrawColor.apply(doc, chg ? ORANGE : s[1]); doc.setLineDashPattern(s[2] || [], 0); };
  var poly = function (pts, mode, closed) {
    var d = []; for (var i = 1; i < pts.length; i++) d.push([X(pts[i][0]) - X(pts[i - 1][0]), Y(pts[i][1]) - Y(pts[i - 1][1])]);
    doc.lines(d, X(pts[0][0]), Y(pts[0][1]), [1, 1], mode, closed);
  };
  lay.items.forEach(function (it) {
    if (it.t === 'fill') { doc.setFillColor.apply(doc, it.c === 'part' ? [232, 239, 245] : [255, 255, 255]); poly(it.pts, 'F', true); }
    else if (it.t === 'pl') { setS(it.c); poly(it.pts, 'S', !!it.closed); }
    else if (it.t === 'line') { setS(it.c, it.chg); doc.line(X(it.x1), Y(it.y1), X(it.x2), Y(it.y2)); }
    else if (it.t === 'dot') { doc.setFillColor.apply(doc, MUTED); doc.circle(X(it.x), Y(it.y), Math.max(0.25, it.r / S0), 'F'); }
    else if (it.t === 'arrow') {
      var l = it.len, w = l * 0.33, bx = it.x - it.dx * l, by = it.y - it.dy * l;
      doc.setFillColor.apply(doc, it.chg ? ORANGE : MUTED);
      doc.triangle(X(it.x), Y(it.y), X(bx - it.dy * w), Y(by + it.dx * w), X(bx + it.dy * w), Y(by - it.dx * w), 'F');
    }
  });
  doc.setLineDashPattern([], 0);
  lay.items.forEach(function (it) {
    if (it.t !== 'text') return;
    var mm = it.size / S0, pt = mm / 0.3528;
    doc.setFont('helvetica', it.chg ? 'bold' : 'normal'); doc.setFontSize(pt); doc.setTextColor.apply(doc, it.chg ? ORANGE : INK);
    var w = doc.getTextWidth(it.s), x = X(it.x), y = Y(it.y), sh = mm * 0.36, hh = mm * 0.5, x0 = it.a === 'start' ? x : it.a === 'end' ? x - w : x - w / 2;
    doc.setFillColor(255, 255, 255);   // white halo: lines under a number are broken, as on a hand drawing
    if (it.rot) { doc.rect(x - hh, y - w / 2 - 0.4, 2 * hh, w + 0.8, 'F'); doc.text(it.s, x + sh, y + w / 2, { angle: 90 }); }
    else { doc.rect(x0 - 0.4, y - hh, w + 0.8, 2 * hh, 'F'); doc.text(it.s, x0, y + sh); }
  });
}
function exportPdf() {
  if (!window.jspdf || !window.jspdf.jsPDF) { TL.toast(t('pdfMissing')); return Promise.resolve(false); }
  TL.toast(t('pdfBusy'));
  return markPng().then(function (mark) {
    var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    var PW = 297, PH = 210, M = 7, ds = S.ds, n = ds.length, ref = ds[0], date = new Date().toISOString().slice(0, 10);
    var titles = ds.map(function (d, i) { return title(d, i); });
    doc.setProperties({ title: 'RO adaptor - ' + titles.join(' vs '), creator: 'TrueLoop · RO Adaptor Reverse Engineering', subject: 'Shop drawing' });
    doc.setDrawColor.apply(doc, INK); doc.setLineWidth(0.5); doc.rect(M, M, PW - 2 * M, PH - 2 * M);
    // header
    pdfText(doc, 'RO adaptor - ' + titles.join(' vs '), 12, 15, { size: 13, bold: true, maxW: 220 });
    pdfText(doc, 'TrueLoop · Reverse engineering · ' + date + ' · all dimensions in mm', 12, 20.5, { size: 8, color: MUTED });
    if (mark) doc.addImage(mark, 'PNG', PW - M - 14, M + 2.5, 10, 10.4);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor.apply(doc, INK); doc.text('TrueLoop', PW - M - 16, 15, { align: 'right' });
    doc.setLineWidth(0.25); doc.setDrawColor.apply(doc, [180, 192, 200]); doc.line(M, 24, PW - M, 24);
    // right column: table, notes, title block
    var TX = 190, TW = PW - M - 3 - TX, DX0 = 11, DX1 = TX - 5, DY0 = 27, DY1 = PH - M - 4;
    // choose the scale
    var mk = function (s) { return ds.map(function (d, i) { return E.ok(d) ? E.layout(d, { u: 0.75 * s, ref: i ? ref : null }) : null; }); };
    var need = function (s) {
      var ls = mk(s), g = ls.filter(Boolean), vb = g.length ? E.shareY(g) : [], h = vb.length ? (vb[0].y1 - vb[0].y0) / s : 60, w = 0;
      ls.forEach(function (l) { w += l ? (l.bounds.x1 - l.bounds.x0) / s : 45; }); w += 4 * (n - 1);
      return { w: w, h: h + 7 };
    };
    var S0 = E.pickScale(need, DX1 - DX0, DY1 - DY0), lays = mk(S0), good = lays.filter(Boolean), vbs = good.length ? E.shareY(good) : [];
    var sz = need(S0), x = DX0 + Math.max(0, (DX1 - DX0 - sz.w) / 2), y = DY0 + 7 + Math.max(0, (DY1 - DY0 - sz.h) / 2), gi = 0, anyBad = false;
    lays.forEach(function (l, i) {
      var w = l ? (l.bounds.x1 - l.bounds.x0) / S0 : 45;
      pdfText(doc, (i + 1) + '. ' + titles[i], x + w / 2, y - 3.5, { size: 10, bold: true, color: i ? ORANGE : INK, align: 'center', maxW: Math.max(w, 30) });
      if (l) drawLayout(doc, l, vbs[gi++], S0, x, y);
      else {
        anyBad = true;
        var ms = E.validate(ds[i]).filter(function (m) { return m.lv === 'bad'; }).map(function (m) { return m.code + ' (' + E.EN[m.k] + ')'; });
        doc.setDrawColor.apply(doc, [180, 35, 24]); doc.setLineWidth(0.3); doc.rect(x, y, w, 30);
        pdfText(doc, 'NOT DRAWN - check:', x + 2, y + 5, { size: 7, bold: true, color: [180, 35, 24] });
        doc.setFontSize(6.5); doc.text(doc.splitTextToSize(ms.join(', '), w - 4), x + 2, y + 9);
      }
      x += w + 4;
    });
    // dimension table
    var rows = E.tableRows(ds), lw = 40, dw = Math.min(16, (TW - lw - 14) / n), cw = TW - lw - dw * n, rh = 4.6, ty = DY0;
    doc.setFillColor.apply(doc, INK); doc.rect(TX, ty, TW, 8, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8); doc.setTextColor(255, 255, 255);
    doc.text('Dimension (mm)', TX + 1.5, ty + 5);
    ds.forEach(function (d, i) {
      if (nonLatin(titles[i])) { pdfText(doc, (i + 1) + '. ' + titles[i], TX + lw + dw * i + dw / 2, ty + 4.2, { size: 6.8, bold: true, color: [255, 255, 255], align: 'center', maxW: dw - 1 }); doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8); doc.setTextColor(255, 255, 255); }
      else doc.text(doc.splitTextToSize((i + 1) + '. ' + titles[i], dw - 1).slice(0, 2), TX + lw + dw * i + dw / 2, ty + 3.4, { align: 'center' });
    });
    doc.text('Change', TX + lw + dw * n + cw / 2, ty + 5, { align: 'center' });
    ty += 8;
    var grpOf = {}; E.FIELDS.forEach(function (f) { grpOf[f.k] = f.g; });
    var GN = { spigot: 'SPIGOT (NARROW END)', collar: 'COLLAR', body: 'LOWER BODY (WIDE END)', grooves: 'O-RING GROOVES' }, lastG = '';
    rows.forEach(function (r, ri) {
      var g = grpOf[r.k];
      if (g && g !== lastG) {
        lastG = g; doc.setFillColor(238, 243, 246); doc.rect(TX, ty, TW, rh, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(6.2); doc.setTextColor.apply(doc, BLUE); doc.text(GN[g], TX + 1.5, ty + 3.2); ty += rh;
      }
      var tot = r.k === 'L';
      if (tot) { doc.setDrawColor.apply(doc, INK); doc.setLineWidth(0.3); doc.line(TX, ty, TX + TW, ty); }
      doc.setFont('helvetica', tot ? 'bold' : 'normal'); doc.setFontSize(6.8); doc.setTextColor.apply(doc, INK);
      doc.text(r.label, TX + 1.5, ty + 3.2, { maxWidth: lw - 2 });
      r.vals.forEach(function (v, i) {
        var chg = i > 0 && E.changed(ref, ds[i], r.k);
        doc.setFont('helvetica', chg || tot ? 'bold' : 'normal'); doc.setTextColor.apply(doc, chg ? ORANGE : INK);
        doc.text(v == null ? '-' : E.fmt(v), TX + lw + dw * i + dw / 2, ty + 3.2, { align: 'center' });
      });
      var dd = r.deltas.slice(1).map(function (x) { return x == null ? '-' : Math.abs(x) < 1e-9 ? '0' : E.fmtD(x); }), any = r.deltas.some(function (x) { return x != null && Math.abs(x) > 1e-9; });
      doc.setFont('helvetica', any ? 'bold' : 'normal'); doc.setTextColor.apply(doc, any ? ORANGE : MUTED);
      doc.text(dd.join(' / '), TX + lw + dw * n + cw / 2, ty + 3.2, { align: 'center', maxWidth: cw - 1 });
      ty += rh;
      doc.setDrawColor(215, 224, 230); doc.setLineWidth(0.1); doc.line(TX, ty, TX + TW, ty);
    });
    doc.setDrawColor.apply(doc, [180, 192, 200]); doc.setLineWidth(0.25); doc.rect(TX, DY0, TW, ty - DY0);
    // notes
    var notes = ['Half section: left half = outside view, right half = section through the bore.',
      'Do not scale from the print; work to the dimensions.',
      'Orange = differs from drawing 1 (' + (nonLatin(titles[0]) ? '1' : titles[0]) + ').',
      'Break sharp edges 0.3 x 45°. Groove sizes to suit the O-ring used.'];
    var ny = ty + 5; doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor.apply(doc, INK); doc.text('Notes', TX, ny); ny += 3.6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor.apply(doc, MUTED);
    notes.forEach(function (s, i) { var ls = doc.splitTextToSize((i + 1) + '. ' + s, TW); doc.text(ls, TX, ny); ny += ls.length * 2.9; });
    // title block
    var bh = 39.5, by = PH - M - bh, bx = TX - 2, bw = PW - M - bx;
    doc.setDrawColor.apply(doc, INK); doc.setLineWidth(0.4); doc.rect(bx, by, bw, bh);
    doc.setLineWidth(0.15);
    var rowY = [by + 9, by + 16, by + 23, by + 30]; rowY.forEach(function (yy) { doc.line(bx, yy, bx + bw, yy); });
    doc.line(bx + bw * 0.5, by + 16, bx + bw * 0.5, by + 30);
    doc.line(bx + bw * 0.75, by + 23, bx + bw * 0.75, by + 30);
    if (mark) doc.addImage(mark, 'PNG', bx + 2, by + 1.3, 6.2, 6.4);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor.apply(doc, INK); doc.text('True', bx + 10, by + 6.3);
    var tw = doc.getTextWidth('True'); doc.setFont('helvetica', 'bold'); doc.text('Loop', bx + 10 + tw, by + 6.3);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor.apply(doc, MUTED);
    doc.text(['Water / wastewater commissioning · Riyadh', 'WhatsApp +966 56 086 1304'], bx + bw - 2, by + 4, { align: 'right' });
    var cell = function (lab, v, cx, cy, w, o) { doc.setFont('helvetica', 'normal'); doc.setFontSize(5.2); doc.setTextColor.apply(doc, MUTED); doc.text(lab, cx + 1.5, cy + 2.4); pdfText(doc, v, cx + 1.5, cy + 5.6, Object.assign({ size: 7.5, maxW: w - 3 }, o || {})); };
    cell('PART', 'RO pressure-vessel adaptor (permeate)', bx, by + 9, bw, { bold: true });
    cell('DRAWINGS', titles.map(function (s, i) { return (i + 1) + '. ' + s; }).join('   '), bx, by + 16, bw * 0.5, { size: 6.5 });
    cell('DATE', date, bx + bw * 0.5, by + 16, bw * 0.5);
    cell('UNITS', 'mm', bx, by + 23, bw * 0.5, { size: 7 });
    cell('SCALE (A4)', '1:' + S0, bx + bw * 0.5, by + 23, bw * 0.25, { size: 7, bold: true });
    cell('SHEET', '1 / 1', bx + bw * 0.75, by + 23, bw * 0.25, { size: 7 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(5.6); doc.setTextColor.apply(doc, MUTED);
    // wrapped to the block width (the long line ran past the page edge)
    doc.text(doc.splitTextToSize('General tolerances ISO 2768-m unless agreed · Material: as the existing part. Seal Ø and O-ring grooves: fit to be agreed (e.g. spigot f7, groove +0.1/0, Ra 0.8) · Part works under vessel pressure: confirm material and wall.', bw - 3), bx + 1.5, by + 32.4, { lineHeightFactor: 1.15 });
    var name = 'TrueLoop_adaptor_' + date + '.pdf';
    doc.save(name);
    window.__lastPdf = { name: name, scale: S0, pages: doc.getNumberOfPages() };
    TL.toast(anyBad ? t('pdfBad') : t('pdfOk'));
    return true;
  }).catch(function (e) { TL.toast('PDF: ' + e.message); window.__pdfError = e.message; return false; });
}

/* ---------- events ---------- */
var tbl = $('tbl'), dwg = $('dwg');
tbl.addEventListener('input', function (e) {
  var el = e.target; if (!el.classList.contains('di')) return;
  var i = +el.dataset.i, k = el.dataset.k, v = E.parse(el.value);
  E.set(S.ds[i], k, v);
  refresh(false);
});
tbl.addEventListener('change', function (e) { var el = e.target; if (el.classList.contains('di')) { var d = S.ds[+el.dataset.i], v = val(d, el.dataset.k); if (v !== '' || E.parse(el.value) == null) el.value = v; } });
tbl.addEventListener('mouseover', function (e) { var r = e.target.closest('tr[data-k]'); if (r) highlight(r.dataset.k); });
tbl.addEventListener('mouseleave', function () { if (!tbl.contains(document.activeElement)) highlight(''); });
tbl.addEventListener('focusin', function (e) { var el = e.target; if (el.dataset && el.dataset.k) highlight(el.dataset.k); });
tbl.addEventListener('focusout', function () { setTimeout(function () { if (!tbl.contains(document.activeElement)) highlight(''); }, 0); });
dwg.addEventListener('input', function (e) {
  var el = e.target; if (!el.classList.contains('tin')) return;
  S.ds[+el.dataset.ti].title = el.value; refreshTable(); renderSummary(); render3D(); waHref(); save();
});
dwg.addEventListener('mouseover', function (e) { var g = e.target.closest('[data-k]'); if (g) highlight(g.dataset.k); });
dwg.addEventListener('mouseleave', function () { highlight(''); });
dwg.addEventListener('click', function (e) {
  var g = e.target.closest('[data-k]'), sv = e.target.closest('svg[data-i]'); if (!g || !sv) return;
  var k = g.dataset.k === 'L' ? 'bL' : g.dataset.k, inp = tbl.querySelector('input.di[data-i="' + sv.dataset.i + '"][data-k="' + k + '"]');
  if (!inp) return;
  if (fsOn) toggleFs(fsOn);
  inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); inp.focus({ preventScroll: true }); inp.select();
  inp.classList.remove('flash'); void inp.offsetWidth; inp.classList.add('flash');
});
$('ovSel').addEventListener('change', function () { S.ov = +this.value; renderDrawings(); save(); });
function toggleFs(id) {
  var c = $(id), on = !c.classList.contains('fs');
  document.querySelectorAll('.card.fs').forEach(function (x) { x.classList.remove('fs'); });
  if (on) c.classList.add('fs'); fsOn = on ? id : '';
  document.body.style.overflow = on ? 'hidden' : '';
  renderDrawings(); if (window.RE3D && window.RE3D.resize) setTimeout(window.RE3D.resize, 30);
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fsOn) toggleFs(fsOn); });
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act],[data-rm],[data-view]'); if (!b) return;
  if (b.dataset.view) { S.view = b.dataset.view; buildFigs(); renderDrawings(); save(); return; }
  if (b.dataset.rm) { var ri = +b.dataset.rm; if (S.ds.length > 2) { S.ds.splice(ri, 1); S.ov = Math.min(S.ov, S.ds.length - 1); renderAll(); } return; }
  var a = b.dataset.act;
  if (a === 'add' || a === 'dup') {
    if (S.ds.length >= MAXD) { TL.toast(t('maxD', { n: MAXD })); return; }
    var src = a === 'add' ? S.ds[0] : S.ds[S.ds.length - 1], nd = E.copy(src); delete nd._wallBad;
    nd.title = a === 'add' ? t('drawN', { n: S.ds.length + 1 }) : t('copyT', { t: title(src, S.ds.length - 1) });
    if (nonLatin(nd.title) && a === 'add') nd.title = 'Drawing ' + (S.ds.length + 1);
    S.ds.push(nd); renderAll();
  } else if (a === 'reset') {
    if (Date.now() - resetArm > 3000) { resetArm = Date.now(); TL.toast(t('resetQ')); return; }
    resetArm = 0; var z = S.zoom; S = fresh(); S.zoom = z; if (window.RE3D && window.RE3D.refit) window.RE3D.refit(); renderAll();
  } else if (a === 'zin') { S.zoom = Math.min(4, S.zoom * 1.25); renderDrawings(); save(); }
  else if (a === 'zout') { S.zoom = Math.max(0.5, S.zoom / 1.25); renderDrawings(); save(); }
  else if (a === 'zfit') { S.zoom = 1; renderDrawings(); save(); }
  else if (a === 'fs2') toggleFs('d2Card');
  else if (a === 'fs3') toggleFs('d3Card');
  else if (a === 'fit3') { if (window.RE3D && window.RE3D.refit) { window.RE3D.refit(); render3D(true); } }
  else if (a === 'pdf') exportPdf();
});
var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(renderDrawings, 120); });
window.addEventListener('re3d-ready', function () { render3D(true); });
window.REApp = { exportPdf: exportPdf, state: function () { return S; } };

S = load();
TL.init({ root: '../../', dict: D, title: 'title', ver: VER, id: 're-adaptor', onLang: function () { renderAll(); } });
$('verTxt').textContent = 'v' + VER;
$('printBtn').onclick = function () { exportPdf(); };
var tips = function () { document.querySelectorAll('[data-tt]').forEach(function (b) { b.title = t(b.dataset.tt); b.setAttribute('aria-label', t(b.dataset.tt)); }); };
var onl = TL._onLang; TL._onLang = function () { tips(); onl(); };
TL.applyLang();
if (window.RE3D) render3D(true);
})();
