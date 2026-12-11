# Architecture

```
index.html            page shell, links the stylesheet and js/app.js
manifest.webmanifest  PWA details (install to home screen)
sw.js                 service worker: cache-first offline support
css/style.css         all styling (responsive, print friendly, reduced motion)
js/physics.js         pure physics functions. No DOM. Tested in Node.
js/labs.js            lab definitions: controls, compute(), try-this, quiz
js/plot.js            tiny canvas line plotter
js/progress.js        quiz scores in localStorage (device only)
js/app.js             hash router, lab renderer, quiz, animations
scripts/serve.mjs     zero-dependency static server for `npm start`
tests/                node:test suites (physics, labs, site checks)
```

## Data flow
`controls` (sliders) → `state` → `lab.compute(state)` → `{ outputs, formula, plot, visual }` → DOM, canvas and animation.

Because `compute()` is pure, the tests call it at every slider extreme and check that every plotted point is finite.

## Quiz safety net
A quiz item may carry `verify()`, which recomputes the correct option from `physics.js`. `tests/labs.test.mjs` fails if the stored `answer` ever disagrees. A wrong answer key is the worst bug an education tool can have.

## Offline
`sw.js` lists every file to precache. `tests/site.test.mjs` checks the list is complete and every file exists. Bump `VERSION` in `sw.js` when you release.

## Adding a language
Text lives in `labs.js` and `index.html`. A translation layer is on the roadmap; until then, open an issue and a native speaker can help review.
