/* Building sentences, the chime and the grab bag. */
'use strict';
const {run, answer, next, has, drawn, TILES} = require('./helper.js');
run('sentences', async T => {
  const p = await T.page(), ok = T.ok, log = () => p.evaluate(() => window.__log.splice(0)), levels = (x = p) => x.evaluate(() => JSON.stringify(IPP.S().items));

  // the few example sentences in the past or future wait until the present is known
  const early = await p.evaluate(() => IPP.ALL.filter(w => IPP.tilesOf(w) && IPP.makeQ(w, 'build').type !== 'build').map(w => w.id).sort());
  ok(JSON.stringify(early) === await p.evaluate(() => JSON.stringify([...IPP.L.later].sort())), 'sentences in the past or future are not asked for yet', early);
  await p.evaluate(() => IPP.markPresentKnown());

  // every sentence, both ways round, several draws of extra words
  const r = await p.evaluate(() => {
    const bad = [], C = IPP.clean, sorted = a => a.map(C).sort().join(' '); let n = 0, orders = 0;
    IPP.ALL.filter(w => IPP.tilesOf(w)).forEach(w => {
      ['build', 'listen_build'].forEach(t => { for (let i = 0; i < 6; i++) {
        const q = IPP.makeQ(w, t, 2); n++;
        if (q.type !== t) bad.push([w.id, 'became ' + q.type]);
        if (!q.check(q.solution).ok) bad.push([w.id, 'solution refused']);
        if (q.check([]).ok) bad.push([w.id, 'nothing accepted']);
        if (q.extras.some(x => q.solution.map(C).includes(C(x)))) bad.push([w.id, 'extra word is part of the solution', q.extras]);
        if (q.extras.length && q.check(q.solution.concat(q.extras[0])).ok) bad.push([w.id, 'extra word accepted']);
        if (IPP.makeQ(w, t).extras.length) bad.push([w.id, 'extra words without asking']);
      } });
      const tiles = IPP.tilesOf(w);
      IPP.otherOrders(w, tiles).forEach(o => {
        orders++; const words = o.split(' ');
        if (sorted(words) !== sorted(tiles)) bad.push([w.id, 'another order with other words', o]);
        if (!IPP.makeQ(w, 'build').check(words).ok) bad.push([w.id, 'another order refused', o]);
        if (IPP.makeQ(w, 'listen_build').check(words).ok) bad.push([w.id, 'another order accepted by ear', o]);
      });
    });
    return {n, orders, bad: bad.slice(0, 10)};
  });
  ok(!r.bad.length, 'every sentence question judged correctly', r);

  if (T.lang === 'hr') ok(!(await p.evaluate(() => IPP.makeQ(IPP.WORDS['ima.x'], 'build').check('ovdje dobar kafić ima'.split(' ')).ok)), '"there is" is not accepted at the end');

  const before = await levels();
  for (const [button, name] of [['Build from English', 'from English'], ['Build what you hear', 'by ear']]) {
    await T.go(p, '#sentences'); await log(); await p.click(`button:has-text('${button}')`);
    const s = await T.finish(p, n => n !== 2), wrong = s.filter(x => !x.good).length;
    ok(s.length === 11 && wrong === 1, name + ': ten sentences, and the one missed on purpose comes back once', {questions: s.length, wrong});
    ok(s.every(x => x.still), name + ': no word moves while a sentence is built');
  }

  // tapping fast: see where the words are once, then tap those spots without looking again
  await Promise.all([320, 390].map(async width => {
    const f = await T.page({width}), missed = []; await T.go(f, '#sentences'); await f.click("button:has-text('Build from English')");
    const line = () => f.evaluate(() => [...document.querySelectorAll('.line .tile')].map(t => t.textContent).join(' '));
    for (let n = 0; n < 10; n++) {
      await f.evaluate(() => document.querySelector('.bank').scrollIntoView({block: 'center'})); await drawn(f);
      const sol = await f.evaluate(TILES), spots = await f.evaluate(sol => {
        const tiles = [...document.querySelectorAll('.bank .tile')];
        return sol.map(w => { const r = tiles.splice(tiles.findIndex(t => t.textContent === w), 1)[0].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      }, sol);
      for (const [x, y] of spots) await f.touchscreen.tap(x, y);
      if (await line() !== sol.join(' ')) missed.push([sol.join(' '), await line()]);
      if (!n) {
        await f.touchscreen.tap(...spots[0]); ok(await line() === sol.join(' '), width + ' px: tapping an empty place does nothing');
        await f.locator('.line .tile').first().click(); const back = await line();
        await f.touchscreen.tap(...spots[0]); ok(back === sol.slice(1).join(' ') && await line() === sol.slice(1).concat(sol[0]).join(' '), width + ' px: a word taken back returns to its own place');
        await f.locator('.line .tile').first().click(); ok(await f.locator('.bank .tile:not(.used)').count() === 3, width + ' px: and only that word');
      }
      await f.click("button:has-text('Check')"); await next(f);
      if (n === 9) ok(!missed.length, width + ' px: ten sentences tapped quickly, every tap on the right word', missed);
    }
    await f.close();
  }));

  // the chime comes first, then the voice
  await T.go(p, '#sentences'); await p.click("button:has-text('Build from English')"); await log(); await answer(p); await p.waitForTimeout(800);
  let l = await log(); const note = l.find(x => x[0] === 'note'), say = l.find(x => x[0] === 'say');
  ok(note && say && say[2] - note[2] >= 400, 'right answer: chime, then the voice', {voiceAfterMs: note && say && say[2] - note[2]});
  await next(p); await log(); await answer(p, false); await p.waitForTimeout(700); l = await log();
  ok(!l.some(x => x[0] === 'note') && l.some(x => x[0] === 'say'), 'wrong answer: no chime, the voice still speaks');
  await next(p); await log(); await answer(p); await next(p); await p.waitForTimeout(800); l = await log();
  ok(!l.some(x => x[0] === 'say'), 'moving on quickly drops the voice that was about to speak');
  await T.go(p, '#progress'); await p.locator('#opt-chime').uncheck(); await T.go(p, '#sentences'); await p.click("button:has-text('Build from English')"); await log(); await answer(p); await p.waitForTimeout(200); l = await log();
  ok(!l.some(x => x[0] === 'note') && l.some(x => x[0] === 'say'), 'sound switched off in Options: no chime');
  await p.reload(); ok(await p.evaluate("IPP.opt('chime')") === false, 'and it stays off after a reload'); await p.evaluate("IPP.setOpt('chime', true)");

  const mix = {}, bad = [];
  await Promise.all([1, 2, 3, 4, 5].map(async () => {           // five learners at once, five grab bags each
    const g = await T.page(), had = await levels(g);
    for (let k = 0; k < 5; k++) {
      await T.go(g, '#today'); await g.evaluate(() => window.__log.splice(0)); await g.click("button:has-text('Grab bag')"); const s = await T.finish(g);
      s.forEach((x, i) => { mix[x.kind] = (mix[x.kind] || 0) + 1; if (!x.good) bad.push(x.card); if (!x.still) bad.push('words moved'); if (i && x.kind.split('-')[0] === s[i - 1].kind.split('-')[0]) bad.push('same area twice running: ' + x.kind); });
      if (s.length !== 12) bad.push(s.length + ' questions');
      if (s.filter(x => /say|read/.test(x.kind)).length !== 1) bad.push('not one question to say aloud');
    }
    if (had !== await levels(g)) bad.push('the review schedule changed');
    await g.close();
  }));
  ok(!bad.length, '25 grab bags: 12 questions, never the same area twice running, every right answer accepted', bad.length ? bad.slice(0, 3) : mix);
  ok(before === await levels(), 'sentences and grab bags leave the review schedule alone');

  const q = await T.page({voice: false}); await T.go(q, '#sentences'); const words = await q.locator('#app').innerText();
  ok(!/Build what you hear/.test(words) && /needs a voice that speaks (Italian|Croatian)/.test(words), 'without a voice: no exercise by ear, and it says why');
  await T.go(q, '#today'); await q.click("button:has-text('Grab bag')"); ok(await has(q, '.card'), 'without a voice: the grab bag still starts');
  const d = await T.page({script: 'window.SpeechRecognition = window.webkitSpeechRecognition = undefined;'}); await T.go(d, '#today'); await d.click("button:has-text('Grab bag')");
  const s = await T.finish(d); ok(s.length === 12 && s.every(x => x.good && !/say|read/.test(x.kind)), 'a browser that cannot listen: a grab bag without speaking', s.map(x => x.kind));
});
