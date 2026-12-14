import React, { useState, useMemo, useEffect } from "react";
import {
  BookOpen,
  Compass,
  Trophy,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Download,
} from "lucide-react";
import { FractionOperations as Original } from "./FractionOperations";
import { Model, Num } from "./WorkshopModel";
import {
  Problem,
  Value,
  solve,
  steps,
  format,
  v,
  units,
  pool,
  draw,
} from "../utils/workshop";
import { downloadModelAsJpg } from "../utils/downloadUtils";
import "./workshop.css";
import {LessonRules} from "./BookRules";
import { PracticeBoard } from "./PracticeBoard";

const categories = [
  "წესიერი წილადები",
  "მთელი რიცხვი და წილადი",
  "შერეული რიცხვები",
];
const types = [
  "ტოლმნიშვნელიანი",
  "ჯერადმნიშვნელიანი",
  "სხვადასხვამნიშვნელიანი",
];
const modes = ["გაიგე", "გამოიკვლიე", "ივარჯიშე"];
function Choices({
  labels,
  index,
  set,
  label,
}: {
  labels: React.ReactNode[];
  index: number;
  set: (i: number) => void;
  label: string;
}) {
  return (
    <div className="fw-row" role="group" aria-label={label}>
      {labels.map((item, i) => (
        <button key={i} aria-pressed={i === index} onClick={() => set(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}
export function FractionOperations() {
  const [cat, C] = useState(0),
    [op, O] = useState(0),
    [kind, K] = useState(0),
    [variant, V] = useState(0),
    [shape, S] = useState(1),
    [old, L] = useState(false);
  const [mode, M] = useState(0);
  const [practice, setPractice] = useState(0);
  const own = mode === 2 && practice === 0;

  const changeOp = (i: number) => {
    if (i === op) return;
    O(i);
    V(0);
    if (cat === 1) K(0);
  };
  return (
    <section className="fw">
      <header>
        <button onClick={() => L(!old)}>
          {old ? "← სასწავლო რეჟიმები" : "თავისუფალი დაფა ↗"}
        </button>
      </header>
      {old ? (
        <Original />
      ) : (
        <>
          <div className="fw-cats">
            <Choices
              label="რიცხვის ტიპი"
              labels={categories}
              index={cat}
              set={(i) => {
                if (cat !== i) {
                  C(i);
                  K(0);
                  V(0);
                }
              }}
            />
          </div>
          <div className="fw-tools">
            <Choices
              label="მოქმედება"
              labels={["＋ შეკრება", "− გამოკლება"]}
              index={op}
              set={changeOp}
            />
            <select
              aria-label="ვიზუალური მოდელი"
              value={shape}
              onChange={(e) => S(+e.target.value)}
            >
              {["წრე", "მართკუთხედი", "მონაკვეთი"].map((n, i) => (
                <option key={i} value={i}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          {cat !== 1 ? (
            own ? null : (
              <Choices
                label="მნიშვნელები"
                labels={types}
                index={kind}
                set={K}
              />
            )
          ) : (
            !op && (
              <Choices
                label="შესაკრებების რიგი"
                labels={["მთელი + წილადი", "წილადი + მთელი"]}
                index={kind}
                set={K}
              />
            )
          )}
          {!own && cat === 2 && (
            <Choices
              label="გადაჯგუფება"
              labels={
                op
                  ? ["მთელის დაშლის გარეშე", "მთელის დაშლით"]
                  : [
                      "ახალი მთელის გარეშე",
                      "ახალი მთელის გამოყოფით",
                      "მთელი პასუხით",
                    ]
              }
              index={variant}
              set={V}
            />
          )}
          <div className="fw-modes">
            <Choices
              label="სასწავლო რეჟიმი"
              labels={modes.map((title, i) => {
                const Icon = [BookOpen, Compass, Trophy][i];
                return (
                  <React.Fragment key={title}>
                    <Icon size={18} />
                    {title}
                  </React.Fragment>
                );
              })}
              index={mode}
              set={M}
            />
          </div>
          {mode === 2 && (
            <Choices
              label="ვარჯიშის ტიპი"
              labels={["შეადგინე მაგალითი", "ვიქტორინა"]}
              index={practice}
              set={setPractice}
            />
          )}
          {own && (
            <PracticeBoard
              key={cat + "-" + (cat === 1 ? kind : 0)}
              {...{ cat, kind, op, shape, changeOp }}
            />
          )}
          {mode !== 2 && (
            <Lesson
              key={[cat, op, kind, variant].join("-")}
              {...{ cat, op, kind, variant, shape }}
              mode={mode}
            />
          )}
          <div hidden={mode !== 2 || own}>
            <Lesson
              key={"quiz" + [cat, op, kind, variant].join("-")}
              {...{ cat, op, kind, variant, shape }}
              mode={2}
              visible={mode === 2 && !own}
            />
          </div>
        </>
      )}
    </section>
  );
}
type Fields = Record<string, string>;
function InputNum({
  id,
  mixed = false,
  f,
  set,
}: {
  id: string;
  mixed?: boolean;
  f: Fields;
  set: (k: string, val: string) => void;
}) {
  const input = (key: string, label: string) => (
    <input
      aria-label={id + " " + label}
      inputMode="numeric"
      autoComplete="off"
      value={f[id + key] ?? ""}
      onChange={(e) => {
        if (/^\d{0,4}$/.test(e.target.value)) set(id + key, e.target.value);
      }}
    />
  );
  return (
    <span className="fw-num">
      {mixed && input("w", "მთელი")}
      <span className="fw-f">
        {input("n", "მრიცხველი")}
        {input("d", "მნიშვნელი")}
      </span>
    </span>
  );
}
const read = (f: Fields, id: string) =>
  v(+(f[id + "w"] || 0), +(f[id + "n"] || 0), +(f[id + "d"] || 0));
function matches(x: Value, y: Value) {
  return x.d > 0 && (x.w * x.d + x.n) * y.d === (y.w * y.d + y.n) * x.d;
}
function expression(p: Problem) {
  return format(p.a) + (p.minus ? " − " : " + ") + format(p.b);
}
type RecordRow = {
  p: Problem;
  help: boolean;
  errors: string[];
  shown: boolean;
};
function Lesson({
  cat,
  op,
  kind,
  variant,
  shape,
  mode,
  visible = true,
}: Record<"cat" | "op" | "kind" | "variant" | "shape" | "mode", number> & {
  key?: string;
  visible?: boolean;
}) {
  const list = useMemo(
    () => pool(cat, !!op, kind, variant),
    [cat, op, kind, variant],
  );
  const [example, E] = useState(() => {
    const starter =
      cat === 1
        ? op
          ? "3 − 2/5"
          : kind
            ? "3/5 + 2"
            : "2 + 3/5"
        : cat === 2
          ? op
            ? "3 1/5 − 1 3/5"
            : "2 1/3 + 1 1/6"
          : ["2/7 + 3/7", "1/3 + 1/6", "1/3 + 1/4"][kind];
    return list.find((p) => expression(p) === starter) ?? draw(list);
  });
  const [quiz, Q] = useState(() => draw(list)),
    [rows, R] = useState<RecordRow[]>([]);
  const test = mode === 2,
    explore = mode === 1;
  const p = test ? quiz : example,
    { a, b, minus } = p;
  const { d, A, B, answer, total, borrow } = solve(p);
  const sign = minus ? "−" : "+",
    need = a.d !== b.d && a.d > 1 && b.d > 1;
  const [fields, F] = useState<Fields>({}),
    [msg, T] = useState(""),
    [ok, Y] = useState(false),
    [help, H] = useState(false),
    [errors, X] = useState<string[]>([]);
  const [idx, I] = useState(0),
    [run, Auto] = useState(false),
    [show, D] = useState(false);
  const seq = steps(p),
    last = seq.length - 1,
    end = idx === last,
    teach = mode === 0 || show;
  const at = (s: string) => seq.slice(0, idx + 1).some((z) => z.stage === s);
  const reset = () => {
    I(0);
    Auto(false);
    D(false);
    F({});
    Y(false);
    T("");
    H(false);
    X([]);
  };
  useEffect(() => {
    reset();
  }, [mode]);
  useEffect(() => {
    if (!visible || !run || end || !teach) return;
    const timer = setTimeout(() => I((i) => Math.min(i + 1, last)), 2300);
    return () => clearTimeout(timer);
  }, [run, idx, last, teach, mode, p, visible]);
  const set = (key: string, val: string) => {
    if (!ok && !show) {
      F({ ...fields, [key]: val });
      T("");
    }
  };
  const entered = Object.values(fields).some(Boolean);
  const ready = ok || (show && end);
  const label = cat === 1 ? "მთელი და წილადი" : types[kind] + " წილადები";
  const advice = need
    ? "ივარჯიშე წილადების საერთო მნიშვნელზე დაყვანაში."
    : borrow
      ? "ივარჯიშე ერთი მთელის ტოლ ნაწილებად დაშლაში."
      : (A % d) + (B % d) >= d && !minus
        ? "დააკვირდი, როდის ქმნიან ნაწილები ერთ მთელს."
        : "გაიმეორე, როგორ ვასრულებთ მოქმედებას მრიცხველებზე.";
  const next = () => {
    if (test) {
      const done = [...rows, { p, help, errors, shown: show }];
      R(done);
      if (done.length < 10)
        Q(draw(list.filter((x) => !done.some((row) => row.p === x))));
    } else E(draw(list, example));
    reset();
  };
  const score = rows.filter((r) => !r.help).length;
  if (test && rows.length === 10)
    return (
      <section className="fw-board">
        <h2>
          შედეგი • {score}/10 · {score * 10}%
        </h2>
        <p>
          დამოუკიდებლად — {score} · დახმარებით —{" "}
          {rows.filter((r) => r.help && !r.shown).length} · ახსნის ნახვით —{" "}
          {rows.filter((r) => r.shown).length}
        </p>
        <p>
          {rows.some((r) => r.help || r.errors.length)
            ? advice
            : "შესანიშნავია! სცადე სხვა ტიპის მაგალითებიც."}
        </p>
        {rows.map((r, i) => (
          <div key={i} className="fw-report">
            <strong>
              {i + 1}. {expression(r.p)} = {format(solve(r.p).answer)}
            </strong>
            <span>
              {r.shown
                ? "ახსნის ნახვით"
                : r.help
                  ? "დახმარებით"
                  : "დამოუკიდებლად"}
              {r.errors.length > 0 && " · შეცდომები — " + r.errors.join(", ")}
            </span>
          </div>
        ))}
        <button
          className="main"
          onClick={() => {
            R([]);
            Q(draw(list));
            reset();
          }}
        >
          ახალი ვიქტორინა
        </button>
      </section>
    );
  const check = () => {
    if (ready || teach) return;
    if (explore && need) {
      const x = read(fields, "I"),
        y = read(fields, "II");
      if (!x.d || !y.d || !fields.In || !fields.IIn)
        return T("შეავსე ორივე წილადი. მნიშვნელი ნულზე მეტი უნდა იყოს.");
      if (!matches(x, v(0, a.n, a.d)) || !matches(y, v(0, b.n, b.d)))
        return T(
          "შეადარე საწყისი და ახალი მოდელები. გაფერადებული ფართობი იგივე დარჩა?",
        );
      if (x.d !== y.d)
        return T("ორივე წილადი ტოლფასია. ახლა შეურჩიე მათ ერთნაირი მნიშვნელი.");
    }
    let x = read(fields, "პასუხი");
    if (!fields.პასუხიn && !fields.პასუხიd && fields.პასუხიw) x.d = 1;
    else if (!fields.პასუხიn || !x.d)
      return T(
        "ჩაწერე მრიცხველი და ნულზე მეტი მნიშვნელი ან მხოლოდ მთელი რიცხვი.",
      );
    if (matches(x, answer)) {
      Y(true);
      T(
        "სწორია! " +
          (format(x) !== format(answer)
            ? "გამარტივებული პასუხია " + format(answer)
            : ""),
      );
    } else {
      X([...errors, format(x)]);
      T(
        "კიდევ სცადე. " +
          (minus
            ? "გამოკლებისას პასუხი საკლებზე მეტი ხომ არ გამოვიდა?"
            : "შეამოწმე ნაწილების ზომა და რაოდენობა."),
      );
    }
  };
  const operand = (x: Value, id: string, key: string) => {
    const f = read(fields, id),
      converted = at(key),
      n = x.n * (d / x.d);
    const editing = explore && need && (!teach || show);
    const change = teach && converted && !editing;
    const valid = f.d > 0 && matches(f, v(0, x.n, x.d));
    const filled = converted || (x.d === d && at("common"));
    const autoFields: Fields = filled
      ? { [id + "n"]: String(n), [id + "d"]: String(d) }
      : {};
    return (
      <div className="fw-operand">
        <Num x={x} />
        {(!test || teach) && (
          <Model shape={shape} d={x.d} count={units(x, x.d)} whole={x.w} />
        )}
        {editing && (
          <>
            <div className="fw-eq">
              {show ? (filled ? "=" : "→") : valid ? "=" : "→"} {x.w || ""}
              <InputNum {...{ id, f: show ? autoFields : fields, set }} />
            </div>
            {show && filled && (
              <div className="fw-enter">
                <Model shape={shape} count={x.w * d + n} whole={x.w} d={d} />
              </div>
            )}
            {!show &&
              f.d > 0 &&
              (f.d <= 120 && f.n <= f.d * 3 ? (
                <Model
                  shape={shape}
                  count={x.w * f.d + f.n}
                  whole={x.w}
                  d={f.d}
                />
              ) : (
                <small>
                  მოდელზე ჩანს მაქსიმუმ 120 ნაწილი თითო მთელზე და 3 მთელი.
                  ჩანაწერის შემოწმება შეგიძლია.
                </small>
              ))}
          </>
        )}
        {change && (
          <div className="fw-enter" key={key}>
            <div className="fw-eq">
              = <Num x={v(x.w, n, d)} />
            </div>
            <Model shape={shape} count={x.w * d + n} whole={x.w} d={d} />
          </div>
        )}
      </div>
    );
  };
  const raw = v(
    a.w - Number(borrow) + (minus ? -b.w : b.w),
    (A % d) + (minus ? -B % d : B % d) + Number(borrow) * d,
    d,
  );
  const combined = !raw.n ? v(raw.w) : raw.n >= d ? v(0, total, d) : raw;
  const result =
    at("reduce") || end
      ? answer
      : at("carry")
        ? v(Math.floor(total / d), total % d, total % d ? d : 1)
        : combined;
  const preview = read(fields, "პასუხი");
  const autoAnswer: Fields = end
    ? {
        პასუხიw: answer.w || !answer.n ? String(answer.w) : "",
        პასუხიn: answer.n ? String(answer.n) : "",
        პასუხიd: answer.n ? String(answer.d) : "",
      }
    : {};
  const inputResult = (
    <InputNum id="პასუხი" mixed f={show ? autoAnswer : fields} set={set} />
  );
  return (
    <div className="fw-board">
      {test && (
        <>
          <div className="fw-tools">
            <b>მაგალითი {rows.length + 1} / 10</b>
            <span>ქულა {score} / 10</span>
          </div>
          <progress max="10" value={rows.length} />
        </>
      )}
      {!teach && (
        <p>
          {explore && need
            ? "თითოეული მოდელის ქვემოთ ჩაწერე ტოლფასი წილადი ისე, რომ მნიშვნელები გათანაბრდეს."
            : "გამოთვალე და ჩაწერე პასუხი."}
        </p>
      )}
      <div id={test ? "fw-quiz" : "fw-work"}>
        <fieldset className="fw-sum" disabled={show || ok}>
          {operand(a, "I", "a")}
          <strong>{sign}</strong>
          {operand(b, "II", "b")}
        </fieldset>
        {teach && (
          <>
            {at("borrow") && (
              <div className="fw-eq fw-enter">
                <Num x={a.w === A / d ? a : v(a.w, A % d, d)} /> ={" "}
                <Num x={v(a.w - 1, (A % d) + d, d)} />
                <Model shape={shape} d={d} count={A} whole={a.w - 1} />
              </div>
            )}
            {at("common") && a.d !== b.d && (
              <div className="fw-eq">საერთო მნიშვნელი — {d}</div>
            )}
            {at("mark") && !at("combine") && (
              <div className="fw-eq">
                {!!a.w && a.w > Number(borrow) && (
                  <Model
                    shape={shape}
                    d={1}
                    count={a.w - Number(borrow)}
                    cut={raw.w}
                  />
                )}
                <Model
                  shape={shape}
                  d={d}
                  count={(A % d) + Number(borrow) * d}
                  cut={raw.n}
                />
              </div>
            )}
            {at("combine") && (
              <div className="fw-result" key={seq[idx]?.stage}>
                <div className="fw-eq">
                  {(A % d) + Number(borrow) * d} {sign} {B % d} = {raw.n}{" "}
                  <small> (მრიცხველები)</small>
                </div>
                <Model
                  shape={shape}
                  d={d}
                  count={total}
                  blue={A}
                  move={!minus && seq[idx]?.stage === "combine"}
                  disappear={minus && seq[idx]?.stage === "combine" ? B : 0}
                />
                {at("carry") && (
                  <div className="fw-eq fw-enter">
                    <Num x={v(0, raw.n, d)} /> ={" "}
                    <Num x={raw.n === d ? v(1) : v(1, raw.n - d, d)} />
                  </div>
                )}
                {at("reduce") && (
                  <div className="fw-eq fw-enter">
                    <Num x={v(0, total % d, d)} /> ={" "}
                    <Num x={v(0, answer.n, answer.d)} />
                    <Model shape={shape} d={answer.d} count={answer.n} />
                  </div>
                )}
                <div className="fw-eq">
                  <Num x={a} /> {sign} <Num x={b} /> = <Num x={combined} />
                  {format(result) !== format(combined) && (
                    <>
                      = <Num x={result} />
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}
        {(!teach || show) && (
          <fieldset
            disabled={show || ok}
            className="fw-result"
            onKeyDown={(e) => {
              if (e.key === "Enter") check();
            }}
          >
            <div className="fw-eq">პასუხი {inputResult}</div>
            <small>
              შეავსე მხოლოდ საჭირო უჯრები. მთელი რიცხვი ჩაწერე მარცხნივ.
            </small>
            {explore &&
              !show &&
              entered &&
              preview.d <= 120 &&
              preview.w <= 6 &&
              preview.n <= 3 * preview.d &&
              (preview.d || fields.პასუხიw) && (
                <Model
                  shape={shape}
                  d={preview.d || 1}
                  count={preview.w * (preview.d || 1) + preview.n}
                  whole={preview.w}
                />
              )}
          </fieldset>
        )}
      </div>
      {msg && !teach && (
        <div role="status" className={"fw-note " + (ok ? "good" : "")}>
          {msg}
        </div>
      )}
      {teach && <div className="fw-step-line" role="progressbar" aria-label="ამოხსნის ნაბიჯი" aria-valuemin={1} aria-valuenow={idx+1} aria-valuemax={seq.length}>
        {seq.map((step,i)=><i key={step.stage} className={i<=idx?'done':''}/>)}
      </div>}
      <div className="fw-actions">
        {teach ? (
          <>
            <button disabled={end} className="main" onClick={() => Auto(!run)}>
              {run && !end ? (
                <>
                  <Pause />
                  პაუზა
                </>
              ) : (
                <>
                  <Play />
                  {idx ? "გაგრძელება" : "ავტომატურად"}
                </>
              )}
            </button>
            <button
              disabled={end}
              onClick={() => {
                Auto(false);
                I(idx + 1);
              }}
            >
              შემდეგი <ArrowRight />
            </button>
            <button
              onClick={() => {
                I(0);
                Auto(false);
              }}
            >
              <RotateCcw />
              თავიდან
            </button>
          </>
        ) : (
          !ready && (
            <>
              <button className="main" onClick={check}>
                შეამოწმე
              </button>
              <button
                onClick={() => {
                  H(true);
                  T(
                    need
                      ? "იპოვე უმცირესი რიცხვი, რომელიც " +
                          a.d +
                          "-ზეც იყოფა და " +
                          b.d +
                          "-ზეც."
                      : advice,
                  );
                }}
              >
                მინიშნება
              </button>
              <button
                disabled={!entered}
                onClick={() => {
                  D(true);
                  I(0);
                  Auto(true);
                  H(true);
                }}
              >
                მაჩვენე ამოხსნა
              </button>
            </>
          )
        )}
        {(!test || ready) && (
          <button className={ready ? "main" : ""} onClick={next}>
            {!test
              ? "ახალი მაგალითი"
              : rows.length === 9
                ? "შედეგები"
                : "შემდეგი მაგალითი"}
          </button>
        )}
        {!test && (
          <button
            title="მოდელების ჩამოტვირთვა"
            onClick={() => downloadModelAsJpg("fw-work", "models.jpg")}
          >
            <Download /> JPG
          </button>
        )}
      </div>
      {teach && <LessonRules key={expression(p)} problem={p} stage={seq[idx]?.stage}/>}
      {test && (
        <small>
          {label} · ქულა გერიცხება დამოუკიდებლად ამოხსნილ მაგალითზე.
        </small>
      )}
    </div>
  );
}
