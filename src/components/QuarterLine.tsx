import React, { useState } from "react";
export function QuarterLine({ locked }: { locked: boolean;key?:number }) {
  const [marks, set] = useState<number[]>([]);
  return (
    <div className="rounded-xl bg-white p-2">
      <svg
        viewBox="0 0 650 175"
        className="w-full"
        aria-label="რიცხვითი სხივი 0-დან 3-მდე. თითოეული ერთეული ოთხ ნაწილადაა დაყოფილი."
      >
        <path
          d="M25,112 H638 M626,106 L638,112 L626,118"
          fill="none"
          stroke="#243449"
          strokeWidth="2"
        />
        {marks.map((to, j) => {
          const from = marks[j - 1] ?? 0,
            y = 83 - j * 25,
            x = 25 + to * 49,
            d = to >= from ? 1 : -1;
          return (
            <path
              key={j}
              d={
                "M" +
                (25 + from * 49) +
                " " +
                y +
                "H" +
                x +
                "m" +
                -8 * d +
                " -5l" +
                8 * d +
                " 5l" +
                -8 * d +
                " 5"
              }
              stroke={["#0369a1", "#169453", "#c2410c"][j]}
              fill="none"
              strokeWidth="3"
            />
          );
        })}
        {Array.from({ length: 13 }, (_, i) => {
          const x = 25 + i * 49,
            h = i % 4 ? 7 : 12,
            mark = () => {
              if (!locked && marks.length < 3) set([...marks, i]);
            };
          return (
            <g
              key={i}
              role="button"
              aria-label={i + "/4"}
              tabIndex={locked ? -1 : 0}
              onClick={mark}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  mark();
                }
              }}
              className="cursor-pointer"
            >
              <path
                d={"M" + x + " " + (112 - h) + "v" + h * 2}
                stroke="#334155"
                strokeWidth="2"
              />
              {i % 4 === 0 && (
                <text x={x} y="151" textAnchor="middle" fontSize="20">
                  {i / 4}
                </text>
              )}
              {marks.includes(i) && (
                <circle cx={x} cy="112" r="6" fill="#0284c7" />
              )}
              <rect
                x={x - 23}
                y="87"
                width="46"
                height="70"
                fill="transparent"
                className="hover:fill-indigo-100/40"
              />
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-between text-xs flex-wrap gap-2">
        <span>
          დაიწყე 0-დან და ყოველი გადაადგილების შემდეგ მონიშნე მიღებული წერტილი. შემდეგ
          აირჩიე პასუხი.
        </span>
        <button
          disabled={locked}
          className="px-3 py-2 bg-slate-100 rounded-xl"
          onClick={() => set([])}
        >
          გასუფთავება
        </button>
      </div>
    </div>
  );
}
