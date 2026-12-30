/* Saved progress: several tabs at once, a phone that drops the page, erasing, and a browser that saves nothing. */
'use strict';
const {run, answer, next, has, text} = require('./helper.js');
const KEY = {it: 'italiano-piano-piano.v1', hr: 'mammalingo.hr.v1'};

run('saving', async T => {
  const ok = T.ok, met = p => p.evaluate(() => IPP.counts(IPP.ALL).met), learn = (p, a, b) => p.evaluate(([a, b]) => IPP.ALL.slice(a, b).forEach(w => IPP.learn(w.id)), [a, b]);
  const stored = p => p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); return {words: Object.values(s.items).filter(r => r.b > 0).length, verbs: Object.keys(s.verbs).length, gram: Object.keys(s.gram).length, opts: s.opts}; }, KEY[T.lang]);
  const tab = async p => { const q = await p.context().newPage(); await q.goto(T.url); await q.waitForTimeout(250); return q; };
  /* The browser needs a moment to pass on to one tab what another has saved. Nobody changes tabs faster than that. */
  const passed = async (from, to) => to.waitForFunction(([k, v]) => localStorage.getItem(k) === v, [KEY[T.lang], await from.evaluate(k => localStorage.getItem(k), KEY[T.lang])], {timeout: 10000});
  const ASLEEP = "window.addEventListener('storage', e => e.stopImmediatePropagation(), true);";      // a tab in the background hears nothing of the others

  await Promise.all([
    async () => {                                                      // an old tab that knows nothing of what a newer one saved
      const old = await T.page({script: ASLEEP}); await learn(old, 0, 3); const p = await tab(old); await learn(p, 3, 15);
      await p.evaluate(() => { IPP.verbMark(IPP.VERBS[0].it, 0, true); IPP.gramMark(IPP.LESS.grammar[0].id, 5, 6); IPP.setOpt('newPer', 8); });
      await passed(p, old); ok(await met(old) === 3, 'the old tab has not noticed'); await learn(old, 15, 16); const s = await stored(old);
      ok(s.words === 16 && s.verbs === 1 && s.gram === 1 && s.opts.newPer === 8, 'one more word in an old tab keeps all that a newer tab saved', s);
      await old.evaluate(() => IPP.setOpt('chime', false)); await passed(old, p); const o = (await stored(p)).opts; ok(o.newPer === 8 && o.chime === false, 'and so does changing a setting', o);
      await p.evaluate(id => IPP.gradeRight(id), await p.evaluate(() => IPP.ALL[0].id)); await passed(p, old); await learn(old, 16, 17); await passed(old, p); await p.reload(); await p.waitForTimeout(250); ok(await p.evaluate(() => IPP.level(IPP.ALL[0].id)) === 2 && await met(p) === 17, 'of a word both know, the newer result counts');
      await p.evaluate(() => IPP.resetAll()); await passed(p, old); await learn(old, 20, 21); ok((await stored(old)).words === 1, 'what was erased in one tab does not come back from another', await stored(old));
    },
    async () => {                                                      // two tabs that are both awake
      const a = await T.page(); await T.go(a, '#progress'); const b = await tab(a); await learn(b, 0, 5); await a.waitForFunction(() => document.querySelector('.stats b').textContent === '5', null, {timeout: 10000}).catch(() => {});
      ok(await met(a) === 5 && await text(a, '.stats b') === '5', 'a tab shows what was learned in another', await text(a, '.stats b'));
      const other = T.lang === 'it' ? 'hr' : 'it'; await a.evaluate(k => localStorage.setItem('probe', localStorage.getItem(k) || 'none'), KEY[other]); await learn(b, 5, 6); await passed(b, a); ok(await a.evaluate(k => localStorage.getItem('probe') === (localStorage.getItem(k) || 'none'), KEY[other]), 'the other language is left alone');
    },
    async () => {                                                      // Android drops a page in the background: it loads again
      const p = await T.page(); await p.locator('main button').filter({hasText: /Learn \d+ new words/}).first().click(); let n = 0;
      while (n < 3) { if (await has(p, "button:has-text('Show the meaning')")) { await p.click("button:has-text('Show the meaning')"); await p.click("button:has-text('Learn this word')"); n++; } else { await answer(p); await next(p); } }
      await p.reload(); await p.waitForTimeout(250); ok(await met(p) === 3, 'a page dropped in the middle of a round keeps the words learned so far', await met(p));
    },
    async () => {                                                      // a grab bag is not learning, and the page says so
      const p = await T.page(); await p.click("button:has-text('Grab bag')"); await T.finish(p); await T.go(p, '#progress'); ok(await met(p) === 0 && /Grab bags, sentences and extra practice do not change/.test(await p.locator('#app').innerText()), 'Progress says why a grab bag does not show there'); await T.shot(p, 'progress-new');
    },
    async () => {
      const p = await T.page({script: "const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k !== 'mammalingo.lang') throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); };"});
      await learn(p, 0, 2); await T.go(p, '#progress'); ok(await met(p) === 2 && /not letting the page save anything/.test(await p.locator('#app').innerText()), 'a browser that saves nothing: the page still works, and says so');
      await p.evaluate(() => IPP.setOpt('chime', false)); await learn(p, 2, 3); ok(await p.evaluate(() => IPP.opt('chime')) === false && await met(p) === 3, 'and nothing is lost before the page is closed');
    }
  ].map(f => f()));
});
