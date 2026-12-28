/* MammaLingo: listening to the learner, with the speech recognition that comes with the browser. It knows no language.
   Tried on an iPhone (iOS 27.2) and in Edge in December 2026:
   - An iPhone can start to listen and then hear nothing (https://bugs.webkit.org/show_bug.cgi?id=321436). Right after the page had spoken
     it always heard, so on iPhones and iPads the page says "Your turn" first. Cutting a turn short is said to leave all later ones deaf,
     so there it is never done: the old turn runs out by itself, and nobody listens to it any more.
   - Browsers notice late, or never, that someone has finished. So the page decides that itself. */
const hearing = (() => {
  const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition, synth = window.speechSynthesis, ua = navigator.userAgent;
  const apple = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);      // every browser there is Safari underneath
  const PAUSE = 3000, SILENCE = 9000, ASKING = 30000;      // after the last word; when nothing is heard; while the browser asks for the microphone
  const TROUBLE = {'not-allowed': 'denied', 'service-not-allowed': 'denied', 'audio-capture': 'denied', network: 'offline', 'language-not-supported': 'unsupported', 'no-speech': 'silent'};
  let live = null, turn = null;                            // what the browser is still busy with, and the turn we care about

  function drop() { if (turn) turn.leave(); }              // forget the turn, for example because the learner went on
  /* Listens for one sentence. on.ready(): speak now. on.words(text): all that was heard so far. on.end(how, text): 'pause' or 'done' after
     words, otherwise 'silent', 'denied', 'offline', 'unsupported' or 'failed'. Returns the turn; done() ends it. */
  function listen(lang, on) {
    drop(); if (synth && (synth.speaking || synth.pending)) synth.cancel();
    let over = false, timer = 0, heard = '', rec = null, again = true;
    const leave = () => { over = true; clearTimeout(timer); if (turn === me) turn = null; if (rec && !apple) try { rec.abort(); } catch (e) { /* had ended */ } };
    const end = how => { if (!over) { leave(); on.end(how, heard); } };
    const wait = (ms, how) => { clearTimeout(timer); timer = setTimeout(end, ms, how); };
    const begin = () => {
      if (over) return;
      const r = rec = live = new Recognizer();
      r.lang = lang; r.interimResults = true; r.maxAlternatives = 1; r.continuous = !apple;      // otherwise Edge stops at a comma
      r.onstart = () => { if (!over && !heard) { on.ready(); wait(SILENCE, 'silent'); } };
      r.onresult = e => {
        const t = Array.from(e.results, x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim();
        if (!over && t && t !== heard) { heard = t; wait(PAUSE, 'pause'); on.words(t); }
      };
      r.onerror = e => {
        if (over || r !== rec) return;
        if (e.error === 'aborted' && again && !heard) { again = false; rec = null; setTimeout(cue, 400); return; }      // the turn before was in the way
        end(TROUBLE[e.error] || (heard ? 'pause' : 'failed'));
      };
      r.onend = () => { if (live === r) live = null; if (r === rec) end(heard ? 'pause' : 'silent'); };
      wait(ASKING, 'silent');
      try { r.start(); } catch (e) { live = null; end('failed'); }
    };
    const cue = () => {
      if (over) return; if (!apple || !synth) return begin();
      let said = false; const go = () => { if (!said) { said = true; begin(); } };
      const u = me.voice = new SpeechSynthesisUtterance('Your turn.');      // held, so the browser cannot drop it
      u.lang = 'en-US'; u.onend = u.onerror = go; setTimeout(go, 2500); synth.speak(u);
    };
    const queue = n => { if (live && n && !over) setTimeout(queue, 250, n - 1); else cue(); };      // give the turn before up to 1.5 s to run out
    const me = turn = {leave, done: () => end('done')};
    queue(6); return me;
  }
  return {usable: () => !!Recognizer, listen, drop};
})();
