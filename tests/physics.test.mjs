import test from "node:test";
import assert from "node:assert/strict";
import * as P from "../js/physics.js";

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

test("Ohm's law", () => {
  close(P.current(9, 45), 0.2);
  close(P.power(6, 0.5), 3);
  assert.throws(() => P.current(5, 0), RangeError);
});

test("series and parallel", () => {
  close(P.seriesResistance([10, 20, 30]), 60);
  close(P.parallelResistance([10, 10]), 5);
  close(P.parallelResistance([6, 3]), 2);
  assert.throws(() => P.parallelResistance([5, 0]), RangeError);
  assert.ok(P.parallelResistance([4, 9, 20]) < 4);
});

test("wire resistance", () => {
  close(P.wireResistance(P.RESISTIVITY.copper.rho, 10, 1), 0.168, 1e-6);
  close(P.wireResistance(1e-6, 2, 1) * 2, P.wireResistance(1e-6, 4, 1));
  close(P.wireResistance(1e-6, 2, 2) * 2, P.wireResistance(1e-6, 2, 1));
  assert.throws(() => P.wireResistance(1e-6, 1, 0), RangeError);
});

test("energy and bill", () => {
  close(P.energyKWh(1000, 2), 2);
  close(P.electricityBill(P.energyKWh(600, 5) * 30, 5), 450);
});

test("RC circuit", () => {
  close(P.timeConstant(100e3, 10e-6), 1);
  close(P.rcCharge(5, 1, 1, 1), 5 * (1 - Math.E ** -1));
  close(P.rcCharge(5, 1, 1, 0), 0);
  close(P.rcDischarge(5, 1, 1, 0), 5);
  assert.ok(P.rcCharge(5, 1, 1, 5) > 0.99 * 5);
});

test("LED resistor", () => {
  close(P.ledResistor(5, 2, 0.01), 300, 1e-6);
  assert.equal(P.nearestE12Above(300), 330);
  assert.equal(P.nearestE12Above(220), 220);
  assert.equal(P.nearestE12Above(221), 270);
  assert.equal(P.nearestE12Above(5), 5.6);
  assert.equal(P.nearestE12Above(1000), 1000);
  assert.equal(P.nearestE12Above(8300), 10000);
  assert.throws(() => P.ledResistor(2, 2, 0.01), RangeError);
});

test("voltage divider and ADC", () => {
  close(P.voltageDivider(5, 10, 10), 2.5);
  assert.equal(P.adcReading(2.5), 512);
  assert.equal(P.adcReading(9), 1023);
  assert.equal(P.adcReading(-1), 0);
});

test("AC waves", () => {
  close(P.rmsFromPeak(Math.SQRT2), 1);
  close(P.sine(325, 50, 0.005), 325, 1e-6);
  close(P.sine(325, 50, 0.01), 0, 1e-6);
});

test("square wave from harmonics gets closer with more terms", () => {
  const err = (terms) => {
    let e = 0;
    for (let x = 0.3; x < Math.PI - 0.3; x += 0.05) e += Math.abs(1 - P.squareFromHarmonics(terms, x));
    return e;
  };
  assert.ok(err(25) < err(5));
  assert.ok(err(5) < err(1));
});

test("sample and fmt", () => {
  assert.equal(P.sample((x) => x, 0, 1, 4).length, 5);
  assert.equal(P.fmt(0.5), "0.5");
  assert.equal(P.fmt(NaN), "-");
  assert.equal(P.fmt(0), "0");
});
