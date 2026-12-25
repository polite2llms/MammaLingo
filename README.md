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
- `.github/workflows/pages.yml`: builds the page and publishes it to GitHub Pages.

## Build

    python3 build.py           # validate and write dist/index.html
    python3 build.py --check   # validate only

## Deploy

Every push to `main` runs `build.py` and publishes `dist/` to GitHub Pages at <https://polite2llms.github.io/MammaLingo/>. If the vocabulary checks fail, nothing is published. The workflow can also be started by hand from the Actions tab.

One-time setup on GitHub: under Settings → Pages, set Source to "GitHub Actions". On the GitHub Free plan the repository must be public.

The workflow builds its own copy, so the committed `dist/index.html` is not what gets published.

## Things to know

- Progress is saved in the browser under the key `italiano-piano-piano.v1`. Keep that key, or existing progress will not load.
- Browsers keep that storage separate for each site and each device. To move progress, including from the original Claude artifact, use "Copy a backup code" on the Progress tab and restore it in the other place.
- Word ids come from the Italian headword plus its part of speech (`il-cane.n`). Changing a headword changes its id and orphans its saved progress.
- Inside Claude the page also uses `window.claude` for account syncing and Claude's voice, and `<claude-header>` for the top bar. On GitHub Pages those are simply absent: progress stays in the browser and does not sync between devices, and speech uses the device's Italian voice. Without one, the listening exercises are switched off.
- The fonts load from Google Fonts. For offline use they need to be bundled, and the page needs a service worker, a web app manifest and Home Screen icons. None of that exists yet.
