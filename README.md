# MammaLingo

A study tool for beginner Italian and Croatian that builds into one self-contained HTML page. The language is chosen at the top of the page, and each one keeps its own progress. A native speaker has checked the doubtful points of the Croatian.

## Layout

- `data/it/`, `data/hr/`: the vocabulary of each language in `v1.txt` … `v5.txt`, one word per line, grouped into units by `##` header lines. Unit 5 in one language matches unit 5 in the other.
  Fields are separated by `|`: part of speech, the word, English, picture, example sentence (the word being taught in `{braces}`), its translation, and an optional note.
  In Croatian sentences, slashes mark the parts that can change places: `Danas/{pada}/snijeg.` The page removes them, and "Build from English" accepts every order they allow.
- `src/lessons-it.js`, `src/lessons-hr.js`: the grammar and verb lessons, with their practice questions.
- `src/lang-it.js`, `src/lang-hr.js`: everything particular to one language: verb endings, the past, future and conditional, adjective forms, articles, word order, greetings, special letters, voice.
- `src/text.js`: small text helpers.
- `src/listen.js`: listening to the learner with the browser's own speech recognition.
- `src/core.js`: a course in one language: data loading, saved progress, the review schedule, speech, and question builders.
- `src/ui.js`: the screens, the study runner and the language selector.
- `src/styles.css`, `src/template.html`: styling and the page shell.
- `build.py`: checks the vocabulary (field counts, duplicate ids, Italian articles, Croatian noun endings), then writes `dist/index.html`.
- `tests/`: browser tests of the built page, described under Test.
- `review/`: the page on which a native speaker checks the Croatian. `node review/build.js` makes it from the current course and from the doubtful points in `flags.js`.
- `dist/mic-test.html`: a temporary page, written by hand, that tries out speech recognition on a phone. Nothing links to it, but it is published with the rest.
- `.github/workflows/pages.yml`: builds the page and publishes it to GitHub Pages.

## Build

    python3 build.py           # validate and write dist/index.html
    python3 build.py --check   # validate only

## Test

The tests open `dist/index.html` in a browser, so build first. They need Node, [Playwright](https://playwright.dev/) and Chrome:

    npm install --no-save playwright-core
    node tests/run.js                  # everything, in both languages; takes a few minutes
    node tests/tenses.js hr            # one test, one language
    node tests/run.js webkit           # the same in Safari's engine

- Chrome is looked for in `CHROMIUM`, in `CHROME_PATH` and at `/usr/bin/google-chrome`; otherwise Playwright's own copy is used (`npx playwright-core install chromium`). WebKit comes from `npx playwright-core install webkit`, or from the program named in `WEBKIT`. `PLAYWRIGHT` can name another copy of Playwright.
- `SHOTS=some/folder` saves pictures of the screens there.
- `tests/compare.js` compares every word, form and question with an earlier build, and `tests/print.js` prints verb forms and accepted word orders for proofreading.

## Deploy

Every push to `main` runs `build.py` and publishes `dist/` to GitHub Pages at <https://polite2llms.github.io/MammaLingo/>. If the vocabulary checks fail, nothing is published. The workflow can also be started by hand from the Actions tab.

One-time setup on GitHub: under Settings → Pages, set Source to "GitHub Actions". On the GitHub Free plan the repository must be public.

The workflow builds its own copy, so the committed `dist/index.html` is not what gets published.

## Things to know

- Progress is saved in the browser, under `italiano-piano-piano.v1` for Italian and `mammalingo.hr.v1` for Croatian. Keep those keys, or existing progress will not load. `mammalingo.lang` remembers the language last chosen.
- Practice on the past, the future and the conditional opens after ten right answers in each basic present-tense lesson (`basics` in the language file, `ENOUGH` in `core.js`), or when the learner says they know the present already. The lessons themselves can always be read. The grab bag then uses only the tenses already practised. An example sentence in the past or future is not asked for word by word before that: list its word id under `later` in the language file.
- A backup code belongs to one language and is refused in the other. Codes made before Croatian was added count as Italian.
- Safari deletes a site's saved data after seven days of browser use without a visit. A site added to the Home Screen is exempt, according to WebKit.
- Browsers keep that storage separate for each site and each device. To move progress, including from the original Claude artifact, use "Copy a backup code" on the Progress tab and restore it in the other place.
- Word ids come from the headword plus its part of speech (`il-cane.n`). Changing a headword changes its id and orphans its saved progress.
- Inside Claude the page also uses `window.claude` for account syncing and Claude's voice, and `<claude-header>` for the top bar. On GitHub Pages those are simply absent: progress stays in the browser and does not sync between devices, and speech uses the device's own voice for the language. Without one, the listening exercises are switched off.
- The speaking exercises use the browser's speech recognition, which usually sends the sound to the browser's maker. Chrome, Edge and Safari have it; Firefox does not, and there the learner compares for themselves. It needs a secure page, so it works on GitHub Pages and on `localhost`, but not inside Claude, where pages may not use the microphone. Spoken answers do not change the review schedule.
- The fonts load from Google Fonts. For offline use they need to be bundled, and the page needs a service worker, a web app manifest and Home Screen icons. None of that exists yet.
