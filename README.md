# MammaLingo

A beginner-Italian study tool that builds into one self-contained HTML page.

## Layout

- `data/v1.txt` … `v5.txt`: the vocabulary, one word per line, grouped into units by `##` header lines.
  Fields are separated by `|`: part of speech, Italian, English, picture, example sentence (the word being taught in `{braces}`), its translation, and an optional note.
- `src/lessons.js`: the grammar and verb lessons, with their practice questions.
- `src/core.js`: data loading, saved progress, the review schedule, speech, conjugation, and question builders.
- `src/ui.js`: the screens and the study runner.
- `src/styles.css`, `src/template.html`: styling and the page shell.
- `build.py`: checks the vocabulary (field counts, duplicate ids, article rules), then writes `dist/index.html`.
- `tests/`: Playwright scripts used during development. They expect Chrome at `/usr/bin/google-chrome` and the built page at `/home/claude/italiano/dist/index.html`, so adjust the paths before running them.

## Build

    python3 build.py           # validate and write dist/index.html
    python3 build.py --check   # validate only

## Things to know before hosting it elsewhere

- Progress is saved in the browser under the key `italiano-piano-piano.v1`. Keep that key, or existing progress will not load.
- Word ids come from the Italian headword plus its part of speech (`il-cane.n`). Changing a headword changes its id and orphans its saved progress.
- Inside Claude the page also uses `window.claude` for account syncing and Claude's voice, and `<claude-header>` for the top bar. Outside Claude those are simply absent and the page falls back to browser storage and the device's Italian voice.
- The fonts load from Google Fonts. For offline use they need to be bundled, and the page needs a service worker, a web app manifest and Home Screen icons. None of that exists yet.
