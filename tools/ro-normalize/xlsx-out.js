/* Minimal multi-sheet .xlsx writer (stored zip, shared strings, bold header row). Browser + Node.
   Same zip approach as tools/alarms/engine.js (single sheet there); reading stays with assets/xlsx-lite.js.
   XLSXOut.build([{name:'Logs', rows:[[head...],[...]...]}, ...]) -> Uint8Array ; XLSXOut.save(fileName, sheets) in the browser. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.XLSXOut = factory();
})(this, function () {
  'use strict';
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function zip(files) {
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
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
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
  function xe(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }
  function col(i) { var n = ''; i++; while (i) { var m = (i - 1) % 26; n = String.fromCharCode(65 + m) + n; i = Math.floor((i - 1) / 26); } return n; }
  function sheetName(s, used) { var n = String(s || 'Sheet').replace(/[\[\]\*\?\/\\:]/g, ' ').slice(0, 31) || 'Sheet', b = n, k = 2; while (used[n.toLowerCase()]) n = b.slice(0, 28) + ' ' + k++; used[n.toLowerCase()] = 1; return n; }
  function build(sheets) {
    var ss = [], si = {}, str = function (v) { if (!(v in si)) { si[v] = ss.length; ss.push(v); } return si[v]; }, used = {};
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', R = NS + 'officeDocument/2006/relationships';
    var ws = sheets.map(function (sh, k) {
      var rows = sh.rows || [], widths = [];
      var body = rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + (r || []).map(function (v, ci) {
          if (v == null || v === '') return '';
          var ref = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : '';
          widths[ci] = Math.max(widths[ci] || 8, Math.min(48, String(v).length + 2));
          return typeof v === 'number' && isFinite(v) ? '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>' : '<c r="' + ref + '"' + st + ' t="s"><v>' + str(String(v)) + '</v></c>';
        }).join('') + '</row>';
      }).join('');
      var cols = widths.length ? '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (w || 8) + '" customWidth="1"/>'; }).join('') + '</cols>' : '';
      return { name: sheetName(sh.name, used), xml: X + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' + cols + '<sheetData>' + body + '</sheetData></worksheet>', i: k + 1 };
    });
    var files = [
      { name: '[Content_Types].xml', data: X + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        ws.map(function (w) { return '<Override PartName="/xl/worksheets/sheet' + w.i + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>' },
      { name: '_rels/.rels', data: X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: X + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets>' + ws.map(function (w) { return '<sheet name="' + xe(w.name) + '" sheetId="' + w.i + '" r:id="rId' + w.i + '"/>'; }).join('') + '</sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: X + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + ws.map(function (w) { return '<Relationship Id="rId' + w.i + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + w.i + '.xml"/>'; }).join('') +
        '<Relationship Id="rIdS" Type="' + R + '/styles" Target="styles.xml"/><Relationship Id="rIdT" Type="' + R + '/sharedStrings" Target="sharedStrings.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: X + '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>' }
    ].concat(ws.map(function (w) { return { name: 'xl/worksheets/sheet' + w.i + '.xml', data: w.xml }; }));
    files.push({ name: 'xl/sharedStrings.xml', data: X + '<sst xmlns="' + NS + 'spreadsheetml/2006/main" count="' + ss.length + '" uniqueCount="' + ss.length + '">' + ss.map(function (v) { return '<si><t xml:space="preserve">' + xe(v) + '</t></si>'; }).join('') + '</sst>' });
    return zip(files);
  }
  function save(fileName, sheets) {
    var blob = new Blob([build(sheets)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  return { build: build, save: save, zip: zip };
});
