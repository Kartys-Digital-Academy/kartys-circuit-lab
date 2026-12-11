// Kartys Circuit Lab: lab definitions.
// Each lab is plain data plus a compute() function. app.js draws them; tests check them.
// All text is original Kartys writing, in Indian English.

import * as P from "./physics.js";

const TEAL = "#0f766e";
const ORANGE = "#ea580c";
const BLUE = "#2563eb";
const GREY = "#94a3b8";

const n = (x, d = 3) => P.fmt(x, d);

export const LABS = [
  {
    id: "ohm",
    title: "Ohm's Law Bench",
    level: "Class 8-10",
    tagline: "Change the voltage and the resistance. Watch the current respond.",
    intro:
      "Think of a village water tank. A higher tank pushes water harder (voltage). A narrow pipe resists the flow (resistance). The water that actually flows is the current.",
    controls: [
      { id: "v", label: "Voltage (V)", unit: "V", min: 0, max: 12, step: 0.5, value: 6 },
      { id: "r", label: "Resistance (R)", unit: "Ω", min: 1, max: 100, step: 1, value: 12 },
    ],
    compute(s) {
      const i = P.current(s.v, s.r);
      return {
        outputs: [
          { label: "Current I", value: n(i), unit: "A" },
          { label: "Power P", value: n(P.power(s.v, i)), unit: "W" },
        ],
        formula: `I = V ÷ R = ${n(s.v)} ÷ ${n(s.r)} = ${n(i)} A`,
        plot: {
          xLabel: "Voltage (V)",
          yLabel: "Current (A)",
          lines: [{ label: `R = ${n(s.r)} Ω`, color: TEAL, points: P.sample((x) => P.current(x, s.r), 0, 12, 24) }],
          marker: { x: s.v, y: i },
        },
        visual: { type: "loop", speed: Math.min(i / 2, 1) },
      };
    },
    tryThis: [
      "Keep R at 12 Ω and move the voltage slider. Does the graph stay a straight line?",
      "Keep V at 6 V and increase R. What happens to the dots in the wire?",
      "Find two different settings that give exactly 0.5 A.",
    ],
    realLife:
      "Phone chargers, LED torches and school lab kits all rely on this one relation. Engineers use it before choosing every wire and fuse.",
    quiz: [
      {
        q: "A 9 V battery is connected across a 45 Ω resistor. What current flows?",
        options: ["0.2 A", "2 A", "5 A", "405 A"],
        answer: 0,
        verify: () => [0.2, 2, 5, 405].findIndex((x) => Math.abs(x - P.current(9, 45)) < 1e-9),
        explain: "I = V ÷ R = 9 ÷ 45 = 0.2 A.",
      },
      {
        q: "The resistance stays the same and the voltage is doubled. The current...",
        options: ["halves", "stays the same", "doubles", "becomes four times"],
        answer: 2,
        explain: "I is directly proportional to V when R is fixed, so doubling V doubles I.",
      },
      {
        q: "For an ohmic conductor, the graph of current against voltage is...",
        options: ["a curve that bends upward", "a straight line through the origin", "a horizontal line", "a circle"],
        answer: 1,
        explain: "I = V ÷ R, so I is a constant multiple of V: a straight line through (0, 0).",
      },
    ],
  },

  {
    id: "series-parallel",
    title: "Series or Parallel?",
    level: "Class 8-10",
    tagline: "Join three bulbs in two ways and see which glows brighter.",
    intro:
      "Festival lights in a row can go dark when one bulb fails, while the lights in your home keep working. The difference is how the bulbs are joined.",
    controls: [
      {
        id: "mode",
        label: "Connection",
        type: "select",
        value: "series",
        options: [
          { value: "series", label: "Series (one loop)" },
          { value: "parallel", label: "Parallel (branches)" },
        ],
      },
      { id: "v", label: "Battery voltage", unit: "V", min: 1, max: 12, step: 0.5, value: 6 },
      { id: "r1", label: "Bulb 1 resistance", unit: "Ω", min: 1, max: 50, step: 1, value: 10 },
      { id: "r2", label: "Bulb 2 resistance", unit: "Ω", min: 1, max: 50, step: 1, value: 20 },
      { id: "r3", label: "Bulb 3 resistance", unit: "Ω", min: 1, max: 50, step: 1, value: 30 },
    ],
    compute(s) {
      const rs = [s.r1, s.r2, s.r3];
      const series = s.mode === "series";
      const rt = series ? P.seriesResistance(rs) : P.parallelResistance(rs);
      const total = P.current(s.v, rt);
      const glow = rs.map((r) => {
        const vBulb = series ? total * r : s.v;
        const pNow = (vBulb * vBulb) / r;
        const pFull = (s.v * s.v) / r;
        return pNow / pFull;
      });
      const sCurve = P.sample((x) => P.seriesResistance([s.r1, s.r2, x]), 1, 50, 49);
      const pCurve = P.sample((x) => P.parallelResistance([s.r1, s.r2, x]), 1, 50, 49);
      return {
        outputs: [
          { label: "Total resistance", value: n(rt), unit: "Ω" },
          { label: "Current from battery", value: n(total), unit: "A" },
          { label: "Bulb 1 glow", value: String(Math.round(glow[0] * 100)), unit: "% of full" },
          { label: "Bulb 2 glow", value: String(Math.round(glow[1] * 100)), unit: "% of full" },
          { label: "Bulb 3 glow", value: String(Math.round(glow[2] * 100)), unit: "% of full" },
        ],
        formula: series
          ? `R = R1 + R2 + R3 = ${n(s.r1)} + ${n(s.r2)} + ${n(s.r3)} = ${n(rt)} Ω`
          : `1/R = 1/R1 + 1/R2 + 1/R3, so R = ${n(rt)} Ω`,
        plot: {
          xLabel: "Bulb 3 resistance (Ω)",
          yLabel: "Total resistance (Ω)",
          lines: [
            { label: "Series", color: ORANGE, points: sCurve },
            { label: "Parallel", color: TEAL, points: pCurve },
          ],
          marker: { x: s.r3, y: rt },
        },
        visual: { type: "bulbs", glow },
      };
    },
    tryThis: [
      "Switch between series and parallel. Which one gives the brighter bulbs?",
      "In parallel, make Bulb 3 resistance very small. What happens to the total resistance?",
      "Why does the total resistance in parallel always stay below the smallest bulb?",
    ],
    realLife:
      "Houses are wired in parallel so every appliance gets the full 230 V and one switched-off fan does not stop the lights.",
    quiz: [
      {
        q: "Three resistors of 10 Ω, 20 Ω and 30 Ω are joined in series. The total is...",
        options: ["5.45 Ω", "20 Ω", "60 Ω", "6000 Ω"],
        answer: 2,
        verify: () => [5.45, 20, 60, 6000].findIndex((x) => Math.abs(x - P.seriesResistance([10, 20, 30])) < 0.01),
        explain: "In series the resistances add: 10 + 20 + 30 = 60 Ω.",
      },
      {
        q: "Two 10 Ω resistors are joined in parallel. The total is...",
        options: ["20 Ω", "10 Ω", "5 Ω", "2.5 Ω"],
        answer: 2,
        verify: () => [20, 10, 5, 2.5].findIndex((x) => Math.abs(x - P.parallelResistance([10, 10])) < 1e-9),
        explain: "1/R = 1/10 + 1/10 = 2/10, so R = 5 Ω.",
      },
      {
        q: "In a series string of festival lights, one bulb burns out. What happens to the rest?",
        options: ["They glow brighter", "They go off", "Nothing changes", "They glow half as bright"],
        answer: 1,
        explain: "There is a single path. A broken bulb opens the loop, so no current flows anywhere.",
      },
    ],
  },

  {
    id: "wire",
    title: "Why Does a Wire Resist?",
    level: "Class 10",
    tagline: "Length, thickness and material decide a wire's resistance.",
    intro:
      "Copper wires carry electricity to our homes. The coil inside a room heater is made of a different metal. This lab shows why.",
    controls: [
      {
        id: "material",
        label: "Material",
        type: "select",
        value: "copper",
        options: Object.entries(P.RESISTIVITY).map(([value, m]) => ({ value, label: m.name })),
      },
      { id: "len", label: "Length", unit: "m", min: 0.5, max: 10, step: 0.5, value: 2 },
      { id: "area", label: "Cross-section area", unit: "mm²", min: 0.1, max: 4, step: 0.1, value: 1 },
    ],
    compute(s) {
      const rho = P.RESISTIVITY[s.material].rho;
      const r = P.wireResistance(rho, s.len, s.area);
      const colors = { copper: ORANGE, aluminium: GREY, iron: BLUE, nichrome: "#be123c" };
      const lines = Object.entries(P.RESISTIVITY).map(([key, m]) => ({
        label: m.name,
        color: colors[key],
        points: P.sample((x) => P.wireResistance(m.rho, x, s.area), 0, 10, 20),
      }));
      return {
        outputs: [
          { label: "Resistance R", value: n(r), unit: "Ω" },
          { label: "Resistivity ρ", value: rho.toExponential(2), unit: "Ω·m" },
        ],
        formula: `R = ρ × L ÷ A = ${rho.toExponential(2)} × ${n(s.len)} ÷ ${n(s.area * 1e-6)} = ${n(r)} Ω`,
        plot: {
          xLabel: "Length (m)",
          yLabel: "Resistance (Ω)",
          lines,
          marker: { x: s.len, y: r },
        },
        visual: null,
      };
    },
    tryThis: [
      "Compare copper and nichrome at the same length and thickness. How many times larger is nichrome?",
      "Double the length. Then double the area. What happens to R each time?",
      "Which material would you choose for a heater coil, and which for a house wire?",
    ],
    realLife:
      "House wiring uses copper or aluminium for low loss. Heaters and electric irons use nichrome because it resists strongly and does not melt easily.",
    quiz: [
      {
        q: "The length of a wire is doubled and everything else stays the same. Its resistance...",
        options: ["halves", "doubles", "stays the same", "becomes four times"],
        answer: 1,
        explain: "R is proportional to length: R = ρL ÷ A.",
      },
      {
        q: "A wire is replaced by another of the same material and length but double the area. Its resistance...",
        options: ["doubles", "stays the same", "becomes half", "becomes one-fourth"],
        answer: 2,
        explain: "R is inversely proportional to area, so double the area gives half the resistance.",
      },
      {
        q: "A copper wire is 10 m long with area 1 mm². Its resistance is about...",
        options: ["0.017 Ω", "0.168 Ω", "1.68 Ω", "16.8 Ω"],
        answer: 1,
        verify: () =>
          [0.017, 0.168, 1.68, 16.8].findIndex((x) => Math.abs(x - P.wireResistance(P.RESISTIVITY.copper.rho, 10, 1)) < 0.001),
        explain: "R = 1.68e-8 × 10 ÷ 1e-6 = 0.168 Ω.",
      },
    ],
  },

  {
    id: "bill",
    title: "Power and Your Electricity Bill",
    level: "Class 8-10",
    tagline: "Find out what one appliance costs you every month.",
    intro:
      "Your electricity meter counts units. One unit is one kilowatt-hour: a 1000 W appliance running for one hour. Enter your own tariff to see the cost.",
    controls: [
      { id: "watts", label: "Appliance power", unit: "W", min: 5, max: 2000, step: 5, value: 60 },
      { id: "hours", label: "Hours used per day", unit: "h", min: 0.5, max: 24, step: 0.5, value: 5 },
      { id: "days", label: "Days", unit: "days", min: 1, max: 31, step: 1, value: 30 },
      { id: "rate", label: "Your tariff", unit: "₹ per unit", min: 1, max: 15, step: 0.5, value: 6 },
    ],
    compute(s) {
      const perDay = P.energyKWh(s.watts, s.hours);
      const units = perDay * s.days;
      const bill = P.electricityBill(units, s.rate);
      return {
        outputs: [
          { label: "Units used", value: n(units), unit: "kWh" },
          { label: "Cost", value: n(bill), unit: "₹" },
        ],
        formula: `Units = (${n(s.watts)} W × ${n(s.hours)} h × ${n(s.days)} days) ÷ 1000 = ${n(units)} kWh`,
        plot: {
          xLabel: "Days",
          yLabel: "Cost so far (₹)",
          lines: [
            {
              label: "Cost",
              color: ORANGE,
              points: P.sample((d) => P.electricityBill(perDay * d, s.rate), 0, s.days, Math.max(2, s.days)),
            },
          ],
          marker: { x: s.days, y: bill },
        },
        visual: null,
      };
    },
    tryThis: [
      "Set a 60 W bulb for 5 hours a day. Now try 9 W (an LED bulb of similar brightness). How much do you save in a month?",
      "Which uses more in a month: a 1500 W heater for 1 hour or a 60 W fan for 24 hours a day?",
      "Check the tariff on your own electricity bill and enter it here.",
    ],
    realLife:
      "Switching old bulbs to LED and switching off idle appliances is the easiest way for a school or a home to cut its bill.",
    quiz: [
      {
        q: "A 1000 W heater runs for 2 hours. How many units does it use?",
        options: ["0.5", "2", "20", "2000"],
        answer: 1,
        verify: () => [0.5, 2, 20, 2000].findIndex((x) => x === P.energyKWh(1000, 2)),
        explain: "(1000 W × 2 h) ÷ 1000 = 2 units.",
      },
      {
        q: "Ten 60 W bulbs burn for 5 hours a day for 30 days. At ₹5 per unit, the bill is...",
        options: ["₹45", "₹90", "₹450", "₹900"],
        answer: 2,
        verify: () => [45, 90, 450, 900].findIndex((x) => Math.abs(x - P.electricityBill(P.energyKWh(600, 5) * 30, 5)) < 1e-9),
        explain: "600 W × 5 h = 3 units a day. 3 × 30 = 90 units. 90 × ₹5 = ₹450.",
      },
      {
        q: "One 'unit' of electricity on your bill is equal to...",
        options: ["1 watt", "1 kilowatt-hour", "1 volt", "1 ampere"],
        answer: 1,
        explain: "A unit is a kilowatt-hour: the energy used by 1 kW running for 1 hour.",
      },
    ],
  },

  {
    id: "rc",
    title: "Charging a Capacitor",
    level: "Class 11-12 enrichment",
    tagline: "See why a camera flash takes a moment to be ready.",
    intro:
      "A capacitor stores charge like a small tank. A resistor in front of it slows the filling. The product R × C is the 'time constant': a quick way to know how fast it fills.",
    controls: [
      { id: "v", label: "Supply voltage", unit: "V", min: 1, max: 12, step: 0.5, value: 5 },
      { id: "r", label: "Resistance", unit: "kΩ", min: 1, max: 100, step: 1, value: 10 },
      { id: "c", label: "Capacitance", unit: "µF", min: 10, max: 1000, step: 10, value: 100 },
    ],
    compute(s) {
      const R = s.r * 1e3;
      const C = s.c * 1e-6;
      const tau = P.timeConstant(R, C);
      return {
        outputs: [
          { label: "Time constant τ", value: n(tau), unit: "s" },
          { label: "Voltage after 1 τ", value: n(P.rcCharge(s.v, R, C, tau)), unit: "V" },
          { label: "Almost full (5 τ)", value: n(5 * tau), unit: "s" },
        ],
        formula: `τ = R × C = ${n(R)} × ${n(C)} = ${n(tau)} s,  V(t) = ${n(s.v)} × (1 − e^(−t/τ))`,
        plot: {
          xLabel: "Time (s)",
          yLabel: "Capacitor voltage (V)",
          lines: [
            { label: "Charging", color: TEAL, points: P.sample((t) => P.rcCharge(s.v, R, C, t), 0, 5 * tau, 60) },
            { label: "Discharging", color: ORANGE, points: P.sample((t) => P.rcDischarge(s.v, R, C, t), 0, 5 * tau, 60) },
          ],
          marker: { x: tau, y: P.rcCharge(s.v, R, C, tau) },
        },
        visual: null,
      };
    },
    tryThis: [
      "At one time constant the capacitor reaches about 63% of the supply. Check the marker on the graph.",
      "Double the resistance. Does the capacitor fill faster or slower?",
      "Use these values in an Arduino project: a button with a capacitor can smooth bouncing.",
    ],
    realLife:
      "Camera flashes, blinking lights, phone touch screens and power supplies all use capacitor timing.",
    quiz: [
      {
        q: "R = 100 kΩ and C = 10 µF. The time constant is...",
        options: ["0.1 s", "1 s", "10 s", "100 s"],
        answer: 1,
        verify: () => [0.1, 1, 10, 100].findIndex((x) => Math.abs(x - P.timeConstant(100e3, 10e-6)) < 1e-9),
        explain: "τ = 100 000 × 0.00001 = 1 s.",
      },
      {
        q: "After one time constant, a charging capacitor has reached about...",
        options: ["37% of supply", "50% of supply", "63% of supply", "100% of supply"],
        answer: 2,
        verify: () => (Math.abs(P.rcCharge(1, 1, 1, 1) - 0.632) < 0.001 ? 2 : -1),
        explain: "1 − e^(−1) ≈ 0.63.",
      },
      {
        q: "To make a capacitor charge more slowly you can...",
        options: ["use a smaller resistor", "use a larger resistor", "use a larger supply voltage only", "remove the resistor"],
        answer: 1,
        explain: "A larger R gives a larger τ, so the charging takes longer.",
      },
    ],
  },

  {
    id: "led",
    title: "Choose the LED Resistor",
    level: "Class 6-10",
    tagline: "Never light an LED without one. Find the right value.",
    intro:
      "An LED has almost no resistance once it switches on. Without a resistor it draws too much current and burns out. The resistor takes the extra voltage.",
    controls: [
      { id: "vs", label: "Supply voltage", unit: "V", min: 3, max: 12, step: 0.5, value: 5 },
      {
        id: "colour",
        label: "LED colour",
        type: "select",
        value: "red",
        options: [
          { value: "red", label: "Red (about 2.0 V)" },
          { value: "yellow", label: "Yellow (about 2.1 V)" },
          { value: "green", label: "Green (about 2.2 V)" },
          { value: "blue", label: "Blue (about 3.0 V)" },
          { value: "white", label: "White (about 3.2 V)" },
        ],
      },
      { id: "ma", label: "LED current", unit: "mA", min: 5, max: 20, step: 1, value: 10 },
    ],
    compute(s) {
      const vf = { red: 2.0, yellow: 2.1, green: 2.2, blue: 3.0, white: 3.2 }[s.colour];
      const amps = s.ma / 1000;
      if (s.vs <= vf + 0.1) {
        return {
          outputs: [{ label: "Result", value: "Supply too low", unit: "" }],
          formula: `The supply must be higher than ${n(vf)} V for this LED to light.`,
          plot: { xLabel: "LED current (mA)", yLabel: "Resistor (Ω)", lines: [], marker: null },
          visual: null,
        };
      }
      const r = P.ledResistor(s.vs, vf, amps);
      const std = P.nearestE12Above(r);
      return {
        outputs: [
          { label: "Calculated R", value: n(r), unit: "Ω" },
          { label: "Pick this standard value", value: n(std), unit: "Ω" },
          { label: "Resistor heat", value: n(((s.vs - vf) * amps * 1000)), unit: "mW" },
        ],
        formula: `R = (Vsupply − Vled) ÷ I = (${n(s.vs)} − ${n(vf)}) ÷ ${n(amps)} = ${n(r)} Ω`,
        plot: {
          xLabel: "LED current (mA)",
          yLabel: "Resistor (Ω)",
          lines: [{ label: "Resistor needed", color: TEAL, points: P.sample((m) => P.ledResistor(s.vs, vf, m / 1000), 5, 20, 30) }],
          marker: { x: s.ma, y: r },
        },
        visual: null,
      };
    },
    tryThis: [
      "Use 5 V (an Arduino pin) with a red LED at 10 mA. Which standard resistor do you pick?",
      "Switch to a white LED on 5 V. Does the resistor value go up or down? Why?",
      "Try 3 V with a blue LED. What does the lab tell you?",
    ],
    realLife:
      "Every Arduino 'Blink' project and every indicator light on a device uses this calculation. Choose the next standard value above the result so the LED stays safe.",
    quiz: [
      {
        q: "Supply 5 V, red LED drop 2 V, current 10 mA. The calculated resistor is...",
        options: ["30 Ω", "300 Ω", "700 Ω", "3000 Ω"],
        answer: 1,
        verify: () => [30, 300, 700, 3000].findIndex((x) => Math.abs(x - P.ledResistor(5, 2, 0.01)) < 1e-6),
        explain: "R = (5 − 2) ÷ 0.01 = 300 Ω.",
      },
      {
        q: "The nearest standard (E12) value that is safely above 300 Ω is...",
        options: ["270 Ω", "300 Ω", "330 Ω", "390 Ω"],
        answer: 2,
        verify: () => [270, 300, 330, 390].findIndex((x) => x === P.nearestE12Above(300)),
        explain: "300 Ω is not a standard value. 330 Ω is the next one above, so the LED current stays a little lower and safe.",
      },
      {
        q: "Why must an LED always have a series resistor?",
        options: [
          "To make it blink",
          "To limit the current so the LED does not burn out",
          "To change its colour",
          "To increase the voltage",
        ],
        answer: 1,
        explain: "The resistor limits the current to a safe value.",
      },
    ],
  },

  {
    id: "divider",
    title: "Voltage Divider and Sensors",
    level: "Class 9-12",
    tagline: "Two resistors can share a voltage. This is how sensors talk to Arduino.",
    intro:
      "A light sensor (LDR) changes its resistance with brightness. Put it in series with a fixed resistor and the voltage in the middle changes with the light. An Arduino can read that voltage.",
    controls: [
      { id: "vin", label: "Input voltage", unit: "V", min: 1, max: 12, step: 0.5, value: 5 },
      { id: "r1", label: "Top resistor R1", unit: "kΩ", min: 1, max: 100, step: 1, value: 10 },
      { id: "r2", label: "Bottom resistor R2 (sensor)", unit: "kΩ", min: 1, max: 100, step: 1, value: 10 },
    ],
    compute(s) {
      const vout = P.voltageDivider(s.vin, s.r1, s.r2);
      return {
        outputs: [
          { label: "Output voltage", value: n(vout), unit: "V" },
          { label: "Arduino analogRead (5 V ref)", value: String(P.adcReading(vout)), unit: "of 1023" },
        ],
        formula: `Vout = Vin × R2 ÷ (R1 + R2) = ${n(s.vin)} × ${n(s.r2)} ÷ (${n(s.r1)} + ${n(s.r2)}) = ${n(vout)} V`,
        plot: {
          xLabel: "R2 (kΩ)",
          yLabel: "Output voltage (V)",
          lines: [{ label: "Vout", color: BLUE, points: P.sample((x) => P.voltageDivider(s.vin, s.r1, x), 1, 100, 50) }],
          marker: { x: s.r2, y: vout },
        },
        visual: null,
      };
    },
    tryThis: [
      "Let R2 be the LDR. In a dark room its resistance is high. What happens to Vout?",
      "Set R1 = R2. Vout is exactly half of Vin. Why?",
      "Set Vin to 12 V. The Arduino reading stops at 1023. Why is that dangerous for a real board?",
    ],
    realLife:
      "Night lamps, soil moisture probes, temperature sensors and the volume knob on a radio use voltage dividers.",
    quiz: [
      {
        q: "Vin = 5 V, R1 = 10 kΩ, R2 = 10 kΩ. The output is...",
        options: ["1.25 V", "2.5 V", "5 V", "10 V"],
        answer: 1,
        verify: () => [1.25, 2.5, 5, 10].findIndex((x) => Math.abs(x - P.voltageDivider(5, 10, 10)) < 1e-9),
        explain: "Equal resistors share the voltage equally: 5 ÷ 2 = 2.5 V.",
      },
      {
        q: "With Vin = 5 V and Vout = 2.5 V, an Arduino Uno analogRead gives about...",
        options: ["128", "256", "512", "1023"],
        answer: 2,
        verify: () => [128, 256, 512, 1023].findIndex((x) => x === P.adcReading(2.5)),
        explain: "2.5 ÷ 5 × 1023 ≈ 512.",
      },
      {
        q: "In a dark room an LDR (the bottom resistor) has high resistance. The output voltage becomes...",
        options: ["lower", "higher", "exactly zero", "negative"],
        answer: 1,
        explain: "A larger R2 takes a larger share of the supply, so Vout rises.",
      },
    ],
  },

  {
    id: "ac",
    title: "Mains Electricity: AC Waves",
    level: "Class 10-12",
    tagline: "Sine waves, period, frequency and the 'effective' value of AC.",
    intro:
      "The socket at home gives alternating current. The voltage swings up and down 50 times every second. We quote the RMS value, which does the same heating as a steady DC voltage.",
    controls: [
      { id: "peak", label: "Peak voltage", unit: "V", min: 1, max: 340, step: 1, value: 325 },
      { id: "freq", label: "Frequency", unit: "Hz", min: 1, max: 100, step: 1, value: 50 },
    ],
    compute(s) {
      const rms = P.rmsFromPeak(s.peak);
      const period = 1 / s.freq;
      return {
        outputs: [
          { label: "RMS voltage", value: n(rms), unit: "V" },
          { label: "Time period T", value: n(period * 1000), unit: "ms" },
        ],
        formula: `Vrms = Vpeak ÷ √2 = ${n(s.peak)} ÷ 1.414 = ${n(rms)} V,  T = 1 ÷ f = ${n(period * 1000)} ms`,
        plot: {
          xLabel: "Time (ms)",
          yLabel: "Voltage (V)",
          lines: [
            { label: "AC voltage", color: TEAL, points: P.sample((t) => P.sine(s.peak, s.freq, t / 1000), 0, 2 * period * 1000, 160) },
            { label: "+RMS", color: ORANGE, points: [{ x: 0, y: rms }, { x: 2 * period * 1000, y: rms }] },
          ],
          marker: null,
        },
        visual: null,
      };
    },
    tryThis: [
      "Set the peak to 325 V and the frequency to 50 Hz. This is the Indian mains supply. Read the RMS value.",
      "Change the frequency to 100 Hz. What happens to the period?",
      "Why do we not simply quote the peak voltage on the socket?",
    ],
    realLife:
      "Indian household supply is 230 V RMS at 50 Hz, so the voltage actually reaches about 325 V at its peak. Always treat sockets with respect.",
    quiz: [
      {
        q: "Mains frequency in India is 50 Hz. The time period of one cycle is...",
        options: ["5 ms", "20 ms", "50 ms", "200 ms"],
        answer: 1,
        verify: () => [5, 20, 50, 200].findIndex((x) => Math.abs(x - 1000 / 50) < 1e-9),
        explain: "T = 1 ÷ 50 = 0.02 s = 20 ms.",
      },
      {
        q: "A supply of 230 V RMS has a peak voltage of about...",
        options: ["163 V", "230 V", "325 V", "460 V"],
        answer: 2,
        verify: () => [163, 230, 325, 460].findIndex((x) => Math.abs(x - 230 * Math.SQRT2) < 1),
        explain: "Vpeak = Vrms × √2 = 230 × 1.414 ≈ 325 V.",
      },
      {
        q: "RMS value of an AC voltage is useful because it...",
        options: [
          "equals the lowest value",
          "gives the same heating effect as a steady DC voltage",
          "is always zero",
          "equals the frequency",
        ],
        answer: 1,
        explain: "RMS is the 'effective' value: the DC voltage that would heat a resistor equally.",
      },
    ],
  },

  {
    id: "fourier",
    title: "Build a Square Wave",
    level: "Class 11-12 enrichment",
    tagline: "Add odd sine waves one by one and watch the corners appear.",
    intro:
      "A square wave looks nothing like a sine wave, yet you can build it by adding sine waves of higher and higher frequency. Computers, radios and music software use this idea every day.",
    controls: [
      { id: "terms", label: "Number of sine waves added", unit: "", min: 1, max: 25, step: 1, value: 3 },
      { id: "amp", label: "Amplitude", unit: "V", min: 1, max: 5, step: 0.5, value: 1 },
    ],
    compute(s) {
      const f = (x) => s.amp * P.squareFromHarmonics(s.terms, x);
      const target = (x) => (Math.sin(x) >= 0 ? s.amp : -s.amp);
      const pts = P.sample(f, 0, 2 * Math.PI, 240);
      const maxV = Math.max(...pts.map((p) => p.y));
      const lastK = 2 * s.terms - 1;
      return {
        outputs: [
          { label: "Highest harmonic used", value: String(lastK), unit: "× base frequency" },
          { label: "Highest point reached", value: n(maxV), unit: "V" },
        ],
        formula: `v(t) = (4A ÷ π) × [sin(ωt) + sin(3ωt)/3 + sin(5ωt)/5 + ... up to ${lastK}]`,
        plot: {
          xLabel: "Phase (radians)",
          yLabel: "Voltage (V)",
          lines: [
            { label: "Ideal square wave", color: GREY, points: P.sample(target, 0, 2 * Math.PI, 240) },
            { label: "Built from sine waves", color: TEAL, points: pts },
          ],
          marker: null,
        },
        visual: null,
      };
    },
    tryThis: [
      "Start with 1 sine wave. Then 3, 5, 10, 25. How do the corners change?",
      "Notice the small 'ears' near each corner that never fully disappear.",
      "Which harmonics are used: odd, even or all? Check the highest harmonic number.",
    ],
    realLife:
      "Digital signals in computers, the clock in an Arduino and the sound of a synthesiser are all explained with this idea.",
    quiz: [
      {
        q: "To build a square wave we add sine waves of which frequencies?",
        options: ["only even multiples", "only odd multiples", "all multiples", "random multiples"],
        answer: 1,
        explain: "A square wave contains only odd harmonics: 1, 3, 5, 7 ...",
      },
      {
        q: "As more harmonics are added, the corners of the wave become...",
        options: ["rounder", "sharper", "no change", "flat"],
        answer: 1,
        explain: "Higher harmonics supply the fast changes needed for sharp corners.",
      },
      {
        q: "If the highest harmonic used is 9, how many sine waves were added?",
        options: ["3", "4", "5", "9"],
        answer: 2,
        verify: () => [3, 4, 5, 9].findIndex((x) => x === 5),
        explain: "1, 3, 5, 7, 9: that is five waves.",
      },
    ],
  },
];

export function getLab(id) {
  return LABS.find((l) => l.id === id);
}

export function defaultState(lab) {
  const s = {};
  for (const c of lab.controls) s[c.id] = c.value;
  return s;
}
