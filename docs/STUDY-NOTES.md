# Study notes and clean-room statement

Kartys Circuit Lab was inspired by a wider 2026 trend of **interactive electronics courses** in which every concept comes with something the learner can drag and change. One public example we studied from its public README and public website behaviour is the MIT-licensed *Ohmwork* project by linjiejim.

## What we studied (ideas, not code)
| Idea seen in public sources | Why learners like it | What we did differently |
|---|---|---|
| Every concept has a live experiment | Learning by doing beats reading | Nine labs built around the Indian Class 6 to 12 electricity topics |
| Numbers, formula and graph update together | The link between formula and picture becomes visible | A worked formula line with your numbers substituted, plus a graph with a marker |
| Short quiz after each lesson | Quick feedback | Three questions per lab, each numeric answer **verified by code** against the physics |
| No sign-up, works on a phone | Low barrier | Offline PWA, scores stored only on the device |

## Clean-room statement
- We read public descriptions only. **No source code, text, images or animations from that project (or any other) were copied.**
- All code in this repository was written from scratch for this project. Physics formulas (Ohm's law, resistivity, RC time constant and others) are standard textbook knowledge and are not owned by anyone.
- Quiz questions, explanations and examples are original Kartys writing.
- No third-party library, font or CDN is used, so there is no third-party licence to carry.
- We do not use trademarks such as Arduino in our name. Arduino is mentioned only to describe compatibility.

## Why a different design
Our lessons are for Indian schools: the Class 6 to 12 level tags, the Indian tariff units, the 230 V / 50 Hz mains and the Arduino Uno 10-bit reading are all India-first. The architecture is a plain ES-module site with pure physics functions that Node tests can check, so a teacher can fork and edit it with only a text editor.
