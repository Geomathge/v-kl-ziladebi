import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import { v, format, units, solve, Value } from "../utils/workshop";
import { Num, Model } from "./WorkshopModel";
import "./practice.css";

type Draft = { w: string; n: string; d: string };
const blank = (): Draft => ({ w: "", n: "", d: "" });
const names = ["პირველი", "მეორე"];
const stepLabels = { w: "მთელი", n: "მრიცხველი", d: "მნიშვნელი" };
type Props = {
  key?: string;
  cat: number;
  op: number;
  kind: number;
  shape: number;
  changeOp: (i: number) => void;
};
function Numeric({
  label,
  value,
  update,
  max = 9999,
  disabled = false,
}: {
  label: string;
  value: string;
  update: (s: string) => void;
  max?: number;
  disabled?: boolean;
}) {
  return (
    <input
      aria-label={label}
      value={value}
      inputMode="numeric"
      placeholder="?"
      autoComplete="off"
      disabled={disabled}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const val = e.target.value;
        if (/^\d{0,4}$/.test(val) && Number(val) <= max) update(val);
      }}
    />
  );
}
function Adjust({
  label,
  value,
  update,
  low,
  high,
  slide,
}: {
  label: string;
  value: string;
  update: (s: string) => void;
  low: number;
  high: number;
  slide: boolean;
}) {
  const current = value === "" ? low - 1 : Number(value);
  return (
    <div className="pb-step">
      <button
        aria-label={label + " შემცირება"}
        disabled={current <= low}
        onClick={() => update(String(current - 1))}
      >
        −
      </button>
      <Numeric {...{ label, value, update }} max={99} />
      <button
        aria-label={label + " გაზრდა"}
        disabled={current >= high}
        onClick={() => update(String(Math.max(low, current + 1)))}
      >
        +
      </button>
      {slide && (
        <input
          className="pb-range"
          type="range"
          aria-label={label + " სლაიდერი"}
          min={low}
          max={high}
          value={Math.max(low, current)}
          onChange={(e) => update(e.target.value)}
        />
      )}
    </div>
  );
}
function Entry({
  id,
  whole,
  mixed,
  value,
  change,
  slide,
}: {
  id: string;
  whole: boolean;
  mixed: boolean;
  value: Draft;
  change: (x: Draft) => void;
  slide: boolean;
}) {
  const adjust = (k: keyof Draft) => (
    <Adjust
      label={id + " " + stepLabels[k]}
      value={value[k]}
      update={(s) => change({ ...value, [k]: s })}
      low={k === "d" ? 2 : 1}
      high={k === "w" ? 9 : k === "d" ? 24 : 23}
      slide={slide}
    />
  );
  return (
    <div className="pb-entry">
      {(whole || mixed) && adjust("w")}
      {!whole && (
        <div className="pb-fraction">
          {adjust("n")}
          {adjust("d")}
        </div>
      )}
    </div>
  );
}
function parse(x: Draft, whole: boolean, mixed: boolean): Value | null {
  if ((whole || mixed) && (!+x.w || +x.w > 9)) return null;
  if (whole) return v(+x.w);
  if (!+x.n || +x.d <= +x.n || +x.d > 24) return null;
  return v(mixed ? +x.w : 0, +x.n, +x.d);
}
function invalid(x: Draft, whole: boolean, mixed: boolean) {
  if ((whole || mixed) && x.w !== "" && (+x.w < 1 || +x.w > 9))
    return "ჩაწერე მთელი რიცხვი 1-დან 9-მდე.";
  if (!whole) {
    if (x.d !== "" && (+x.d < 2 || +x.d > 24))
      return "მნიშვნელი აირჩიე 2-დან 24-მდე.";
    if (x.n !== "" && (!+x.n || (x.d !== "" && +x.n >= +x.d)))
      return "მრიცხველი უნდა იყოს დადებითი და მნიშვნელზე ნაკლები.";
  }
  return "";
}
function Fold({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, set] = useState(true);
  return (
    <section className="pb-fold">
      <button aria-expanded={open} onClick={() => set(!open)}>
        {title}
        <span>
          {open ? "ჩაკეცე" : "გაშალე"}
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>
      {open && <div className="pb-pair">{children}</div>}
    </section>
  );
}
function Picture({
  x,
  shape,
  i,
  partition,
}: {
  key?: number;
  x: Value | null;
  shape: number;
  i: number;
  partition?: number;
}) {
  if (!x) return <div className="pb-empty">?</div>;
  const d = partition || x.d;
  if (d > 600)
    return (
      <div className="pb-picture">
        <Model
          shape={shape}
          d={x.d}
          count={units(x, x.d)}
          whole={x.w}
          blue={i === 1 ? 0 : undefined}
        />
        <small>
          თითოეული ნაწილი დაყავი კიდევ {d / x.d} ტოლ ნაწილად. 600-ზე მეტი
          დანაყოფისას ნაჩვენებია საწყისი მოდელი.
        </small>
      </div>
    );
  return (
    <div className="pb-picture">
      <Model
        shape={shape}
        d={d}
        count={units(x, d)}
        whole={x.w}
        blue={i === 1 ? 0 : undefined}
      />
      {!partition && <Num x={x} />}
    </div>
  );
}
export function PracticeBoard({ cat, op, kind, shape, changeOp }: Props) {
  const [pair, P] = useState([blank(), blank()]),
    [den, D] = useState(""),
    [nums, N] = useState(["", ""]),
    [ans, A] = useState(blank()),
    [message, T] = useState(""),
    [slide, S] = useState(false);
  const mixed = cat === 2;
  const whole = (i: number) => cat === 1 && i === (op ? 0 : kind);
  const [a, b] = pair.map((x, i) => parse(x, whole(i), mixed));
  const negative = !!(
    op &&
    a &&
    b &&
    units(a, a.d) * b.d < units(b, b.d) * a.d
  );
  const problem = a && b && !negative ? { a, b, minus: !!op } : null;
  const need = !!(problem && cat !== 1 && a.d !== b.d);
  const common = need && +den > 0 && +den % a.d === 0 && +den % b.d === 0;
  const equivalent =
    common &&
    [a, b].every((x, i) => nums[i] !== "" && +nums[i] * x.d === x.n * +den);
  const canAnswer = !!problem && (!need || equivalent);
  const out =
    ans.n === "" && ans.d === "" && ans.w !== ""
      ? v(+ans.w)
      : ans.n !== "" && +ans.d > 0
        ? v(+ans.w, +ans.n, +ans.d)
        : null;
  const clearAnswer = () => {
    A(blank());
    T("");
  };
  const reset = () => {
    D("");
    N(["", ""]);
    clearAnswer();
  };
  React.useEffect(() => {
    reset();
  }, [op]);
  const change = (i: number, x: Draft) => {
    P(pair.map((old, k) => (k === i ? x : old)));
    reset();
  };
  const check = () => {
    if (!canAnswer || !out)
      return T("შეავსე პასუხი. წილადის მნიშვნელი ნულზე მეტი უნდა იყოს.");
    const { total, d, answer } = solve(problem);
    if ((out.w * out.d + out.n) * d === total * out.d)
      T(
        "სწორია!" +
          (format(out) !== format(answer)
            ? " გამარტივებული პასუხია " + format(answer) + "."
            : ""),
      );
    else
      T(
        op
          ? "კიდევ სცადე. შეამოწმე, ხომ არ გჭირდება ერთი მთელის დაშლა."
          : "კიდევ სცადე. შეამოწმე მთელი ნაწილები და მრიცხველების ჯამი.",
      );
  };
  const sign = op ? "−" : "+";
  const type =
    problem && cat !== 1
      ? a.d === b.d
        ? "ტოლმნიშვნელიანი"
        : a.d % b.d === 0 || b.d % a.d === 0
          ? "ჯერადმნიშვნელიანი"
          : "სხვადასხვამნიშვნელიანი"
      : "";
  const typed = (key: keyof Draft) => (
    <Numeric
      label={"ჩემი პასუხი " + stepLabels[key]}
      value={ans[key]}
      update={(s) => {
        A({ ...ans, [key]: s });
        T("");
      }}
    />
  );
  return (
    <article className={"pb " + (mixed ? "pb-mixed" : "")}>
      <div className="pb-heading">
        <b>1. ჩაწერე მაგალითი</b>
        <button aria-pressed={slide} onClick={() => S(!slide)}>
          <SlidersHorizontal size={15} />
          სლაიდერები
        </button>
      </div>
      <div className="pb-pair">
        {pair.map((x, i) => (
          <div key={i} className="pb-box">
            <small>
              {names[i]}{" "}
              {whole(i) ? "მთელი რიცხვი" : mixed ? "შერეული რიცხვი" : "წილადი"}
            </small>
            <Entry
              id={names[i]}
              whole={whole(i)}
              mixed={mixed}
              value={x}
              change={(x) => change(i, x)}
              slide={slide}
            />
            {invalid(x, whole(i), mixed) && (
              <small className="pb-error">{invalid(x, whole(i), mixed)}</small>
            )}
          </div>
        ))}
        <div className="pb-sign">
          {["+", "−"].map((s, i) => (
            <button
              key={s}
              aria-label={i ? "აირჩიე გამოკლება" : "აირჩიე შეკრება"}
              aria-pressed={op === i}
              onClick={() => {
                if (op !== i) {
                  changeOp(i);
                  reset();
                }
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      {negative && (
        <p className="pb-error" role="alert">
          გამოკლებისთვის პირველი რიცხვი მეორეზე ნაკლები არ უნდა იყოს.
        </p>
      )}
      <Fold title={"მოდელები" + (type ? " · " + type : "")}>
        {[a, b].map((x, i) => (
          <Picture key={i} {...{ x, i, shape }} />
        ))}
        <strong>{sign}</strong>
      </Fold>
      {need && (
        <>
          <label className="pb-den">
            2. საერთო მნიშვნელი{" "}
            <Numeric
              label="საერთო მნიშვნელი"
              value={den}
              update={(s) => {
                D(s);
                N(["", ""]);
                clearAnswer();
              }}
            />
          </label>
          {den !== "" && !common && (
            <p className="pb-error">
              აირჩიე დადებითი რიცხვი, რომელიც ორივე მნიშვნელზე უნაშთოდ იყოფა.
            </p>
          )}
          {common && (
            <>
              <Fold title="ერთნაირ ნაწილებად დაყოფილი მოდელები">
                {[a, b].map((x, i) => (
                  <Picture key={i} {...{ x, i, shape }} partition={+den} />
                ))}
                <strong>{sign}</strong>
              </Fold>
              <b>3. შეავსე ტოლფასი წილადები</b>
              <div className="pb-pair">
                {[a, b].map((x, i) => {
                  const good = nums[i] !== "" && +nums[i] * x.d === x.n * +den;
                  return (
                    <div className="pb-box" key={i}>
                      <div className="pb-inline">
                        <Num x={x} />
                        <span>{good ? "=" : "→"}</span>
                        {x.w || ""}
                        <span className="fw-f">
                          <Numeric
                            label={names[i] + " ტოლფასი მრიცხველი"}
                            value={nums[i]}
                            update={(s) => {
                              N(nums.map((n, k) => (k === i ? s : n)));
                              clearAnswer();
                            }}
                          />
                          <span>{den}</span>
                        </span>
                      </div>
                      {nums[i] !== "" && !good && (
                        <small className="pb-error">
                          შეადარე გაფერადებული ნაწილები.
                        </small>
                      )}
                    </div>
                  );
                })}
                <strong>{sign}</strong>
              </div>
            </>
          )}
        </>
      )}
      {canAnswer && (
        <section
          className="pb-answer"
          onKeyDown={(e) => {
            if (e.key === "Enter") check();
          }}
        >
          <b>{need ? 4 : 2}. ჩაწერე პასუხი</b>
          <div className="pb-inline">
            <Num x={need ? v(a.w, +nums[0], +den) : a} />
            {sign}
            <Num x={need ? v(b.w, +nums[1], +den) : b} />={typed("w")}
            <span className="fw-f">
              {typed("n")}
              {typed("d")}
            </span>
          </div>
          <small>
            მთელი რიცხვი ჩაწერე მარცხნივ. არასაჭირო უჯრები ცარიელი დატოვე.
          </small>
          {out && out.w + out.n / out.d <= 20 && out.d <= 600 && (
            <details open>
              <summary>ჩემი პასუხის მოდელი</summary>
              <Picture x={out} shape={shape} i={0} />
            </details>
          )}
          <button className="main" onClick={check}>
            <Check size={17} />
            შეამოწმე
          </button>
          {message && (
            <p
              role="status"
              className={message.startsWith("სწორია") ? "pb-good" : "pb-error"}
            >
              {message}
            </p>
          )}
        </section>
      )}
      <button
        className="pb-reset"
        onClick={() => {
          P([blank(), blank()]);
          reset();
        }}
      >
        <RotateCcw size={15} />
        ახალი მაგალითი
      </button>
    </article>
  );
}
