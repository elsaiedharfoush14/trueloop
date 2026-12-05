// Browser check: node tools/alarms/test/e2e.js   (repo root served by python)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..', '..'), PORT = 8771, OUT = process.env.SHOTS || path.join(__dirname, 'shots'), URL = `http://127.0.0.1:${PORT}/tools/alarms/`;
const FX = path.join(__dirname, 'fixtures');
(async () => {
  const srv = spawn(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800)); fs.mkdirSync(OUT, { recursive: true });
  let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i ? '  ' + i : '')); ok = ok && c; };
  const b = await chromium.launch(), errs = [];
  try {
    const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US', acceptDownloads: true });
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text()));
    await pg.goto(URL); await pg.click('#lnEn'); await pg.click('[data-act="sample"]');
    check('sample: 10 equipment -> 42 alarms', (await pg.textContent('#app')).includes('10 equipment → 42 alarms'));
    await pg.click('button[data-step="2"]'); await pg.check('[data-ar]'); await pg.selectOption('[data-set="hmi"]', 'both');
    await pg.click('[data-act="gen"]'); await pg.waitForSelector('.hero');
    const t = await pg.textContent('#app');
    check('result: 42 alarms, 3 words, P1 7 %', /alarms\s*42/.test(t) && /words \(16 alarms each\)\s*3/.test(t) && t.includes('7 %'));
    check('7 files listed (both HMIs)', (await pg.$$('[data-dl]')).length === 7);
    await pg.screenshot({ path: path.join(OUT, 'alarms_result.png'), fullPage: true });
    const get = async sel => { const [d] = await Promise.all([pg.waitForEvent('download'), pg.click(sel)]); return { name: d.suggestedFilename(), buf: fs.readFileSync(await d.path()) }; };
    const csv = await get('[data-dl="0"]');
    check('alarm_list.csv = Python fixture', csv.buf.toString('utf8') === fs.readFileSync(path.join(FX, 'expected_alarm_list.csv'), 'utf8'));
    const sc = await get('[data-dl="1"]');
    check('PLC_Alarms.scl = Python fixture', sc.buf.toString('utf8') === fs.readFileSync(path.join(FX, 'expected_PLC_Alarms.scl'), 'utf8'));
    const xl = await get('[data-dl="2"]'); check('HMI_Alarms_comfort.xlsx is a zip', xl.name === 'HMI_Alarms_comfort.xlsx' && xl.buf[0] === 0x50);
    const z = await get('[data-act="zip"]'); check('zip of everything', z.name === 'STP_sample_alarms.zip' && z.buf.length > 20000, z.name);
    // upload xlsx + a TIA export as "like"
    await pg.click('button[data-step="1"]'); await pg.setInputFiles('[data-file="eq"]', path.join(FX, 'equipment.xlsx')); await pg.waitForTimeout(400);
    check('equipment from .xlsx: 10 equipment -> 42 alarms (logic still loaded)', (await pg.textContent('#app')).includes('10 equipment → 42 alarms'));
    await pg.click('button[data-step="2"]'); await pg.selectOption('[data-set="hmi"]', 'unified');
    await pg.setInputFiles('[data-file="likeA"]', path.join(FX, 'tia_alarm_export.xlsx')); await pg.waitForTimeout(400);
    check('TIA export loaded', (await pg.textContent('#app')).includes('tia_alarm_export.xlsx loaded'));
    await pg.click('[data-act="gen"]'); await pg.waitForSelector('.hero');
    const ux = await get('[data-dl="2"]');
    const rows = await pg.evaluate(async b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); return await readXlsx(u.buffer); }, ux.buf.toString('base64'));
    check('like: same 6 columns, <body> text, priority 12', rows[0].length === 6 && rows[1][1] === '<body><p>[EQP] P-1001A Lift pump A tripped</p></body>' && rows[1][5] === 12, JSON.stringify(rows[1]));
    // project I/O list straight in
    await pg.click('button[data-step="1"]'); await pg.click('[data-act="sampleio"]');
    const ti = await pg.textContent('#app');
    check('I/O sample: 86 signals -> 33 equipment -> 63 alarms + review shown', ti.includes('86 signals → 33 equipment → 63 alarms') && ti.includes('ALARM-HORN') && ti.includes('BIO-B201A-VFD needs VfdFault'));
    await pg.screenshot({ path: path.join(OUT, 'alarms_io_step1.png'), fullPage: true });
    await pg.click('button[data-step="2"]'); await pg.selectOption('[data-set="hmi"]', 'comfort'); await pg.click('[data-rm="likeA"]'); await pg.click('[data-act="gen"]'); await pg.waitForSelector('.hero');
    const names = await pg.$$eval('[data-dl] b', b => b.map(x => x.textContent));
    check('I/O: 6 files incl. equipment_from_io.csv', names.length === 6 && names.includes('equipment_from_io.csv'), names.join(','));
    const ioCsv = await get('[data-dl="' + names.indexOf('alarm_list.csv') + '"]');
    check('I/O: alarm_list.csv = Python fixture', ioCsv.buf.toString('utf8') === fs.readFileSync(path.join(FX, 'expected_io_alarm_list.csv'), 'utf8'));
    const ioEq = await get('[data-dl="' + names.indexOf('equipment_from_io.csv') + '"]');
    check('I/O: equipment_from_io.csv = Python fixture', ioEq.buf.toString('utf8') === fs.readFileSync(path.join(FX, 'expected_io_equipment.csv'), 'utf8'));
    // bad input
    await pg.click('button[data-step="1"]'); await pg.fill('#paste', 'Tag\tArea\tEquip\nX-1\tPS\tROBOT'); await pg.waitForTimeout(200);
    check('unknown type shows a clear error', (await pg.textContent('#app')).includes('unknown Equip type "ROBOT"'));
    const pdf = await pg.pdf({ path: path.join(OUT, 'alarms_report.pdf') }); check('print renders', pdf.length > 10000);
    // phone, Arabic
    const ph = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' }); ph.on('pageerror', e => errs.push(e.message));
    await ph.goto(URL); await ph.click('#lnAr'); await ph.click('[data-act="sample"]'); await ph.click('button[data-step="2"]'); await ph.check('[data-ar]'); await ph.click('[data-act="gen"]'); await ph.waitForSelector('.hero');
    const sw = await ph.evaluate(() => document.documentElement.scrollWidth);
    check('phone (Arabic): rtl, Arabic alarm text, no horizontal scroll', (await ph.getAttribute('html', 'dir')) === 'rtl' &&
      (await ph.textContent('#app')).includes('فصل حماية - طلمبة الرفع A (P-1001A)') && sw <= 390, String(sw));
    await ph.screenshot({ path: path.join(OUT, 'alarms_phone_ar.png'), fullPage: true });
    check('no page errors', errs.length === 0, errs.join(' | '));
  } finally { await b.close(); srv.kill(); }
  console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
})();
