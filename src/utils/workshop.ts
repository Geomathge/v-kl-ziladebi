export type Value = { w: number; n: number; d: number };
export type Problem = { a: Value; b: Value; minus: boolean };
export const v = (w: number, n = 0, d = 1): Value => ({ w, n, d });
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const common = (a: number, b: number) => (a / gcd(a, b)) * b;
export const units = (x: Value, d: number) => x.w * d + x.n * (d / x.d);
export const format = (x: Value) =>
  x.d === 1 && !x.n ? String(x.w) : (x.w ? x.w + " " : "") + x.n + "/" + x.d;
export function solve({ a, b, minus }: Problem) {
  const d = common(a.d, b.d),
    A = units(a, d),
    B = units(b, d);
  const total = A + (minus ? -B : B),
    r = total % d,
    g = gcd(r, d);
  const borrow = minus && A % d < B % d;
  const answer = v(Math.floor(total / d), r / g, d / g);
  return { d, A, B, total, borrow, answer };
}
export function pool(
  cat: number,
  minus: boolean,
  kind: number,
  variant: number,
) {
  const list: Problem[] = [];
  const add = (a: Value, b: Value) => list.push({ a, b, minus });
  if (cat === 1) {
    for (let d = 2; d <= 10; d++)
      for (let n = 1; n < d; n++)
        for (let w = 1; w <= 4; w++) {
          if (!minus && kind === 1) add(v(0, n, d), v(w));
          else add(v(w), v(0, n, d));
        }
  } else {
    for (let x = 2; x <= 10; x++)
      for (let y = 2; y <= 10; y++) {
        if (
          (x === y ? 0 : x % y === 0 || y % x === 0 ? 1 : 2) !== kind ||
          common(x, y) > 36
        )
          continue;
        for (let i = 1; i < x; i++)
          for (let j = 1; j < y; j++) {
            const diff = i * y - j * x,
              sum = i * y + j * x;
            if (cat === 0) {
              if (!minus || diff >= 0) add(v(0, i, x), v(0, j, y));
            } else {
              const type = minus
                ? Number(diff < 0)
                : sum < x * y
                  ? 0
                  : sum > x * y
                    ? 1
                    : 2;
              if (type !== variant) continue;

              for (const left of [2, 3]) add(v(left, i, x), v(1, j, y));
            }
          }
      }
  }
  return list;
}
export function draw(list: Problem[], last?: Problem) {
  const options = list.filter((p) => p !== last);
  return options[Math.floor(Math.random() * options.length)];
}
export function steps(p: Problem) {
  const { a, b, minus } = p,
    { d, A, B, total, borrow, answer } = solve(p);
  const s: { stage: string; msg: string }[] = [];
  const put = (stage: string, msg: string) => s.push({ stage, msg });
  put("start", "დააკვირდი ორივე მოდელს. თითოეული მთელი ერთნაირი ზომისაა.");
  if (a.d > 1 && b.d > 1 && a.d !== b.d) {
    put(
      "common",
      "ნაწილები სხვადასხვა ზომისაა. " +
        a.d +
        "-ისა და " +
        b.d +
        "-ის უმცირესი საერთო ჯერადია " +
        d +
        ".",
    );
    for (const [k, x] of [a, b].entries())
      if (x.d !== d)
        put(
          k ? "b" : "a",
          "დაყავი " +
            (k ? "მეორე" : "პირველი") +
            " მოდელის წილადური ნაწილის თითოეული უჯრა " +
            d / x.d +
            " ტოლ ნაწილად. გაფერადებული ფართობი იგივე დარჩა.",
        );
  } else if (a.d === b.d)
    put("common", "ნაწილები უკვე ტოლია. მნიშვნელი უცვლელი დარჩება.");
  if (borrow)
    put(
      "borrow",
      "დაშალე ერთი მთელი " +
        d +
        " ტოლ ნაწილად და დაუმატე ისინი პირველ წილადურ ნაწილს.",
    );
  if (a.w || b.w)
    put(
      "whole",
      (minus ? "გამოაკელი" : "შეკრიბე") +
        " მთელი ნაწილები. " +
        (a.w - Number(borrow)) +
        (minus ? " − " : " + ") +
        b.w +
        " = " +
        (a.w - Number(borrow) + (minus ? -b.w : b.w)),
    );
  if (minus)
    put(
      "mark",
      "მონიშნე გამოსაკლები ნაწილები. გადახაზული ნაწილები უნდა მოვაშოროთ.",
    );
  put(
    "combine",
    minus
      ? "მოაშორე გადახაზული ნაწილები. დაითვალე დარჩენილი ნაწილები."
      : "შეაერთე ერთი ზომის ნაწილები. დაითვალე ორივე ფერით გაფერადებული ნაწილები.",
  );
  if (!minus && (A % d) + (B % d) >= d)
    put("carry", d + " ნაწილი ერთ მთელს ქმნის. გამოყავი მთელი.");
  if (total % d && answer.d !== d)
    put(
      "reduce",
      "შეკვეცე წილადი. მრიცხველი და მნიშვნელი გაყავი " +
        gcd(total % d, d) +
        "-ზე.",
    );
  put("end", "შეადარე მიღებული პასუხი მოდელს.");
  return s;
}
