// Browser check: node tools/at600/test/e2e.js   (repo root served by python)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..', '..'), PORT = 8776, OUT = process.env.SHOTS || path.join(__dirname, 'shots'), URL = `http://127.0.0.1:${PORT}/tools/at600/`;
(async () => {
  const srv = spawn(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800)); fs.mkdirSync(OUT, { recursive: true });
  let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i && !c ? '  ' + i : '')); ok = ok && !!c; };
  const b = await chromium.launch(), errs = [];
  try {
    const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text()));
    const txt = s => pg.textContent(s), set = async o => { for (const k in o) (await pg.evaluate(i => document.getElementById(i).tagName, k)) === 'SELECT' ? await pg.selectOption('#' + k, o[k]) : await pg.fill('#' + k, String(o[k])); };
    await pg.goto(URL); await pg.click('#lnEn');
    check('empty page asks for the pipe', (await txt('#fmRows')).includes('Enter the pipe data'));
    // seawater HDPE 400 SDR17, 1000 m3/h
    await set({ site: 'FIT-CH2', mat: 'hdpe', pn: '17', circ: 125.7, fluid: 'sea', temp: 28, sal: 42, peak: 700 });
    check('HDPE 400 from the tape', (await pg.inputValue('#od')) === '400' && (await pg.inputValue('#wall')) === '23.5');
    check('Full Value suggestion 1000', (await pg.inputValue('#full')) === '1000');
    let m = await txt('#fmRows');
    check('menus: POLYE, CAT-1 = 602, seawater SOS', /POLYE PLSTC/.test(m) && m.includes('602') && /Fluid SOS15[45]\d m\/s/.test(m), m);
    check('mounting: 2 traverses, 2 fixtures', (await txt('#fixRows')).includes('320 – 940 mm'));
    await set({ spc: 500 }); check('spacing 500 -> USL1', (await txt('#spcMsg')).includes('USL1'));
    await set({ spc: 100 }); check('spacing 100 -> out of range', (await txt('#spcMsg')).includes('outside the range')); await set({ spc: 500 });
    // PLC
    check('loop table', (await txt('#q1')) === '250' && (await txt('#lcRows')).includes('6912'));
    await set({ m2: 12.01, k2: 501, m4: 19.8 });
    check('loop check pass / fail', (await txt('#v2')).includes('Pass') && (await txt('#v4')).includes('Fail'));
    await set({ nq: 375, nma: 10, nplc: 468.75 }); m = await txt('#nowMsg');
    check('live: meter right, PLC MAX 1250', m.includes('Meter output is right') && m.includes('1250 m³/h instead of 1000'), m);
    await set({ nq: 750 }); check('live: implied Full Value 2000', (await txt('#nowMsg')).includes('about 2000 m³/h'));
    await set({ nq: 375, nplc: 375 });
    const scl = await pg.inputValue('#scl'); check('SCL uses base / full and fault limits', scl.includes('cFull : Real := 1000.0') && scl.includes('< -518 OR #iRaw > 29376'), scl);
    // digital output
    await set({ dofn: 'pulse', pv: 1, pt: 50 }); check('pulse too fast', (await txt('#outMsg')).includes('allows 10'));
    await set({ pv: 100 }); check('pulse ok', (await txt('#outMsg')).includes('1.94 pulses/s'));
    await set({ dofn: 'alarm', at: 'Low', av: 50 }); check('alarm rows', (await txt('#fmRows')).includes('Alarm Value50 m³/h'));
    // signal
    await set({ squ: 1300, sqd: 390, adu: 24, snu: 3, gau: 50, ss: 1545 }); m = await txt('#sigMsg');
    check('diagnostics verdicts', /Up signal quality = 1300: good/.test(m) && /Dn signal quality = 390: bad/.test(m) && /SNR up = 3: should/.test(m) && /close to the calculated/.test(m), m);
    check('summary has the settings', /Full Value = 1000/.test(await pg.inputValue('#summary')));
    await pg.screenshot({ path: path.join(OUT, 'at600_desk_en.png'), fullPage: true });
    await pg.reload(); check('data kept after reload', (await pg.inputValue('#full')) === '1000' && (await pg.inputValue('#spc')) === '500');
    // manual Full Value wins over the suggestion; small pipe; every data-t key exists in both languages
    await set({ full: 850, peak: 600 }); check('typed Full Value is not overwritten', (await pg.inputValue('#full')) === '850');
    await set({ mat: 'pvc', circ: '', od: 32, wall: 2.4 }); check('below DN50 -> CF-ES', (await txt('#pipeMsg')).includes('CF-ES'));
    for (const l of ['#lnAr', '#lnEn']) { await pg.click(l); const miss = await pg.evaluate(() => [...document.querySelectorAll('[data-t]')].filter(e => (e.textContent === e.dataset.t && !/^[A-Z]/.test(e.dataset.t)) || /\{\w+\}/.test(e.textContent)).map(e => e.dataset.t)); check('no missing text ' + l, !miss.length, miss.join()); }
    const pdf = await pg.pdf({ path: path.join(OUT, 'at600.pdf') }); check('print renders', pdf.length > 10000);
    // phone, Arabic
    const ph = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'ar' }); ph.on('pageerror', e => errs.push(e.message));
    await ph.goto(URL); await ph.click('#lnAr'); await ph.selectOption('#mat', 'grp'); await ph.fill('#od', '620'); await ph.fill('#wall', '12'); await ph.fill('#peak', '900'); await ph.selectOption('#fluid', 'sea'); await ph.fill('#nma', '3.6');
    const sw = await ph.evaluate(() => document.documentElement.scrollWidth);
    check('phone: rtl, no horizontal scroll', (await ph.getAttribute('html', 'dir')) === 'rtl' && sw <= 390, String(sw));
    check('phone: 3.6 mA explained', (await ph.textContent('#nowMsg')).includes('Program'));
    await ph.screenshot({ path: path.join(OUT, 'at600_phone_ar.png'), fullPage: true });
    // home and old tool link here
    const hm = await b.newPage(); hm.on('pageerror', e => errs.push(e.message)); await hm.goto(`http://127.0.0.1:${PORT}/app/`); await hm.fill('#q', 'at600');
    check('app search finds it', (await hm.$$('a.tool[href*="at600"]')).length === 1);
    await hm.goto(`http://127.0.0.1:${PORT}/tools/flowmeter/`); check('flowmeter tool links to it', (await hm.$$('a[href="../at600/"]')).length === 1);
    check('no page errors', errs.length === 0, errs.join(' | '));
  } finally { await b.close(); srv.kill(); }
  console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
})();
