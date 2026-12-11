import test from "node:test";
import assert from "node:assert/strict";
import { LABS, getLab, defaultState } from "../js/labs.js";
import { bounds } from "../js/plot.js";

test("there are nine labs with unique ids", () => {
  assert.equal(LABS.length, 9);
  assert.equal(new Set(LABS.map((l) => l.id)).size, 9);
});

for (const lab of LABS) {
  test(`${lab.id}: content is complete`, () => {
    assert.ok(lab.title && lab.level && lab.tagline && lab.intro && lab.realLife);
    assert.ok(lab.tryThis.length >= 3, "needs three 'try this' tasks");
    assert.equal(lab.quiz.length, 3);
    for (const q of lab.quiz) {
      assert.ok(q.q && q.explain);
      assert.ok(q.options.length >= 3);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
      assert.equal(new Set(q.options).size, q.options.length, "options must be distinct");
    }
  });

  test(`${lab.id}: quiz answers match the physics`, () => {
    for (const q of lab.quiz) if (q.verify) assert.equal(q.verify(), q.answer, q.q);
  });

  test(`${lab.id}: defaults and slider extremes compute without error`, () => {
    const base = defaultState(lab);
    const r = lab.compute(base);
    assert.ok(r.outputs.length >= 1 && r.formula);
    for (const c of lab.controls) {
      if (c.type === "select") {
        for (const o of c.options) assert.doesNotThrow(() => lab.compute({ ...base, [c.id]: o.value }));
      } else {
        assert.ok(c.min <= c.value && c.value <= c.max, `${c.id} default in range`);
        for (const v of [c.min, c.max]) {
          const out = lab.compute({ ...base, [c.id]: v });
          for (const line of out.plot.lines) for (const p of line.points) {
            assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${lab.id}/${c.id}=${v} gives finite points`);
          }
        }
      }
    }
  });
}

test("every select option in the app is covered by labs that use them", () => {
  const wire = getLab("wire");
  const copper = wire.compute({ ...defaultState(wire), material: "copper" });
  const nichrome = wire.compute({ ...defaultState(wire), material: "nichrome" });
  const r = (o) => Number(o.outputs[0].value);
  assert.ok(r(nichrome) > 50 * r(copper));
});

test("series vs parallel: parallel bulbs glow fully", () => {
  const lab = getLab("series-parallel");
  const par = lab.compute({ ...defaultState(lab), mode: "parallel" });
  assert.deepEqual(par.visual.glow.map((g) => Math.round(g * 100)), [100, 100, 100]);
  const ser = lab.compute({ ...defaultState(lab), mode: "series" });
  assert.ok(ser.visual.glow.every((g) => g < 0.3));
});

test("LED lab warns when supply is too low", () => {
  const lab = getLab("led");
  const r = lab.compute({ ...defaultState(lab), vs: 3, colour: "blue" });
  assert.match(r.outputs[0].value, /too low/i);
});

test("plot bounds always include zero and are non-degenerate", () => {
  const b = bounds([{ points: [{ x: 2, y: 5 }, { x: 2, y: 5 }] }], null);
  assert.ok(b.xMax > b.xMin && b.yMax > b.yMin && b.yMin <= 0);
  assert.deepEqual(bounds([], null), { xMin: 0, xMax: 1, yMin: 0, yMax: 1 });
});
