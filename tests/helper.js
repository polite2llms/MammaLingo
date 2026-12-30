/* Shared by every test: serves the built page, opens a browser, answers questions, prints PASS and FAIL. */
'use strict';
const fs = require('fs'), http = require('http'), path = require('path');
const DIST = path.join(__dirname, '..', 'dist', 'index.html');
const DONE = {it: 'Fatto.', hr: 'Gotovo.'};            // the heading at the end of a session

function playwright() {
  for (const name of [process.env.PLAYWRIGHT, 'playwright', 'playwright-core']) {
    try { if (name) return require(name); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  }
  console.error('Playwright is missing. Run: npm install --no-save playwright-core'); process.exit(2);
}
function launch(kind) {
  const chrome = [process.env.CHROMIUM, process.env.CHROME_PATH, '/usr/bin/google-chrome'].find(f => f && fs.existsSync(f));
  const exe = kind === 'webkit' ? process.env.WEBKIT : chrome;
  return playwright()[kind].launch(exe ? {executablePath: exe} : {});
}
/* Over http and not file://, where headless Chromium sometimes loses localStorage on reload. */
function serve(files) {
  const server = http.createServer((req, res) => {
    const f = files[req.url.split('?')[0]];
    res.writeHead(f ? 200 : 404, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}); res.end(f ? fs.readFileSync(f) : '');
  });
  return new Promise(go => server.listen(0, '127.0.0.1', () => go({url: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close()})));
}

/* A device with an Italian and a Croatian voice. Everything spoken and every note of the chime goes into window.__log. */
const VOICES = `window.__log = []; (() => {
  const v = [{lang: 'it-IT', name: 'Test', voiceURI: 't'}, {lang: 'hr-HR', name: 'Test2', voiceURI: 't2'}];
  Object.defineProperty(window, 'speechSynthesis', {value: {getVoices: () => v, speak: u => { if (window.__live) window.__turns.push({over: u.text}); window.__log.push(['say', u.text, Math.round(performance.now()), u.volume]); setTimeout(() => u.onend && u.onend(), 10); }, cancel() {}, addEventListener() {}, speaking: false, pending: false}});
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  const st = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t) { window.__log.push(['note', Math.round(this.frequency.value), Math.round(performance.now())]); return st.call(this, t); };
})();`;
const NO_VOICE = "Object.defineProperty(window, 'speechSynthesis', {value: undefined}); delete window.SpeechSynthesisUtterance;";

/* window.__plan says how the next turns go; when it is empty the learner speaks well. window.__turns records what the page did.
   An iPhone goes on listening for a while (__lag), and refuses a new turn until then. Speaking in that time is recorded as over, and a refused turn as clash. */
const EAR = iphone => `window.__plan = []; window.__turns = []; window.__lag = 1500; window.__live = null; const IPHONE = ${!!iphone}; ${iphone ? "Object.defineProperty(navigator, 'userAgent', {get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Version/27.2 Safari/604.1'});" : ''}
window.SpeechRecognition = window.webkitSpeechRecognition = class {
  start() {
    if (window.__live) { const old = window.__live; window.__turns.push({clash: true}); setTimeout(() => { this.onerror && this.onerror({error: 'aborted'}); this.onend && this.onend(); old.over(); }, 20); return; }
    if (IPHONE) window.__live = this;
    const since = window.__log.splice(0), said = since.filter(x => x[0] === 'say').pop(), plan = window.__plan.shift() || 'well', me = this; let late = 40;
    window.__spoken = 0; const spoken = () => setTimeout(() => { window.__spoken = performance.now(); }, late);      // when the last word was heard
    const finish = ms => setTimeout(() => me.over(), late += ms);
    window.__turns.push({plan, lang: this.lang, after: said && said[1], quiet: !!said && said[3] > 0 && said[3] < 0.1, beep: since.some(x => x[0] === 'note' && x[1] === 440), continuous: this.continuous});
    const at = (ms, f) => setTimeout(f, late += ms), on = (k, e) => at(15, () => me['on' + k] && me['on' + k](e || {}));
    const hear = t => on('result', {results: t.map((x, i) => Object.assign([{transcript: x, confidence: 0}], {isFinal: i < t.length - 1}))});
    if (plan === 'denied') { on('error', {error: 'not-allowed'}); return finish(15); }
    if (plan === 'offline') { on('start'); on('error', {error: 'network'}); return finish(15); }
    on('start'); if (plan === 'aborted') { on('error', {error: 'aborted'}); return finish(15); }
    if (plan === 'deaf') return;                                       // iPhone: it starts, and that is all
    const words = window.__sentence().split(' ');
    if (plan === 'well' || plan === 'endless') { words.forEach((w, i) => hear([words.slice(0, i + 1).join(' ')])); spoken(); if (IPHONE && plan === 'well') finish(window.__lag); return; }      // endless, and any other browser: never says that it has finished
    if (plan === 'pieces') { words.forEach((w, i) => hear(words.slice(0, i + 1))); return spoken(); }                // one result for each word, as Edge does after a pause
    if (plan === 'half') return hear([words.slice(0, -1).join(' ')]);
    if (plan === 'near') { const k = words.reduce((b, w, i) => w.length > words[b].length ? i : b, 0); words[k] = words[k].slice(0, -1) + (words[k].endsWith('i') ? 'e' : 'i'); hear([words.join(' ')]); return finish(15); }
  }
  over() { if (window.__live === this) window.__live = null; if (!this.ended) { this.ended = true; if (this.onend) this.onend(); } }
  stop() { window.__turns.push({cut: 'stop'}); } abort() { window.__turns.push({cut: 'abort'}); setTimeout(() => this.over(), 5); }
};
window.__sentence = () => {                                            // the sentence asked for, the way recognition writes it: no commas, numbers as digits
  const en = document.querySelector('.en-prompt'), w = IPP.ALL.find(w => IPP.tilesOf(w) && (en ? (w.sentence ? w.sEn : w.en) === en.textContent : (w.sentence || w.it) === document.querySelector('.spoken').textContent.trim()));
  return IPP.tilesOf(w).map(t => { const n = IPP.ALL.find(x => x.pos === 'num' && x.it === t); return n ? n.pic : t; }).join(' ');
};`;

/* In the page: the right answer to the question on screen. An option's number, or the text to type. */
const SOLVE = () => {
  const $ = s => { const e = document.querySelector(s); return e && e.textContent; }, C = IPP.clean;
  const opts = [...document.querySelectorAll('.optb .t')].map(e => e.textContent), typed = !!document.querySelector('#answer');
  const give = list => { if (typed) return list[0]; for (const a of list) { const i = opts.findIndex(o => C(o) === C(a)); if (i >= 0) return i; } return -1; };
  if ($('.vp')) {
    const inf = $('.vp .hw'), who = $('.vp-who') || '', tn = Object.keys(IPP.tenses).find(k => IPP.tenses[k] === $('.instr'));
    if (!tn) return give([IPP.conj(inf)[IPP.PRON.indexOf(who)]]);
    return give(IPP.tense(inf, tn).slots.filter(s => (s.who + (s.by ? ' ' + s.by : '')) === who).map(s => s.form));
  }
  if ($('.gq')) return give(IPP.LESS.grammar.concat(IPP.LESS.verbs).flatMap(l => l.questions || []).filter(q => q.q === $('.gq')).map(q => q.a));
  if ($('.cloze')) return give(IPP.ALL.filter(w => w.sIt && w.sEn === $('.ex-en') && C(w.sIt.replace(/\{[^}]*\}/, ' ')) === C($('.cloze'))).map(w => w.target));
  if ($('.listen')) { const said = window.__log.filter(x => x[0] === 'say').pop()[1], ws = IPP.ALL.filter(w => C(w.it) === C(said)); return typed ? ws[0].it : give(ws.map(w => w.en)); }
  if ($('.card .hw')) return give(IPP.ALL.filter(w => w.it === $('.card .hw')).map(w => w.en));
  return give(IPP.ALL.filter(w => w.en === $('.en-prompt')).map(w => w.it));
};
/* In the page: the tiles of the sentence on screen, in order. */
const TILES = () => {
  const have = [...document.querySelectorAll('.bank .tile')].map(t => t.textContent), C = IPP.clean, en = document.querySelector('.en-prompt');
  const said = window.__log.filter(x => x[0] === 'say').map(x => C(x[1])).slice(-1);
  for (const w of IPP.ALL) {
    const t = IPP.tilesOf(w);
    if (!t || (en ? (w.sentence ? w.sEn : w.en) !== en.textContent : !said.includes(C(w.sentence || w.it)))) continue;
    const pool = have.slice();
    if (t.every(x => { const i = pool.indexOf(x); if (i < 0) return false; pool.splice(i, 1); return true; })) return t;
  }
  return null;
};
const has = async (p, sel) => (await p.locator(sel).count()) > 0;
const text = async (p, sel) => (await has(p, sel)) ? (await p.locator(sel).first().textContent()).trim() : '';      // textContent: innerText would give the capitals of the styling
const exactly = t => new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');

/* Waits until the page has been drawn. Only then does a sentence have its full height, and the words their places. */
const drawn = p => p.evaluate(async () => { for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); });
/* Where the words to choose from are on the page. */
const places = async p => { await drawn(p); return p.evaluate(() => [...document.querySelectorAll('.bank .tile')].map(t => { const r = t.getBoundingClientRect(); return Math.round(r.left + scrollX) + ',' + Math.round(r.top + scrollY); }).join(' ')); };

/* Answers the question on screen, right or wrong, and says what it was. still: no word moved while a sentence was built. */
async function answer(p, right = true) {
  const instr = await text(p, '.instr'), gq = await text(p, '.gq'), stuck = async () => { throw Error('No answer found for: ' + await p.locator('.card').innerText()); };
  const word = gq ? 'grammar' : await has(p, '.vp') ? 'verb' : 'word'; let kind = word, still = true;
  if (await has(p, '.zone .mic')) {
    kind = await has(p, '.en-prompt') ? 'sentence-say' : 'sentence-read';
    await (right ? p.locator('.zone .mic') : p.locator('.zone button', {hasText: 'Show me'})).click(); await p.locator('.fb').waitFor({timeout: 20000});
  } else if (await has(p, '.bank .tile')) {
    kind = await has(p, '.en-prompt') ? 'sentence-en' : 'sentence-ear';
    const sol = await p.evaluate(TILES) || await stuck();
    const before = await places(p);
    for (const t of right ? sol : sol.slice().reverse()) await p.locator('.bank .tile:not(.used)').filter({hasText: exactly(t)}).first().click();
    still = before === await places(p);
    await p.click("button:has-text('Check')");
  } else if (await has(p, '.optb')) {
    const i = await p.evaluate(SOLVE); if (i < 0) await stuck();
    await p.locator('.optb').nth(right ? i : (i + 1) % await p.locator('.optb').count()).click();
  } else if (right) {
    const a = await p.evaluate(SOLVE); if (typeof a !== 'string') await stuck();
    await p.fill('#answer', a); await p.click(".typed button:has-text('Check')");
  } else await p.click("button:has-text('Show me')");
  const good = await has(p, '.fb.good');
  return {kind, instr, gq, good, still, card: good === right ? '' : await p.locator('.card').innerText()};
}
const next = p => p.locator('.after .btn.primary').click();

/* Runs a test for each language asked for. Words on the command line: it, hr, webkit; both languages and Chromium if left out. */
async function run(name, test) {
  const args = process.argv.slice(2), kind = args.includes('webkit') ? 'webkit' : 'chromium', langs = args.filter(a => DONE[a]);
  let fails = 0;
  for (const lang of langs.length ? langs : Object.keys(DONE)) {
    console.log(`== ${name}: ${lang}, ${kind}`);
    const server = await serve({'/': DIST}), browser = await launch(kind), errs = [];
    const T = {
      lang, kind, url: server.url,
      ok(cond, what, more) { if (!cond) fails++; console.log(cond ? 'PASS' : 'FAIL', what, more === undefined || cond && Array.isArray(more) && !more.length ? '' : JSON.stringify(more)); },
      /* o.width, o.script (runs before the page), o.saved (localStorage to start with), o.voice: false for a device without one, o.dark */
      async page(o = {}) {
        const width = o.width || 390, c = await browser.newContext({viewport: {width, height: 844}, isMobile: width < 700, hasTouch: width < 700, deviceScaleFactor: 2, colorScheme: o.dark ? 'dark' : 'light'});
        await c.addInitScript(o.voice === false ? 'window.__log = [];' + NO_VOICE : VOICES); await c.addInitScript(EAR()); if (o.script) await c.addInitScript(o.script);
        const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e)));
        await p.goto(server.url); await p.evaluate(s => { for (const k in s) localStorage.setItem(k, s[k]); }, Object.assign({'mammalingo.lang': lang}, o.saved));
        await p.reload(); await p.waitForTimeout(250); return p;
      },
      async go(p, hash) {                              // by way of another screen, so that the same address opens afresh
        await p.evaluate(h => { location.hash = h; }, hash === '#words' ? '#grammar' : '#words'); await p.waitForTimeout(40);
        await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(80);
      },
      over: p => has(p, `h1:has-text('${DONE[lang]}')`),
      async finish(p, right = () => true) {            // answers until the summary; right(n) says whether to get question n right
        const seen = [];
        while (!(await T.over(p))) {
          if (seen.length > 200) throw Error('The session does not end');
          seen.push(await answer(p, right(seen.length))); await next(p);
        }
        return seen;
      },
      wide: p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      async shot(p, file) { if (process.env.SHOTS) await p.screenshot({path: path.join(process.env.SHOTS, `${kind}-${lang}-${file}.png`), fullPage: true}); }
    };
    try { await test(T); T.ok(!errs.length, 'no errors on the page', errs); }
    catch (e) { fails++; console.log('FAIL the test stopped:', e.stack || e); }
    await browser.close(); server.close();
  }
  console.log(fails ? `${name}: ${fails} FAILED` : `${name}: ALL PASSED`); process.exitCode = fails ? 1 : 0;
}
module.exports = {run, answer, next, has, text, drawn, TILES, EAR, launch, serve, DIST};
