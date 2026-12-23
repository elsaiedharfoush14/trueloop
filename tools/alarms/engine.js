/* TrueLoop - HMI alarm generator engine (browser + Node). Same rules and output as claude-kit
   skills/alarm-standard/gen_alarms.py (+ equipment_types.json): equipment list -> general alarms (EQP / ACT / SIG / COMM /
   HI / LO / DEV) per equipment type, LOGIC alarms added by hand, one bit each in trigger words, PLC SCL block
   (on-delay, deadband hold, SIG suppression), TIA HMI import sheets (Comfort / RT Advanced, Unified) and a report.
   Tests: node tools/alarms/test/engine.test.js (= Python output on the sample, byte for byte). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.AlarmEngine = factory();
})(this, function () {
  'use strict';
  // ---- templates: copy of claude-kit skills/alarm-standard/equipment_types.json (keep both the same) ----
  var CFG = {
    vars: { START: 5, STROKE: 30, DHH: 3, DH: 5, DDEV: 120 },
    classes: { 1: 'P1_Critical', 2: 'P2_Abnormal', 3: 'P3_Minor', 4: 'P4_Warning' },
    unified_priority: { 1: 16, 2: 12, 3: 8, 4: 4 },
    types: {
      MOTOR: { alarms: [
        { cond: 'ESTOP', when: 'ESTOP', type: 'EQP', prio: 1, delay: 0, plc: '{Ref}.EStop', en: '{Tag} {Desc} emergency stop', ar: 'زر طوارئ مضغوط - {DescAR} ({Tag})', cause: 'Local emergency stop pushbutton pressed', action: 'Find why it was pressed; release and reset only when safe' },
        { cond: 'TRIP', type: 'EQP', prio: 2, delay: 1, plc: '{Ref}.Trip', en: '{Tag} {Desc} tripped', ar: 'فصل حماية - {DescAR} ({Tag})', cause: 'Overload relay / MCCB trip / motor or cable fault', action: 'Check MCC overload and MCCB; megger the motor before reset; start the standby' },
        { cond: 'FTS', type: 'ACT', prio: 2, delay: 'START+5', plc: '{Ref}.Cmd AND NOT {Ref}.RunFb', en: '{Tag} {Desc} failed to start', ar: 'لم يبدأ التشغيل - {DescAR} ({Tag})', cause: 'No run feedback after start command: MCC in LOCAL, contactor / VFD not ready, feedback wiring', action: 'Check LOCAL / REMOTE selector, MCC ready lamp and the run feedback contact' },
        { cond: 'FTSP', type: 'ACT', prio: 2, delay: 'START+5', plc: 'NOT {Ref}.Cmd AND {Ref}.RunFb', en: '{Tag} {Desc} failed to stop', ar: 'لم يتوقف - {DescAR} ({Tag})', cause: 'Run feedback still on after stop: contactor welded, MCC in HAND / LOCAL, feedback stuck', action: 'Check MCC HAND / LOCAL mode and the contactor; stop locally if unsafe' },
        { cond: 'VIB', when: 'VIB', type: 'EQP', prio: 2, delay: 2, plc: '{Ref}.Vib', en: '{Tag} {Desc} high vibration', ar: 'اهتزاز عالي - {DescAR} ({Tag})', cause: 'Bearing wear, misalignment, cavitation, loose base', action: 'Stop and inspect bearings and coupling; check suction conditions' },
        { cond: 'SEAL', when: 'SEAL', type: 'EQP', prio: 2, delay: 5, plc: '{Ref}.Seal', en: '{Tag} {Desc} seal leakage', ar: 'تسريب مانع التسرب - {DescAR} ({Tag})', cause: 'Mechanical seal worn / moisture in the oil chamber', action: 'Run the standby; plan a seal inspection' },
        { cond: 'TEMP', when: 'TEMP', type: 'EQP', prio: 2, delay: 1, plc: '{Ref}.WindTemp', en: '{Tag} {Desc} winding temperature high', ar: 'حرارة الملفات عالية - {DescAR} ({Tag})', cause: 'Overload, poor cooling, running dry, too many starts per hour', action: 'Let the motor cool; check current and starts per hour' }] },
      PUMP: { base: 'MOTOR', alarms: [] },
      MOTOR_VFD: { base: 'MOTOR', alarms: [
        { cond: 'VFD', type: 'EQP', prio: 2, delay: 1, plc: '{Ref}.VfdFault', en: '{Tag} {Desc} VFD fault', ar: 'عطل الانفرتر - {DescAR} ({Tag})', cause: 'VFD fault code: overcurrent, overvoltage, earth fault, overtemperature', action: 'Read the fault code on the VFD keypad; fix the cause, then reset' },
        { cond: 'VFDCOMM', when: 'VFDCOMM', type: 'COMM', prio: 2, delay: 5, plc: '{Ref}.CommFault', en: '{Tag} {Desc} VFD communication lost', ar: 'انقطاع اتصال الانفرتر - {DescAR} ({Tag})', cause: 'Network cable / switch, VFD control power off, wrong address', action: 'Check VFD power and the network cable and LEDs' }] },
      PUMP_VFD: { base: 'MOTOR_VFD', alarms: [] },
      BLOWER_VFD: { base: 'MOTOR_VFD', alarms: [] },
      VALVE: { alarms: [
        { cond: 'NOPEN', type: 'ACT', prio: 2, delay: 'STROKE+5', plc: '{Ref}.CmdOpen AND NOT {Ref}.ZSO', en: '{Tag} {Desc} not open', ar: 'لم يفتح - {DescAR} ({Tag})', cause: 'No open limit switch within stroke time: actuator power, LOCAL mode, valve stuck', action: 'Check actuator power, LOCAL / REMOTE switch and the open limit switch' },
        { cond: 'NCLOSE', type: 'ACT', prio: 2, delay: 'STROKE+5', plc: 'NOT {Ref}.CmdOpen AND NOT {Ref}.ZSC', en: '{Tag} {Desc} not closed', ar: 'لم يقفل - {DescAR} ({Tag})', cause: 'No closed limit switch within stroke time: actuator power, LOCAL mode, debris in the seat', action: 'Check actuator power, LOCAL / REMOTE switch and the closed limit switch' },
        { cond: 'FAULT', when: 'FAULT', type: 'EQP', prio: 2, delay: 1, plc: '{Ref}.Fault', en: '{Tag} {Desc} actuator fault', ar: 'عطل المشغل - {DescAR} ({Tag})', cause: 'Actuator torque / thermal fault', action: 'Check the actuator display; free the valve, then reset' }] },
      AI: { alarms: [
        { cond: 'SIG', type: 'SIG', prio: 3, delay: 2, plc: '{Ref}.Raw < -691 OR {Ref}.Raw > 29376', en: '{Tag} {Desc} signal fault', ar: 'عطل الإشارة - {DescAR} ({Tag})', cause: 'Signal < 3.6 mA or > 21 mA: cable open / short, transmitter power, wrong range', action: 'Check the transmitter display, loop current, cable and fuse' },
        { cond: 'HH', when: 'HH', type: 'HI', prio: 2, delay: 'DHH', suppress: 'SIG', plc: '{Ref}.PV >= {HH}', hold: '{Ref}.PV > {HH} - {DB}', en: '{Tag} {Desc} high-high', ar: 'عالي جدا HH - {DescAR} ({Tag})', cause: 'Value above the HH limit ({HH} {Unit})', action: 'Confirm with the local reading; act on the process now' },
        { cond: 'H', when: 'H', type: 'HI', prio: 3, delay: 'DH', suppress: 'SIG', plc: '{Ref}.PV >= {H}', hold: '{Ref}.PV > {H} - {DB}', en: '{Tag} {Desc} high', ar: 'عالي H - {DescAR} ({Tag})', cause: 'Value above the H limit ({H} {Unit})', action: 'Watch the trend; check the process before it reaches HH' },
        { cond: 'L', when: 'L', type: 'LO', prio: 3, delay: 'DH', suppress: 'SIG', plc: '{Ref}.PV <= {L}', hold: '{Ref}.PV < {L} + {DB}', en: '{Tag} {Desc} low', ar: 'منخفض L - {DescAR} ({Tag})', cause: 'Value below the L limit ({L} {Unit})', action: 'Watch the trend; check the process before it reaches LL' },
        { cond: 'LL', when: 'LL', type: 'LO', prio: 2, delay: 'DHH', suppress: 'SIG', plc: '{Ref}.PV <= {LL}', hold: '{Ref}.PV < {LL} + {DB}', en: '{Tag} {Desc} low-low', ar: 'منخفض جدا LL - {DescAR} ({Tag})', cause: 'Value below the LL limit ({LL} {Unit})', action: 'Confirm with the local reading; protect the equipment now' },
        { cond: 'DEV', when: 'DEV', type: 'DEV', prio: 3, delay: 'DDEV', suppress: 'SIG', plc: 'ABS({Ref}.PV - {Ref}.SP) > {DEV}', hold: 'ABS({Ref}.PV - {Ref}.SP) > {DEV} - {DB}', en: '{Tag} {Desc} deviation from setpoint', ar: 'انحراف عن القيمة المطلوبة - {DescAR} ({Tag})', cause: 'PV away from SP by more than {DEV} {Unit}: loop not able to follow (equipment, tuning, load)', action: 'Check the control equipment of this loop (blower / dosing pump / valve) and its mode' }] },
      RTD: { base: 'AI', alarms: [
        { cond: 'SIG', type: 'SIG', prio: 3, delay: 2, plc: '{Ref}.Raw >= 32767', en: '{Tag} {Desc} sensor fault', ar: 'عطل الحساس - {DescAR} ({Tag})', cause: 'RTD wire break / short (raw 32767 overflow)', action: 'Check the Pt100 wiring and the terminal head; measure the resistance' }] },
      SWITCH_HI: { alarms: [
        { cond: 'SW', type: 'HI', prio: 2, delay: 2, plc: '{Ref}.State', en: '{Tag} {Desc}', ar: 'إنذار عالي - {DescAR} ({Tag})', cause: 'Process switch active (level / pressure / flow above its set point)', action: 'Confirm on site; check the process and the switch' }] },
      SWITCH_LO: { alarms: [
        { cond: 'SW', type: 'LO', prio: 2, delay: 2, plc: '{Ref}.State', en: '{Tag} {Desc}', ar: 'إنذار منخفض - {DescAR} ({Tag})', cause: 'Process switch active (level / pressure / flow below its set point)', action: 'Confirm on site; protect the equipment (dry run / low suction)' }] },
      DI_FAULT: { alarms: [
        { cond: 'FLT', type: 'EQP', prio: 2, delay: 1, plc: '{Ref}.State', en: '{Tag} {Desc}', ar: 'عطل - {DescAR} ({Tag})', cause: 'Fault contact of the equipment / panel', action: 'Check the equipment or panel named in the text and its local indication' }] },
      DEVICE: { alarms: [
        { cond: 'COMM', type: 'COMM', prio: 2, delay: 5, plc: '{Ref}.CommFault', en: '{Tag} {Desc} communication lost', ar: 'انقطاع الاتصال - {DescAR} ({Tag})', cause: 'Network cable / switch, device power off, wrong address', action: 'Check device power, network cable and LEDs' }] }
    }
  };
  var MASTER = ['ID', 'Area', 'Tag', 'Type', 'Priority', 'Cond', 'Limit_Lo', 'Limit_Hi', 'Delay_s', 'Deadband', 'Text_EN',
    'Text_AR', 'Cause', 'Action', 'Ack', 'Remote', 'Suppress_By'];
  var EXTRA = ['PLC_Cond', 'Word', 'Bit', 'HMI_Tag'];
  var EQ_COLS = ['Tag', 'Area', 'Equip', 'Desc_EN', 'Desc_AR', 'Ref', 'Unit', 'Span_Lo', 'Span_Hi', 'HH', 'H', 'L', 'LL', 'DB', 'Options', 'Signals'];
  var LIMITS = ['HH', 'H', 'L', 'LL'];

  function GenError(msg) { var e = new Error(msg); e.gen = true; return e; }
  function s(v) { return v == null ? '' : String(v).trim(); }
  function g6(v) { return String(Number(Number(v).toPrecision(6))); }                 // Python "%g"
  function num(v) { var x = parseFloat(v); if (!isFinite(x)) throw GenError('not a number: ' + v); return Number.isInteger(x) ? x.toFixed(1) : String(x); }
  function fill(t, ctx) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return k in ctx ? String(ctx[k]) : m; }).trim(); }

  // rows (array of arrays, first row = header) -> objects; header names as in the master files, case / space tolerant
  function toObjects(rows, cols) {
    if (!rows.length) return [];
    var norm = function (h) { return s(h).toLowerCase().replace(/[\s.\-]+/g, '_'); };
    var keys = rows[0].map(function (h) {   // known column -> its canonical name, any other column keeps its header
      var c = cols.filter(function (c) { return c.toLowerCase() === norm(h); })[0];
      return c || s(h);
    });
    return rows.slice(1).map(function (r) { var o = {}; keys.forEach(function (k, i) { if (k && !(k in o)) o[k] = s(r[i]); }); return o; })
      .filter(function (o) { return Object.keys(o).some(function (k) { return o[k]; }); });
  }
  function parseOptions(text) {
    var flags = [], kv = {};
    s(text).split(/[;\s]+/).forEach(function (tok) {
      if (!tok) return;
      if (tok.indexOf('=') > -1) { var i = tok.indexOf('='); kv[tok.slice(0, i).trim().toUpperCase()] = tok.slice(i + 1).trim(); }
      else if (flags.indexOf(tok.toUpperCase()) < 0) flags.push(tok.toUpperCase());
    });
    return { flags: flags, kv: kv };
  }
  function typeAlarms(types, name, seen) {
    seen = seen || [];
    if (!types[name]) throw GenError('unknown Equip type ' + JSON.stringify(name) + ' (known: ' + Object.keys(types).sort().join(', ') + ')');
    if (seen.indexOf(name) > -1) throw GenError('type ' + name + ' inherits itself');
    var t = types[name], out = t.base ? typeAlarms(types, t.base, seen.concat(name)) : [];
    (t.alarms || []).forEach(function (a) {   // same cond as the base -> replaces it (RTD SIG)
      var i = out.findIndex(function (b) { return b.cond === a.cond; });
      if (i < 0) out.push(a); else { out = out.slice(); out[i] = a; }
    });
    return out;
  }
  function delayOf(d, vars) {
    if (typeof d === 'number') return d;
    return String(d).split('+').reduce(function (a, p) { p = p.trim(); return a + (p in vars ? Number(vars[p]) : parseFloat(p)); }, 0);
  }
  function types(cfg) { return Object.keys(cfg.types); }

  var MEMBER = /\{Ref\}\.(\w+)/g;
  function members(expr) { var m, o = []; MEMBER.lastIndex = 0; while ((m = MEMBER.exec(expr || ''))) o.push(m[1]); return o; }
  function bind(expr, sig) {   // {Ref}.Member -> "IO_TAG" from the Signals column; null when a member is not in it
    if (!Object.keys(sig).length) return expr;
    if (members(expr).some(function (m) { return !(m in sig); })) return null;
    return String(expr || '').replace(MEMBER, function (x, m) { return '"' + sig[m] + '"'; });
  }
  function expand(eqRows, cfg, skipped) {
    var out = [], warns = [];
    skipped = skipped || [];
    eqRows.forEach(function (e, n) {
      var tag = s(e.Tag), area = s(e.Area).toUpperCase(), equip = s(e.Equip).toUpperCase();
      if (!(tag && area && equip)) throw GenError('equipment line ' + (n + 2) + ': Tag, Area and Equip are required');
      var sym = tag.replace(/[^A-Za-z0-9_]/g, ''), o = parseOptions(e.Options), flags = o.flags, kv = o.kv, sig = {};
      s(e.Signals).split(/[;\s]+/).forEach(function (p) { var i = p.indexOf('='); if (i > -1) sig[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
      var vars = Object.assign({}, cfg.vars || {});
      Object.keys(kv).forEach(function (k) { if (k in vars) vars[k] = parseFloat(kv[k]); });
      var lim = {}; LIMITS.forEach(function (k) { lim[k] = s(e[k]); });
      if (kv.DEV) lim.DEV = kv.DEV;
      var db = s(e.DB);
      if (!db && s(e.Span_Lo) !== '' && s(e.Span_Hi) !== '') db = g6(Math.round((parseFloat(e.Span_Hi) - parseFloat(e.Span_Lo)) * 0.01 * 1e6) / 1e6);
      var ctx = { Tag: tag, Sym: sym, Desc: s(e.Desc_EN), DescAR: s(e.Desc_AR) || s(e.Desc_EN), Unit: s(e.Unit), DB: num(db || 0) };
      ctx.Ref = fill(s(e.Ref) || cfg.ref || '"{Sym}"', ctx);
      Object.keys(lim).forEach(function (k) { if (lim[k] !== '') ctx[k] = num(lim[k]); });
      var alarms = typeAlarms(cfg.types, equip);
      var known = {}; alarms.forEach(function (a) { known[a.cond] = 1; if (a.when) known[a.when] = 1; }); Object.keys(vars).forEach(function (k) { known[k] = 1; });
      flags.forEach(function (f) { if (!known[f]) warns.push(tag + ': option ' + f + ' is not used by type ' + equip + ' (typo?)'); });
      var made = {};
      alarms.forEach(function (a) {
        var w = a.when;
        if (w && flags.indexOf(w) < 0 && !((w in lim) && lim[w] !== '')) return;
        var cond = a.cond, plc = bind(a.plc, sig), hold = bind(a.hold || '', sig);
        if (plc === null || hold === null) {
          var need = members(a.plc + ' ' + (a.hold || '')).filter(function (m, i, l) { return !(m in sig) && l.indexOf(m) === i; });
          skipped.push(area + '-' + sym + '-' + cond + ' needs ' + need.join(', ') + ' (not in Signals)');
          return;
        }
        var prio = parseInt(a.prio, 10);
        if (String(kv[cond] || '').toUpperCase().indexOf('P') === 0) prio = parseInt(kv[cond].slice(1), 10);
        var id = area + '-' + sym + '-' + cond, lo = '1', hi = '1';
        if (cond === 'HH' || cond === 'H' || cond === 'DEV') { lo = lim[cond] || ''; hi = ''; }
        else if (cond === 'L' || cond === 'LL') { lo = ''; hi = lim[cond]; }
        out.push({ ID: id, Area: area, Tag: tag, Type: a.type, Priority: String(prio), Cond: cond, Limit_Lo: lo, Limit_Hi: hi,
          Delay_s: g6(delayOf(a.delay || 0, vars)), Deadband: a.hold ? db : '', Text_EN: fill(a.en, ctx), Text_AR: fill(a.ar, ctx),
          Cause: fill(a.cause, ctx), Action: fill(a.action, ctx), Ack: prio <= 3 ? 'yes' : 'no', Remote: '',
          Suppress_By: made[a.suppress || ''] || '', PLC_Cond: fill(plc, ctx), _hold: fill(hold, ctx) });
        made[cond] = id;
      });
    });
    return { rows: out, warns: warns };
  }
  function logicRows(list) {
    return list.map(function (r, n) {
      if (!(s(r.ID) && s(r.PLC_Cond))) throw GenError('logic line ' + (n + 2) + ': ID and PLC_Cond are required');
      var o = {}; MASTER.concat(['PLC_Cond']).forEach(function (k) { o[k] = s(r[k]); });
      o.Type = o.Type || 'LOGIC'; o.Priority = o.Priority || '2';
      o.Ack = o.Ack || (parseInt(o.Priority, 10) <= 3 ? 'yes' : 'no'); o.Delay_s = o.Delay_s || '0';
      return o;
    });
  }
  function allocate(rows, keep) {
    var taken = {}, fixed = {}, key = function (w, b) { return w + '.' + b; };
    (keep || []).forEach(function (r) { if (s(r.Word) !== '' && s(r.Bit) !== '') { var w = +r.Word, b = +r.Bit; fixed[s(r.ID)] = [w, b]; taken[key(w, b)] = 1; } });
    var nxt = 0;
    rows.forEach(function (r) {
      if (fixed[r.ID]) { r.Word = fixed[r.ID][0]; r.Bit = fixed[r.ID][1]; return; }
      while (taken[key(Math.floor(nxt / 16), nxt % 16)]) nxt++;
      r.Word = Math.floor(nxt / 16); r.Bit = nxt % 16; taken[key(r.Word, r.Bit)] = 1;
    });
    var ids = {}; rows.forEach(function (r) { ids[r.ID] = 1; });
    var freed = Object.keys(fixed).filter(function (i) { return !ids[i]; }).sort();
    var nwords = Math.max.apply(null, Object.keys(taken).map(function (k) { return +k.split('.')[0]; }).concat([0])) + 1;
    rows.forEach(function (r) { r.HMI_Tag = 'ALM_W' + (r.Word < 10 ? '0' : '') + r.Word; });
    return { nwords: nwords, freed: freed };
  }
  function sorted(rows) { return rows.slice().sort(function (a, b) { return a.Word - b.Word || a.Bit - b.Bit; }); }

  // in: {equipment:[obj], logic:[obj], keep:[obj], cfg} -> {rows (allocation order), nwords, warns, freed}
  function generate(inp) {
    var cfg = inp.cfg || CFG, skipped = [], x = expand(inp.equipment || [], cfg, skipped), rows = x.rows.concat(logicRows(inp.logic || []));
    var cnt = {}; rows.forEach(function (r) { cnt[r.ID] = (cnt[r.ID] || 0) + 1; });
    var dup = Object.keys(cnt).filter(function (k) { return cnt[k] > 1; });
    if (dup.length) throw GenError('duplicate alarm IDs: ' + dup.join(', '));
    var a = allocate(rows, inp.keep);
    return { rows: rows, nwords: a.nwords, warns: x.warns, freed: a.freed, cfg: cfg, skipped: skipped, review: inp.review || [] };
  }

  function csvText(rows) {
    var cols = MASTER.concat(EXTRA), q = function (v) { v = v == null ? '' : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [cols.join(',')].concat(sorted(rows).map(function (r) { return cols.map(function (c) { return q(r[c]); }).join(','); })).join('\r\n') + '\r\n';
  }
  function tlit(sec) { var ms = Math.round(sec * 1000); return ms % 1000 === 0 ? 'T#' + (ms / 1000) + 'S' : 'T#' + ms + 'MS'; }
  function bit(r) { return '#W[' + r.Word + '].%X' + r.Bit; }
  function scl(G, fb, db) {
    fb = fb || 'FB_Alarms'; db = db || 'DB_Alarms';
    var rows = G.rows, by = {}, timed = rows.filter(function (r) { return parseFloat(r.Delay_s || 0) > 0; }), tix = {};
    rows.forEach(function (r) { by[r.ID] = r; }); timed.forEach(function (r, i) { tix[r.ID] = i; });
    var L = ['FUNCTION_BLOCK "' + fb + '"', 'TITLE = General alarms (generated by gen_alarms.py - do not edit, regenerate)',
      "{ S7_Optimized_Access := 'TRUE' }", 'VERSION : 0.1', '   VAR',
      '      W : Array[0..' + (G.nwords - 1) + '] of Word;   // HMI discrete alarm trigger words: bit b of W[i] = HMI trigger bit b'];
    if (timed.length) L.push('      T : Array[0..' + (timed.length - 1) + '] of TON_TIME;   // on-delay per alarm');
    L.push('   END_VAR', '', 'BEGIN');
    sorted(rows).forEach(function (r) {
      var expr = '(' + r.PLC_Cond + ')';
      if (r._hold) expr = '(' + expr + ' OR (' + bit(r) + ' AND (' + r._hold + ')))';
      var sp = by[r.Suppress_By || ''];
      if (sp) expr = expr + ' AND NOT ' + bit(sp);
      L.push('    // ' + r.ID + '  P' + r.Priority + ' ' + r.Type + '  ' + r.Text_EN);
      if (r.ID in tix) { var i = tix[r.ID]; L.push('    #T[' + i + '](IN := ' + expr + ', PT := ' + tlit(parseFloat(r.Delay_s)) + ');'); L.push('    ' + bit(r) + ' := #T[' + i + '].Q;'); }
      else L.push('    ' + bit(r) + ' := ' + expr + ';');
    });
    L.push('END_FUNCTION_BLOCK', '', 'DATA_BLOCK "' + db + '"', "{ S7_Optimized_Access := 'TRUE' }", 'VERSION : 0.1', 'NON_RETAIN', '"' + fb + '"', '', 'BEGIN', '', 'END_DATA_BLOCK', '');
    return L.join('\n');
  }

  // ---- TIA HMI import sheets ----
  var DEF_ALARMS = {
    comfort: function (langs) { return ['ID', 'Name'].concat(langs.map(function (l) { return 'Alarm text [' + l + '], Alarm text'; }), ['FieldInfo [Alarm text]', 'Class', 'Trigger tag', 'Trigger bit', 'Acknowledgement tag', 'Acknowledgement bit', 'PLC acknowledgement tag', 'PLC acknowledgement bit', 'Group', 'Report'], langs.map(function (l) { return 'Info text [' + l + '], Info text'; })); },
    unified: function (langs) { return ['ID', 'Name'].concat(langs.map(function (l) { return 'Event text [' + l + ']'; }), ['Alarm class', 'Priority', 'Origin', 'Area', 'Raised state tag', 'Trigger bit'], langs.map(function (l) { return 'Info text [' + l + ']'; })); }
  };
  var DEF_TAGS = {
    comfort: ['Name', 'Path', 'Connection', 'PLC tag', 'DataType', 'Length', 'Coding', 'Access Method', 'Address', 'Indirect addressing', 'Index tag', 'Start value', 'ID tag', 'Display name [en-US]', 'Comment [en-US]', 'Acquisition mode', 'Acquisition cycle', 'Linear scaling', 'Gmp relevant', 'Confirmation Type', 'Mandatory Commenting'],
    unified: ['Name', 'Path', 'Connection', 'PLC tag', 'DataType', 'Length', 'Access Method', 'Address', 'Start value', 'Comment [en-US]', 'Acquisition cycle']
  };
  var FIXED_TAG = { 'Length': '2', 'Coding': 'Binary', 'Access Method': '<symbolic access>', 'Indirect addressing': 'False', 'Acquisition mode': 'Cyclic in operation', 'Acquisition cycle': '1 s', 'Linear scaling': 'False', 'Gmp relevant': 'False', 'Confirmation Type': 'None', 'Mandatory Commenting': 'False' };
  function langOf(h) { var m = /\[([a-z]{2})-[A-Za-z]{2}\]/.exec(h); return m ? m[1].toLowerCase() : null; }
  function wrapLike(sample, text) { return /^\s*<body>/.test(String(sample == null ? '' : sample)) ? '<body><p>' + text + '</p></body>' : text; }
  function alarmCell(h, r, cfg, sample) {
    var hl = h.toLowerCase().trim(), lang = langOf(h), text = lang === 'ar' ? (r.Text_AR || r.Text_EN) : r.Text_EN;
    if (hl === 'id') return r.Word * 16 + r.Bit + 1;
    if (hl === 'name') return 'ALM_' + r.ID.replace(/-/g, '_');
    if ((hl.indexOf('alarm text') > -1 || hl.indexOf('event text') > -1) && hl.indexOf('fieldinfo') < 0) return wrapLike(sample, lang === 'ar' ? text : '[' + r.Type + '] ' + text);
    if (hl.indexOf('info text') > -1) return wrapLike(sample, 'Cause: ' + r.Cause + ' / Action: ' + r.Action);
    if (hl === 'class' || hl === 'alarm class') return cfg.classes[r.Priority];
    if (hl === 'priority') return cfg.unified_priority[r.Priority];
    if (hl === 'area') return r.Area;
    if (hl === 'origin') return r.Tag;
    if ((hl.indexOf('trigger') > -1 || hl.indexOf('raised state') > -1) && hl.indexOf('tag') > -1) return r.HMI_Tag;
    if ((hl.indexOf('trigger') > -1 || hl.indexOf('raised state') > -1) && hl.indexOf('bit') > -1) return r.Bit;
    if (hl.indexOf('fieldinfo') > -1 || hl.indexOf('acknowledg') > -1 || hl === 'group' || hl === 'alarm group') return '';
    return sample == null ? '' : sample;
  }
  function tagCell(h, i, o, sample, quoted) {
    var hl = h.toLowerCase().trim();
    if (hl === 'name') return 'ALM_W' + (i < 10 ? '0' : '') + i;
    if (hl === 'path') return o.tagtable;
    if (hl === 'connection') return o.connection;
    if (hl === 'plc tag') return quoted ? '"' + o.db + '".W[' + i + ']' : o.db + '.W[' + i + ']';
    if (hl === 'datatype') return 'Word';
    if (hl.indexOf('display name') === 0 || hl.indexOf('comment') === 0) return 'Alarm word ' + i + ' (' + o.db + ')';
    if (hl.indexOf('limit') > -1 || ['start value', 'address', 'index tag', 'id tag'].indexOf(hl) > -1) return '';
    if (sample != null && sample !== '') return sample;
    return FIXED_TAG[h] || '';
  }
  // o: {hmi:'comfort'|'unified', langs:['en-US'], likeAlarms:{sheet,head,sample}, likeTags:{...}, connection, tagtable, db}
  function hmiSheets(G, o) {
    var la = o.likeAlarms, lt = o.likeTags;
    var head = la ? la.head : DEF_ALARMS[o.hmi](o.langs), sample = la ? la.sample : head.map(function () { return null; });
    var alarms = { sheet: la && la.sheet || 'DiscreteAlarms', head: head,
      data: sorted(G.rows).map(function (r) { return head.map(function (h, i) { return alarmCell(h, r, G.cfg, sample[i]); }); }) };
    var th = lt ? lt.head : DEF_TAGS[o.hmi], ts = lt ? lt.sample : th.map(function () { return null; });
    var pi = th.findIndex(function (h) { return h.toLowerCase().trim() === 'plc tag'; }), quoted = pi > -1 && /^"/.test(String(ts[pi] == null ? '' : ts[pi]));
    var tags = { sheet: lt && lt.sheet || 'Hmi Tags', head: th, data: [] };
    for (var i = 0; i < G.nwords; i++) tags.data.push(th.map(function (h, j) { return tagCell(h, i, o, ts[j], quoted); }));
    return { alarms: alarms, tags: tags };
  }
  // a TIA export (rows from xlsx-lite) -> {head, sample} for --like
  function like(rows, sheet) {
    if (!rows || !rows.length) throw GenError('the TIA export file is empty');
    var head = rows[0].map(function (c) { return c == null ? '' : String(c); }), sample = (rows[1] || []).slice();
    while (sample.length < head.length) sample.push(null);
    return { sheet: sheet || null, head: head, sample: sample };
  }

  function stats(G) {
    var c = function (k) { var o = {}; G.rows.forEach(function (r) { o[r[k]] = (o[r[k]] || 0) + 1; }); return o; };
    var n = G.rows.length, p1 = G.rows.filter(function (r) { return r.Priority === '1'; }).length;
    return { n: n, words: G.nwords, type: c('Type'), prio: c('Priority'), area: c('Area'), p1: p1, p1pct: n ? 100 * p1 / n : 0 };
  }
  function warnings(G) {
    var w = G.warns.slice(), st = stats(G);
    if (st.n && st.p1 / st.n > 0.05) w.push('P1 share ' + Math.round(st.p1pct) + ' % > 5 % target (alarm-standard section 2): check the HH / ESTOP priorities');
    G.rows.forEach(function (r) {
      if (r.Text_EN.length > 60) w.push(r.ID + ': Text_EN ' + r.Text_EN.length + ' chars > 60');
      if (!(r.Cause && r.Action)) w.push(r.ID + ': no Cause / Action (section 9)');
    });
    if (G.freed.length) w.push('bits of removed alarms stay free (not reused): ' + G.freed.join(', '));
    return w;
  }
  function report(G, files, o) {
    var st = stats(G), pad = function (t) { while (t.length < 9) t += ' '; return t + ' '; };
    var line = function (t, obj, p) { return pad(t + ':') + Object.keys(obj).sort().map(function (k) { return (p ? 'P' + k : k) + ' ' + obj[k]; }).join('  '); };
    var last = G.nwords - 1, w2 = function (n) { return (n < 10 ? '0' : '') + n; }, w = warnings(G);
    var L = ['gen_alarms report', '=================', 'Alarms: ' + st.n + ' in ' + G.nwords + ' trigger words (ALM_W00..ALM_W' + w2(last) + ' -> ' + o.db + '.W[0..' + last + '])', '',
      line('Type', st.type), line('Priority', st.prio, 1), line('Area', st.area), '', 'Warnings:'];
    L = L.concat(w.length ? w.map(function (x) { return '  - ' + x; }) : ['  none']);
    if (G.skipped.length) L = L.concat(['', 'Not generated (signal not in the I/O list):'], G.skipped.map(function (x) { return '  - ' + x; }));
    if (G.review.length) L = L.concat(['', 'From the I/O list (io_to_equipment.py):'], G.review.map(function (x) { return '  ' + x; }));
    L = L.concat(['', 'Files:'], files.map(function (f) { return '  ' + f; }));
    L = L.concat(['', 'Manual steps in TIA (once per project):',
      '  1. PLC: import PLC_Alarms.scl as external source -> Generate blocks; call "' + o.db + '"(); in OB1 (after the',
      '     equipment logic). The PLC_Cond members ({Ref}.Trip ...) must exist: adapt equipment_types.json once to your library.',
      '  2. HMI alarm classes P1_Critical..P4_Warning (colours / ack as alarm-standard section 2) must exist before import.',
      "  3. HMI tags: import HMI_Tags_*.xlsx into tag table '" + o.tagtable + "' (connection '" + o.connection + "'), then HMI alarms -> Import HMI_Alarms_*.xlsx.",
      '  4. Compile PLC + HMI; force one bit per type in PLCSIM and check text, class and info text on the panel.']);
    return L.join('\n') + '\n';
  }

  // ---- minimal .xlsx / .zip writer (stored, shared strings) ----
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function utf8(str) { return new TextEncoder().encode(str); }
  function zip(files) {   // files: [{name, data:Uint8Array|string}] -> Uint8Array
    var parts = [], central = [], off = 0;
    files.forEach(function (f) {
      var name = utf8(f.name), data = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true);
      h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
      c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var csize = central.reduce(function (a, p) { return a + p.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, csize, true); e.setUint32(16, off, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]), len = all.reduce(function (a, p) { return a + p.length; }, 0), out = new Uint8Array(len), p = 0;
    all.forEach(function (a) { out.set(a, p); p += a.length; });
    return out;
  }
  function xe(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function colName(i) { var n = ''; i++; while (i) { var m = (i - 1) % 26; n = String.fromCharCode(65 + m) + n; i = Math.floor((i - 1) / 26); } return n; }
  function xlsx(sheet, head, data) {
    var ss = [], si = {}, str = function (v) { if (!(v in si)) { si[v] = ss.length; ss.push(v); } return si[v]; };
    var rowsXml = [head].concat(data).map(function (r, ri) {
      return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
        if (v == null || v === '') return '';
        var ref = colName(ci) + (ri + 1);
        return typeof v === 'number' ? '<c r="' + ref + '"><v>' + v + '</v></c>' : '<c r="' + ref + '" t="s"><v>' + str(String(v)) + '</v></c>';
      }).join('') + '</row>';
    }).join('');
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', R = NS + 'officeDocument/2006/relationships';
    return zip([
      { name: '[Content_Types].xml', data: X + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>' },
      { name: '_rels/.rels', data: X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: X + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets><sheet name="' + xe(sheet) + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + R + '/styles" Target="styles.xml"/><Relationship Id="rId3" Type="' + R + '/sharedStrings" Target="sharedStrings.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: X + '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>' },
      { name: 'xl/worksheets/sheet1.xml', data: X + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><sheetData>' + rowsXml + '</sheetData></worksheet>' },
      { name: 'xl/sharedStrings.xml', data: X + '<sst xmlns="' + NS + 'spreadsheetml/2006/main" count="' + ss.length + '" uniqueCount="' + ss.length + '">' + ss.map(function (v) { return '<si><t xml:space="preserve">' + xe(v) + '</t></si>'; }).join('') + '</sst>' }
    ]);
  }

  // ---- I/O list -> equipment list (= claude-kit io_to_equipment.py) ----
  var ROLE = { RUN: 'RunFb', RUNNING: 'RunFb', RUNFB: 'RunFb', RUN_FB: 'RunFb', RNG: 'RunFb', ON: 'RunFb', FB: 'RunFb',
    TRIP: 'Trip', TRP: 'Trip', OL: 'Trip', OVL: 'Trip', OVERLOAD: 'Trip', FLT: 'Trip', FAULT: 'Trip', FAIL: 'Trip',
    START: 'Cmd', STR: 'Cmd', CMD: 'Cmd', RUNCMD: 'Cmd', RUN_CMD: 'Cmd', ONCMD: 'Cmd',
    VFDFLT: 'VfdFault', VFD_FLT: 'VfdFault', VFDF: 'VfdFault', DRVFLT: 'VfdFault', DRV_FLT: 'VfdFault',
    VIB: 'Vib', VIBR: 'Vib', SEAL: 'Seal', LEAK: 'Seal', MOIST: 'Seal', WET: 'Seal',
    TEMP: 'WindTemp', THERM: 'WindTemp', PTC: 'WindTemp', WTEMP: 'WindTemp', KLIXON: 'WindTemp',
    ESTOP: 'EStop', ES: 'EStop', EMG: 'EStop', EMERG: 'EStop',
    ZSO: 'ZSO', OPN: 'ZSO', OPENED: 'ZSO', LSO: 'ZSO', OPNFB: 'ZSO', OPEN_FB: 'ZSO',
    ZSC: 'ZSC', CLS: 'ZSC', CLOSED: 'ZSC', LSC: 'ZSC', CLSFB: 'ZSC', CLOSE_FB: 'ZSC',
    TRQ: 'Fault', TORQUE: 'Fault', COMM: 'CommFault', COM: 'CommFault', COMMFLT: 'CommFault',
    SPEED: 'SpeedRef', SPD: 'SpeedRef', SPEEDREF: 'SpeedRef', FREQ: 'SpeedRef', REF: 'SpeedRef',
    SPDFB: 'SpeedFb', SPEEDFB: 'SpeedFb', FREQFB: 'SpeedFb', HZ: 'SpeedFb',
    AUTO: 'Mode', REM: 'Mode', REMOTE: 'Mode', LOCAL: 'Mode', MAN: 'Mode', AM: 'Mode', LR: 'Mode', RATE: 'Out', STROKE: 'Out', OUT: 'Out' };
  var SET = function (a) { var o = {}; a.forEach(function (k) { o[k] = 1; }); return o; };
  var PUMP = SET(['P', 'PU', 'PMP', 'DP', 'MP']), BLOWER = SET(['B', 'BL', 'BLW', 'K', 'AB']),
    MOTOR = SET(['M', 'MX', 'MIX', 'AG', 'SCR', 'SC', 'CV', 'CONV', 'FAN', 'CMP', 'COMP', 'SCRP', 'THK', 'DW', 'SP', 'BS', 'GR']),
    VALVE = SET(['MOV', 'XV', 'FV', 'SV', 'V', 'BV', 'KV', 'ZV', 'AV', 'DV', 'PV', 'LV', 'TV']);
  var NAME = { P: ['Pump', 'طلمبة'], B: ['Blower', 'نافخ'], MX: ['Mixer', 'خلاط'], M: ['Motor', 'موتور'], AG: ['Agitator', 'مقلب'],
    SCR: ['Screen', 'مصفاة'], SC: ['Screen', 'مصفاة'], CV: ['Conveyor', 'سير'], FAN: ['Fan', 'مروحة'],
    MOV: ['Motorized valve', 'محبس كهربائي'], XV: ['On/off valve', 'محبس'], FV: ['Valve', 'محبس'], SV: ['Solenoid valve', 'محبس سولينويد'] };
  var SWITCH = /^([A-Z])S(HH|H|LL|L)$/, FAULT_WORDS = /(FLT|FAULT|FAIL|ALM|ALARM|DOOR|TRIP|ESTOP)/i;
  var IO_COLS = ['Tag', 'Area', 'Equip', 'Desc_EN', 'Desc_AR', 'Ref', 'Unit', 'Span_Lo', 'Span_Hi', 'HH', 'H', 'L', 'LL', 'DB', 'Options', 'Signals'];
  function colIdx(head, re, used) { for (var i = 0; i < head.length; i++) if ((used || []).indexOf(i) < 0 && re.test(String(head[i] == null ? '' : head[i]))) return i; return -1; }
  function findHeader(rows) {
    for (var h = 0; h < Math.min(rows.length, 15); h++) {
      var r = rows[h], t = colIdx(r, /^(type|i\/?o ?type|signal type|io|نوع)/i);
      if (t < 0) continue;
      var tag = colIdx(r, /tag|signal|point|تاج/i, [t]);
      return { h: h + 1, m: { tag: tag, type: t, desc: colIdx(r, /desc|service|وصف/i, [t, tag]), area: colIdx(r, /area|panel|location|zone|منطقة|لوحة/i, [t, tag]),
        unit: colIdx(r, /^unit|وحدة/i, [t, tag]), lo: colIdx(r, /min|range ?lo|lrv|from/i, [t, tag]), hi: colIdx(r, /max|range ?hi|urv|to$/i, [t, tag]) } };
    }
    return { h: 0, m: { tag: 0, type: 1, desc: 2, area: 3, unit: -1, lo: -1, hi: -1 } };
  }
  function normType(raw) {
    var t = String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z]/g, '');
    var T = [['DI', /^(DI|DIN|DIGITALIN(PUT)?|BI)$/], ['DO', /^(DO|DQ|DOUT|DIGITALOUT(PUT)?|BO)$/], ['AI', /^(AI|AIN|ANALOGIN(PUT)?)$/], ['AO', /^(AO|AQ|AOUT|ANALOGOUT(PUT)?)$/], ['RTD', /^(RTD|PT100|TC)$/]];
    for (var i = 0; i < T.length; i++) if (T[i][1].test(t)) return T[i][0];
    return t;
  }
  function prefixOf(base) { var m = /^([A-Za-z]+)/.exec(base); return m ? m[1].toUpperCase() : ''; }
  function commonDesc(descs, base) {
    var words = descs.filter(function (d) { return d; }).map(function (d) { return d.split(/\s+/).filter(Boolean); });
    if (!words.length) return '';
    var out = [];
    for (var i = 0; i < words[0].length; i++) {
      var w = words[0][i];
      if (words.every(function (x) { return x.length > i && x[i].toLowerCase() === w.toLowerCase(); })) out.push(w); else break;
    }
    var d = out.join(' ').trim().replace(/^[ \-:,]+|[ \-:,]+$/g, '');
    if (words.length === 1) d = words[0].join(' ');
    var n = function (v) { return v.replace(/\W/g, '').toUpperCase(); };
    return n(d) === n(base) ? '' : d;
  }
  function isIOList(rows) { var r = findHeader(rows); return r.h > 0 && !(rows[r.h - 1] || []).some(function (c) { return /^equip$/i.test(String(c).trim()); }); }
  function fromIO(rows) {
    var H = findHeader(rows), m = H.m, get = function (r, k) { return m[k] >= 0 && m[k] < r.length && r[m[k]] != null ? String(r[m[k]]).trim() : ''; };
    var sigs = [];
    rows.slice(H.h).forEach(function (r) {
      var tag = get(r, 'tag'), ty = normType(get(r, 'type'));
      if (tag && ty) sigs.push({ tag: tag, type: ty, desc: get(r, 'desc'), area: get(r, 'area'), unit: get(r, 'unit'), lo: get(r, 'lo'), hi: get(r, 'hi') });
    });
    var groups = {}, order = [], list = [];   // list = every signal with its equipment and role (for context.js)
    sigs.forEach(function (x) {
      var mm = /^(.*?\d+[A-Z]?)[-_. ]([A-Za-z][A-Za-z0-9_]*)$/.exec(x.tag), base = mm ? mm[1] : x.tag, suf = mm ? mm[2].toUpperCase() : '';
      if (!groups[base]) { groups[base] = []; order.push(base); }
      var y = Object.assign({}, x, { suf: suf, base: base, role: '' });
      groups[base].push(y); list.push(y);
    });
    var eq = [], used = {}, review = [];
    order.forEach(function (base) {
      var g = groups[base], pre = prefixOf(base), roles = {};
      g.forEach(function (x) {
        var role = ROLE[x.suf];
        if (x.suf === 'OPEN' || x.suf === 'CLOSE') role = x.type === 'DI' ? (x.suf === 'OPEN' ? 'ZSO' : 'ZSC') : (x.suf === 'OPEN' ? 'CmdOpen' : 'CmdClose');
        if (role) x.role = role;
        if (role && !(role in roles)) roles[role] = x.tag;
      });
      var area = (g[0].area || 'GEN').replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'GEN', desc = commonDesc(g.map(function (x) { return x.desc; }), base);
      var nm = NAME[pre] || ['', ''];
      var row = { Tag: base, Area: area, Desc_EN: desc || nm[0] || base, Desc_AR: desc ? '' : nm[1], Unit: '', Span_Lo: '', Span_Hi: '', Options: '', Signals: '' };
      var flags = [], take = [], has = function (k) { return k in roles; };
      var motorLike = (has('Trip') || has('RunFb') || has('Cmd')) && !(has('ZSO') || has('ZSC'));
      var one = g.length === 1 && !g[0].suf;
      if (one && (g[0].type === 'AI' || g[0].type === 'RTD')) {
        var x = g[0];
        Object.assign(row, { Equip: x.type === 'RTD' ? 'RTD' : 'AI', Unit: x.unit, Span_Lo: x.lo, Span_Hi: x.hi, Desc_EN: x.desc || base, Desc_AR: '', Signals: 'Raw=' + x.tag });
        take = [x.tag];
      } else if (one && g[0].type === 'DI' && SWITCH.test(pre)) {
        var lvl = SWITCH.exec(pre)[2];
        Object.assign(row, { Equip: lvl.indexOf('H') > -1 ? 'SWITCH_HI' : 'SWITCH_LO', Desc_EN: g[0].desc || base, Desc_AR: '', Signals: 'State=' + g[0].tag });
        if (lvl.length === 1) flags.push('SW=P3');
        take = [g[0].tag];
      } else if (has('ZSO') || has('ZSC') || (VALVE[pre] && has('CmdOpen'))) {
        row.Equip = 'VALVE';
        if (has('Fault') || has('Trip')) { flags.push('FAULT'); if (!has('Fault')) roles.Fault = roles.Trip; }
      } else if (motorLike || PUMP[pre] || BLOWER[pre] || MOTOR[pre]) {
        var vfd = has('SpeedRef') || has('SpeedFb') || has('VfdFault');
        row.Equip = (PUMP[pre] ? 'PUMP' : BLOWER[pre] ? 'BLOWER' : 'MOTOR') + (vfd ? '_VFD' : '');
        [['VIB', 'Vib'], ['SEAL', 'Seal'], ['TEMP', 'WindTemp'], ['ESTOP', 'EStop']].forEach(function (f) { if (has(f[1])) flags.push(f[0]); });
        if (vfd && has('CommFault')) flags.push('VFDCOMM');
      } else if (g.length === 1 && g[0].type === 'DI' && FAULT_WORDS.test(g[0].tag + ' ' + g[0].desc)) {
        Object.assign(row, { Equip: 'DI_FAULT', Desc_EN: g[0].desc || base, Desc_AR: '', Signals: 'State=' + g[0].tag });
        take = [g[0].tag];
      } else if (has('CommFault')) row.Equip = 'DEVICE';
      else return;
      if (!row.Signals) {
        row.Signals = Object.keys(roles).filter(function (k) { return ['Mode', 'Out', 'SpeedRef', 'SpeedFb', 'CmdClose'].indexOf(k) < 0; }).map(function (k) { return k + '=' + roles[k]; }).join(';');
        take = Object.keys(roles).map(function (k) { return roles[k]; });
      }
      row.Options = flags.join(';');
      take.forEach(function (t) { used[t] = 1; });
      eq.push(row);
    });
    var unused = sigs.filter(function (x) { return !used[x.tag]; }), pad = function (v, n) { v = String(v); while (v.length < n) v += ' '; return v; };
    review.push('I/O list: ' + sigs.length + ' signals -> ' + eq.length + ' equipment; ' + (sigs.length - unused.length) + ' signals used for alarms.');
    if (unused.length) { review.push('Signals not used for alarms (modes, commands, set-points, outputs - check none is an alarm):'); unused.forEach(function (x) { review.push('  ' + pad(x.tag, 16) + ' ' + pad(x.type, 4) + ' ' + x.desc); }); }
    var noar = eq.filter(function (e) { return !e.Desc_AR; });
    if (noar.length) review.push('Desc_AR empty for ' + noar.length + ' equipment (Arabic text then shows the English name): fill it when the HMI is Arabic.');
    var lim = eq.filter(function (e) { return e.Equip === 'AI' || e.Equip === 'RTD'; }).map(function (e) { return e.Tag; });
    if (lim.length) review.push('Transmitters get SIG only: add HH / H / L / LL (and Span) from the set-point list for: ' + lim.join(', '));
    if (eq.some(function (e) { return e.Equip === 'VALVE'; })) review.push('Valves: open / close commands are read as maintained outputs; with pulse outputs use the valve block (Ref).');
    if (eq.some(function (e) { return /^SWITCH/.test(e.Equip); })) review.push('Level / pressure switches: alarm when the DI is 1; for fail-safe (NC) wiring put NOT in front in PLC_Alarms.scl.');
    return { eq: eq, review: review, signals: sigs.length, list: list };
  }
  function eqCsv(eq) {
    var q = function (v) { v = v == null ? '' : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [IO_COLS.join(',')].concat(eq.map(function (e) { return IO_COLS.map(function (c) { return q(e[c]); }).join(','); })).join('\r\n') + '\r\n';
  }

  // everything in one call: in = generate input + {hmi:'comfort'|'unified'|'both'|'none', langs, likeAlarms, likeTags, connection, tagtable, fb, db}
  function build(inp) {
    var o = Object.assign({ hmi: 'comfort', langs: ['en-US'], connection: 'HMI_Connection_1', tagtable: 'Default tag table', fb: 'FB_Alarms', db: 'DB_Alarms' }, inp);
    if (inp.io) { var c = fromIO(inp.io); inp = Object.assign({}, inp, { equipment: c.eq, review: c.review }); o.review = c.review; }
    var G = generate(inp), files = [{ name: 'alarm_list.csv', text: '﻿' + csvText(G.rows) }, { name: 'PLC_Alarms.scl', text: '﻿' + scl(G, o.fb, o.db).replace(/\n/g, '\r\n') }];
    var hmis = o.hmi === 'both' ? ['comfort', 'unified'] : o.hmi === 'none' ? [] : [o.hmi];
    hmis.forEach(function (h) {
      var S = hmiSheets(G, Object.assign({}, o, { hmi: h }));
      files.push({ name: 'HMI_Alarms_' + h + '.xlsx', sheet: S.alarms, bin: xlsx(S.alarms.sheet, S.alarms.head, S.alarms.data) });
      files.push({ name: 'HMI_Tags_' + h + '.xlsx', sheet: S.tags, bin: xlsx(S.tags.sheet, S.tags.head, S.tags.data) });
    });
    files.push({ name: 'report.txt', text: report(G, files.map(function (f) { return f.name; }), o) });
    if (inp.io) files.push({ name: 'equipment_from_io.csv', text: '\ufeff' + eqCsv(inp.equipment) });
    return { G: G, stats: stats(G), warns: warnings(G), files: files, zip: function () { return zip(files.map(function (f) { return { name: f.name, data: f.bin || f.text }; })); } };
  }

  return { CFG: CFG, MASTER: MASTER, EXTRA: EXTRA, EQ_COLS: EQ_COLS, types: types, toObjects: toObjects, parseOptions: parseOptions,
    generate: generate, csvText: csvText, scl: scl, tlit: tlit, hmiSheets: hmiSheets, like: like, stats: stats, warnings: warnings,
    report: report, xlsx: xlsx, zip: zip, build: build, fromIO: fromIO, isIOList: isIOList, eqCsv: eqCsv };
});
