// Compare rational values without dropping the space separating a mixed number.
export function bookMatch(input: string, expected: string, id: string) {
  const field = Number(id.split("_")[2]);
  const clean = input
    .trim()
    .replace(/⁄/g, "/")
    .replace(/\s*\/\s*/g, "/");
  const read = (s: string) => {
    const m = s.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);
    if (m && +m[3])
      return {
        n: Number(m[1] || 0) * +m[3] + +m[2],
        d: +m[3],
        mixed: !!m[1],
        r: +m[2],
      };
    if (/^\d+$/.test(s)) return { n: +s, d: 1, mixed: false, r: 0 };
    return null;
  };
  const x = read(clean),
    y = read(expected);
  if (!y) return null;
  if (!x || !Number.isSafeInteger(x.n) || !Number.isSafeInteger(x.d))
    return false;
  if (field === 8 && id.endsWith("_2") && !x.mixed) return false;
  if (field === 9 && id.endsWith("_2") && (!x.mixed || x.d !== 2 || x.r !== 1))
    return false;
  return x.n * y.d === x.d * y.n && (!x.mixed || x.r < x.d);
}
