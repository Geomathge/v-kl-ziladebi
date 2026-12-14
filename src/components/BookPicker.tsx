import React, { useState } from "react";
import type {
  PredefinedVariant,
  FractionAssessmentQuestion as Q,
} from "../data/fractionBookTestsData";
import "./bookpicker.css";
export type Scope = "book" | "thematic" | "summative";
export function BookPicker({
  scope,
  variants,
  active,
  select,
  generate,
}: {
  scope: Scope;
  variants: PredefinedVariant[];
  active: string;
  select: (id: string) => void;
  generate: (qs: Q[]) => void;
}) {
  const [chosen, set] = useState<string[]>(["vii_1", "vii_2"]);
  const [count, C] = useState(10);
  const [areas, filter] = useState<string[]>([]);
  const pool = variants
    .filter((t) => chosen.includes(t.id))
    .flatMap((t) => t.questions);
  const topics = [...new Set(pool.map((q) => q.curriculumArea))];
  const available = pool.filter(
    (q) => !areas.length || areas.includes(q.curriculumArea),
  );
  const size = Math.min(available.length, count);
  const build = () => {
    const list = [...available];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    generate(
      list
        .slice(0, size)
        .map((q, i) => ({
          ...q,
          id: 8000 + i,
          subInputs: q.subInputs.map((s, k) => ({
            ...s,
            id: "book_" + i + "_" + k,
          })),
        })),
    );
  };
  return (
    <div className="bookpicker">
      {[false, true].map((second) => (
        <section key={String(second)}>
          <h3>
            {second ? "მეორე სემესტრის მასალა" : "პირველი სემესტრის მასალა"} ·{" "}
            {second ? "VII" : "IV"} თავი
          </h3>
          <div className="bp-grid">
            {variants
              .filter((v) => v.id.startsWith("vii_") === second)
              .map((v) => (
                <button
                  key={v.id}
                  data-book={v.id}
                  aria-pressed={active === v.id}
                  onClick={() => select(v.id)}
                >
                  <b>{v.name}</b>
                  <small>
                    {v.questions.length} დავალება ·{" "}
                    {v.questions.reduce((n, q) => n + q.points, 0)} ქულა
                  </small>
                  {second && <small>{v.subtitle}</small>}
                </button>
              ))}
          </div>
        </section>
      ))}
      {scope === "thematic" && (
        <details open>
          <summary>შეადგინე ტესტი წიგნის დავალებებიდან</summary>
          <p>აირჩიე ერთი ან რამდენიმე ტესტი. შეგიძლია მიუთითო თემებიც.</p>
          <div className="bp-grid">
            {variants.map((v) => (
              <label key={v.id}>
                <input
                  type="checkbox"
                  checked={chosen.includes(v.id)}
                  onChange={(e) => {
                    set(
                      e.target.checked
                        ? [...chosen, v.id]
                        : chosen.filter((id) => id !== v.id),
                    );
                    filter([]);
                  }}
                />{" "}
                {v.id.startsWith("vii_") ? "II" : "I"} სემესტრი · {v.badge}
              </label>
            ))}
          </div>
          <details>
            <summary>თემები · {areas.length || "ყველა"}</summary>
            <div className="bp-grid">
              {topics.map((t) => (
                <label key={t}>
                  <input
                    type="checkbox"
                    checked={areas.includes(t)}
                    onChange={(e) =>
                      filter(
                        e.target.checked
                          ? [...areas, t]
                          : areas.filter((a) => a !== t),
                      )
                    }
                  />
                  {t}
                </label>
              ))}
            </div>
          </details>
          <div className="bp-build">
            <label>
              კითხვების რაოდენობა{" "}
              <select value={size} onChange={(e) => C(+e.target.value)}>
                {available.map((_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            <button disabled={!size} onClick={build}>
              შექმენი ტესტი
            </button>
          </div>
        </details>
      )}
    </div>
  );
}
