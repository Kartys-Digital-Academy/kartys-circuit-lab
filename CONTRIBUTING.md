# Contributing

Thank you for helping school students see electricity. You do not need to be a programmer: teachers can improve explanations, questions and "Try this" tasks.

## Run it locally
```bash
git clone https://github.com/Kartys-Digital-Academy/kartys-circuit-lab.git
cd kartys-circuit-lab
npm test          # no installs needed; uses Node 18 or newer
npm start         # open http://localhost:5280
```
There are **no dependencies**. Please keep it that way: the labs must work offline on a low-cost school computer.

## Add a lab (about an hour)
1. Add any new formula to `js/physics.js` as a small pure function, and test it in `tests/physics.test.mjs`.
2. Add a lab object to `js/labs.js`: `controls`, a `compute(state)` function, `tryThis`, `realLife` and exactly three quiz questions. Give numeric questions a `verify()` that computes the right option from `physics.js`, so the answer can never drift from the physics.
3. Run `npm test`. The tests check every lab at its slider extremes.
4. Add the lab to the table in `README.md`.

## Rules
- **Original work only.** Write your own explanations, code and pictures. Do not paste text, code or images from textbooks (including NCERT), websites or other repositories.
- Indian English, simple sentences, child-friendly examples.
- Use made-up numbers. Never real student names, photos or phone numbers.
- Mains electricity is only ever shown in a simulation, with a safety note.
- No trackers, no external scripts, no fonts from a CDN.

## Good first issues
- Add the Hindi, Nagamese or Assamese version of a lab's text (a native speaker should review it).
- Add a "magnetic effect of current" lab.
- Add a battery with internal resistance lab.
- Add a keyboard-only walkthrough and improve screen-reader labels.
- Add a printable teacher answer sheet.

By contributing you agree your work is released under the MIT licence.
