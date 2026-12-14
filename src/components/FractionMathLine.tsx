import React from 'react';
import { motion } from 'motion/react';

interface FractionMathLineProps {
  numerator: number;
  denominator: number;
  color?: string;
  width?: number;
}

export const FractionMathLine: React.FC<FractionMathLineProps> = ({
  numerator,
  denominator,
  color = '#EF4444',
  width = 500,
}) => {
  const paddingX = 40;
  const lineY = 60;
  
  // Hop (arcs curve) color switcher state: defaults to 'blue' (ცისფერი) as requested
  const [hopColor, setHopColor] = React.useState<'orange' | 'blue'>('blue');
  const activeHopColor = hopColor === 'orange' ? '#F97316' : '#0EA5E9'; // Sky Blue

  const isImproper = numerator > denominator;
  const maxRange = Math.min(4, Math.max(1, Math.ceil(numerator / (denominator || 1))));
  const numSteps = denominator * maxRange;

  const activeWidth = width - paddingX * 2;
  const stepWidth = activeWidth / (numSteps || 1);

  const activeDotCx = paddingX + numerator * stepWidth;
 
  // Generate ticks
  const ticks = [];
  for (let i = 0; i <= numSteps; i++) {
    const x = paddingX + i * stepWidth;
    ticks.push({
      index: i,
      x,
    });
  }

  // Generate curves for hops (bounces) from 0 to numerator
  const hops = [];
  for (let i = 0; i < numerator; i++) {
    const startX = paddingX + i * stepWidth;
    const endX = paddingX + (i + 1) * stepWidth;
    const midX = (startX + endX) / 2;
    // quadratic bezier control point higher
    const controlY = lineY - 30;
    
    hops.push({
      id: i,
      path: `M ${startX} ${lineY} Q ${midX} ${controlY} ${endX} ${lineY}`,
    });
  }

  return (
    <div className="w-full bg-white/70 backdrop-blur-md rounded-2xl p-4 border border-slate-100/90 shadow-sm select-none">
      <div className="text-center mb-1 flex items-center justify-between px-2 gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">📈 რიცხვითი სხივი</span>
        
        {/* Interactive hop color picker widget as requested */}
        <div className="flex items-center gap-1 bg-slate-100/90 py-0.5 px-1.5 rounded-lg border border-slate-200/40 shadow-xs select-none">
          <span className="text-[9px] font-black text-slate-500 mr-1">რკალის ფერი:</span>
          <button
            onClick={() => setHopColor('orange')}
            className={`px-1.5 py-0.2 text-[8px] font-black rounded-md transition-all cursor-pointer ${
              hopColor === 'orange'
                ? 'bg-orange-500 text-white shadow-xs scale-105'
                : 'bg-white/50 text-slate-400 hover:text-slate-600'
            }`}
            title="სტაფილოსფერი ნახტომი"
          >
            სტაფილოსფერი
          </button>
          <button
            onClick={() => setHopColor('blue')}
            className={`px-1.5 py-0.2 text-[8px] font-black rounded-md transition-all cursor-pointer ${
              hopColor === 'blue'
                ? 'bg-sky-500 text-white shadow-xs scale-105'
                : 'bg-white/50 text-slate-400 hover:text-slate-600'
            }`}
            title="ცისფერი ნახტომი"
          >
            ცისფერი
          </button>
        </div>

        {numerator > 0 && denominator > 0 && (
          <span className="text-[11px] text-orange-600 bg-orange-50 border border-orange-100 rounded-full py-0.5 px-2.5 font-bold font-mono">
            🦘 ნახტომი: {numerator}/{denominator}
          </span>
        )}
      </div>

      <div className="overflow-x-auto overflow-y-hidden">
        <svg width={width} height={105} className="mx-auto block overflow-visible">
          {/* Main horizontal line axis */}
          <line
            x1={paddingX}
            y1={lineY}
            x2={width - paddingX}
            y2={lineY}
            stroke="#1E293B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Right end Arrowhead */}
          <polygon
            points={`${width - paddingX + 12},${lineY} ${width - paddingX},${lineY - 6} ${width - paddingX},${lineY + 6}`}
            fill="#1E293B"
          />

          {/* Ticks and label strings (Formatted as proper stacked mathematical fractions) */}
          {ticks.map((t) => {
            const isActive = t.index === numerator;
            const strokeColor = isActive ? '#F97316' : '#475569';

            // Check if this tick corresponds to a full integer (0, 1, 2, 3, 4, etc.)
            const isWholeNumberTick = denominator > 0 && t.index % denominator === 0;

            if (isWholeNumberTick) {
              const wholeValue = Math.floor(t.index / denominator);
              return (
                <g key={t.index}>
                  <line
                    x1={t.x}
                    y1={lineY - 10}
                    x2={t.x}
                    y2={lineY + 10}
                    stroke={strokeColor}
                    strokeWidth={isActive ? '3' : '2'}
                  />
                  <text
                    x={t.x}
                    y={lineY + 28}
                    textAnchor="middle"
                    className={`font-mono transition-all duration-300 font-bold ${
                      isActive ? 'text-orange-500 text-[14px] font-black' : 'text-slate-500 text-[11.5px]'
                    }`}
                    style={{ fill: isActive ? '#F97316' : 'currentColor' }}
                  >
                    {wholeValue}
                  </text>
                </g>
              );
            }

            // Normal intermediate fractional ticks as stacked fractions as requested
            const numY = lineY + 21;
            const lineFractY = lineY + 24.5;
            const denY = lineY + 34;
            const labelColor = isActive ? '#F97316' : '#64748B';

            return (
              <g key={t.index}>
                {/* Vertical tick lines */}
                <line
                  x1={t.x}
                  y1={lineY - 10}
                  x2={t.x}
                  y2={lineY + 10}
                  stroke={labelColor}
                  strokeWidth={isActive ? '3' : '2'}
                />

                {/* Stacked Fraction Labels */}
                <g className="select-none pointer-events-none">
                  {/* Numerator */}
                  <text
                    x={t.x}
                    y={numY}
                    textAnchor="middle"
                    className={`font-mono font-black transition-colors duration-200 ${
                      isActive ? 'text-[11px]' : 'text-[9.5px]'
                    }`}
                    style={{ fill: labelColor }}
                  >
                    {t.index}
                  </text>
                  {/* Fraction bar line */}
                  <line
                    x1={t.x - 7}
                    y1={lineFractY}
                    x2={t.x + 7}
                    y2={lineFractY}
                    stroke={labelColor}
                    strokeWidth="1.2"
                  />
                  {/* Denominator */}
                  <text
                    x={t.x}
                    y={denY}
                    textAnchor="middle"
                    className={`font-mono font-black transition-colors duration-200 ${
                      isActive ? 'text-[11px]' : 'text-[9.5px]'
                    }`}
                    style={{ fill: labelColor }}
                  >
                    {denominator}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Curved Hops Bounce path layers helper */}
          {hops.map((hop, hIdx) => (
            <g key={hop.id}>
              {/* Hop arched colored line */}
              <path
                d={hop.path}
                fill="none"
                stroke={activeHopColor}
                strokeWidth="2.5"
                strokeDasharray="2 2"
                className="animate-dash"
              />
              
              {/* Small arrowheads on curve end */}
              <circle
                cx={paddingX + (hIdx + 1) * stepWidth}
                cy={lineY}
                r="3.5"
                fill={activeHopColor}
              />
            </g>
          ))}

          {/* Smooth sliding ORANGE circle indicator as requested, no white boundary ring */}
          <motion.circle
            cx={paddingX}
            cy={lineY}
            r="6.0"
            fill="#F97316" // Stunning solid orange selector!
            animate={{ cx: activeDotCx }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="pointer-events-none filter drop-shadow-sm"
          />
        </svg>
      </div>

      <p className="text-[10px] text-slate-400 mt-1 text-center font-medium">
        რიცხვით სხივზე <span className="text-orange-500 font-bold">სტაფილოსფერი წერტილი</span> აჩვენებს სად მდებარეობს წილადი <span className="font-bold">{numerator}/{denominator}</span>
      </p>
    </div>
  );
};
