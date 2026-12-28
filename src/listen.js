/* MammaLingo: listening to the learner, with the speech recognition that comes with the browser. It knows no language.
   Tried on an iPhone (iOS 27.2) and in Edge in December 2026:
   - An iPhone can start to listen and then hear nothing (https://bugs.webkit.org/show_bug.cgi?id=321436). Three things are said to help,
     and the page does them on iPhones and iPads. It speaks just before it listens: almost silently and under a beep, or "Your turn"
     aloud after a turn in which nothing was heard. It says nothing while the browser still listens, which goes on for seconds after the
     learner has finished. And it lets each turn run out by itself before the next one starts. Only a turn that does not end is cut short.
   - Browsers notice late, or never, that someone has finished. So the page decides that itself, and marks the answer without waiting. */
const hearing = (() => {
  const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition, synth = window.speechSynthesis, ua = navigator.userAgent;
  const apple = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);      // every browser there is Safari underneath
  const PAUSE = 3000, SILENCE = 9000, ASKING = 30000;      // after the last word; when nothing is heard; while the browser asks for the microphone
  const LATE = 7000, DEAF = 12000;                         // on iPhones, how long a turn may take to end: after its last word, or from its start when it heard nothing
  const TROUBLE = {'not-allowed': 'denied', 'service-not-allowed': 'denied', 'audio-capture': 'denied', network: 'offline', 'language-not-supported': 'unsupported', 'no-speech': 'silent'};
  const log = [];                                          // what happened in the last turns, for finding out why one went wrong
  let live = null, turn = null, aloud = false, held = 0;   // what the browser is still busy with, the turn we care about, whether to speak up before the next, and what waits for the browser

  /* Does something once the browser has stopped listening. Only the last thing asked for is kept. */
  function free(go) {
    clearTimeout(held);
    if (!live) return go();
    if (Date.now() > live.limit) {
      if (live.cut) { live = null; return go(); }
      live.cut = true; live.limit = Date.now() + 1000; live.note('cut short'); try { live.rec.abort(); } catch (e) { /* had ended */ }
    }
    held = setTimeout(free, 50, go);
  }
  function drop() { clearTimeout(held); if (turn) turn.leave(); }      // forget the turn, for example because the learner went on
  /* Listens for one sentence. on.beep(): make the sound that comes before listening, on iPhones. on.ready(): speak now. on.words(text): all that was heard so far. on.end(how, text): 'pause' or 'done' after
     words, otherwise 'silent', 'denied', 'offline', 'unsupported' or 'failed'. Returns the turn; done() ends it. */
  function listen(lang, on) {
    drop(); if (synth && (synth.speaking || synth.pending)) synth.cancel();
    const asked = Date.now(), events = [], note = what => { events.push((Date.now() - asked) + ' ' + what); };
    log.push({at: new Date().toTimeString().slice(0, 8), lang, events}); if (log.length > 40) log.shift();
    let over = false, timer = 0, heard = '', rec = null, again = true;
    const leave = () => { over = true; clearTimeout(timer); if (turn === me) turn = null; if (rec && !apple) { if (live && live.rec === rec) live.limit = Date.now() + 1500; try { rec.abort(); } catch (e) { /* had ended */ } } };
    const end = how => { if (!over) { note('page: ' + how); leave(); aloud = !heard; on.end(how, heard); } };
    const wait = (ms, how) => { clearTimeout(timer); timer = setTimeout(end, ms, how); };
    const begin = () => {
      if (over) return;
      const r = rec = new Recognizer(), mine = live = {rec: r, note, limit: Date.now() + ASKING, cut: false}, last = ms => { if (!mine.cut) mine.limit = Date.now() + ms; };
      r.lang = lang; r.interimResults = true; r.maxAlternatives = 1; r.continuous = !apple;      // otherwise Edge stops at a comma
      ['audiostart', 'soundstart', 'speechstart', 'speechend', 'soundend', 'audioend', 'nomatch'].forEach(k => { r['on' + k] = () => note(k); });
      r.onstart = () => { note('start'); last(DEAF); if (!over && !heard) { on.ready(); wait(SILENCE, 'silent'); } };
      r.onresult = e => {
        const t = Array.from(e.results, x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim();
        note('"' + t + '"');
        if (!over && t && t !== heard) { heard = t; last(LATE); wait(PAUSE, 'pause'); on.words(t); }
      };
      r.onerror = e => {
        note('error ' + e.error); if (over || r !== rec) return;
        if (e.error === 'aborted' && again && !heard) { again = false; rec = null; setTimeout(() => { if (!over) free(() => cue(true)); }, 400); return; }
        end(TROUBLE[e.error] || (heard ? 'pause' : 'failed'));
      };
      r.onend = () => { note('end'); if (live === mine) live = null; if (r === rec) end(heard ? 'pause' : 'silent'); };
      wait(ASKING, 'silent');
      try { r.start(); } catch (e) { note('refused'); live = null; end('failed'); }
    };
    /* told: the learner has already been told to speak, so do not say it twice. */
    const cue = told => {
      if (over) return; if (!apple || !synth) return begin();
      const loud = aloud && !told; let said = false; const go = how => { if (!said) { said = true; note('voice ' + how); begin(); } };
      const u = me.voice = new SpeechSynthesisUtterance(loud ? 'Your turn.' : 'OK');      // held, so the browser cannot drop it
      if (!loud) u.volume = 0.02; if (!loud && !told) on.beep();
      note(loud ? 'says your turn' : told ? 'faint voice' : 'beep and faint voice');
      u.lang = 'en-US'; u.onend = () => go('ended'); u.onerror = () => go('failed'); setTimeout(go, 2500, 'too slow'); synth.speak(u);
    };
    const me = turn = {leave, done: () => end('done')};
    if (live) note('waits for the turn before');
    free(() => cue(false)); return me;
  }
  const report = () => log.length ? ['MammaLingo microphone log', ua].concat(log.map((x, i) => (i + 1) + '. ' + x.at + ' ' + x.lang + ': ' + x.events.join(' | '))).join('\n') : '';
  return {usable: () => !!Recognizer, listen, drop, free, report, busy: () => apple && !!live};
})();
