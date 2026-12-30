/* Saying sentences aloud. A stand-in for the browser's speech recognition replays what an iPhone and Edge were seen to do. */
'use strict';
const {run, has, text, answer, EAR} = require('./helper.js');

run('speaking', async T => {
  const ok = T.ok, tap = (p, t) => p.locator('.zone button', {hasText: t}).click(), status = p => text(p, '.heard'),
    /* Milliseconds from the last word to the chime, by the page's own clock, so that a busy computer does not count. */
    marked = async p => { await p.waitForFunction(() => window.__spoken); return p.evaluate(() => window.__log.find(x => x[0] === 'note' && x[1] !== 440)[2] - window.__spoken); },
    done = p => p.locator('.fb').waitFor({timeout: 20000}), next = p => p.locator('.after .btn.primary').click();
  const open = async (button, o = {}) => { const p = await T.page(Object.assign({script: EAR(o.iphone)}, o)); await T.go(p, '#sentences'); await p.click(`button:has-text('${button}')`); await p.evaluate(plan => { window.__plan = plan; }, o.plan || []); return p; };
  const SAY = 'Say it in', READ = 'Read it aloud', turns = p => p.evaluate(() => window.__turns);

  await Promise.all([
    async () => {                                                      // the marking, for every sentence in the course
      const p = await T.page(), r = await p.evaluate(() => {
        const bad = []; let n = 0, orders = 0, digits = 0; const num = {}; IPP.ALL.forEach(w => { if (w.pos === 'num') num[w.it] = w.pic; });
        IPP.ALL.filter(w => IPP.tilesOf(w)).forEach(w => {
          const q = IPP.makeQ(w, 'say'), t = IPP.tilesOf(w), read = IPP.makeQ(w, 'read'); if (q.mode !== 'speak') return; n++;
          if (!q.check(q.full).all || !read.check(t.join(' ').toLowerCase()).all) bad.push([w.id, 'right, but not accepted']);
          const d = t.map(x => num[x] || x).join(' '); if (d !== t.join(' ')) { digits++; if (!q.check(d).all) bad.push([w.id, 'digits', d]); }
          IPP.otherOrders(w, t).forEach(o => { orders++; if (!q.check(o).all) bad.push([w.id, 'other order', o]); });
          t.forEach((x, i) => { if (new Set(t).size === t.length && q.check(t.filter((y, k) => k !== i).join(' ')).ok) bad.push([w.id, 'accepted without ' + x]); });
          if (q.check('').ok || q.check('hello there').ok) bad.push([w.id, 'nonsense accepted']);
          if (!t.includes(IPP.L.not) && q.check(IPP.L.not + ' ' + q.full).ok) bad.push([w.id, 'the opposite accepted']);
        });
        return {n, orders, digits, bad: bad.slice(0, 8)};
      });
      ok(!r.bad.length && r.n > 600 && r.digits > 20, 'every sentence is marked correctly', r);
      const money = await p.evaluate(l => l === 'hr' ? [['dvadeset.num', 'Karta košta 20 €'], ['rezervacija.n', 'imam rezervaciju za 2 noći']] : [['venti.num', 'il biglietto costa 20€'], ['cinquanta.num', 'La città è a 50 km']], T.lang);
      ok((await p.evaluate(m => m.map(([id, s]) => { const w = IPP.WORDS[id] || IPP.ALL.find(w => w.it === id.split('.')[0]); return IPP.makeQ(w, 'say').check(s).all; }), money)).every(Boolean), 'and so are 20 € and other short forms', money);
    },
    async () => {                                                      // ten sentences said well, to a browser that never notices the end
      const p = await open(SAY, {plan: ['well', 'pieces']}), before = await p.evaluate(() => JSON.stringify(IPP.S().items)); let right = 0, slow = 0;
      for (let i = 0; i < 10; i++) {
        await tap(p, 'Speak'); await done(p); if (!(await marked(p) < 300)) slow++; if (await has(p, '.fb.good')) right++; await next(p);
      }
      ok(right === 10 && await T.over(p), 'ten sentences said well are all right', {right});
      ok(!slow, 'and marked at once, not when the browser says so', {slow});
      ok((await turns(p)).filter(t => t.plan).every(t => t.lang === {it: 'it-IT', hr: 'hr-HR'}[T.lang] && t.continuous && !t.beep && t.after !== 'Your turn.'), 'it listens to the right language, and through pauses');
      ok(before === await p.evaluate(() => JSON.stringify(IPP.S().items)), 'the review schedule is left alone');
    },
    async () => {                                                      // an iPhone that is deaf at first
      const p = await open(READ, {iphone: true, plan: ['deaf', 'well', 'aborted', 'well', 'endless', 'well']}); await tap(p, 'Speak'); await p.locator('.heard.on').waitFor(); await T.shot(p, 'speaking');
      await p.locator('.zone button', {hasText: 'Try again'}).waitFor({timeout: 15000}); ok(/Nothing was heard/.test(await status(p)), 'iPhone: silence is noticed', await status(p));
      await tap(p, 'Try again'); await done(p); ok(await has(p, '.fb.good'), 'iPhone: the next try works, even when the turn before never ended');
      for (let i = 0; i < 3; i++) { await next(p); await tap(p, 'Speak'); await done(p); }
      const all = await turns(p), t = all.filter(x => x.plan), soft = x => x.beep && x.quiet && x.after === 'OK', loud = x => !x.beep && !x.quiet && x.after === 'Your turn.';
      ok(t.map(x => x.plan).join() === 'deaf,well,aborted,well,endless,well' && t.every(x => !x.continuous) && [0, 2, 4, 5].every(i => soft(t[i])), 'iPhone: a beep before each turn, with the voice almost silent', t);
      ok(loud(t[1]), 'iPhone: the voice is only heard after a turn that heard nothing', t[1]); ok(!t[3].beep && t[3].quiet, 'iPhone: a turn that has to start again is not announced twice', t[3]);
      ok(all.filter(x => x.cut).length === 2 && all.findIndex(x => x.cut) === 1, 'iPhone: only the two turns that never ended were cut short', all.map(x => x.plan || x));
      await next(p); await tap(p, 'Speak'); await p.click("button:has-text('End')"); await p.waitForTimeout(1500); const after = await turns(p); ok(after.filter(x => x.cut).length === 2, 'iPhone: leaving does not cut a turn short'); ok(!after.some(x => x.over || x.clash), 'iPhone: never a voice or a new turn while it still listens', after);
      const logged = await p.evaluate(() => hearing.report()); ok(await p.locator("button:has-text('Copy microphone log')").count() === 1 && /1\. .*start.*page: silent.*cut short/.test(logged) && /iPhone/.test(logged), 'the log can be copied, and says what happened', logged.split('\n').slice(0, 4)); await T.shot(p, 'log');
    },
    async () => {                                                      // an iPhone that takes its time to finish, and a learner in a hurry
      const p = await open(READ, {iphone: true}); await p.evaluate(() => { window.__lag = 2500; }); let slow = 0;
      for (let i = 0; i < 4; i++) {
        await tap(p, 'Speak'); await done(p); if (!(await marked(p) < 300)) slow++;
        if (i === 3) { ok(!(await p.evaluate(() => window.__log.some(x => x[0] === 'say'))), 'iPhone: the sentence is not said while it still listens'); await p.waitForFunction(() => window.__log.some(x => x[0] === 'say' && x[1].length > 3), null, {timeout: 5000}).then(() => ok(true, 'iPhone: but as soon as it has stopped'), () => ok(false, 'iPhone: but as soon as it has stopped')); }
        else await next(p);
      }
      const t = await turns(p); ok(!slow && t.length === 4 && t.every(x => x.beep), 'iPhone: answers are marked at once, and nothing overlaps', {slow, t});
    },
    async () => {
      const p = await open(READ, {plan: ['half', 'near', 'half']}); await tap(p, 'Speak'); await p.locator('.zone button', {hasText: 'Try again'}).waitFor({timeout: 8000});
      ok(/\d of \d words understood/.test(await status(p)) && await p.locator('.spoken .miss').count() === 1 && !await has(p, '.fb'), 'a missed word is shown, and not counted as a mistake yet', await status(p));
      await tap(p, 'Try again'); await p.locator('.zone button', {hasText: 'Close enough'}).waitFor({timeout: 8000}); ok(/^Almost: .+ was heard for/.test(await status(p)), 'one letter off is almost', await status(p)); await T.shot(p, 'almost');
      await tap(p, 'Close enough'); ok(await has(p, '.fb.good') && /was heard for/.test(await text(p, '.fb .why')), 'and can be accepted, with the word named');
      await next(p); await tap(p, 'Speak'); await p.locator('.zone button', {hasText: 'Show me'}).waitFor({timeout: 8000}); await tap(p, 'Show me'); ok(await has(p, '.fb.bad') && /The sentence is/.test(await text(p, '.fb .why')), 'giving up shows the sentence');
      let n = 2; for (await next(p); !(await T.over(p)); n++) { await tap(p, 'Show me'); await next(p); }
      ok(n === 19, 'a sentence given up on comes back once, and only once', {questions: n});
    },
    async () => {
      const p = await open(SAY, {plan: ['denied']}); await tap(p, 'Speak'); await p.locator('.zone button', {hasText: 'Hear it'}).waitFor(); ok(/may not use the microphone/.test(await status(p)), 'no permission: it says what to do');
      await p.evaluate(() => window.__log.splice(0)); await tap(p, 'Hear it'); ok((await p.evaluate(() => window.__log.filter(x => x[0] === 'say').length)) === 1 && (await text(p, '.spoken')).length > 3, 'and lets the learner compare'); await tap(p, 'Yes'); ok(await has(p, '.fb.good'), 'who then marks it');
      await next(p); await p.evaluate(() => { window.__plan = ['offline']; }); await tap(p, 'Speak'); await p.locator('.zone button', {hasText: 'Hear it'}).waitFor(); ok(/needs the internet/.test(await status(p)), 'without a connection it says so');
    },
    async () => {
      const p = await T.page({width: 320, voice: false, script: 'window.SpeechRecognition = window.webkitSpeechRecognition = undefined;'}); await T.go(p, '#sentences'); ok(/cannot listen to you/.test(await p.locator('#app').innerText()), 'a browser that cannot listen: the page says so');
      await p.click("button:has-text('Say it in')"); await tap(p, 'See it'); ok(!await T.wide(p) && (await text(p, '.spoken')).length > 3, 'and still shows the sentence, on a narrow screen without a voice'); await tap(p, 'Not yet'); ok(await has(p, '.fb.bad'), 'not yet counts as not yet');
    },
    async () => {                                                      // the grab bag, for someone who cannot speak now
      const p = await T.page(); await T.go(p, '#today'); await p.click("button:has-text('Grab bag')"); let n = 0, swapped = 0;
      for (; !(await T.over(p)); n++) {
        if (await has(p, '.zone .mic')) {
          const s = await p.evaluate(() => window.__sentence()); ok(/may send what you say/.test(await text(p, '.card .hint')), 'grab bag: the note about the microphone comes before its first use'); await T.shot(p, 'bag');
          await tap(p, 'speak now'); swapped++; ok(await has(p, '.bank .tile') && s.split(' ').length + 2 === await p.locator('.bank .tile').count(), 'grab bag: "can\u2019t speak now" gives a sentence to build instead');
        }
        const r = await answer(p); if (!r.good) ok(false, 'grab bag: answered', r); await next(p);
      }
      ok(n === 12 && swapped === 1, 'grab bag: one spoken question among twelve, and swapping it costs nothing', {n, swapped});
      await T.go(p, '#sentences'); await p.click(`button:has-text('${SAY}')`); await tap(p, 'Speak'); await done(p); await next(p); ok(!await has(p, '.card .hint'), 'the note goes once the microphone has been used');
    },
    async () => {
      const p = await open(SAY, {width: 320, plan: ['deaf']}); await T.shot(p, 'say'); await tap(p, 'Speak'); await p.locator('.heard.on').waitFor(); ok(!await T.wide(p), 'nothing is too wide at 320 px');
      await p.click("button:has-text('End')"); ok((await turns(p)).some(x => x.cut === 'abort'), 'leaving turns the microphone off'); await p.waitForTimeout(9500); ok(await has(p, 'h1') && !await has(p, '.fb'), 'and nothing turns up later');
    }
  ].map(f => f()));
});
