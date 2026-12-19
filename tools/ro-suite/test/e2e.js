// Browser check: node tools/ro-suite/test/e2e.js   (repo root served by python; SHOTS=<dir> for screenshots)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..', '..'), PORT = 8771, OUT = process.env.SHOTS || path.join(__dirname, 'shots'), URL = `http://127.0.0.1:${PORT}/tools/ro-suite/`;
(async () => {
  const srv = spawn(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800)); fs.mkdirSync(OUT, { recursive: true });
  let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i ? '  ' + i : '')); ok = ok && c; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const shot = async (pg, name) => pg.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
  try {
    const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errs.push(m.text()));
    await pg.goto(URL); await pg.waitForTimeout(400);
    check('home lists 11 tools + 2 sister tools', await pg.locator('a.tool').count() === 13);
    await shot(pg, 'home_en');
    const txt = async () => (await pg.textContent('#tool')).replace(/\u00a0/g, ' ');   // messages keep number and unit together with a no-break space

    await pg.goto(URL + '#recovery'); await pg.waitForTimeout(200);
    check('recovery 100/50 -> 50 %, CF 2', /50\s*%/.test(await pg.textContent('#rvOut')) && (await pg.textContent('#rvOut')).includes('2×'));
    await pg.fill('#r_rec', '75'); await pg.waitForTimeout(100);
    check('recovery: perm + rec 75 % -> feed 66.67', await pg.inputValue('#r_feed') === '66.67');
    check('TDS 1000 at 75 % -> 4000', await pg.inputValue('#r_tc') === '4000');

    await pg.goto(URL + '#deploy'); await pg.waitForTimeout(300);
    await pg.fill('#d_perm', '60'); await pg.fill('#d_feed', '100'); await pg.fill('#d_flux', '20'); await pg.fill('#d_area', '40'); await pg.waitForTimeout(200);
    let t = await txt();
    check('deploy: 13 vessels, 78 elements, 9 : 4 array', t.includes('78') && t.includes('9 : 4 × 6'), t.slice(0, 0));
    check('deploy: element recovery 7.4 % (same as reference)', t.includes('7.4 %'));
    await pg.selectOption('#d_feedType', 'sea_uf'); await pg.waitForTimeout(100);
    check('deploy: seawater UF flux range 15–19 shown', (await txt()).includes('15–19 LMH'));
    await pg.selectOption('#d_feedType', 'well');
    await pg.waitForTimeout(2500);
    check('deploy: 3D skid canvas drawn', await pg.locator('#sk3d canvas').count() === 1);
    check('deploy: pipe size table with DN', /DN 1\d\d/.test((await pg.textContent('#pipeT')).replace(/\u00a0/g, ' ')));
    check('deploy: NPSH available shown', /NPSH available/.test(await pg.textContent('#pwK')));
    check('deploy: PX fields hidden without ERD', await pg.isHidden('#w_d_pxMix'));
    await pg.selectOption('#d_erd', 'px'); await pg.waitForTimeout(200);
    check('deploy: PX mixing note with the salinity rise', /PX mixing raises the membrane feed salinity/.test(await pg.textContent('#pwM')));
    await pg.selectOption('#d_erd', 'none');
    await pg.selectOption('#d_memb', 'SW30HRLE-400'); await pg.waitForTimeout(200);
    check('deploy: grade follows the element (SW -> 83 bar)', await pg.inputValue('#d_grade') === '83');
    await pg.selectOption('#d_memb', 'BW30-400'); await pg.waitForTimeout(200);
    await shot(pg, 'deploy_en');
    t = await pg.textContent('#pjK');
    check('deploy: projection shows feed pressure', /Feed pressure at the membrane inlet/.test(t) && (await pg.locator('#pjT tbody tr').count()) > 0);

    await pg.goto(URL + '#lsi'); await pg.waitForTimeout(200);
    await pg.fill('#l_ph', '7.5'); await pg.fill('#l_tds', '500'); await pg.fill('#l_t', '25'); await pg.fill('#l_ca', '100'); await pg.fill('#l_alk', '100'); await pg.fill('#l_rec', ''); await pg.waitForTimeout(100);
    t = await pg.textContent('#lOut');
    check('LSI 7.5/500/25/100/100 -> pHs 7.96, LSI -0.46 (reference)', t.includes('7.96') && t.includes('-0.46') && t.includes('Slightly corrosive'));
    await pg.fill('#l_rec', '75'); await pg.waitForTimeout(100);
    check('LSI concentrate shown with antiscalant advice', /antiscalant/i.test(await pg.textContent('#lOut')));
    await shot(pg, 'lsi_en');
    await pg.fill('#l_tds', '38000'); await pg.fill('#l_ca', '1100'); await pg.fill('#l_alk', '130'); await pg.fill('#l_rec', '45'); await pg.waitForTimeout(100);
    check('LSI: seawater switches to S&DSI', /S&DSI · used/.test(await pg.textContent('#lOut')) && /not valid here/.test(await pg.textContent('#lOut')));

    await pg.goto(URL + '#scale'); await pg.waitForTimeout(200);
    for (const [k, v] of [['ca', '196.3'], ['mg', '120.4'], ['na', '93'], ['k', '9'], ['ba', '0.1426'], ['sr', '0.12'], ['hco3', '169.2'], ['so4', '953'], ['cl', '1.9'], ['f', '0.5'], ['no3', '10'], ['sio2', '13'], ['ph', '7.5'], ['t', '15'], ['rec', '75']]) await pg.fill('#c_' + k, v);
    await pg.waitForTimeout(150); t = await pg.textContent('#cOut');
    check('scale: USBR water I 0.0432, CaSO4 feed 27.2 %, BaSO4 concentrate over limit', t.includes('0.0432') && t.includes('27.2') && /BaSO₄ in the concentrate/.test(t));
    await shot(pg, 'scale_en');
    await pg.goto(URL + '#deploy'); await pg.waitForTimeout(300);
    await pg.selectOption('#d_posm', 'ions'); await pg.waitForTimeout(150);
    check('deploy projection: osmotic pressure from the Scaling analysis', /from the full analysis/.test(await pg.textContent('#pjM')) && await pg.isHidden('#w_d_ptds'));
    await pg.selectOption('#d_posm', 'nacl');

    await pg.goto(URL + '#sdi'); await pg.waitForTimeout(200);
    await pg.fill('#s_tiS', '30'); await pg.fill('#s_tfM', '1'); await pg.fill('#s_tfS', '0'); await pg.waitForTimeout(100);
    check('SDI 30 s / 60 s -> 3.33 (reference)', (await pg.textContent('#sM')).includes('3.33'));
    await pg.click('#sStart'); await pg.waitForTimeout(600);
    check('SDI guided: stopwatch running', (await pg.textContent('#sw1')) !== '00:00.0');
    await pg.click('#sGot'); await pg.waitForTimeout(200);
    check('SDI guided: waiting phase', await pg.locator('#tc').count() === 1);
    await shot(pg, 'sdi_en');
    await pg.click('#sReset');

    await pg.goto(URL + '#dosing'); await pg.waitForTimeout(200);
    t = await txt();
    check('dosing default -> 4.17 / 4.58 L/d, set point 1.7 % (on the theoretical flow)', t.includes('4.17 L/d') && t.includes('4.58 L/d') && t.includes('1.7 %'));
    await pg.click('#addPt'); await pg.selectOption('#p1_preset', 'hcl'); await pg.fill('#p1_dose', '20'); await pg.waitForTimeout(100);
    check('dosing: second point with HCl preset', (await pg.inputValue('#p1_density')) === '1.16' && (await txt()).includes('52.25 L/d'));
    await pg.fill('#a_aph', '8'); await pg.fill('#a_atg', '7'); await pg.fill('#a_aalk', '100'); await pg.fill('#a_at', '25'); await pg.fill('#a_atds', '500'); await pg.waitForTimeout(100);
    check('dosing: acid pH 8 -> 7, Alk 100 -> 15.3 mg/L H2SO4', (await pg.textContent('#aOut')).includes('15.3'));
    await pg.click('[data-add="acid"]'); await pg.waitForTimeout(100);
    check('dosing: acid added as a dosing point', (await pg.inputValue('#p2_dose')) === '15.27' && (await pg.inputValue('#p2_density')) === '1.84');
    await pg.fill('#a_cl2', '1'); await pg.waitForTimeout(100);
    check('dosing: SMBS 1 mg/L Cl2 -> 3 mg/L', (await pg.textContent('#sOut')).includes('3 mg/L'));
    await shot(pg, 'dosing_en');

    await pg.goto(URL + '#mbr'); await pg.waitForTimeout(200);
    check('MBR 1000/2/20/34.4/10 -> 34 per stream, 68, 2,339.2 m2 (reference)', /34[\s\S]*68[\s\S]*2,339\.2/.test(await pg.textContent('#mO')));

    await pg.goto(URL + '#tank'); await pg.waitForTimeout(200);
    check('tank D3 x H4 -> 28.27 m3', (await pg.textContent('#kO')).includes('28.27'));

    await pg.goto(URL + '#units'); await pg.waitForTimeout(200);
    await pg.click('[data-c="length"]'); await pg.selectOption('#u_to', 'ft'); await pg.waitForTimeout(100);
    check('units: 1 m = 3.280839895 ft', (await pg.textContent('#uLine')).includes('3.280839895'));
    await pg.fill('#u_r', '10'); await pg.waitForTimeout(100);
    check('units: two-way (10 ft -> 3.048 m)', await pg.inputValue('#u_v') === '3.048');

    await pg.goto(URL + '#vessel'); await pg.waitForTimeout(200);
    check('vessels 6 x 12 = 72, 2 stages 8 : 4', (await txt()).includes('72') && (await txt()).includes('8 : 4'));

    await pg.goto(URL + '#plant'); await pg.waitForTimeout(3000);
    check('plant: 3D canvas drawn', await pg.locator('#pl3d canvas').count() === 1);
    await pg.click('[data-e="5"]'); await pg.waitForTimeout(900);
    check('plant: picking HP pump shows info + link', (await pg.textContent('#eqI')).includes('High-pressure pump') && await pg.locator('#eqI a[href="#deploy"]').count() === 1);
    await shot(pg, 'plant_en');

    const ph = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
    ph.on('pageerror', e => errs.push(e.message));
    await ph.goto(URL); await ph.evaluate(() => localStorage.setItem('tl_lang', 'ar')); await ph.reload(); await ph.waitForTimeout(400);
    check('phone (Arabic): rtl', (await ph.getAttribute('html', 'dir')) === 'rtl');
    await ph.screenshot({ path: path.join(OUT, 'home_phone_ar.png'), fullPage: true });
    for (const id of ['recovery', 'deploy', 'lsi', 'scale', 'sdi', 'dosing', 'mbr', 'tank', 'units', 'vessel', 'plant']) {
      await ph.goto(URL + '#' + id); await ph.waitForTimeout(id === 'plant' || id === 'deploy' ? 2500 : 300);
      const sw = await ph.evaluate(() => document.documentElement.scrollWidth);
      check('phone ' + id + ': no horizontal page scroll', sw <= 390, 'scrollWidth ' + sw);
      await ph.screenshot({ path: path.join(OUT, id + '_phone_ar.png'), fullPage: true });
    }
    check('no page errors', errs.length === 0, errs.join(' | '));
  } finally { await b.close(); srv.kill(); }
  console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
})();
