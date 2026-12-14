import { common, gcd } from "../utils/workshop";

export const groups = [
  [
    "წილადი და მთელი",
    [
      "მთელის ნაწილის ჩაწერა",
      "ნაწილების დაყოფა",
      "რიცხვითი სხივი და კოორდინატები",
      "ერთ მთელამდე შევსება",
    ],
  ],
  [
    "ტოლი წილადები და შედარება",
    [
      "წილადის გაფართოება",
      "წილადის შეკვეცა",
      "საერთო მნიშვნელზე დაყვანა",
      "წილადების შედარება",
    ],
  ],
  [
    "შეკრება და გამოკლება",
    [
      "ტოლმნიშვნელიანი წილადების შეკრება",
      "ტოლმნიშვნელიანი წილადების გამოკლება",
      "ჯერადმნიშვნელიანი წილადები",
      "სხვადასხვამნიშვნელიანი წილადები",
    ],
  ],
  [
    "მთელი და შერეული რიცხვები",
    [
      "არაწესიერი წილადის შერეულ რიცხვად ჩაწერა",
      "შერეული რიცხვის არაწესიერ წილადად ჩაწერა",
      "მთელი რიცხვი და წილადი",
      "შერეული რიცხვების შეკრება",
      "შერეული რიცხვების გამოკლება მთელის დაშლის გარეშე",
      "შერეული რიცხვების გამოკლება ერთი მთელის დაშლით",
    ],
  ],
  [
    "გამრავლება და გაყოფა",
    [
      "წილადის გამრავლება ნატურალურ რიცხვზე",
      "წილადების გამრავლება",
      "წილადის გაყოფა ნატურალურ რიცხვზე",
      "წილადზე გაყოფა",
    ],
  ],
  [
    "ამოცანები წილადებზე",
    [
      "რიცხვის ნაწილის პოვნა",
      "მთელის პოვნა ნაწილის მიხედვით",
      "ერთობლივი მუშაობა",
      "მოძრაობა და მანძილი",
    ],
  ],
] as const;
export const topics: string[] = groups.flatMap((g) => [...g[1]]);
export const letters = ["ა", "ბ", "გ", "დ"];
export type Field = {
  label: string;
  answer: string;
  form?: "mixed" | "improper" | "reduced";
};
export type Item = {
  topic: number;
  stem: string;
  fields: Field[];
  solution: string;
  options: string[];
};
const rand = (min: number, max: number) =>
  min + Math.floor(Math.random() * (max - min + 1));
const shuffle = <T>(a: T[]) => {
  for (let i = a.length - 1; i; i--) {
    const j = rand(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const f = (n: number, d: number) => n + "/" + d;
function simple(n: number, d: number) {
  const g = gcd(n, d);
  return n % d ? f(n / g, d / g) : String(n / d);
}
function mixed(n: number, d: number) {
  return n < d
    ? simple(n, d)
    : Math.floor(n / d) + (n % d ? " " + simple(n % d, d) : "");
}
export function parseNumber(s: string) {
  const t = s
    .trim()
    .replace(/⁄/g, "/")
    .replace(/\s*\/\s*/g, "/");
  if (/^\d{1,7}$/.test(t)) return [+t, 1];
  const m = t.match(/^(?:(\d{1,5})\s+)?(\d{1,6})\/(\d{1,6})$/);
  if (!m || !+m[3] || (m[1] && +m[2] >= +m[3])) return null;
  return [+(m[1] || 0) * +m[3] + +m[2], +m[3]];
}
export function matches(field: Field, input: string) {
  const a = parseNumber(input),
    b = parseNumber(field.answer);
  if (!a || !b) return false;
  const t = input
    .trim()
    .replace(/⁄/g, "/")
    .replace(/\s*\/\s*/g, "/");
  if (field.form === "mixed" && !/^\d+\s+\d+\/\d+$/.test(t)) return false;
  if (field.form === "improper" && !/^\d+\/\d+$/.test(t)) return false;
  if (field.form === "reduced" && gcd(a[0], a[1]) !== 1) return false;
  return a[0] * b[1] === a[1] * b[0];
}
const field = (
  label: string,
  answer: number | string,
  form?: Field["form"],
): Field => ({ label, answer: String(answer), form });
function make(topic: number, open: boolean): Item {
  const d = rand(3, 17),
    a = rand(1, d - 1),
    k = rand(2, 8),
    w = rand(1, 9),
    b = rand(1, d - 1);
  const x = f(a, d),
    m = w * d + a,
    part = w + " " + x;
  const result = (
    stem: string,
    step: Field,
    answer: Field,
    solution: string,
    choices?: string[],
  ): Item => {
    let options: string[] = [];
    if (!open) {
      const [n, q] = parseNumber(answer.answer)!;
      const values = choices || [answer.answer];
      if (!choices) {
        const candidates = [
          n + 1,
          n + 2,
          n - 1,
          n + q,
          n - 2,
          n - q,
          n + 3,
          n + 4,
          n + 5,
          n + 6,
          n + 7,
          n + 8,
        ].filter((v) => v > 0);
        for (const z of shuffle(candidates)) {
          if (
            (answer.form === "mixed" && (z <= q || z % q === 0)) ||
            (answer.form === "improper" && z < q)
          )
            continue;
          const val =
            answer.form === "mixed"
              ? mixed(z, q)
              : answer.form === "improper"
                ? f(z, q)
                : simple(z, q);
          if (!values.some((v) => matches(field("", v), val))) values.push(val);
          if (values.length === 4) break;
        }
      }
      options = shuffle(values);
    }
    solution = solution.replace(/\b(\d+\/\d+) = \1(?!\d)/g, "$1");
    return {
      topic,
      stem,
      fields: open ? [step, answer] : [answer],
      solution,
      options,
    };
  };
  const ans = (n: number, den: number) => field("პასუხი", simple(n, den));
  switch (topic) {
    case 0:
      return result(
        "ზოლი " +
          d +
          " ტოლ ნაწილად დაყვეს და " +
          a +
          " ნაწილი გააფერადეს. ზოლის რა ნაწილია გაფერადებული?",
        field("რამდენი ტოლი ნაწილია სულ?", d),
        ans(a, d),
        "მთელი დაყოფილია " +
          d +
          " ნაწილად. გაფერადებულია " +
          a +
          " ნაწილი, ანუ " +
          x +
          ".",
      );
    case 1:
      return result(
        "ფილის " +
          x +
          " ნაწილი შეღებეს. თითოეული თავდაპირველი ნაწილი კიდევ " +
          k +
          " ტოლ ნაწილად დაყვეს. რამდენი პატარა ნაწილია შეღებილი?",
        field("პატარა ნაწილების საერთო რაოდენობა", d * k),
        field("შეღებილი პატარა ნაწილების რაოდენობა", a * k),
        d +
          " × " +
          k +
          " = " +
          d * k +
          ". შეღებილია " +
          a +
          " × " +
          k +
          " = " +
          a * k +
          " ნაწილი.",
      );
    case 2:
      return result(
        "რიცხვით სხივზე თითოეული ერთეული " +
          d +
          " ტოლ ნაწილად დაყვეს. A წერტილი " +
          w +
          "-ის მარჯვნივ, მისგან " +
          a +
          " პატარა დანაყოფის მანძილზეა. იპოვე A-ს კოორდინატი.",
        field("ერთი დანაყოფის სიგრძე", f(1, d)),
        field("A-ს კოორდინატი", simple(m, d)),
        w + " + " + x + " = " + f(m, d) + ".",
      );
    case 3:
      return result(
        "რომელი წილადი უნდა დავუმატოთ " + x + "-ს, რომ მივიღოთ 1?",
        field("რამდენი ცალი " + f(1, d) + " შეადგენს მთელს?", d),
        ans(d - a, d),
        "1 − " + x + " = " + f(d - a, d) + ".",
        shuffle(
          [
            x,
            f(d - a, d),
            f(d, d),
            f(1, d),
            f(2, d),
            f(3, d),
            f(4, d),
            f(5, d),
          ].filter((z, i, r) => r.indexOf(z) === i && z !== f(d - a, d)),
        )
          .slice(0, 3)
          .concat(f(d - a, d)),
      );
    case 4:
      return result(
        "ჩაწერე " +
          x +
          "-ის ტოლი წილადი მნიშვნელით " +
          d * k +
          ". რა იქნება მისი მრიცხველი?",
        field("მამრავლი", k),
        field("ახალი მრიცხველი", a * k),
        d * k +
          " ÷ " +
          d +
          " = " +
          k +
          ". მრიცხველია " +
          a +
          " × " +
          k +
          " = " +
          a * k +
          ".",
      );
    case 5:
      return result(
        "შეკვეცე " + f(a * k, d * k) + " უკვეც წილადამდე.",
        field(
          "მრიცხველისა და მნიშვნელის უდიდესი საერთო გამყოფი",
          gcd(a, d) * k,
        ),
        field("უკვეცი წილადი", simple(a, d), "reduced"),
        "ორივე რიცხვი გაყავი " +
          gcd(a, d) * k +
          "-ზე. მიიღებ " +
          simple(a, d) +
          ".",
      );
    case 6:
    case 7:
    case 10:
    case 11: {
      let y = topic === 10 ? d * 2 : rand(2, 14);
      while (y === d || (topic === 11 && (y % d === 0 || d % y === 0)))
        y = rand(2, 14);
      let c = rand(1, y - 1);
      if (c * d === a * y) c = c === 1 ? 2 : 1;
      const z = f(c, y),
        l = common(d, y),
        u = a * (l / d),
        r = c * (l / y);
      const why = x + " = " + f(u, l) + ", " + z + " = " + f(r, l) + ".";
      if (topic === 6)
        return result(
          "წილადები " +
            x +
            " და " +
            z +
            " დაიყვანე უმცირეს საერთო მნიშვნელზე. რისი ტოლი იქნება პირველი წილადის ახალი მრიცხველი?",
          field("უმცირესი საერთო მნიშვნელი", l),
          field("პირველი წილადის ახალი მრიცხველი", u),
          why,
        );
      if (topic === 7)
        return result(
          "ჩაწერე ამ ორი წილადიდან უფრო დიდი — " + x + " თუ " + z + "?",
          field("უმცირესი საერთო მნიშვნელი", l),
          field("უფრო დიდი წილადი", u > r ? x : z),
          why + " " + Math.max(u, r) + " > " + Math.min(u, r) + ".",
          [x, z, "1", "0"],
        );
      const sub = Math.random() < 0.5;
      const [first, last] = sub && u < r ? [z, x] : [x, z];
      const total = sub ? Math.abs(u - r) : u + r;
      return result(
        "გამოთვალე " + first + (sub ? " − " : " + ") + last + ".",
        field("უმცირესი საერთო მნიშვნელი", l),
        ans(total, l),
        why + " პასუხია " + f(total, l) + " = " + simple(total, l) + ".",
      );
    }
    case 8:
    case 9: {
      const plus = topic === 8,
        aa = plus ? a : rand(2, d - 1),
        bb = plus ? b : rand(1, aa - 1),
        t = plus ? aa + bb : aa - bb,
        sign = plus ? " + " : " − ";
      return result(
        "გამოთვალე " + f(aa, d) + sign + f(bb, d) + ".",
        field("მრიცხველების " + (plus ? "ჯამი" : "სხვაობა"), t),
        ans(t, d),
        aa +
          sign +
          bb +
          " = " +
          t +
          ". მნიშვნელი რჩება " +
          d +
          ". პასუხია " +
          simple(t, d) +
          ".",
      );
    }
    case 12:
      return result(
        "ჩაწერე " + f(m, d) + " შერეული რიცხვის სახით.",
        field("გაყოფისას მიღებული ნაშთი", a),
        field("შერეული რიცხვი", part, "mixed"),
        m + " = " + w + " × " + d + " + " + a + ". პასუხია " + part + ".",
      );
    case 13:
      return result(
        "ჩაწერე " + part + " არაწესიერი წილადის სახით.",
        field("რამდენი ცალი " + f(1, d) + " არის " + w + " მთელში?", w * d),
        field("არაწესიერი წილადი", f(m, d), "improper"),
        w + " × " + d + " + " + a + " = " + m + ". პასუხია " + f(m, d) + ".",
      );
    case 14: {
      const minus = Math.random() < 0.5,
        t = w * d + (minus ? -a : a);
      return result(
        "გამოთვალე " + w + (minus ? " − " : " + ") + x + ".",
        field("მთელი რიცხვის მრიცხველი მნიშვნელით " + d, w * d),
        ans(t, d),
        w +
          " = " +
          f(w * d, d) +
          ". პასუხია " +
          f(t, d) +
          " = " +
          mixed(t, d) +
          ".",
      );
    }
    case 15:
    case 16:
    case 17: {
      const plus = topic === 15,
        borrow = topic === 17,
        left = plus ? a : rand(1, d - 2),
        right = plus ? b : rand(left + 1, d - 1),
        n = plus || borrow ? left : right,
        h = plus || borrow ? right : left;
      const u = w + k,
        sign = plus ? " + " : " − ",
        r = (borrow ? d : 0) + n + (plus ? h : -h),
        total = (u + (plus ? k : -k)) * d + n + (plus ? h : -h);
      return result(
        "გამოთვალე " + u + " " + f(n, d) + sign + k + " " + f(h, d) + ".",
        borrow
          ? field(
              "პირველ რიცხვში ერთი მთელის დაშლის შემდეგ მიღებული წილადური ნაწილი",
              f(d + n, d),
            )
          : field(
              "მთელი ნაწილების " + (plus ? "ჯამი" : "სხვაობა"),
              u + (plus ? k : -k),
            ),
        ans(total, d),
        (borrow
          ? u + " " + f(n, d) + " = " + (u - 1) + " + " + f(d + n, d) + ". "
          : "") +
          (n + (borrow ? d : 0)) +
          sign +
          h +
          " = " +
          r +
          ". პასუხია " +
          mixed(total, d) +
          ".",
      );
    }
    case 18:
      return result(
        "გამოთვალე " + k + " × " + x + ".",
        field("მრიცხველისა და ნატურალური რიცხვის ნამრავლი", a * k),
        ans(k * a, d),
        "მრიცხველია " +
          a +
          " × " +
          k +
          ". პასუხია " +
          f(k * a, d) +
          " = " +
          mixed(k * a, d) +
          ".",
      );
    case 19:
    case 21: {
      const c = rand(2, 12),
        e = rand(1, c - 1),
        div = topic === 21,
        num = a * (div ? c : e),
        den = d * (div ? e : c);
      return result(
        "გამოთვალე " + x + (div ? " ÷ " : " × ") + f(e, c) + ".",
        div
          ? field("გამყოფის შებრუნებული რიცხვი", f(c, e))
          : field("მნიშვნელების ნამრავლი", den),
        ans(num, den),
        x +
          " × " +
          (div ? f(c, e) : f(e, c)) +
          " = " +
          f(num, den) +
          " = " +
          simple(num, den) +
          ".",
      );
    }
    case 20:
      return result(
        "გამოთვალე " + x + " ÷ " + k + ".",
        field("გამყოფის შებრუნებული რიცხვი", f(1, k)),
        ans(a, k * d),
        x + " × " + f(1, k) + " = " + f(a, k * d) + ".",
      );
    case 22:
    case 23: {
      const unit = rand(3, 24),
        sum = unit * d,
        t = unit * a;
      return result(
        topic === 22
          ? "წიგნში " +
              sum +
              " გვერდია. ნიამ მისი " +
              x +
              " ნაწილი წაიკითხა. რამდენი გვერდი წაიკითხა ნიამ?"
          : "ნიამ წაიკითხა " +
              t +
              " გვერდი, რაც წიგნის " +
              x +
              " ნაწილია. რამდენი გვერდია წიგნში?",
        field("რამდენი გვერდია წიგნის " + f(1, d) + " ნაწილში?", unit),
        field("გვერდების რაოდენობა", topic === 22 ? t : sum),
        topic === 22
          ? sum + " ÷ " + d + " × " + a + " = " + t + "."
          : t + " ÷ " + a + " × " + d + " = " + sum + ".",
      );
    }
    case 24: {
      const y = rand(5, 16),
        z = rand(6, 18),
        t = rand(2, Math.floor((y * z) / (y + z)));
      return result(
        "ერთი ონკანი საათში ავსებს აუზის " +
          f(1, y) +
          " ნაწილს, მეორე — " +
          f(1, z) +
          " ნაწილს. ცარიელი აუზის რა ნაწილს აავსებენ ერთად " +
          t +
          " საათში?",
        field("ერთ საათში შევსებული ნაწილი", simple(y + z, y * z)),
        ans(t * (y + z), y * z),
        f(1, y) +
          " + " +
          f(1, z) +
          " = " +
          simple(y + z, y * z) +
          ". მიღებული წილადი გავამრავლოთ " +
          t +
          "-ზე. პასუხია " +
          simple(t * (y + z), y * z) +
          ".",
      );
    }
    case 25: {
      const z = rand(2, 12),
        speed = z * d;
      return result(
        "ველოსიპედისტი თანაბრად მოძრაობს " +
          speed +
          " კმ/სთ სიჩქარით. რამდენ კილომეტრს გაივლის " +
          x +
          " საათში?",
        field("მანძილი " + f(1, d) + " საათში (კმ)", z),
        field("მანძილი (კმ)", a * z),
        speed +
          " × " +
          x +
          " = " +
          speed +
          " ÷ " +
          d +
          " × " +
          a +
          " = " +
          a * z +
          " კმ.",
      );
    }
    default:
      throw Error("უცნობი თემა");
  }
}
export function generate(selected: number[], total: number, open: number) {
  if (
    !selected.length ||
    !Number.isInteger(total) ||
    !Number.isInteger(open) ||
    total < 1 ||
    total > 50 ||
    open < 0 ||
    open > total
  )
    throw Error("შეამოწმე პარამეტრები");
  const kinds = shuffle(Array.from({ length: total }, (_, i) => i < open)),
    used = new Set<string>(),
    items: Item[] = [];
  let cycle: number[] = [];
  for (const isOpen of kinds) {
    if (!cycle.length) cycle = shuffle([...selected]);
    const id = cycle.pop()!;
    let q = make(id, isOpen);
    for (let retry = 0; used.has(q.stem) && retry < 500; retry++)
      q = make(id, isOpen);
    if (used.has(q.stem)) throw Error("სცადე ხელახლა");
    used.add(q.stem);
    items.push(q);
  }
  return items;
}
