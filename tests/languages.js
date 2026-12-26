/* Two languages side by side: separate progress, backups, and moving between them. */
'use strict';
const {run, has} = require('./helper.js');
const KEY = {it: 'italiano-piano-piano.v1', hr: 'mammalingo.hr.v1'};
run('languages', async T => {
  if (T.lang !== 'it') return console.log('     covered by the Italian run, which switches back and forth');
  const ok = T.ok, met = p => p.evaluate(() => IPP.counts(IPP.ALL).met), pick = async (p, l) => { await p.selectOption('#lang', l); await p.waitForTimeout(80); }, restore = (p, code) => p.evaluate(c => [IPP.importCode(c), IPP.counts(IPP.ALL).met], code);

  // someone who used the page when it was only Italian: no language chosen, and a backup code that names none
  const first = await T.page(), ids = await first.evaluate(() => IPP.ALL.slice(0, 9).map(w => w.id)), items = {}; ids.forEach((id, i) => { items[id] = {b: 2 + i % 3, d: 9e15, t: 5 + i, n: 3, l: 0}; });
  const saved = JSON.stringify({v: 1, items, verbs: {}, gram: {}, resetAt: 0, opts: {newPer: 8, chime: false}}), oldCode = Buffer.from(JSON.stringify({v: 1, items, verbs: {}, gram: {}, resetAt: 0})).toString('base64');
  const p = await T.page({saved: {[KEY.it]: saved}}); await p.evaluate(() => localStorage.removeItem('mammalingo.lang')); await p.reload(); await p.waitForTimeout(250);
  ok(await p.evaluate('IPP.lang') === 'it' && await met(p) === 9 && await p.evaluate("IPP.opt('newPer')") === 8, 'progress and options from before Croatian are kept');
  const italian = await p.evaluate(k => localStorage.getItem(k), KEY.it); await pick(p, 'hr');
  ok(await met(p) === 0 && await p.evaluate("IPP.opt('chime')") === false, 'Croatian starts empty, with the same options');
  await p.evaluate(() => IPP.ALL.slice(0, 4).forEach(w => IPP.learn(w.id))); await p.waitForTimeout(400); ok(await p.evaluate(k => localStorage.getItem(k), KEY.it) === italian, 'learning Croatian does not touch the Italian record');
  await pick(p, 'it'); const a = await met(p); await pick(p, 'hr'); ok(a === 9 && await met(p) === 4, 'back and forth: 9 Italian words, 4 Croatian');
  await p.reload(); await p.waitForTimeout(250); ok(await p.evaluate('IPP.lang') === 'hr' && await met(p) === 4, 'a reload stays in Croatian');

  const hrCode = await p.evaluate(() => IPP.exportCode()); let r = await restore(p, oldCode); ok(r[0] && r[1] === 4, 'an Italian code is refused in Croatian', r[0]);
  const q = await T.page(); r = await restore(q, hrCode); ok(r[0] && r[1] === 0, 'a Croatian code is refused in Italian', r[0]); r = await restore(q, oldCode); ok(!r[0] && r[1] === 9, 'a code from before Croatian restores Italian');
  await pick(q, 'hr'); r = await restore(q, hrCode); ok(!r[0] && r[1] === 4, 'a Croatian code restores Croatian');
  await p.evaluate(() => IPP.resetAll()); await p.waitForTimeout(300); const left = await met(p); await pick(p, 'it'); ok(left === 0 && await met(p) === 9, 'erasing Croatian leaves Italian');

  await T.go(p, '#unit-' + await p.evaluate('IPP.UNITS[4].id')); await pick(p, 'hr'); ok(await p.evaluate("location.hash === '#unit-' + IPP.UNITS[4].id"), 'unit 5 in one language leads to unit 5 in the other');
  await T.go(p, '#regola-' + await p.evaluate('IPP.LESS.grammar[1].id')); await pick(p, 'it'); ok(await p.evaluate('location.hash') === '#grammar', 'a lesson leads to the list of lessons');
  await T.go(p, '#today'); await p.click("button:has-text('Grab bag')"); if (await p.locator('#lang').isVisible()) { await pick(p, 'hr'); ok(!(await has(p, '.card .instr')), 'switching in the middle of a session ends it'); }

  for (const width of [390, 320]) for (const l of ['it', 'hr']) {
    const s = await T.page({width}), bad = []; await pick(s, l);
    const all = await s.evaluate(() => ['#today', '#words', '#verbs', '#grammar', '#progress', '#sentences'].concat(IPP.UNITS.map(u => '#unit-' + u.id), IPP.LESS.verbs.map(x => '#verbo-' + x.id), IPP.LESS.grammar.map(x => '#regola-' + x.id)));
    for (const h of all) { await s.evaluate(x => { location.hash = x; }, h); await s.waitForTimeout(40); if (await T.wide(s) || !(await has(s, 'main h1')) || await s.evaluate(() => [...document.querySelectorAll('[data-conj]')].length)) bad.push(h); }
    ok(!bad.length, `${l}: all ${all.length} screens open and fit ${width} px`, bad); await T.go(s, '#today'); await T.shot(s, `${l}-today-${width}`);
  }
});
