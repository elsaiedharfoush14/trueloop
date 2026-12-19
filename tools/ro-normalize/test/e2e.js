// Browser check: node tools/ro-normalize/test/e2e.js   (serves the repo with a tiny static server; needs playwright)
// Screenshots go to $SHOTS (default tools/ro-normalize/test/shots).
const { chromium } = require('playwright'), http = require('http'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..', '..'), PORT = 8773, OUT = process.env.SHOTS || path.join(__dirname, 'shots');
const URL0 = `http://127.0.0.1:${PORT}/tools/ro-normalize/`;
const E = require('../engine.js'), X = require('../xlsx-out.js');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => { if (err) { res.writeHead(404); return res.end('404'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(buf); });
});
(async () => {
  await new Promise(r => srv.listen(PORT, '127.0.0.1', r)); fs.mkdirSync(OUT, { recursive: true });
  let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i != null ? '  ' + i : '')); ok = ok && !!c; };
  const b = await chromium.launch(), errs = [];
  const shot = (pg, n) => pg.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true });
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-US', acceptDownloads: true });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errs.push(m.text()));
    await pg.goto(URL0); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('tl_lang', 'en'); }); await pg.reload(); await pg.waitForTimeout(300);
    check('hub shows six sections and the local-data warning', await pg.locator('.hub a').count() === 6 && /only in this browser/.test(await pg.textContent('#local')));
    await shot(pg, 'ro_desktop_hub_empty');

    // --- membrane DB: example rows are marked ---
    await pg.click('a[href="#/membranes"]'); await pg.waitForSelector('#list table');
    check('membrane DB seeded with 3 example rows, marked', await pg.locator('#list tbody tr').count() === 3 && await pg.locator('#list .pill.ex').count() === 3);
    await pg.click('[data-act="newMem"]');
    await pg.fill('[name="model"]', 'Test BW element'); await pg.fill('[name="areaFt2"]', '400'); await pg.fill('[name="gpd"]', '10000'); await pg.fill('[name="tcfK"]', '2700');
    check('ft2 -> m2 and GPD -> m3/d filled in', await pg.inputValue('[name="areaM2"]') === '37.16' && await pg.inputValue('[name="m3d"]') === '37.85');
    await pg.click('#dlg button[type=submit]'); await pg.waitForTimeout(200);
    check('new membrane listed', (await pg.textContent('#list')).includes('Test BW element'));

    // --- project ---
    await pg.click('a[href="#/projects"]'); await pg.click('[data-act="newProject"]');
    await pg.fill('[name="name"]', 'E2E Plant'); await pg.fill('[name="code"]', 'E2E-1'); await pg.fill('[name="company"]', 'Test Co');
    const mid = await pg.evaluate(() => __ro.db().membranes.find(m => m.model === 'Test BW element').id);
    await pg.selectOption('[name="membraneId"]', mid); await pg.fill('[name="elemPerVessel"]', '6'); await pg.fill('[name="array"]', '2:1');
    check('total elements = 18 while typing', await pg.inputValue('[name="total"]') === '18');
    await pg.fill('[name="baseDate"]', '2026-01-01'); await pg.fill('[name="tdsFactor"]', '0.67'); await pg.fill('[name="osmK"]', '0.69');
    check('new project defaults to the FilmTec osmotic model and dP exponent 1.7', await pg.inputValue('[name="osmModel"]') === 'filmtec' && await pg.inputValue('[name="dpExp"]') === '1.7');
    await pg.selectOption('[name="osmModel"]', 'linear'); await pg.fill('[name="dpExp"]', '1.5');   // the hand-worked numbers below use the linear model
    await pg.click('#dlg button[type=submit]'); await pg.waitForTimeout(200);
    check('project card shows 2:1 x 6 = 18', /2:1.*6.*18 elements/.test(await pg.textContent('#list')));
    const pid = await pg.evaluate(() => __ro.db().projects[0].id);

    // --- two logs by hand (reference + a hot day; numbers of test/engine.test.js) ---
    await pg.click('a[href="#/logs"]'); await pg.waitForTimeout(100);
    const addLog = async (v) => {
      await pg.click('[data-act="addLog"]');
      for (const [k, x] of Object.entries(v)) await pg.fill(`#dlg [name="${k}"]`, String(x));
      await pg.waitForTimeout(50);
      const prev = await pg.textContent('#prev');
      await pg.click('#dlg button[type=submit]'); await pg.waitForTimeout(150); return prev;
    };
    await addLog({ date: '2026-01-01', time: '08:00', recorder: 'A', t: 25, qp: 10, qc: 5, pf: 12, pc: 11, pp: 0.5, ecf: 2000, ecp: 30 });
    const prev = await addLog({ date: '2026-02-01', time: '08:00', recorder: 'B', t: 35, qp: 11, qc: 4.5, pf: 12.5, pc: 11.2, pp: 0.6, ecf: 2200, ecp: 40 });
    // membrane K = 2700 here: TCF(35) = 0.745368 -> NPF = 11 x 9.4902/9.43722 x 0.745368 = 8.2451
    check('live preview in the log form shows NPF', /NPF 8\.25 m³\/h/.test(prev), prev);
    let tx = await pg.textContent('#app');
    check('log list shows normalized change (NPF -17.5 %)', tx.includes('−17.5 %'), (tx.match(/NPF\s*[^%]*%/) || [''])[0]);

    // --- import 10 logs from an .xlsx made with xlsx-out.js ---
    const head = ['Project code', 'Date', 'Time', 'Recorder', 'Feed temp (°C)', 'Feed flow (m3/h)', 'Permeate flow (m3/h)', 'Concentrate flow (m3/h)', 'Feed EC (uS/cm)', 'Permeate EC (uS/cm)', 'Feed P (bar)', 'Concentrate P (bar)', 'Permeate P (bar)', 'pH', 'SDI', 'NTU', 'Notes'];
    const rows = [head];
    for (let i = 0; i < 10; i++) rows.push(['E2E-1', 46056 + i * 3, 0.375, 'Imp', 26 + (i % 3), 15, 10 - i * 0.12, 5, 2050 + i * 10, 31 + i * 0.6, 12.2 + i * 0.05, 11.1, 0.5, 7.2, 3, 0.2, '']);
    const file = path.join(OUT, 'e2e_import.xlsx'); fs.writeFileSync(file, X.build([{ name: 'Daily log', rows }]));
    const fc = pg.waitForEvent('filechooser'); await pg.click('[data-act="impLogs"]'); await (await fc).setFiles(file); await pg.waitForTimeout(600);
    check('import: 10 new logs', (await pg.textContent('#impMsg')).includes('10 new logs imported'), await pg.textContent('#impMsg'));
    const n = await pg.evaluate(id => __ro.db().logs.filter(l => l.projectId === id).length, pid);
    check('project now has 12 logs', n === 12, n);
    // engine in Node on the same data == what the page computed
    const dbx = await pg.evaluate(() => __ro.db()), P = dbx.projects[0], M = dbx.membranes.find(m => m.id === P.membraneId);
    const sNode = E.series(dbx.logs, P, M), last = sNode.rows[sNode.rows.length - 1];
    const page = await pg.evaluate(id => { const r = __ro.ser(id), l = r.rows[r.rows.length - 1]; return { npf: l.n.npf, nsp: l.n.nsp, ndp: l.n.ndp, date: l.log.date, time: l.log.time }; }, pid);
    check('imported Excel date serial + time -> 2026-03-02 09:00 (last)', page.date === '2026-03-02' && page.time === '09:00', page.date + ' ' + page.time);
    check('page NPF/NSP/NdP == engine in Node', Math.abs(page.npf - last.n.npf) < 1e-9 && Math.abs(page.nsp - last.n.nsp) < 1e-9 && Math.abs(page.ndp - last.n.ndp) < 1e-9, page.npf.toFixed(4));
    await shot(pg, 'ro_desktop_logs');

    // template + excel export downloads
    let dl = pg.waitForEvent('download'); await pg.click('[data-act="tplLogs"]'); dl = await dl;
    check('template download is .xlsx', /\.xlsx$/.test(dl.suggestedFilename()));
    dl = pg.waitForEvent('download'); await pg.click('[data-act="xlsLogs"]'); dl = await dl;
    const xp = path.join(OUT, 'e2e_logs_export.xlsx'); await dl.saveAs(xp);
    check('Excel export written (zip)', fs.readFileSync(xp).slice(0, 2).toString() === 'PK');
    await pg.click('[data-act="recalc"]'); await pg.waitForTimeout(100);
    check('recalculate all reports 12 logs', (await pg.textContent('#impMsg')).includes('12 logs calculated'));

    // --- dashboard of the e2e project ---
    await pg.goto(URL0 + '#/dash?p=' + pid); await pg.waitForSelector('#verdict');
    check('dashboard: verdict + 3 status cards + 5 charts', await pg.locator('.stat').count() === 3 && await pg.locator('.ch svg').count() === 5);
    check('dashboard NPF card = page value', (await pg.textContent('.stats')).includes(page.npf.toFixed(2)));
    await pg.locator('#ch_npf svg').scrollIntoViewIfNeeded(); const box = await pg.locator('#ch_npf svg').boundingBox(); await pg.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2); await pg.waitForTimeout(100);
    check('chart tooltip on hover', await pg.locator('#ch_npf .tip').isVisible());

    // --- demo data in one click ---
    await pg.goto(URL0 + '#/'); await pg.click('[data-act="demo"]'); await pg.waitForSelector('#verdict');
    tx = await pg.textContent('#verdict');
    check('demo dashboard: plain-language verdict (clean now)', /Yes — clean now/.test(tx) && /permeate flow is down/.test(tx), tx.slice(0, 140));
    check('demo dashboard: CIP marker on charts', await pg.locator('#ch_npf text', { hasText: 'CIP' }).count() > 0);
    await pg.click('#how summary');
    check('how-it-is-calculated panel shows the equations', /NPF = Qp,a × \(NDPs \/ NDPa\) × \(TCFa \/ TCFs\)/.test(await pg.textContent('#how')));
    await shot(pg, 'ro_desktop_dashboard_en');
    await pg.click('[data-act="range"][data-v="30"]'); await pg.waitForTimeout(100);
    check('30-day range keeps charts', await pg.locator('.ch svg').count() === 5);

    // consumption, array, membranes, projects (desktop)
    await pg.click('a[href="#/cons"]'); await pg.waitForTimeout(150);
    check('consumption: monthly totals for demo', /Monthly totals/.test(await pg.textContent('#app')) && await pg.locator('.tabs button').count() === 5);
    await pg.click('[data-act="tab"][data-v="elec"]'); await pg.waitForTimeout(100);
    check('electrical tab shows SEC kWh/m3', /SEC/.test(await pg.textContent('#app')));
    await pg.click('[data-act="cfgCons"]'); await pg.click('#fcAdd'); const ins = pg.locator('#fcRows input');
    await ins.nth((await ins.count()) - 2).fill('Peak demand'); await ins.nth((await ins.count()) - 1).fill('kW'); await pg.click('#dlg button[type=submit]'); await pg.waitForTimeout(100);
    check('field config adds a column', /Peak demand/.test(await pg.textContent('#app')));
    await pg.click('[data-act="addCons"]'); await pg.fill('#dlg [name="date"]', '2026-12-19'); await pg.fill('#dlg [name="v_hp"]', '300'); await pg.click('#dlg button[type=submit]'); await pg.waitForTimeout(100);
    check('consumption entry added', /2026-12-19/.test(await pg.textContent('#app')));
    await shot(pg, 'ro_desktop_consumption');
    await pg.goto(URL0 + '#/array'); await pg.waitForTimeout(150);
    check('array list shows completion %', /78 % complete/.test(await pg.textContent('#list')));
    await pg.fill('#snSearch', 'EXA2407'); await pg.waitForTimeout(300);
    check('serial search finds demo serials', /14 found/.test(await pg.textContent('#snRes')));
    await pg.goto(URL0 + '#/array?p=demo-p1'); await pg.waitForTimeout(150);
    const empty = pg.locator('input.sn[data-pos="S2-V01-E3"]'); await empty.fill('NEW-SN-1'); await empty.press('Enter');
    check('Enter jumps to the next position', await pg.evaluate(() => document.activeElement.dataset.pos) === 'S2-V01-E4');
    await pg.locator('input.sn[data-pos="S2-V01-E4"]').fill('NEW-SN-1'); await pg.waitForTimeout(400);
    check('duplicate serial highlighted', await pg.locator('input.sn.dup').count() === 2);
    check('completion updates (16 of 18)', /16 of 18/.test(await pg.textContent('#arrTxt')));
    await shot(pg, 'ro_desktop_array');
    await pg.goto(URL0 + '#/membranes'); await pg.waitForTimeout(150); await shot(pg, 'ro_desktop_membranes');
    dl = pg.waitForEvent('download'); await pg.click('[data-act="xlsMem"]'); dl = await dl;
    const mp = path.join(OUT, 'e2e_membranes.xlsx'); await dl.saveAs(mp);
    const fc3 = pg.waitForEvent('filechooser'); await pg.click('[data-act="impMem"]'); await (await fc3).setFiles(mp); await pg.waitForTimeout(400);
    check('membrane Excel export -> import round trip (4 updated, K 2700 kept)', /0 membranes added, 4 updated/.test(await pg.textContent('#toast')) &&
      await pg.evaluate(() => __ro.db().membranes.find(m => m.model === 'Test BW element').tcfK) === 2700, await pg.textContent('#toast'));
    await pg.goto(URL0 + '#/projects'); await pg.waitForTimeout(150); await shot(pg, 'ro_desktop_projects');

    // backup -> wipe -> restore
    await pg.goto(URL0 + '#/'); dl = pg.waitForEvent('download'); await pg.click('[data-act="backup"]'); dl = await dl;
    const bp = path.join(OUT, 'e2e_backup.json'); await dl.saveAs(bp);
    const bj = JSON.parse(fs.readFileSync(bp, 'utf8'));
    check('backup JSON holds all data', bj.app === 'trueloop-ro-normalize' && bj.data.logs.length === 12 + 109 && bj.data.projects.length === 2);
    await pg.click('[data-act="wipe"]'); await pg.click('[data-act="wipe"]'); await pg.waitForTimeout(100);
    check('wipe (two taps) clears data', await pg.evaluate(() => __ro.db().logs.length) === 0);
    const fc2 = pg.waitForEvent('filechooser'); await pg.click('[data-act="restore"]'); await (await fc2).setFiles(bp); await pg.waitForTimeout(400);
    check('restore brings everything back', await pg.evaluate(() => __ro.db().logs.length) === 121);

    // language toggle -> Arabic, rtl
    await pg.click('#lnAr'); await pg.waitForTimeout(150);
    check('Arabic: rtl + Arabic nav', await pg.getAttribute('html', 'dir') === 'rtl' && (await pg.textContent('#nav')).includes('القراءات اليومية'));
    await pg.goto(URL0 + '#/dash?p=demo-p1'); await pg.waitForSelector('#verdict');
    check('Arabic verdict', /اعمل CIP/.test(await pg.textContent('#verdict')));
    await shot(pg, 'ro_desktop_dashboard_ar');
    await ctx.close();

    // --- phone 390 px, Arabic ---
    const ph = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
    ph.on('pageerror', e => errs.push(e.message));
    await ph.goto(URL0); await ph.evaluate(() => { localStorage.clear(); localStorage.setItem('tl_lang', 'ar'); }); await ph.reload();
    await ph.click('[data-act="demo"]'); await ph.waitForSelector('#verdict');
    const wide = async () => ph.evaluate(() => document.documentElement.scrollWidth);
    check('phone dashboard: no horizontal page scroll', await wide() <= 390, await wide());
    await shot(ph, 'ro_phone_dashboard_ar');
    for (const [h, n] of [['#/', 'hub'], ['#/projects', 'projects'], ['#/logs?p=demo-p1', 'logs'], ['#/membranes', 'membranes'], ['#/cons?p=demo-p1&tab=chem', 'consumption'], ['#/array?p=demo-p1', 'array']]) {
      await ph.goto(URL0 + h); await ph.waitForTimeout(200);
      const w = await wide(); check('phone ' + n + ': no horizontal page scroll', w <= 390, w);
      await shot(ph, 'ro_phone_' + n + '_ar');
    }
    await ph.goto(URL0 + '#/logs?p=demo-p1'); await ph.click('[data-act="addLog"]'); await ph.waitForTimeout(150);
    await ph.screenshot({ path: path.join(OUT, 'ro_phone_logform_ar.png') });
    check('phone log form dialog fits', (await ph.locator('#dlg').boundingBox()).width <= 390);
    await ph.keyboard.press('Escape'); await ph.click('#lnEn'); await ph.goto(URL0 + '#/dash?p=demo-p1'); await ph.waitForSelector('#verdict');
    await shot(ph, 'ro_phone_dashboard_en');
    // dark mode
    const dk = await b.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    await dk.goto(URL0 + '#/dash?p=demo-p1'); await dk.evaluate(() => localStorage.setItem('tl_lang', 'en'));
    await dk.click('[data-act="demo"]').catch(() => {}); await dk.goto(URL0 + '#/'); await dk.click('[data-act="demo"]'); await dk.waitForSelector('#verdict');
    await shot(dk, 'ro_phone_dashboard_dark');
    check('no page errors', errs.length === 0, errs.join(' | '));
  } finally { await b.close(); srv.close(); }
  console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
})();
