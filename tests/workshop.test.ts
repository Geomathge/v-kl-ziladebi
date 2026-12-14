import { strict as assert } from "node:assert";
import { solve, steps, units, pool } from "../src/utils/workshop";
let cases = 0,
  groups = 0;
for (const cat of [0, 1, 2])
  for (const minus of [false, true])
    for (const k of cat === 1 ? (minus ? [0] : [0, 1]) : [0, 1, 2])
      for (const variant of cat === 2 ? (minus ? [0, 1] : [0, 1, 2]) : [0]) {
        const list = pool(cat, minus, k, variant);
        assert(
          list.length >= 10,
          [cat, minus, k, variant, list.length].join("/"),
        );
        groups++;
        for (const p of list) {
          const { d, total, answer, borrow } = solve(p);
          const { a, b } = p;
          assert(total >= 0 && answer.n < answer.d);
          assert.equal(total, units(answer, d));
          assert.equal(
            total * a.d * b.d,
            d *
              ((a.w * a.d + a.n) * b.d +
                (minus ? -1 : 1) * (b.w * b.d + b.n) * a.d),
          );
          assert.equal(steps(p).at(-1)?.stage, "end");
          assert.equal(borrow, minus && a.n * b.d < b.n * a.d);
          cases++;
        }
      }
console.log(groups, cases);
