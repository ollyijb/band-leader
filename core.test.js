import test from "node:test";
import assert from "node:assert/strict";
import { split, parse } from "./core.js";
test("agency enquiry", () =>
  assert.deepEqual(
    parse(
      "Throwback Enquiry - Sunday 24th May 2026, Landwades Hall, Newmarket",
    ),
    { date: "2026-05-24", venue: "Landwades Hall" },
  ));
for (const budget of [30000, 0, 10002, 19999])
  test("reconcile travel " + budget, () => {
    const travel = [4000, 6000, 2000, 3000, 5000],
      extras = [0, 0, 0, 22500, 0],
      s = split({ travel, extras, budget, base: 25000 });
    assert.equal(
      s.reduce((a, b) => a + b),
      147500 + budget,
    );
    const shares = s.map((x, i) => x - travel[i] - extras[i]);
    assert.ok(Math.max(...shares) - Math.min(...shares) <= 1);
    if (budget === 30000)
      assert.deepEqual(s, [31000, 33000, 29000, 52500, 32000]);
  });
