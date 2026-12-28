/* Saying sentences aloud. A stand-in for the browser's speech recognition replays what an iPhone and Edge were seen to do. */
'use strict';
const {run, has, text} = require('./helper.js');

/* window.__plan says how the next turns go; when it is empty the learner speaks well. window.__turns records what the page did. */
const EAR = iphone => `window.__plan = []; window.__turns = []; ${iphone ? "Object.defineProperty(navigator, 'userAgent', {get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Version/27.2 Safari/604.1'});" : ''}
window.SpeechRecognition = window.webkitSpeechRecognition = class {
  start() {
    const said = window.__log.filter(x => x[0] === 'say').pop(), plan = window.__plan.shift() || 'well', me = this; let late = 40;
    window.__turns.push({plan, lang: this.lang, after: said && said[1], continuous: this.continuous});
    const at = (ms, f) => setTimeout(f, late += ms), on = (k, e) => at(15, () => me['on' + k] && me['on' + k](e || {}));
    const hear = t => on('result', {results: t.map((x, i) => Object.assign([{transcript: x, confidence: 0}], {isFinal: i < t.length - 1}))});
    if (plan === 'denied') { on('error', {error: 'not-allowed'}); return on('end'); }
    if (plan === 'offline') { on('start'); on('error', {error: 'network'}); return on('end'); }
    on('start'); if (plan === 'aborted') { on('error', {error: 'aborted'}); return on('end'); }
    if (plan === 'deaf') return;                                       // iPhone: it starts, and that is all
    const words = window.__sentence().split(' ');
    if (plan === 'well') return words.forEach((w, i) => hear([words.slice(0, i + 1).join(' ')]));      // and never says that it has finished
    if (plan === 'pieces') return words.forEach((w, i) => hear(words.slice(0, i + 1)));                // one result for each word, as Edge does after a pause
    if (plan === 'half') return hear([words.slice(0, -1).join(' ')]);
    if (plan === 'near') { const k = words.reduce((b, w, i) => w.length > words[b].length ? i : b, 0); words[k] = words[k].slice(0, -1) + (words[k].endsWith('i') ? 'e' : 'i'); hear([words.join(' ')]); return on('end'); }
  }
  stop() { window.__turns.push({cut: 'stop'}); } abort() { window.__turns.push({cut: 'abort'}); setTimeout(() => this.onend && this.onend(), 5); }
};
window.__sentence = () => {                                            // the sentence asked for, the way recognition writes it: no commas, numbers as digits
  const en = document.querySelector('.en-prompt'), w = IPP.ALL.find(w => IPP.tilesOf(w) && (en ? (w.sentence ? w.sEn : w.en) === en.textContent : (w.sentence || w.it) === document.querySelector('.spoken').textContent.trim()));
  return IPP.tilesOf(w).map(t => { const n = IPP.ALL.find(x => x.pos === 'num' && x.it === t); return n ? n.pic : t; }).join(' ');
};`;

run('speaking', async T => {
  const ok = T.ok, tap = (p, t) => p.locator('.zone button', {hasText: t}).click(), status = p => text(p, '.heard'), done = p => p.locator('.fb').waitFor({timeout: 20000}), next = p => p.locator('.after .btn.primary').click();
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
        const words = (await p.evaluate(() => window.__sentence())).split(' ').length, t = Date.now(); await tap(p, 'Speak'); await done(p);
        if (Date.now() - t > 1500 + words * 100) slow++; if (await has(p, '.fb.good')) right++; await next(p);
      }
      ok(right === 10 && await T.over(p), 'ten sentences said well are all right', {right});
      ok(!slow, 'and marked at once, not when the browser says so', {slow});
      ok((await turns(p)).filter(t => t.plan).every(t => t.lang === {it: 'it-IT', hr: 'hr-HR'}[T.lang] && t.continuous && t.after !== 'Your turn.'), 'it listens to the right language, and through pauses');
      ok(before === await p.evaluate(() => JSON.stringify(IPP.S().items)), 'the review schedule is left alone');
    },
    async () => {                                                      // an iPhone that is deaf at first
      const p = await open(READ, {iphone: true, plan: ['deaf', 'aborted', 'well', 'well']}); await tap(p, 'Speak'); await p.locator('.heard.on').waitFor(); await T.shot(p, 'speaking');
      await p.locator('.zone button', {hasText: 'Try again'}).waitFor({timeout: 15000}); ok(/Nothing was heard/.test(await status(p)), 'iPhone: silence is noticed', await status(p));
      await tap(p, 'Try again'); await done(p); ok(await has(p, '.fb.good'), 'iPhone: the next try works, even when the turn before gets in its way');
      await next(p); await tap(p, 'Speak'); await done(p); const t = await turns(p);
      ok(t.length === 4 && t.every(x => x.after === 'Your turn.' && !x.continuous), 'iPhone: the page speaks before each turn', t); ok(!t.some(x => x.cut), 'iPhone: no turn is ever cut short');
      await next(p); await tap(p, 'Speak'); await p.click("button:has-text('End')"); await p.waitForTimeout(1500); ok(!(await turns(p)).some(x => x.cut), 'iPhone: not even by leaving');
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
    async () => {
      const p = await open(SAY, {width: 320, plan: ['deaf']}); await T.shot(p, 'say'); await tap(p, 'Speak'); await p.locator('.heard.on').waitFor(); ok(!await T.wide(p), 'nothing is too wide at 320 px');
      await p.click("button:has-text('End')"); ok((await turns(p)).some(x => x.cut === 'abort'), 'leaving turns the microphone off'); await p.waitForTimeout(9500); ok(await has(p, 'h1') && !await has(p, '.fb'), 'and nothing turns up later');
    }
  ].map(f => f()));
});
