# Experimental Design course platform

An interactive, evidence-based replacement for the eight slide decks of the Experimental Design / engineering statistics course (Montgomery & Runger chapters 1, 3, 4, 6, 7, 8, 9 and Navidi chapter 3).

## Run locally

Any static file server works. For example:

```powershell
python -m http.server 5041 --directory "C:\Users\obaid\Downloads\experimental design course\platform"
```

then open http://localhost:5041/ . No build step, no dependencies to install (KaTeX and fonts load from CDNs).

## Publish

Live at https://obaid-art.github.io/experimental-design/ (repository Obaid-art/experimental-design, GitHub Pages from the main branch root). To publish a change: commit in this folder and `git push`; Pages rebuilds in about a minute. When a file changes, bump the `?v=N` on `css/app.css` and `js/app.js` in `index.html` so browsers reload them.

## Layout

- `index.html`, `css/app.css` — shell and styles (Okabe-Ito colours, reduced-motion aware, text-size and motion switches).
- `js/stats.js` — exact numerical library (normal, t, chi-square, binomial, Poisson, quantiles). Every number on screen comes from here.
- `js/engine.js` — card renderer: text, equation (written out piece by piece, left to right, each symbol arriving with its meaning; symbols must be listed in reading order), worked example (each step's line is written out segment by segment at every top-level =, the numbers fly from their chips into the formula, then the result appears), explore (sliders + live plot + zero hunt), check (zero-jeopardy feedback), tables and figures.
- `js/film.js` — the film kit: slow SVG motions (reveal, grow, drop, rise, draw) with captions outside the picture and a text-collision audit; `content/films.js` holds the 23 films (one per newly introduced concept, plus the worked examples whose meaning is a picture) and splices them in after the card they belong to. Pace: every motion and pause is scaled by `SLOW` in `js/film.js` (1.15; a step runs about 4 to 7 seconds), and each step waits 0.4 s after its caption appears before anything moves. Look: curves drawn by a travelling point, areas swept with a bright edge over a gradient fill, dots and bars with white rims and soft shadows settling with a slight overshoot, a pulse where a value lands, labels in pills. With Motion off every step is a still picture.
- `js/plot.js` — small SVG plotting. `js/store.js` — progress in localStorage (seen cards, check attempts, Leitner review boxes, days studied, daily goal and forgiving streak, topic mastery badges). `js/app.js` — routing and views (home path, topic, lesson, solved problems, summary, review). Solved problems reveal one step per click, each step's mathematics written out left to right, the answer last.
- `content/t1.js` … `t9.js` — the nine topics; each topic also gets an auto-generated "What to remember" page (`#/tN/summary`) listing every equation with its reading and every worked example with its results; `content/kit.js` — authoring shorthand (`sci()` for scientific notation). Text fields accept `$...$` inline and `$$...$$` display math; piecewise definitions and long chains go in a display.
- `docs/why.js` and `docs/why-this-design.html` — the design rationale with the literature. Not linked from the student site (kept for the paper and for reviewers); a copy sits in the course folder as "Why this design - pedagogy and evidence.html".
- `check.mjs` — `node check.mjs` verifies structure, slot resolution, finite numbers and 68 key answers against the slides.
- `selftest.html` — open in a browser: renders every card and beat and reports typesetting errors.

## Adding a topic

Copy a content module, keep the card order (idea → film where a new concept needs to be seen → equation → worked → explore → check), compute every number through `S` from `kit.js`, register it in `content/index.js`, add its key answers to `check.mjs`, run `node check.mjs` and open `selftest.html`.
