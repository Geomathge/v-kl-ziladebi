import assert from "node:assert/strict";
import {
  topics,
  generate,
  matches,
  parseNumber,
} from "../src/thematic/questions";
for (const i of topics.keys()) {
  for (const n of [0, 25, 50]) {
    const qs = generate([i], 50, n);
    assert.equal(new Set(qs.map((q) => q.stem)).size, 50);
    assert.equal(qs.filter((q) => q.options.length === 0).length, n);
    for (const q of qs) {
      assert.equal(q.topic, i);
      for (const f of q.fields) assert(matches(f, f.answer), JSON.stringify(q));
      if (q.options.length) {
        assert.equal(q.options.length, 4, JSON.stringify(q));
        assert.equal(
          q.options.filter((val) => matches(q.fields[0], val)).length,
          1,
          JSON.stringify(q),
        );
        assert.equal(
          new Set(
            q.options.map((x) => {
              const [a, b] = parseNumber(x)!;
              return a / b;
            }),
          ).size,
          4,
          JSON.stringify(q),
        );
      }
    }
  }
}
assert.equal(
  new Set(generate([...topics.keys()], topics.length, 8).map((q) => q.topic))
    .size,
  topics.length,
);
console.log("OK", topics.length * 150);
