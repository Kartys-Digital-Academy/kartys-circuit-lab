// Kartys Circuit Lab: physics helpers.
// Pure functions only (no DOM), so they run in the browser and in Node tests.
// All formulas are standard school physics; the code is original.

export const RESISTIVITY = {
  copper: { name: "Copper", rho: 1.68e-8 },
  aluminium: { name: "Aluminium", rho: 2.82e-8 },
  iron: { name: "Iron", rho: 1.0e-7 },
  nichrome: { name: "Nichrome", rho: 1.1e-6 },
};

export const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

/** Ohm's law: I = V / R */
export function current(volts, ohms) {
  if (ohms <= 0) throw new RangeError("Resistance must be positive");
  return volts / ohms;
}

/** Electric power: P = V x I */
export function power(volts, amps) {
  return volts * amps;
}

export function seriesResistance(list) {
  return list.reduce((sum, r) => sum + r, 0);
}

export function parallelResistance(list) {
  if (list.some((r) => r <= 0)) throw new RangeError("Resistance must be positive");
  return 1 / list.reduce((sum, r) => sum + 1 / r, 0);
}

/** R = rho x L / A, with L in metres and A in square millimetres. */
export function wireResistance(rho, lengthM, areaMm2) {
  if (areaMm2 <= 0) throw new RangeError("Area must be positive");
  return (rho * lengthM) / (areaMm2 * 1e-6);
}

/** Energy in kilowatt-hours (units of electricity). */
export function energyKWh(watts, hours) {
  return (watts * hours) / 1000;
}

export function electricityBill(units, ratePerUnit) {
  return units * ratePerUnit;
}

/** Capacitor charging voltage after t seconds: V(1 - e^(-t/RC)) */
export function rcCharge(vSupply, ohms, farads, t) {
  return vSupply * (1 - Math.exp(-t / (ohms * farads)));
}

export function rcDischarge(vStart, ohms, farads, t) {
  return vStart * Math.exp(-t / (ohms * farads));
}

export function timeConstant(ohms, farads) {
  return ohms * farads;
}

/** Series resistor for an LED: R = (Vsupply - Vf) / If */
export function ledResistor(vSupply, vForward, ampsForward) {
  if (vSupply <= vForward) throw new RangeError("Supply must be above LED forward voltage");
  return (vSupply - vForward) / ampsForward;
}

/** Smallest standard E12 value that is >= the calculated resistance (safe side). */
export function nearestE12Above(ohms) {
  if (ohms <= 0) throw new RangeError("Resistance must be positive");
  const decade = Math.pow(10, Math.floor(Math.log10(ohms)) - 1);
  for (const base of [decade, decade * 10, decade * 100]) {
    for (const v of E12) {
      const value = Number((v * base).toPrecision(6));
      if (value >= ohms - 1e-9) return value;
    }
  }
  return Number((10 * decade * 100).toPrecision(6));
}

/** Voltage divider output: Vout = Vin x R2 / (R1 + R2) */
export function voltageDivider(vIn, r1, r2) {
  return (vIn * r2) / (r1 + r2);
}

/** Arduino Uno 10-bit ADC reading for a voltage between 0 and 5 V. */
export function adcReading(volts, vRef = 5) {
  const v = Math.min(Math.max(volts, 0), vRef);
  return Math.round((v / vRef) * 1023);
}

export function rmsFromPeak(peak) {
  return peak / Math.SQRT2;
}

/** Sine wave value at time t (seconds). */
export function sine(peak, freq, t) {
  return peak * Math.sin(2 * Math.PI * freq * t);
}

/** Square wave built from odd harmonics: (4/pi) x sum sin(k w t)/k, k = 1, 3, 5... */
export function squareFromHarmonics(harmonics, phase) {
  let sum = 0;
  for (let n = 0; n < harmonics; n++) {
    const k = 2 * n + 1;
    sum += Math.sin(k * phase) / k;
  }
  return (4 / Math.PI) * sum;
}

/** Sample a function f(x) between a and b, returning [{x, y}] points. */
export function sample(f, a, b, n = 120) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    pts.push({ x, y: f(x) });
  }
  return pts;
}

/** Format a number for children: sensible digits and SI-style units. */
export function fmt(value, digits = 3) {
  if (!Number.isFinite(value)) return "-";
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  if (abs >= 1000 || abs < 0.001) return Number(value.toPrecision(digits)).toExponential(2).replace("e+", "e");
  return String(Number(value.toPrecision(digits)));
}
