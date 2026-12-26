/* The page inside Claude: progress kept in the account, and Claude's voice. Claude itself is imitated here. */
'use strict';
const {run, has, text} = require('./helper.js');
const NOW = Date.now(), KEY = {it: 'italiano-piano-piano.v1', hr: 'mammalingo.hr.v1'};
const account = (store, fail) => `(() => {
  const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; }, copy = o => JSON.parse(JSON.stringify(o));
  window.__store = ${JSON.stringify(store)}; window.__writes = [];
  const snap = (id, v) => ({id, exists: v !== undefined, data: () => v === undefined ? undefined : freeze(copy(v)), metadata: {fromCache: false, hasPendingWrites: false}});
  const db = {
    collection: path => ({get: async () => { const docs = Object.keys(window.__store).filter(k => k.startsWith(path + '/')).map(k => snap(k.slice(path.length + 1), window.__store[k])); return {docs, size: docs.length, empty: !docs.length, metadata: {fromCache: false}}; }}),
    doc: path => { if (path.split('/').length % 2) throw new TypeError('odd path ' + path); return {
      get: async () => snap(path.split('/').pop(), window.__store[path]),
      set: async data => { if (${!!fail}) throw {code: 'invalid_argument', message: 'no'}; if (Object.isFrozen(data)) throw new Error('frozen body'); window.__store[path] = copy(data); window.__writes.push(path.split('/').pop()); }}; }
  };
  window.claude = {use: async name => name === 'db' ? Object.freeze(db) : name === 'user' ? Object.freeze({id: async () => 'u_test'}) : null};
})();`;
const VOICE = `window.__spoken = []; window.__reject = null;
window.claude = {use: async name => name === 'tts' ? Object.freeze({languages: async () => ['en', 'it', 'hr', 'fr'],
  speak: (text, opts) => { window.__spoken.push(text); return window.__reject ? Promise.reject({code: window.__reject, message: 'x'}) : Promise.resolve({playedMs: 500}); }}) : null};`;
run('claude', async T => {
  const ok = T.ok, pre = T.lang === 'it' ? '' : 'hr-', P = 'data/users/u_test/' + pre, state = p => p.evaluate('IPP.sync.state'), met = p => p.evaluate(() => IPP.counts(IPP.ALL).met), writes = p => p.evaluate('window.__writes');
  const base = await T.page(), {unit, a, b, c, verb, lesson} = await base.evaluate(() => { const u = IPP.UNITS[0]; return {unit: u.id, a: u.words[0].id, b: u.words[1].id, c: u.words[2].id, verb: IPP.VERBS[0].it, lesson: IPP.LESS.grammar[0].id}; });
  const rec = (level, t) => ({b: level, d: NOW - 5, t, n: 2, l: 0}), local = {[KEY[T.lang]]: JSON.stringify({v: 1, items: {[b]: rec(2, NOW - 100)}, verbs: {}, gram: {}, resetAt: 0, opts: {}})};

  // a new device, an account with progress in this language and in the other
  const other = 'data/users/u_test/' + (pre ? '' : 'hr-') + 'misc', theirs = {gram: {elsewhere: {best: 1, last: 1, total: 1, t: NOW}}, resetAt: 0};
  let p = await T.page({script: account({[P + 'w-' + unit]: {items: {[a]: rec(3, NOW - 1000), [b]: rec(2, NOW - 900)}}, [P + 'verbs']: {verbs: {[verb + '|0']: {c: 2, w: 1, t: NOW - 500}}}, [P + 'misc']: {gram: {[lesson]: {best: 7, last: 7, total: 10, t: NOW - 400}}, resetAt: 0}, [other]: theirs})});
  await p.waitForTimeout(600); const got = await p.evaluate(() => [Object.keys(IPP.S().verbs), Object.keys(IPP.S().gram)]);
  ok(await state(p) === 'account' && await met(p) === 2 && JSON.stringify(got) === JSON.stringify([[verb + '|0'], [lesson]]), 'a new device takes over the progress in the account, and only that of this language', got);
  ok(!(await writes(p)).length, 'and writes nothing back'); await p.evaluate(([a, c, v]) => { IPP.gradeRight(a); IPP.learn(c); IPP.verbMark(v, 0, true); }, [a, c, verb]); await p.waitForTimeout(2600);
  const stored = await p.evaluate(k => window.__store[k].items, P + 'w-' + unit); ok(JSON.stringify((await writes(p)).sort()) === JSON.stringify([pre + 'verbs', pre + 'w-' + unit]) && stored[a].b === 4 && stored[c], 'what is learned next goes to the account', await writes(p));
  ok(await p.evaluate(([k, v]) => JSON.stringify(window.__store[k]) === v, [other, JSON.stringify(theirs)]), 'the other language in the account is left alone');

  p = await T.page({script: account({}), saved: local}); await p.waitForTimeout(2600); ok(await state(p) === 'account' && (await writes(p)).includes(pre + 'w-' + unit), 'progress on this device goes to an empty account', await writes(p));
  p = await T.page({script: account({[P + 'misc']: {gram: {}, resetAt: NOW}}), saved: local}); await p.waitForTimeout(600); ok(await met(p) === 0, 'erasing on another device erases it here');
  p = await T.page({script: account({}, true), saved: local}); await p.waitForTimeout(2600); await p.evaluate(id => IPP.learn(id), a); ok(await state(p) === 'local' && await met(p) === 2, 'when the account cannot be written to, progress stays on this device');

  p = await T.page({script: VOICE}); await T.go(p, '#progress'); ok(await has(p, '#opt-engine'), "Claude's voice is offered"); await p.selectOption('#opt-engine', 'claude'); await p.waitForTimeout(100); await p.click("button:has-text('Test the voice')"); await p.waitForTimeout(100);
  await T.go(p, '#today'); await p.locator('main button').filter({hasText: /Learn \d+ new words/}).first().click(); await p.waitForTimeout(150); const quiet = (await p.evaluate('window.__spoken')).length;
  await p.locator('.card .say').first().click(); await p.locator('.card .slow').first().click(); await p.waitForTimeout(100); ok(quiet === 1 && (await p.evaluate('window.__spoken')).length === 3, "Claude's voice speaks only when tapped", await p.evaluate('window.__spoken'));
  await p.evaluate("window.__reject = 'rate_limited'"); await p.locator('.card .say').first().click(); await p.waitForTimeout(150); ok(await text(p, '#toast'), 'when it refuses, the page says so', await text(p, '#toast'));
  await T.go(base, '#progress'); ok(!(await has(base, '#opt-engine')), 'outside Claude there is no such choice');
});
