# Kartys Circuit Lab

[![ci](https://github.com/Kartys-Digital-Academy/kartys-circuit-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/Kartys-Digital-Academy/kartys-circuit-lab/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-0f766e.svg)](LICENSE)
![Dependencies: none](https://img.shields.io/badge/dependencies-none-ea580c.svg)
![Works offline](https://img.shields.io/badge/works-offline-2563eb.svg)
![Classes 6 to 12](https://img.shields.io/badge/classes-6%20to%2012-7c3aed.svg)

**Touch the circuit. Understand electricity.** Nine hands-on electricity and electronics labs for Class 6 to 12. Move a slider and the numbers, the worked formula, the graph and the circuit all respond together. Free, offline, no sign-up, no trackers.

Made by Sagar Ramula: Software Engineering, UI/UX and System Architecture. [Kartys Digital Academy](https://www.kartys.co.in) (CalistaKartys EdTech Private Limited), Nagaland, India.

![Home screen of Kartys Circuit Lab](docs/screenshots/home.png)

## Why this exists
Most students meet Ohm's law as a line in a textbook. Here they *change* the voltage and *see* the current respond, then answer three quick questions to check themselves. It runs on a low-cost school computer, a phone, or a smart board, even with no internet.

![Ohm's Law Bench](docs/screenshots/ohm.png)

## The nine labs
| # | Lab | Class | What students discover |
|---|---|---|---|
| 1 | Ohm's Law Bench | 8-10 | Current is proportional to voltage; animated current in a loop |
| 2 | Series or Parallel? | 8-10 | Why festival lights fail together but home lights do not; bulb glow |
| 3 | Why Does a Wire Resist? | 10 | Length, area and material (copper, aluminium, iron, nichrome) |
| 4 | Power and Your Electricity Bill | 8-10 | Units (kWh) and monthly cost with your own tariff |
| 5 | Charging a Capacitor | 11-12 | The RC time constant, charge and discharge curves |
| 6 | Choose the LED Resistor | 6-10 | Safe resistor value and nearest standard value for an Arduino LED |
| 7 | Voltage Divider and Sensors | 9-12 | How an LDR sensor becomes an Arduino `analogRead` number |
| 8 | Mains Electricity: AC Waves | 10-12 | Period, frequency, RMS; India's 230 V / 50 Hz supply |
| 9 | Build a Square Wave | 11-12 | Adding odd sine waves to build sharp corners |

Every lab has a short story, three "Try this" tasks, a real-life note and a three-question quiz with explanations.

| Capacitor lab | Square wave lab | Phone |
|---|---|---|
| ![RC](docs/screenshots/rc.png) | ![Fourier](docs/screenshots/fourier.png) | <img src="docs/screenshots/mobile.png" width="180" alt="Mobile view"> |

## Quick start
You only need [Node.js](https://nodejs.org) 18 or newer (and only to run the tests or the tiny local server). There is nothing to install.

```bash
git clone https://github.com/Kartys-Digital-Academy/kartys-circuit-lab.git
cd kartys-circuit-lab
npm start        # then open http://localhost:5280
npm test         # runs all tests
```

No Node? Any static web server works, for example `python3 -m http.server 5280`. Or copy the folder to a school computer and serve it from there.

### Use it offline in class
Open the site once in Chrome or Edge, then choose *Add to Home screen* (phone) or *Install* (computer). The labs then work with no internet.

## What is inside
- `js/physics.js`: pure physics functions (no DOM), unit tested.
- `js/labs.js`: each lab is data plus one `compute()` function.
- `js/app.js`, `js/plot.js`: the interface, canvas graphs and animations.
- Numeric quiz answers carry a `verify()` that recomputes the right option from the physics, and the tests fail if the answer key ever disagrees.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the [clean-room study notes](docs/STUDY-NOTES.md).

## Privacy and safety
- Quiz scores are stored only in your browser (`localStorage`). Nothing is sent anywhere.
- No analytics, no ads, no external fonts or scripts.
- These are simulations. For real circuits use a battery or USB power only, and never experiment with mains sockets.

## Contributing
Teachers and students are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md). Found a security problem? See [SECURITY.md](SECURITY.md). Good first issues: Hindi, Nagamese and Assamese text, a magnetism lab, a battery internal-resistance lab.

## Roadmap
- v0.2: Hindi and Nagamese translation layer (with native-speaker review), printable teacher answer sheets.
- v0.3: magnetic effect of current, internal resistance, logic gates.
- Links from labs to matching Arduino practicals.

## Licence
[MIT](LICENSE). Copyright (c) 2026 Sagar Ramula / CalistaKartys EdTech Private Limited. Arduino is a trademark of Arduino SA; this project is not affiliated with Arduino. All code and text are original; see [docs/STUDY-NOTES.md](docs/STUDY-NOTES.md).
