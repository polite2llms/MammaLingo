/* Tries the review page as the reviewer would: node review/check.js (after node review/build.js). */
'use strict';
const {launch, serve} = require('../tests/helper.js'), path = require('path');
(async () => {
  let fails = 0; const ok = (c, m, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', m, x === undefined ? '' : JSON.stringify(x)); };
  const server = await serve({'/': path.join(__dirname, 'index.html')}), kind = process.argv[2] || 'chromium', b = await launch(kind), c = await b.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.goto(server.url); await p.waitForTimeout(300); const q = n => p.locator('.q').nth(n), count = () => p.locator('#count').innerText(), all = await p.locator('.q').count();
  await q(0).locator('button').nth(1).click(); await q(1).locator('textarea').fill('Evo, izvolite.'); await q(all - 1).locator('button').first().click();
  await q(3).locator('button').first().click(); await q(3).locator('button').first().click();                  // tapped, then tapped again to undo
  await p.locator('#units summary').nth(12).click(); const w = p.locator('#units details').nth(12).locator('.w').nth(2); await w.locator('button').click(); await w.locator('textarea').fill('a fix'); await p.waitForTimeout(100);
  const said = await count(); ok(said === `3 of ${all} answered, 1 fix`, 'answers are counted', said); await p.reload(); await p.waitForTimeout(300); ok(await count() === said, 'and kept after a reload');
  await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('refused')); }); await p.click('#copy'); const out = await p.locator('#out').inputValue(); ok(/^\[0\|ima\] .* => /m.test(out) && /^\[W13\.3\] .* => a fix$/m.test(out), 'they can be copied even where the clipboard is refused', out.split('\n').length + ' lines');
  await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await p.waitForTimeout(200); ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'fits a phone with everything open');
  ok(!errs.length, 'no errors on the page', errs); await b.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exitCode = fails ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
