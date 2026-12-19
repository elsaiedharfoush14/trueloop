// Browser check: node tools/re-adaptor/test/e2e.js   (serves the repo with a tiny static server; needs playwright)
// Screenshots + the exported PDF go to $SHOTS (default tools/re-adaptor/test/shots).
const { chromium } = require('playwright'), http = require('http'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..', '..'), OUT = process.env.SHOTS || path.join(__dirname, 'shots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('nf'); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const URL = `http://127.0.0.1:${srv.address().port}/tools/re-adaptor/`;
  fs.mkdirSync(OUT, { recursive: true });
  let ok = true; const check = (n, c, i) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (i ? '  ' + i : '')); ok = ok && !!c; };
  const b = await chromium.launch(), errs = [];
  const watch = pg => { pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) errs.push(m.text()); }); };
  // block outside requests (fonts) so the test is offline and quick
  const offline = async ctx => ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const svgText = pg => pg.evaluate(() => [...document.querySelectorAll('#dwg svg')].map(s => s.textContent).join('|'));
  const setIn = async (pg, i, k, v) => { const el = pg.locator(`input.di[data-i="${i}"][data-k="${k}"]`); await el.fill(String(v)); await pg.waitForTimeout(80); };
  try {
    /* ---------- desktop, English ---------- */
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-US', acceptDownloads: true }); await offline(ctx);
    const pg = await ctx.newPage(); watch(pg);
    await pg.goto(URL); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('tl_lang', 'en'); }); await pg.reload(); await pg.waitForTimeout(700);
    let ov = await pg.textContent('#ovs');
    check('overall lengths 178 mm and 189 mm (+11)', ov.includes('178 mm') && ov.includes('189 mm') && ov.includes('(+11)'), ov);
    check('2 columns, 13 inputs each', await pg.locator('input.di').count() === 26);
    check('Δ for lower body length = +11', (await pg.textContent('td.dl[data-dk="bL"]')).trim() === '+11');
    check('required bL input highlighted as changed', await pg.locator('input.di[data-i="1"][data-k="bL"].chg').count() === 1);
    let st = await svgText(pg);
    check('drawings show 70 / 22 / 86 / 97 / 178 / 189 / Ø28.3 / Ø46 / Ø36.6 / Ø20 / t=4.15', ['70', '22', '86', '97', '178', '189', 'Ø28.3', 'Ø46', 'Ø36.6', 'Ø20', 't=4.15', '2× O-ring groove'].every(s => st.includes(s)), st.slice(0, 200));
    await pg.waitForTimeout(600);
    await pg.screenshot({ path: path.join(OUT, 'desktop_en.png'), fullPage: true });
    // edit a dimension
    await setIn(pg, 1, 'bL', 100);
    ov = await pg.textContent('#ovs'); st = await svgText(pg);
    check('edit body length -> 192 mm (+14)', ov.includes('192 mm') && ov.includes('(+14)'), ov);
    check('Δ cell +14 and overall Δ +14', (await pg.textContent('td.dl[data-dk="bL"]')).trim() === '+14' && (await pg.textContent('td.dl[data-dk="L"]')).trim() === '+14');
    check('drawing text updated to 100 / 192', st.includes('100') && st.includes('192'));
    // hole <-> wall link
    await setIn(pg, 1, 'hole', 22);
    check('hole 22 -> wall 3.15', await pg.inputValue('input.di[data-i="1"][data-k="wall"]') === '3.15');
    await setIn(pg, 1, 'wall', 5);
    check('wall 5 -> hole 18.3', await pg.inputValue('input.di[data-i="1"][data-k="hole"]') === '18.3');
    await setIn(pg, 1, 'sD', 30);
    check('spigot 30 keeps hole 18.3 -> wall 5.85', await pg.inputValue('input.di[data-i="1"][data-k="wall"]') === '5.85');
    // validation
    await setIn(pg, 1, 'gDepth', 6);
    let msgs = await pg.textContent('#msgs');
    check('groove deeper than the wall -> clear warning, drawing replaced', msgs.includes('Groove depth 6 must be less than the wall thickness 5.85') && await pg.locator('#dwg .fig .bad').count() === 1, msgs);
    await setIn(pg, 1, 'gDepth', 2.1);
    await setIn(pg, 1, 'hole', 31);
    msgs = await pg.textContent('#msgs');
    check('hole bigger than spigot -> warning', /Hole Ø31 is not smaller than the spigot Ø30/.test(msgs), msgs);
    await setIn(pg, 1, 'hole', 20); await setIn(pg, 1, 'sD', 28.3);
    check('back to valid: no error messages', !(await pg.locator('#msgs .msg.bad').count()));
    // titles
    await pg.fill('.fig input.tin[data-ti="1"]', 'New adaptor B');
    check('title shows in the table header and summary', (await pg.textContent('#tbl thead')).includes('New adaptor B') && (await pg.textContent('#ovs')).includes('New adaptor B'));
    // hover + click
    await pg.hover('#tbl tr[data-k="cD"] td.lab');
    check('hover a row highlights the dimension in the drawing', await pg.locator('#dwg .dt.hl[data-k="cD"]').count() === 2);
    await pg.locator('#dwg svg[data-i="1"] text[data-k="sL"]').click();
    await pg.waitForTimeout(400);
    check('click a dimension on the drawing focuses its input', await pg.evaluate(() => document.activeElement && document.activeElement.dataset.k === 'sL' && document.activeElement.dataset.i === '1'));
    // add / duplicate / remove
    await pg.locator('#dimCard [data-act="add"]').click();
    check('add drawing -> 3 columns', await pg.locator('#tbl thead th.dh').count() === 3 && await pg.locator('#dwg .fig').count() === 3);
    await pg.locator('[data-act="dup"]').click();
    check('duplicate -> 4 columns', await pg.locator('#tbl thead th.dh').count() === 4);
    await pg.screenshot({ path: path.join(OUT, 'desktop_4drawings.png'), fullPage: true });
    await pg.locator('#tbl [data-rm="3"]').click(); await pg.locator('#tbl [data-rm="2"]').click();
    check('remove -> back to 2 columns', await pg.locator('#tbl thead th.dh').count() === 2);
    // overlay
    await pg.click('[data-view="over"]'); await pg.waitForTimeout(200); st = await svgText(pg);
    check('overlay: one drawing with dashed ghost and "100 (86)"', await pg.locator('#dwg svg').count() === 1 && await pg.locator('#dwg svg .ghost').count() > 0 && st.includes('100 (86)'), st.slice(0, 160));
    await pg.locator('#d2Card').screenshot({ path: path.join(OUT, 'desktop_overlay.png') });
    await pg.click('[data-view="side"]');
    // zoom
    const h0 = await pg.evaluate(() => document.querySelector('#dwg svg').getBoundingClientRect().height);
    await pg.click('[data-act="zin"]'); const h1 = await pg.evaluate(() => document.querySelector('#dwg svg').getBoundingClientRect().height);
    check('zoom in enlarges the drawing', h1 > h0 * 1.2, h0 + ' -> ' + h1);
    await pg.click('[data-act="zfit"]');
    await pg.click('[data-act="fs2"]'); check('full screen on', await pg.locator('#d2Card.fs').count() === 1);
    await pg.screenshot({ path: path.join(OUT, 'desktop_fullscreen.png') });
    await pg.keyboard.press('Escape'); check('Esc leaves full screen', await pg.locator('#d2Card.fs').count() === 0);
    // 3D
    const v3 = await pg.evaluate(() => ({ canvas: !!document.querySelector('#v3 canvas'), failed: !!(window.RE3D && window.RE3D.failed) }));
    check('3D view present (canvas or a clear no-WebGL note)', v3.canvas || v3.failed, JSON.stringify(v3));
    await pg.locator('#d3Card').scrollIntoViewIfNeeded(); await pg.waitForTimeout(500);
    await pg.locator('#d3Card').screenshot({ path: path.join(OUT, 'desktop_3d.png') });
    // WhatsApp
    const wa = await pg.getAttribute('#waLink', 'href');
    check('WhatsApp link carries the dimensions', wa.startsWith('https://wa.me/966560861304?text=') && decodeURIComponent(wa).includes('Lower body (wide end): OD 36.6 x L 100 mm'), decodeURIComponent(wa).slice(0, 120));
    // PDF
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#d2Card [data-act="pdf"]')]);
    const pdfPath = path.join(OUT, 'adaptor.pdf'); await dl.saveAs(pdfPath);
    const pdf = fs.readFileSync(pdfPath);
    check('PDF exported (A4, ' + pdf.length + ' bytes)', pdf.slice(0, 5).toString() === '%PDF-' && pdf.length > 8000 && /\/MediaBox \[0 0 841\.(89|88\d*) 595\.(28|27\d*)/.test(pdf.toString('latin1')));
    check('no PDF error', !(await pg.evaluate(() => window.__pdfError)));
    // persistence
    await pg.reload(); await pg.waitForTimeout(500);
    check('values kept after reload (localStorage)', await pg.inputValue('input.di[data-i="1"][data-k="bL"]') === '100' && (await pg.textContent('#ovs')).includes('New adaptor B'));
    // language
    await pg.click('#lnAr'); await pg.waitForTimeout(200);
    check('language toggle -> Arabic, rtl', await pg.getAttribute('html', 'dir') === 'rtl' && (await pg.textContent('#dimCard h2')).includes('المقاسات'));
    await pg.screenshot({ path: path.join(OUT, 'desktop_ar.png'), fullPage: true });
    // reset
    await pg.click('#resetBtn'); await pg.click('#resetBtn'); await pg.waitForTimeout(200);
    check('reset (two taps) -> defaults 189 mm', (await pg.textContent('#ovs')).includes('189'));
    await ctx.close();

    /* ---------- phone 390 px, Arabic and English ---------- */
    for (const lang of ['ar', 'en']) {
      const pc = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: lang, acceptDownloads: true }); await offline(pc);
      const ph = await pc.newPage(); watch(ph);
      await ph.goto(URL); await ph.evaluate(l => { localStorage.clear(); localStorage.setItem('tl_lang', l); }, lang); await ph.reload(); await ph.waitForTimeout(800);
      check(`phone ${lang}: dir ${lang === 'ar' ? 'rtl' : 'ltr'}, no horizontal page scroll`, (await ph.getAttribute('html', 'dir')) === (lang === 'ar' ? 'rtl' : 'ltr') && await ph.evaluate(() => document.documentElement.scrollWidth) <= 390, String(await ph.evaluate(() => document.documentElement.scrollWidth)));
      await setIn(ph, 1, 'bL', 101);
      check(`phone ${lang}: edit -> 193 mm (+15) and drawing 101`, (await ph.textContent('#ovs')).includes('(+15)') && (await svgText(ph)).includes('101'));
      await ph.waitForTimeout(400);
      await ph.screenshot({ path: path.join(OUT, `phone_${lang}.png`), fullPage: true });
      await ph.locator('#d2Card').screenshot({ path: path.join(OUT, `phone_${lang}_drawing.png`) });
      await ph.locator('#d3Card').scrollIntoViewIfNeeded(); await ph.waitForTimeout(300); await ph.locator('#d3Card').screenshot({ path: path.join(OUT, `phone_${lang}_3d.png`) });
      if (lang === 'ar') {
        await ph.fill('.fig input.tin[data-ti="1"]', 'الـ adaptor المطلوب');
        const [d2] = await Promise.all([ph.waitForEvent('download', { timeout: 20000 }), ph.click('#d2Card [data-act="pdf"]')]);
        await d2.saveAs(path.join(OUT, 'adaptor_phone_ar.pdf'));
        check('phone: PDF exported', fs.statSync(path.join(OUT, 'adaptor_phone_ar.pdf')).size > 8000);
      }
      await pc.close();
    }
    /* ---------- dark mode (desktop) ---------- */
    const dc = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark', locale: 'en-US' }); await offline(dc);
    const dp = await dc.newPage(); watch(dp);
    await dp.goto(URL); await dp.evaluate(() => { localStorage.clear(); localStorage.setItem('tl_lang', 'en'); }); await dp.reload(); await dp.waitForTimeout(800);
    check('dark mode: drawing ink is light', await dp.evaluate(() => { const c = getComputedStyle(document.querySelector('#dwg svg .edge')).stroke; const m = c.match(/\d+/g).map(Number); return m[0] + m[1] + m[2] > 450; }));
    await dp.screenshot({ path: path.join(OUT, 'desktop_dark.png'), fullPage: true });
    await dc.close();
    check('no page errors', errs.length === 0, errs.join(' | '));
  } catch (e) { check('run', false, e.stack); }
  finally { await b.close(); srv.close(); }
  console.log(ok ? 'ALL OK' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
})();
