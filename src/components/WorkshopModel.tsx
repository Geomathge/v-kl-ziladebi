import React from "react";
import { Value, format } from "../utils/workshop";
export function Num({ x }: { x: Value }) {
  return (
    <span className="fw-num" aria-label={format(x)}>
      {(x.w > 0 || (x.d === 1 && !x.n)) && x.w}
      {(x.d > 1 || x.n > 0) && (
        <span className="fw-f">
          <span>{x.n}</span>
          <span>{x.d}</span>
        </span>
      )}
    </span>
  );
}
// A whole has the same dimensions in every row. Positions are in units of 1/d.
export function Model({
  shape,
  d,
  count,
  blue = count,
  cut = count,
  whole = 0,
  slots,
  move = false,
  disappear = 0,
}: {
  shape: number;
  d: number;
  count: number;
  blue?: number;
  cut?: number;
  whole?: number;
  slots?: number;
  move?: boolean;
  disappear?: number;
}) {
  const circle = shape === 0,
    line = shape === 2;
  const point = (angle: number) => [
    50 + 46 * Math.sin(angle),
    50 - 46 * Math.cos(angle),
  ];
  const size = slots ?? Math.max(1, Math.ceil((count + disappear) / d));
  return (
    <div
      className="fw-model"
      role="img"
      aria-label={
        count +
        " ნაწილი " +
        d +
        "-დან" +
        (cut < count ? ", გამოსაკლებია " + (count - cut) : "")
      }
    >
      {Array.from({ length: size }, (_, k) => {
        const parts = k < whole ? 1 : d;
        return (
          <svg
            key={k}
            viewBox={circle ? "0 0 100 100" : "0 0 104 56"}
            width="100"
            height={circle ? 100 : 54}
          >
            {Array.from({ length: parts }, (_, i) => {
              const pos = k * d + (i * d) / parts,
                on = pos < count,
                removed = on && pos >= cut;
              const fading = !on && pos < count + disappear;
              const fill = fading
                ? "#fecaca"
                : removed
                  ? "#fecaca"
                  : !on
                    ? "#f1f5f9"
                    : pos < blue
                      ? "#60a5fa"
                      : "#fbad43";
              const w = 100 / parts,
                x = 2 + i * w,
                t = (2 * Math.PI) / parts;
              const [cx, cy] = point((i + 0.5) * t);
              const mx = circle
                  ? parts === 1
                    ? 50
                    : 50 + (cx - 50) * 0.7
                  : x + w / 2,
                my = circle ? (parts === 1 ? 50 : 50 + (cy - 50) * 0.7) : 28;
              const h = line ? 10 : 46,
                r = Math.min(6, (circle ? 70 : 42) / parts);
              return (
                <g
                  key={i}
                  fill={fill}
                  stroke={removed ? "#dc2626" : "#334155"}
                  strokeWidth={parts > 20 ? 0.55 : 1.1}
                  style={
                    fading
                      ? { animation: "fwRemove .85s both" }
                      : move && on
                        ? {
                            animation: "fwJoin .38s both",
                            animationDelay: Math.min(950, pos * 50) + "ms",
                          }
                        : undefined
                  }
                >
                  {circle ? (
                    parts === 1 ? (
                      <circle cx="50" cy="50" r="46" />
                    ) : (
                      <path
                        d={
                          "M50 50L" +
                          point(i * t) +
                          "A46 46 0 0 1 " +
                          point((i + 1) * t) +
                          "Z"
                        }
                      />
                    )
                  ) : (
                    <rect x={x} y={28 - h / 2} width={w} height={h} />
                  )}
                  {line && (
                    <path d={"M" + x + " 18v20 M" + (x + w) + " 18v20"} />
                  )}
                  {(removed || fading) && (
                    <path
                      strokeWidth="1.8"
                      d={
                        "M" +
                        (mx - r) +
                        " " +
                        (my - r) +
                        "l" +
                        2 * r +
                        " " +
                        2 * r +
                        "m0 " +
                        -2 * r +
                        "l" +
                        -2 * r +
                        " " +
                        2 * r
                      }
                    />
                  )}
                </g>
              );
            })}
          </svg>
        );
      })}
    </div>
  );
}
