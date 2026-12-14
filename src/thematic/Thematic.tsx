import React, { useState } from "react";
import {
  Check,
  Minus,
  Equal,
  Divide,
  PieChart,
  Calculator,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Download,
} from "lucide-react";
import { generate, groups, topics, letters, Item, matches } from "./questions";
import { download } from "./export";
import "./thematic.css";

function MathText({ s }: { s: string }) {
  return (
    <>
      {s.split(/((?:\d+ )?\d+\/\d+)/g).map((t, i) => {
        const m = t.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
        return m ? (
          <span className="th-number" key={i}>
            {m[1]}
            <span className="th-frac">
              <span>{m[2]}</span>
              <span>{m[3]}</span>
            </span>
          </span>
        ) : (
          <React.Fragment key={i}>{t}</React.Fragment>
        );
      })}
    </>
  );
}
const icons = [PieChart, Equal, Calculator, BookOpen, Divide, BookOpen];
const list = topics.map((_, i) => i);
type Test = { items: Item[]; id: string };
export function Thematic() {
  const [chosen, set] = useState<number[]>([]),
    [total, T] = useState("10"),
    [open, O] = useState("4"),
    [closed, C] = useState("6");
  const [paper, P] = useState<Test | null>(null),
    [at, I] = useState(0),
    [answers, A] = useState<string[][]>([]),
    [done, D] = useState(false),
    [error, E] = useState("");
  const valid =
    chosen.length > 0 &&
    [total, open, closed].every(
      (v) => v !== "" && Number.isInteger(+v) && +v >= 0,
    ) &&
    +total === +open + +closed &&
    +total > 0 &&
    +total <= 50;
  function change(i: number, v: string) {
    if (!/^\d{0,2}$/.test(v)) return;
    const n = Number(v);
    if (i === 0) {
      T(v);
      if (v) {
        O(String(Math.min(+open, n)));
        C(String(Math.max(0, n - +open)));
      }
    } else {
      const other = i === 1 ? C : O;
      (i === 1 ? O : C)(v);
      if (v) {
        if (n > +total) T(v);
        other(String(Math.max(0, +total - n)));
      }
    }
  }
  function toggle(ids: number[]) {
    const all = ids.every((i) => chosen.includes(i));
    set(
      all
        ? chosen.filter((i) => !ids.includes(i))
        : [...new Set([...chosen, ...ids])],
    );
  }
  function top() {
    requestAnimationFrame(() =>
      document.getElementById("thematic")?.scrollIntoView({ block: "start" }),
    );
  }
  function build() {
    if (!valid) return;
    try {
      const items = generate(chosen, +total, +open);
      const id = Math.random().toString(36).slice(2, 8).toUpperCase();
      P({ items, id });
      I(0);
      D(false);
      A(items.map((q) => q.fields.map(() => "")));
      E("");
      top();
    } catch {
      E("ტესტი ვერ შეიქმნა. სცადე ხელახლა.");
    }
  }
  const selected = chosen.length;
  const question = paper?.items[at];
  const score = (q: Item, i: number) =>
    q.fields.reduce((n, f, k) => n + Number(matches(f, answers[i][k])), 0);
  const complete = answers.filter((a) => a.every((t) => t.trim())).length;
  function write(i: number, value: string) {
    A(
      answers.map((r, n) =>
        at === n ? r.map((s, j) => (j === i ? value : s)) : r,
      ),
    );
  }
  return (
    <div className="th" id="thematic">
      {!paper ? (
        <>
          <div className="th-top">
            <div>
              <h2>აირჩიე საკითხები</h2>
              <p>მთელი თემის მოსანიშნად დააჭირე მის სათაურს.</p>
            </div>
            <button onClick={() => set(selected === list.length ? [] : list)}>
              {selected === list.length ? "ყველას მოხსნა" : "ყველას მონიშვნა"}
            </button>
          </div>
          {groups.map(([title, items], gi) => {
            const ids = items.map((t) => topics.indexOf(t)),
              count = ids.filter((i) => chosen.includes(i)).length,
              Icon = icons[gi];
            return (
              <section
                className={"th-group " + (count ? "picked" : "")}
                key={title}
              >
                <button
                  className="th-head"
                  aria-pressed={count === ids.length}
                  onClick={() => toggle(ids)}
                >
                  <span className="th-icon">
                    <Icon />
                  </span>
                  <span>
                    <b>{title}</b>
                    <small>
                      {count === ids.length ? "ყველა საკითხი" : "მონიშნულია"} (
                      {count}/{ids.length})
                    </small>
                  </span>
                  <span className="th-check">
                    {count === ids.length ? (
                      <Check />
                    ) : count > 0 ? (
                      <Minus />
                    ) : null}
                  </span>
                </button>
                <div className="th-list">
                  {ids.map((i) => (
                    <button
                      key={i}
                      data-topic={i}
                      aria-pressed={chosen.includes(i)}
                      onClick={() => toggle([i])}
                    >
                      {topics[i]}
                      <span className="th-check">
                        {chosen.includes(i) && <Check />}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
          <section className="th-settings">
            <h2>ტესტის პარამეტრები</h2>
            <div className="th-counts">
              {["სულ კითხვა", "ღია", "დახურული"].map((name, i) => (
                <label key={name}>
                  {name}
                  <input
                    inputMode="numeric"
                    aria-label={name}
                    onFocus={(e) => e.target.select()}
                    value={[total, open, closed][i]}
                    onChange={(e) => change(i, e.target.value)}
                  />
                </label>
              ))}
            </div>
            <p>
              თითო ღია კითხვა 2 ქულაა, დახურული — 1 ქულა. ტესტში შეიძლება იყოს
              1–50 კითხვა.
            </p>
            <p role="status">
              {!selected
                ? "მონიშნე ერთი საკითხი მაინც."
                : !valid
                  ? "შეამოწმე რაოდენობები. ღია და დახურული კითხვების ჯამი უნდა უდრიდეს კითხვების საერთო რაოდენობას."
                  : selected > +total
                    ? "მონიშნულია " +
                      selected +
                      " საკითხი. შემთხვევით შეირჩევა " +
                      total +
                      ". ყველა საკითხისთვის გაზარდე კითხვების რაოდენობა."
                    : "მონიშნული საკითხები — " +
                      selected +
                      " · მაქსიმალური ქულა — " +
                      (2 * Number(open) + Number(closed))}
            </p>
            <button disabled={!valid} className="th-primary" onClick={build}>
              შექმენი ტესტი <ArrowRight />
            </button>
            {error && <p role="alert">{error}</p>}
          </section>
        </>
      ) : (
        <>
          <header className="th-top">
            <button
              onClick={() => {
                P(null);
                top();
              }}
            >
              <ArrowLeft />
              საკითხების არჩევა
            </button>
            <strong>ვარიანტი {paper.id}</strong>
            <button onClick={build}>
              <RefreshCw />
              ახალი ვარიანტი
            </button>
          </header>
          {!done ? (
            <section className="th-work">
              <div className="th-top">
                <b>
                  კითხვა {at + 1} / {paper.items.length}
                </b>
                <span>
                  {question.options.length
                    ? "დახურული · 1 ქულა"
                    : "ღია · 2 ქულა"}
                </span>
              </div>
              <progress value={at + 1} max={paper.items.length} />
              <p>{topics[question.topic]}</p>
              <h3>
                <MathText s={question.stem} />
              </h3>
              {question.options.length ? (
                <div className="th-list">
                  {question.options.map((s, i) => (
                    <button
                      key={i}
                      aria-pressed={answers[at][0] === s}
                      onClick={() => write(0, s)}
                    >
                      <span>
                        {letters[i]})　
                        <MathText s={s} />
                      </span>
                      <span className="th-check">
                        {answers[at][0] === s && <Check />}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <div className="th-fields">
                    {question.fields.map((f, i) => (
                      <label key={i}>
                        <span>
                          {letters[i]}) <MathText s={f.label} />
                        </span>
                        <input
                          value={answers[at][i]}
                          onChange={(e) => write(i, e.target.value)}
                          autoComplete="off"
                          placeholder="პასუხი"
                          maxLength={28}
                        />
                      </label>
                    ))}
                  </div>
                  <p>
                    ჩაწერე რიცხვი ერთეულის გარეშე. წილადის ნიმუშია 3/4, შერეული
                    რიცხვის — 2 1/4.
                  </p>
                </>
              )}
              <div className="th-top">
                <button
                  disabled={!at}
                  onClick={() => {
                    I(at - 1);
                    top();
                  }}
                >
                  <ArrowLeft />
                  წინა
                </button>
                <span>
                  შევსებულია {complete} / {paper.items.length}
                </span>
                {at === paper.items.length - 1 ? (
                  <button
                    className="th-primary"
                    onClick={() => {
                      D(true);
                      top();
                    }}
                  >
                    შეამოწმე ტესტი
                  </button>
                ) : (
                  <button
                    className="th-primary"
                    onClick={() => {
                      I(at + 1);
                      top();
                    }}
                  >
                    შემდეგი <ArrowRight />
                  </button>
                )}
              </div>
              {at === paper.items.length - 1 &&
                complete < paper.items.length && (
                  <p>შეუვსებელი ველები შეფასდება 0 ქულით.</p>
                )}
            </section>
          ) : (
            <section className="th-work">
              <h2>
                შედეგი — {paper.items.reduce((n, q, i) => n + score(q, i), 0)} /{" "}
                {2 * Number(open) + Number(closed)} ქულა
              </h2>
              {paper.items.map((q, i) => (
                <details key={i}>
                  <summary>
                    {i + 1}. {topics[q.topic]} · {score(q, i)} /{" "}
                    {q.fields.length}
                  </summary>
                  <h3>
                    <MathText s={q.stem} />
                  </h3>
                  {q.fields.map((f, k) => (
                    <p key={k}>
                      {f.label} · შენი პასუხი — {answers[i][k] || "—"} · სწორი
                      პასუხი — <MathText s={f.answer} /> (
                      {Number(matches(f, answers[i][k]))} ქ.)
                    </p>
                  ))}
                  <MathText s={q.solution} />
                </details>
              ))}
            </section>
          )}
          <section className="th-download">
            <h2>
              <Download /> ჩამოტვირთვა
            </h2>
            <p>
              {open} ღია · {closed} დახურული ·{" "}
              {2 * Number(open) + Number(closed)} ქულა
            </p>
            {["მოსწავლის ტესტი", "პასუხები და შეფასების რუბრიკა"].map(
              (name, j) => (
                <div key={name}>
                  <b>{name}</b>
                  {(["pdf", "docx"] as const).map((k) => (
                    <button
                      key={k}
                      onClick={() => {
                        try {
                          download(paper.items, paper.id, !!j, k);
                          E("");
                        } catch {
                          E("ფაილის შექმნა ვერ მოხერხდა. სცადე სხვა ფორმატი.");
                        }
                      }}
                    >
                      {k === "pdf" ? "PDF" : "Word"}
                    </button>
                  ))}
                </div>
              ),
            )}
            {error && <p role="alert">{error}</p>}
          </section>
        </>
      )}
    </div>
  );
}
