import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.js";
for (const path of ["/", "/index.html", "/api/demo"]) {
  test("No pilot login configured locks " + path, async () => {
    const res = await worker.fetch(
      new Request("https://example.org" + path),
      {},
    );
    assert.equal(res.status, 503);
  });
}
