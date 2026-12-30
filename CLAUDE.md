# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

MammaLingo is a study tool for beginner Italian and Croatian, built into one self-contained HTML page. `README.md` covers the file layout, the vocabulary format, deployment, and saved progress; read it first. This file adds what is easy to get wrong.

## Commands

    python3 build.py                              # validate the vocabulary and write dist/index.html
    python3 build.py --check                      # validate only
    node --check src/core.js                      # syntax check for one source file
    npm install --no-save playwright-core         # once, for the tests
    node tests/run.js                             # every test in both languages; build first
    node tests/tenses.js hr                       # one test, one language; add webkit for Safari's engine
    python3 -m http.server 8765 --directory dist  # then open http://127.0.0.1:8765/

The page itself has no dependencies, and there is no linter. `dist/index.html` is committed, so rebuild it and include it with every change to `src/` or `data/`.

The tests drive the built page in a browser. `tests/helper.js` serves the page, starts the browser and can answer any question on screen; each test is a `run(name, async T => …)`. The README says where Chrome and WebKit are looked for.

- The running course is the global `IPP`, so a page script can call `IPP.makeQ(word, type)`, `IPP.verbQ(inf, i, typed, tense)`, `IPP.tense(inf, tense)` and so on. `core.js` ends with the list of what is exported; calling anything else throws.
- iPhones are the main target for Croatian, so run the tests in WebKit too when it is available, and say so when it was not.
- After changing shared code, run `tests/compare.js` against the previous build. It shows whether the other language moved.

## Working here

- Work directly on `main`; feature branches are not needed. A cloud session that was given its own branch should stay on it. Anything that reaches `main` deploys the live site, so ask before pushing or merging there.
- The repository is public. Commit with the owner's GitHub no-reply address, as the existing commits do, and never put a personal or work email address in a commit or a file.
- A native speaker has checked the points of the Croatian that were in doubt, not every sentence. When you are unsure of any Croatian you write, say so, and add it to `review/flags.js` so that it can be checked too.

## Architecture

`build.py` joins the scripts into one scope, in the order of its `JS` list: `text.js`, `listen.js`, the lessons, the language files, `core.js`, `ui.js`. There are no modules, so top-level names are shared by all files, and the text `</script` must not appear in any of them.

- `lessons-*.js` and `lang-*.js` register themselves as `LESSONS.<code>` and `LANGS.<code>`.
- `makeCourse(L)` in `core.js` turns one language object into a course with its own words, saved progress, schedule, speech and question builders. `core.js` knows no language: anything that differs between them belongs on the `L` object, and both language files must provide it.
- `ui.js` holds the screens. `A` (also `IPP`) is the course in use, and `useLanguage(code)` switches it. Screens are hash routes, such as `#verbo-<lesson id>`.
- A study session is a list of steps, and each step makes its question when it is shown. Questions are plain objects; `renderQ` in `ui.js` draws all of them.

### Saved progress depends on these

People have progress in their browsers, and nothing migrates it. Do not change:

- the storage keys (`key` in each language file);
- word ids, which `build.py` derives from the headword and part of speech;
- lesson ids and the infinitives in verb results. Results are stored as `infinitive|person` for the present and `infinitive|slot|tense` for other tenses, so the order of the slots a tense returns (`WHO` in the language files) matters too.

The page is often open in several tabs, and each holds its own copy. `saveLocal()` therefore merges with what is stored before it writes, and of each record the one with the newer `t` wins. Anything new that is saved needs a `t` too, and settings go through `setOpt`.

Add new lessons at the end of their list, and leave existing lessons and questions in order: notes from the review page (`review/`) refer to them by position. In those notes `[W13.3]` is unit 13, word 3, `[Q:buducnost.2]` is the second question of that lesson, and `[T:buducnost]` is its text. All count from 1.

### Verbs

The present tense comes from `conj` and the endings tables. The past, future and conditional come from `tense(inf, tense)`, which returns `cells` for the table and `slots` for the forms a drill asks about, or `null` when the verb has none. `alts` on a slot are other correct answers, such as *ja ću vidjeti* for *vidjet ću*.

Nothing may ask about the past, future or conditional until the learner knows the basics of the present. `presentKnown()` decides that, and the grab bag, the sentence exercises and the lesson pages all respect it. If a new example sentence uses one of these tenses, add its word id to `later` in the language file.

### Speaking

`listen.js` works around what iPhones were seen to do; its opening comment has the details. On iPhones and iPads the page must speak just before it listens (almost silently, with a beep to hear instead), must not speak or start another turn until the browser has fired `end`, and must not call `stop()` or `abort()` except on a turn that never ends: otherwise later turns can hear nothing. `hearing.free(go)` waits for that, and `speech.say` uses it. Mark the answer without waiting, because `end` can take seconds or not come at all. *Copy microphone log* on the Sentences screen shows what the browser did; ask for it when a turn goes wrong. `judgeSpoken` in `core.js` marks what was heard, and recognition writes numbers as digits.

`tests/speaking.js` only replays that behaviour with a stand-in. Changes to `listen.js` need a try on a real iPhone, so say so when that has not been done.

### Croatian word order

Short words such as *sam*, *se* and *ću* must come second in the clause. `orders()` in `lang-hr.js` works out every order to accept from the slashes in the example sentence. After changing it or adding slashes, run `node tests/print.js hr orders` and read them, because wrong ones are easy to let through.

### Learner-facing text

Where textbook grammar and everyday speech differ, teach the textbook form, and make it the expected answer. This also goes for a native speaker's review notes that suggest a colloquial form.

On word cards the translation must stay clearly larger than the example text, just below the size of the word itself. Long translations shrink to fit beside the picture (`--n` and `--fit` in `styles.css`).
