import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, Check, HelpCircle, RefreshCw, Star, ArrowRight, RotateCcw, Download } from 'lucide-react';
import { downloadModelAsJpg } from '../utils/downloadUtils';

// Helper functions for GCD and LCM
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number): number => (a * b) / (gcd(a, b) || 1);

export type VisualModelType = 'circle' | 'rectangle' | 'segment';
export type OperationCategory = 'fractions' | 'mixed_numbers';

// -------------------------------------------------------------
// 1. Circle Model Component
// -------------------------------------------------------------
const CircleModel: React.FC<{
  numerator: number;
  denominator: number;
  color: string;
  subdividedDen?: number; // when common denominator is applied
  size?: number;
  showMarker?: boolean;
  filledCount?: number;
  subtractedCount?: number;
}> = ({
  numerator,
  denominator,
  color,
  subdividedDen,
  size = 130,
  showMarker = true,
  filledCount,
  subtractedCount = 0,
}) => {
  const center = size / 2;
  const radius = size / 2 - 5;
  const activeDen = subdividedDen || denominator;
  const targetNum = filledCount !== undefined
    ? filledCount
    : (subdividedDen ? Math.round(numerator * (subdividedDen / denominator)) : numerator);
  const activeNum = Math.min(activeDen, Math.max(0, targetNum));
  const angleStep = (2 * Math.PI) / activeDen;

  // Slices to be subtracted are at the tail of activeNum:
  const subStart = Math.max(0, activeNum - subtractedCount);

  const slices = [];
  const crossMarks = [];
  const spokeLines = [];

  for (let i = 0; i < activeDen; i++) {
    const isSelected = i < activeNum;
    const isSubtracted = isSelected && i >= subStart;
    const startAngle = i * angleStep - Math.PI / 2;
    const endAngle = (i + 1) * angleStep - Math.PI / 2;

    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);

    const largeArcFlag = angleStep > Math.PI ? 1 : 0;
    const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

    const isOriginalLine = subdividedDen ? (i * denominator) % subdividedDen === 0 : true;

    slices.push(
      <path
        key={i}
        d={pathData}
        fill={isSubtracted ? '#FEE2E2' : isSelected ? color : '#F8FAFC'}
        stroke={isSubtracted ? '#F87171' : '#475569'}
        strokeWidth={isOriginalLine ? '1.8' : '1.0'}
        strokeDasharray={isOriginalLine ? undefined : '3,2'}
        strokeLinejoin="round"
        className="transition-colors duration-300"
      />
    );

    // Division spoke line from center to rim (ensures 12 o'clock and all spokes stay dark and visible even when whole)
    spokeLines.push(
      <line
        key={`spoke-${i}`}
        x1={center}
        y1={center}
        x2={x1}
        y2={y1}
        stroke="#334155"
        strokeWidth={isOriginalLine ? '2.2' : '1.2'}
        strokeDasharray={isOriginalLine ? undefined : '3,2'}
        strokeLinecap="round"
      />
    );

    // Subtraction cross-out marks directly on slices ("ზედვე გადაიხატოს")
    if (isSubtracted) {
      const midAngle = (startAngle + endAngle) / 2;
      const rMid = radius * 0.62;
      const cx = center + rMid * Math.cos(midAngle);
      const cy = center + rMid * Math.sin(midAngle);
      const arm = Math.max(3, Math.min(6, (radius * angleStep) / 3));

      crossMarks.push(
        <g key={`cross-${i}`}>
          <line
            x1={cx - arm}
            y1={cy - arm}
            x2={cx + arm}
            y2={cy + arm}
            stroke="#EF4444"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1={cx - arm}
            y1={cy + arm}
            x2={cx + arm}
            y2={cy - arm}
            stroke="#EF4444"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      );
    }
  }

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices}
        {spokeLines}
        {crossMarks}
        {/* Outer Circle Stroke */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#334155" strokeWidth="2.5" />
        {/* Top 12 o'clock marker dot */}
        {showMarker && (
          <circle cx={center} cy={center - radius} r="4" fill="#22C55E" stroke="#334155" strokeWidth="1.5" />
        )}
        {/* Center pivot dot */}
        <circle cx={center} cy={center} r="3" fill="#64748B" stroke="#1E293B" strokeWidth="1" />
      </svg>
    </div>
  );
};

// -------------------------------------------------------------
// 2. Rectangle Model Component
// -------------------------------------------------------------
const RectangleModel: React.FC<{
  numerator: number;
  denominator: number;
  color: string;
  subdividedDen?: number;
  width?: number;
  height?: number;
  filledCount?: number;
  subtractedCount?: number;
}> = ({
  numerator,
  denominator,
  color,
  subdividedDen,
  width = 140,
  height = 46,
  filledCount,
  subtractedCount = 0,
}) => {
  const activeDen = subdividedDen || denominator;
  const targetNum = filledCount !== undefined
    ? filledCount
    : (subdividedDen ? Math.round(numerator * (subdividedDen / denominator)) : numerator);
  const activeNum = Math.min(activeDen, Math.max(0, targetNum));
  const cellWidth = width / activeDen;
  const subStart = Math.max(0, activeNum - subtractedCount);

  const cells = [];
  const crosses = [];
  const dividers = [];

  for (let i = 0; i < activeDen; i++) {
    const isSelected = i < activeNum;
    const isSubtracted = isSelected && i >= subStart;
    const isOriginalLine = subdividedDen ? (i * denominator) % subdividedDen === 0 : true;

    cells.push(
      <rect
        key={i}
        x={i * cellWidth}
        y={0}
        width={cellWidth}
        height={height}
        fill={isSubtracted ? '#FEE2E2' : isSelected ? color : '#F8FAFC'}
        stroke="#334155"
        strokeWidth={isOriginalLine ? '2' : '1.2'}
        strokeDasharray={isOriginalLine ? undefined : '3,2'}
        className="transition-colors duration-300"
      />
    );

    if (i > 0) {
      dividers.push(
        <line
          key={`rect-divider-${i}`}
          x1={i * cellWidth}
          y1={0}
          x2={i * cellWidth}
          y2={height}
          stroke="#334155"
          strokeWidth={isOriginalLine ? '2.2' : '1.2'}
          strokeDasharray={isOriginalLine ? undefined : '3,2'}
        />
      );
    }

    if (isSubtracted) {
      crosses.push(
        <g key={`rect-cross-${i}`}>
          <line
            x1={i * cellWidth + 2.5}
            y1={2.5}
            x2={(i + 1) * cellWidth - 2.5}
            y2={height - 2.5}
            stroke="#EF4444"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1={(i + 1) * cellWidth - 2.5}
            y1={2.5}
            x2={i * cellWidth + 2.5}
            y2={height - 2.5}
            stroke="#EF4444"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      );
    }
  }

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {cells}
        {dividers}
        {crosses}
        <rect x="0" y="0" width={width} height={height} fill="none" stroke="#334155" strokeWidth="2.5" />
      </svg>
    </div>
  );
};

// -------------------------------------------------------------
// 3. Segment / Number Line Model Component
// -------------------------------------------------------------
const SegmentModel: React.FC<{
  numerator: number;
  denominator: number;
  color: string;
  subdividedDen?: number;
  width?: number;
  height?: number;
  showJumpLabel?: boolean;
}> = ({ numerator, denominator, color, subdividedDen, width = 145, height = 60, showJumpLabel = true }) => {
  const activeDen = subdividedDen || denominator;
  const activeNum = subdividedDen ? Math.round(numerator * (subdividedDen / denominator)) : numerator;
  
  const padX = 10;
  const lineWidth = width - padX * 2;
  const lineY = 34;
  const tickSpacing = lineWidth / activeDen;
  const targetX = padX + activeNum * tickSpacing;

  const ticks = [];
  const labels = [];

  for (let i = 0; i <= activeDen; i++) {
    const x = padX + i * tickSpacing;
    const isOriginal = subdividedDen ? (i * denominator) % subdividedDen === 0 : true;
    const isEnd = i === 0 || i === activeDen;
    const tickH = isEnd ? 14 : isOriginal ? 10 : 6;

    ticks.push(
      <line
        key={`tick-${i}`}
        x1={x}
        y1={lineY - tickH / 2}
        x2={x}
        y2={lineY + tickH / 2}
        stroke="#334155"
        strokeWidth={isOriginal ? '2' : '1.2'}
        strokeDasharray={isOriginal ? undefined : '2,1.5'}
      />
    );

    if (isEnd) {
      labels.push(
        <text
          key={`label-${i}`}
          x={x}
          y={lineY + 16}
          textAnchor="middle"
          fontSize="11"
          fontWeight="bold"
          fill="#334155"
        >
          {i === 0 ? '0' : '1'}
        </text>
      );
    }
  }

  const arcRadiusX = Math.max(1, (targetX - padX) / 2);
  const arcRadiusY = 16;
  const arcMidX = padX + arcRadiusX;
  const arcPath = `M ${padX} ${lineY} A ${arcRadiusX} ${arcRadiusY} 0 0 1 ${targetX} ${lineY}`;

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <line x1={padX} y1={lineY} x2={width - padX} y2={lineY} stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        {activeNum > 0 && (
          <line
            x1={padX}
            y1={lineY}
            x2={targetX}
            y2={lineY}
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}
        {ticks}
        {labels}
        {activeNum > 0 && (
          <>
            <path d={arcPath} fill="none" stroke={color} strokeWidth="2" strokeDasharray="3,2" />
            <circle cx={targetX} cy={lineY} r="4" fill={color} stroke="#1E293B" strokeWidth="1.5" />
            {showJumpLabel && (
              <text
                x={arcMidX}
                y={lineY - 12}
                textAnchor="middle"
                fontSize="10"
                fontWeight="900"
                fill={color}
              >
                +{activeNum}/{activeDen}
              </text>
            )}
          </>
        )}
      </svg>
    </div>
  );
};

// -------------------------------------------------------------
// Combined Result Segment Model
// -------------------------------------------------------------
const ResultSegmentModel: React.FC<{
  currentFilled: number;
  leftTarget: number;
  lcmDen: number;
  width?: number;
  height?: number;
}> = ({ currentFilled, leftTarget, lcmDen, width = 175, height = 60 }) => {
  const sum = currentFilled;
  const wholes = sum > lcmDen ? 2 : 1;
  const totalParts = lcmDen * wholes;

  const padX = 12;
  const lineWidth = width - padX * 2;
  const lineY = 34;
  const tickSpacing = lineWidth / totalParts;

  const x0 = padX;
  const curLeft = Math.min(currentFilled, leftTarget);
  const curRight = Math.max(0, currentFilled - leftTarget);
  const x1 = padX + curLeft * tickSpacing;
  const x2 = padX + (curLeft + curRight) * tickSpacing;

  const ticks = [];
  const labels = [];

  for (let i = 0; i <= totalParts; i++) {
    const x = padX + i * tickSpacing;
    const isWhole = i % lcmDen === 0;
    const tickH = isWhole ? 14 : 7;

    ticks.push(
      <line
        key={`res-tick-${i}`}
        x1={x}
        y1={lineY - tickH / 2}
        x2={x}
        y2={lineY + tickH / 2}
        stroke="#334155"
        strokeWidth={isWhole ? '2.2' : '1.2'}
      />
    );

    if (isWhole) {
      labels.push(
        <text
          key={`res-label-${i}`}
          x={x}
          y={lineY + 16}
          textAnchor="middle"
          fontSize="11"
          fontWeight="bold"
          fill="#334155"
        >
          {i / lcmDen}
        </text>
      );
    }
  }

  const arc1RadX = Math.max(1, (x1 - x0) / 2);
  const arc1Path = `M ${x0} ${lineY} A ${arc1RadX} 14 0 0 1 ${x1} ${lineY}`;
  const arc2RadX = Math.max(1, (x2 - x1) / 2);
  const arc2Path = `M ${x1} ${lineY} A ${arc2RadX} 14 0 0 1 ${x2} ${lineY}`;

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <line x1={padX} y1={lineY} x2={width - padX} y2={lineY} stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        {curLeft > 0 && (
          <line x1={x0} y1={lineY} x2={x1} y2={lineY} stroke="#0284C7" strokeWidth="4" />
        )}
        {curRight > 0 && (
          <line x1={x1} y1={lineY} x2={x2} y2={lineY} stroke="#E11D48" strokeWidth="4" />
        )}
        {ticks}
        {labels}
        {curLeft > 0 && (
          <path d={arc1Path} fill="none" stroke="#0284C7" strokeWidth="1.8" strokeDasharray="3,2" />
        )}
        {curRight > 0 && (
          <path d={arc2Path} fill="none" stroke="#E11D48" strokeWidth="1.8" strokeDasharray="3,2" />
        )}
        {sum > 0 && (
          <>
            <circle cx={x2} cy={lineY} r="4.5" fill="#A855F7" stroke="#1E293B" strokeWidth="1.5" />
            <text x={x2} y={lineY - 16} textAnchor="middle" fontSize="10" fontWeight="900" fill="#7E22CE">
              {sum}/{lcmDen}
            </text>
          </>
        )}
      </svg>
    </div>
  );
};

// -------------------------------------------------------------
// Unified FigureGroup: Renders whole(s) + partial shapes cleanly
// -------------------------------------------------------------
interface FigureGroupProps {
  modelType: VisualModelType;
  wholeCount: number; // e.g. 1 or 2
  fractionNum: number;
  fractionDen: number;
  subdividedDen?: number;
  color: string;
  subtractedPartsTotal?: number; // total parts to cross out from the end
  showMarker?: boolean;
}

const FigureGroup: React.FC<FigureGroupProps> = ({
  modelType,
  wholeCount,
  fractionNum,
  fractionDen,
  subdividedDen,
  color,
  subtractedPartsTotal = 0,
  showMarker = true,
}) => {
  const activeDen = subdividedDen || fractionDen;
  const activeFracNum = subdividedDen
    ? Math.round(fractionNum * (subdividedDen / fractionDen))
    : fractionNum;

  // Build the list of figures
  // Figures: 0..(wholeCount-1) are full wholes (activeDen parts filled)
  // figure index wholeCount is the fractional part (activeFracNum parts filled) if activeFracNum > 0 or wholeCount === 0
  const hasFractionPart = activeFracNum > 0 || wholeCount === 0;
  const totalFiguresCount = wholeCount + (hasFractionPart ? 1 : 0);

  // Determine dynamic size so everything fits within h-[145px] horizontally
  let circleSize = 130;
  let rectWidth = 140;
  let rectHeight = 46;

  if (totalFiguresCount === 2) {
    circleSize = 88;
    rectWidth = 95;
    rectHeight = 38;
  } else if (totalFiguresCount === 3) {
    circleSize = 70;
    rectWidth = 74;
    rectHeight = 32;
  } else if (totalFiguresCount >= 4) {
    circleSize = 56;
    rectWidth = 60;
    rectHeight = 28;
  }

  // Calculate subtracted slices per figure starting from the last figure
  const figureInfos: { filled: number; subtracted: number }[] = [];
  for (let w = 0; w < wholeCount; w++) {
    figureInfos.push({ filled: activeDen, subtracted: 0 });
  }
  if (hasFractionPart) {
    figureInfos.push({ filled: activeFracNum, subtracted: 0 });
  }

  // Distribute subtractedPartsTotal from last figure backwards
  let remainingSub = subtractedPartsTotal;
  for (let idx = figureInfos.length - 1; idx >= 0 && remainingSub > 0; idx--) {
    const cur = figureInfos[idx];
    const canSub = Math.min(cur.filled, remainingSub);
    cur.subtracted = canSub;
    remainingSub -= canSub;
  }

  return (
    <div className="flex items-center justify-center gap-1.5 flex-wrap max-w-full">
      {figureInfos.map((info, idx) => {
        if (modelType === 'circle') {
          return (
            <CircleModel
              key={idx}
              numerator={fractionDen}
              denominator={fractionDen}
              subdividedDen={subdividedDen}
              color={color}
              size={circleSize}
              showMarker={showMarker && idx === 0}
              filledCount={info.filled}
              subtractedCount={info.subtracted}
            />
          );
        }
        if (modelType === 'rectangle') {
          return (
            <RectangleModel
              key={idx}
              numerator={fractionDen}
              denominator={fractionDen}
              subdividedDen={subdividedDen}
              color={color}
              width={rectWidth}
              height={rectHeight}
              filledCount={info.filled}
              subtractedCount={info.subtracted}
            />
          );
        }
        // Segment
        return (
          <SegmentModel
            key={idx}
            numerator={info.filled}
            denominator={activeDen}
            subdividedDen={subdividedDen}
            color={color}
            width={totalFiguresCount > 1 ? 100 : 145}
            height={56}
            showJumpLabel={idx === figureInfos.length - 1}
          />
        );
      })}
    </div>
  );
};

// -------------------------------------------------------------
// Interactive Minimal Slider Component
// -------------------------------------------------------------
interface MinimalSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  color?: string;
}

const MinimalSlider: React.FC<MinimalSliderProps> = ({
  label,
  value,
  min,
  max,
  onChange,
  color = '#0284C7',
}) => {
  return (
    <div className="flex flex-col gap-0.5 w-full select-none">
      <div className="flex items-center justify-between text-[11px] font-black text-slate-700 px-0.5">
        <span className="truncate">{label}</span>
        <span
          className="font-mono text-[10px] px-1.5 py-0.2 rounded font-black text-white shadow-3xs"
          style={{ backgroundColor: color }}
        >
          {value}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 active:scale-90 transition-all flex items-center justify-center font-black text-sm text-slate-700 cursor-pointer border border-slate-300 shadow-3xs shrink-0"
          title="შემცირება"
        >
          −
        </button>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          className="w-full h-1.5 rounded-md cursor-pointer appearance-none bg-slate-200"
          style={{ accentColor: color }}
        />
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 active:scale-90 transition-all flex items-center justify-center font-black text-sm text-slate-700 cursor-pointer border border-slate-300 shadow-3xs shrink-0"
          title="გაზრდა"
        >
          +
        </button>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Vertical Math Fraction Display Component
// -------------------------------------------------------------
const VerticalFraction: React.FC<{
  num: number | string;
  den: number | string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ num, den, color = '#1E293B', size = 'md' }) => {
  const numSize = size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-lg md:text-xl' : 'text-sm';
  const lineWidth = size === 'lg' ? 'w-8' : size === 'md' ? 'w-6' : 'w-4';
  const lineHeight = size === 'lg' ? 'h-0.75' : 'h-0.5';

  return (
    <div className={`flex flex-col items-center justify-center font-mono font-black ${numSize} leading-none`} style={{ color }}>
      <span>{num}</span>
      <span className={`${lineWidth} ${lineHeight} my-1 bg-current opacity-80 rounded-full`} />
      <span>{den}</span>
    </div>
  );
};

// -------------------------------------------------------------
// Mixed / Equivalent Fraction Display
// -------------------------------------------------------------
const MixedFractionDisplay: React.FC<{
  whole?: number;
  num?: number;
  den?: number;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  equiv?: { whole?: number; num: number; den: number };
}> = ({ whole, num, den, color = '#0284C7', size = 'lg', equiv }) => {
  const wholeSize = size === 'lg' ? 'text-2xl sm:text-3xl' : size === 'md' ? 'text-xl sm:text-2xl' : 'text-base';
  const hasFrac = num !== undefined && den !== undefined && (num > 0 || !whole);

  return (
    <div className="flex items-center gap-1.5 flex-wrap justify-center">
      <div className="flex items-center gap-1">
        {whole !== undefined && whole > 0 && (
          <span className={`font-mono font-black ${wholeSize} leading-none`} style={{ color }}>
            {whole}
          </span>
        )}
        {hasFrac && (
          <VerticalFraction num={num!} den={den!} color={color} size={size} />
        )}
      </div>

      {equiv && (
        <>
          <span className="text-lg sm:text-xl font-black text-slate-400 leading-none mx-0.5">=</span>
          <div className="flex items-center gap-1 bg-sky-50 px-1.5 py-0.5 rounded-lg border border-sky-200">
            {equiv.whole !== undefined && equiv.whole > 0 && (
              <span className={`font-mono font-black ${wholeSize} leading-none text-sky-800`}>
                {equiv.whole}
              </span>
            )}
            <VerticalFraction num={equiv.num} den={equiv.den} color="#0284C7" size="md" />
          </div>
        </>
      )}
    </div>
  );
};

// -------------------------------------------------------------
// MAIN COMPONENT: FractionOperations
// -------------------------------------------------------------
export const FractionOperations: React.FC = () => {
  // Category selector:
  // 1. 'fractions' = Simple fractions
  // 2. 'whole_and_fraction' = Whole number + fraction
  // 3. 'mixed_numbers' = Mixed numbers (whole max 1 and 2)
  const [category, setCategory] = useState<OperationCategory>('fractions');

  // Visual model type: 'circle' | 'rectangle' | 'segment'
  const [modelType, setModelType] = useState<VisualModelType>('circle');

  // Whole parts for mixed numbers (max 1 and 2 as required by user)
  const [leftWhole, setLeftWhole] = useState<number>(1);
  const [rightWhole, setRightWhole] = useState<number>(1);

  // Fraction parts
  const [leftNum, setLeftNum] = useState<number>(1);
  const [leftDen, setLeftDen] = useState<number>(6);
  const [rightNum, setRightNum] = useState<number>(4);
  const [rightDen, setRightDen] = useState<number>(6);

  // Operation type (+ is default)
  const [opType, setOpType] = useState<'+' | '-'>('+');

  // Animation state
  const [animFilledCount, setAnimFilledCount] = useState<number>(0);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isAnimRunning, setIsAnimRunning] = useState<boolean>(false);
  const [isSubdivided, setIsSubdivided] = useState<boolean>(false);
  const [showMixedNumberDynamic, setShowMixedNumberDynamic] = useState<boolean>(false);

  // Active Tab: interactive or quiz
  const [activeTab, setActiveTab] = useState<'interactive' | 'quiz'>('interactive');

  // Quiz state
  const [quizLeftNum, setQuizLeftNum] = useState<number>(1);
  const [quizLeftDen, setQuizLeftDen] = useState<number>(4);
  const [quizRightNum, setQuizRightNum] = useState<number>(2);
  const [quizRightDen, setQuizRightDen] = useState<number>(4);
  const [quizOp, setQuizOp] = useState<'+' | '-'>('+');
  const [userNum, setUserNum] = useState<string>('');
  const [userDen, setUserDen] = useState<string>('');
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'incorrect' | 'idle'>('idle');
  const [stars, setStars] = useState<number>(0);

  // Math Computations
  const isSameDenominator = leftDen === rightDen;
  const commonLcm = lcm(leftDen, rightDen);
  const leftMultiplier = commonLcm / leftDen;
  const rightMultiplier = commonLcm / rightDen;

  const leftEquivNum = leftNum * leftMultiplier;
  const rightEquivNum = rightNum * rightMultiplier;

  // Total parts in units of 1 / commonLcm:
  let leftTotalParts = 0;
  let rightTotalParts = 0;

  if (category === 'fractions') {
    leftTotalParts = leftEquivNum;
    rightTotalParts = rightEquivNum;
  } else {
    // mixed_numbers
    leftTotalParts = leftWhole * commonLcm + leftEquivNum;
    rightTotalParts = rightWhole * commonLcm + rightEquivNum;
  }

  const resultTotalParts = opType === '+' ? leftTotalParts + rightTotalParts : leftTotalParts - rightTotalParts;
  const resultDen = commonLcm;

  // Whole & remainder for mixed number output
  const resWhole = Math.floor(Math.max(0, resultTotalParts) / resultDen);
  const resRemainder = Math.max(0, resultTotalParts) % resultDen;

  // Subtraction validity check
  const hasOverlapWarning = opType === '-' && leftTotalParts < rightTotalParts;

  // Check whether unlike denominators need common denominator first
  const isNeedCommonDen = !isSameDenominator;

  // Finished state check
  const isFinished = opType === '+'
    ? (hasStarted && animFilledCount >= resultTotalParts)
    : (hasStarted && animFilledCount <= Math.max(0, resultTotalParts));

  // Current filled pieces for rendering the result
  const currentResultFilled = hasStarted ? animFilledCount : 0;
  const resultFiguresNeeded = Math.max(1, Math.ceil(Math.max(0, hasStarted ? animFilledCount : resultTotalParts) / commonLcm));

  // Piece-by-piece continuous animation timer
  useEffect(() => {
    if (!isAnimRunning) return;

    const timer = setInterval(() => {
      if (opType === '+') {
        setAnimFilledCount((prev) => {
          if (prev < resultTotalParts) {
            const next = prev + 1;
            if (next >= resultTotalParts) {
              setIsAnimRunning(false);
              if (resWhole > 0 && resRemainder > 0) {
                setTimeout(() => setShowMixedNumberDynamic(true), 600);
              }
            }
            return next;
          } else {
            setIsAnimRunning(false);
            return prev;
          }
        });
      } else {
        // Subtraction
        const targetMin = Math.max(0, resultTotalParts);
        setAnimFilledCount((prev) => {
          if (prev > targetMin) {
            const next = prev - 1;
            if (next <= targetMin) {
              setIsAnimRunning(false);
            }
            return next;
          } else {
            setIsAnimRunning(false);
            return prev;
          }
        });
      }
    }, 320);

    return () => clearInterval(timer);
  }, [isAnimRunning, opType, resultTotalParts, resWhole, resRemainder]);

  // Primary action button handler:
  // Step 1: If unlike denominators and not yet subdivided, subdivide and show equivalent fractions first!
  // Step 2: Next click starts the piece-by-piece animation.
  const handleStartOrNext = () => {
    if (isAnimRunning) {
      setIsAnimRunning(false);
      return;
    }

    if (isFinished) {
      // Re-run
      setHasStarted(true);
      setShowMixedNumberDynamic(false);
      if (isNeedCommonDen) setIsSubdivided(true);
      if (opType === '+') {
        setAnimFilledCount(0);
      } else {
        setAnimFilledCount(leftTotalParts);
      }
      setIsAnimRunning(true);
      return;
    }

    // Two-step logic for unlike denominators:
    if (isNeedCommonDen && !isSubdivided) {
      setIsSubdivided(true);
      return;
    }

    if (!hasStarted) {
      setHasStarted(true);
      setShowMixedNumberDynamic(false);
      if (isNeedCommonDen) setIsSubdivided(true);
      if (opType === '+') {
        setAnimFilledCount(0);
      } else {
        setAnimFilledCount(leftTotalParts);
      }
      setIsAnimRunning(true);
      return;
    }

    // Resume if paused
    setIsAnimRunning(true);
  };

  const handleInstantFullResult = () => {
    setIsAnimRunning(false);
    setHasStarted(true);
    if (isNeedCommonDen) setIsSubdivided(true);
    if (opType === '+') {
      setAnimFilledCount(resultTotalParts);
    } else {
      setAnimFilledCount(Math.max(0, resultTotalParts));
    }
  };

  const handleResetSim = () => {
    setIsAnimRunning(false);
    setHasStarted(false);
    setAnimFilledCount(0);
    setIsSubdivided(false);
    setShowMixedNumberDynamic(false);
  };

  const handleCategoryChange = (newCat: OperationCategory) => {
    setCategory(newCat);
    handleResetSim();
    if (newCat === 'mixed_numbers') {
      setLeftWhole(1);
      setLeftNum(1);
      setLeftDen(4);
      setRightWhole(1);
      setRightNum(2);
      setRightDen(4);
    } else {
      setLeftNum(1);
      setLeftDen(6);
      setRightNum(4);
      setRightDen(6);
    }
  };

  // State update handlers
  const handleLeftNumChange = (newVal: number) => {
    setLeftNum(newVal);
    handleResetSim();
  };

  const handleLeftDenChange = (newVal: number) => {
    setLeftDen(newVal);
    setLeftNum((prev) => Math.min(prev, newVal));
    handleResetSim();
  };

  const handleRightNumChange = (newVal: number) => {
    setRightNum(newVal);
    handleResetSim();
  };

  const handleRightDenChange = (newVal: number) => {
    setRightDen(newVal);
    setRightNum((prev) => Math.min(prev, newVal));
    handleResetSim();
  };

  const handleLeftWholeChange = (newVal: number) => {
    setLeftWhole(newVal);
    handleResetSim();
  };

  const handleRightWholeChange = (newVal: number) => {
    setRightWhole(newVal);
    handleResetSim();
  };

  // Dynamic simulation status text
  const getSimulationStatusText = () => {
    if (hasOverlapWarning) {
      return '⚠️ პირველი რიცხვი უნდა იყოს მეორეზე მეტი გამოკლებისთვის.';
    }
    if (isNeedCommonDen && !isSubdivided) {
      return `💡 მნიშვნელები განსხვავებულია (${leftDen} ≠ ${rightDen}). დააჭირეთ „გაერთმნიშვნელიანებას“, რათა წილადები დაიყოს საერთო ნაწილებად (${commonLcm}).`;
    }
    if (isNeedCommonDen && isSubdivided && !hasStarted) {
      return `✓ წილადები გაერთმნიშვნელიანდა (${commonLcm}-ად). ახლა დააჭირეთ „შემდეგი: ანიმაცია“-ს, რათა სათითაოდ შეივსოს შედეგი.`;
    }
    if (!hasStarted) {
      return `დააჭირეთ „შემდეგი: ანიმაცია“-ს: სათითაოდ შეივსება და გამოჩნდება პასუხი`;
    }
    if (isAnimRunning) {
      if (opType === '+') {
        if (animFilledCount <= leftTotalParts) {
          return `⏳ სათითაოდ ივსება I წილადის ნაწილები... (${animFilledCount} / ${commonLcm})`;
        } else {
          return `⏳ სათითაოდ ემატება II წილადის ნაწილები... (${animFilledCount} / ${commonLcm})`;
        }
      } else {
        const removed = Math.max(0, leftTotalParts - animFilledCount);
        return `⏳ სათითაოდ აკლდება ნაწილები: გამოკლდა ${removed} ნაწილი (${animFilledCount} დარჩა)`;
      }
    }
    if (isFinished) {
      if (opType === '+') {
        return `🎉 შეკრება დასრულდა! ჯამი = ${resWhole > 0 ? `${resWhole} მთელი და ${resRemainder}/${resultDen}` : `${resultTotalParts}/${resultDen}`}`;
      } else {
        return `🎉 გამოკლება დასრულდა! სხვაობა = ${resWhole > 0 ? `${resWhole} მთელი და ${resRemainder}/${resultDen}` : `${resultTotalParts}/${resultDen}`}`;
      }
    }
    return `⏸ შეჩერებულია (${animFilledCount} / ${commonLcm}) — გასაგრძელებლად დააჭირეთ შემდეგს`;
  };

  // Quiz helper
  const generateQuizQuestion = () => {
    const commonDens = [2, 3, 4, 5, 6, 8, 10];
    const den = commonDens[Math.floor(Math.random() * commonDens.length)];
    const lN = Math.floor(Math.random() * (den - 1)) + 1;
    const rN = Math.floor(Math.random() * (den - 1)) + 1;
    setQuizLeftNum(lN);
    setQuizLeftDen(den);
    setQuizRightNum(rN);
    setQuizRightDen(den);
    setQuizOp('+');
    setUserNum('');
    setUserDen('');
    setQuizFeedback('idle');
  };

  const checkQuizAnswer = () => {
    const qLcm = lcm(quizLeftDen, quizRightDen);
    const equivL = quizLeftNum * (qLcm / quizLeftDen);
    const equivR = quizRightNum * (qLcm / quizRightDen);
    const correctVal = quizOp === '+' ? (equivL + equivR) / qLcm : (equivL - equivR) / qLcm;

    const parsedNum = parseFloat(userNum);
    const parsedDen = parseFloat(userDen);
    if (isNaN(parsedNum) || isNaN(parsedDen) || parsedDen === 0) {
      setQuizFeedback('incorrect');
      return;
    }

    const userVal = parsedNum / parsedDen;
    if (Math.abs(userVal - correctVal) < 0.001) {
      setQuizFeedback('correct');
      setStars((prev) => prev + 1);
    } else {
      setQuizFeedback('incorrect');
    }
  };

  // Subtracted parts for left operand in subtraction
  const leftSubtractedCount = opType === '-' && hasStarted
    ? Math.max(0, leftTotalParts - animFilledCount)
    : 0;

  // Render left figure(s)
  const renderLeftFigures = () => {
    const isSub = isNeedCommonDen && isSubdivided;
    if (category === 'mixed_numbers') {
      return (
        <FigureGroup
          modelType={modelType}
          wholeCount={leftWhole}
          fractionNum={leftNum}
          fractionDen={leftDen}
          subdividedDen={isSub ? commonLcm : undefined}
          color="#0284C7"
          subtractedPartsTotal={leftSubtractedCount}
        />
      );
    }
    // fractions
    return (
      <FigureGroup
        modelType={modelType}
        wholeCount={0}
        fractionNum={leftNum}
        fractionDen={leftDen}
        subdividedDen={isSub ? commonLcm : undefined}
        color="#0284C7"
        subtractedPartsTotal={leftSubtractedCount}
      />
    );
  };

  // Render right figure(s)
  const renderRightFigures = () => {
    const isSub = isNeedCommonDen && isSubdivided;
    const rColor = opType === '+' ? '#0284C7' : '#E11D48';
    if (category === 'mixed_numbers') {
      return (
        <FigureGroup
          modelType={modelType}
          wholeCount={rightWhole}
          fractionNum={rightNum}
          fractionDen={rightDen}
          subdividedDen={isSub ? commonLcm : undefined}
          color={rColor}
        />
      );
    }
    return (
      <FigureGroup
        modelType={modelType}
        wholeCount={0}
        fractionNum={rightNum}
        fractionDen={rightDen}
        subdividedDen={isSub ? commonLcm : undefined}
        color={rColor}
      />
    );
  };

  // Render result figure(s)
  const renderResultFigures = () => {
    if (hasOverlapWarning) {
      return (
        <div className="flex flex-col items-center justify-center p-3 bg-rose-50 border border-rose-200 rounded-xl w-[145px] text-center text-xs font-black text-rose-700">
          ⚠️ უარყოფითი შედეგი!
        </div>
      );
    }

    const curFilled = hasStarted ? animFilledCount : 0;
    const wholePart = Math.floor(curFilled / commonLcm);
    const remPart = curFilled % commonLcm;

    if (modelType === 'segment') {
      return (
        <ResultSegmentModel
          currentFilled={curFilled}
          leftTarget={leftTotalParts}
          lcmDen={commonLcm}
          width={resultFiguresNeeded > 1 ? 195 : 155}
          height={60}
        />
      );
    }

    return (
      <FigureGroup
        modelType={modelType}
        wholeCount={wholePart}
        fractionNum={remPart}
        fractionDen={commonLcm}
        color="#0284C7"
      />
    );
  };

  // Uniform top row height so middle figure rows across all columns align on the exact same plane
  const topRowHeight = category === 'mixed_numbers' ? 'h-[142px]' : 'h-[96px]';

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 md:p-8 bg-white/80 backdrop-blur-md rounded-[2.5rem] border border-white/80 shadow-xl flex flex-col gap-6 select-none animate-fadeIn relative">
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.05] pointer-events-none rounded-[2.5rem]" />

      {/* Header with Title and Mode Tabs */}
      <div className="text-center relative z-10 flex flex-col items-center border-b border-slate-200/60 pb-5">
        <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center justify-center gap-2">
          წილადების შეკრება და გამოკლება
        </h2>
        <p className="text-xs text-slate-500 font-extrabold uppercase tracking-wide mt-1">
          ვიზუალური მოდელებით შეკრება და გამოკლება: წრე, მართკუთხედი და მონაკვეთი
        </p>

        {/* Tab switch */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60 mt-4 shadow-inner gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('interactive')}
            className={`px-5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'interactive'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            🎨 ინტერაქტიული შეკრება
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('quiz');
              if (quizFeedback === 'idle' && !userNum) generateQuizQuestion();
            }}
            className={`px-5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'quiz'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            🏆 ვიქტორინა {stars > 0 && <span className="text-amber-400 font-bold">★{stars}</span>}
          </button>
        </div>
      </div>

      {activeTab === 'interactive' ? (
        <div className="flex flex-col gap-5 relative z-10">
          
          {/* TOP UNIFIED BAR: OPERATION CATEGORY + MODELS SIDE-BY-SIDE */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/90 p-3 rounded-2xl shadow-3xs">
            {/* 1. მოქმედების ტიპი */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
                მოქმედების ტიპი:
              </span>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner gap-1">
                <button
                  type="button"
                  onClick={() => handleCategoryChange('fractions')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    category === 'fractions'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span>1. მოქმედებები წილადებზე</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCategoryChange('mixed_numbers')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    category === 'mixed_numbers'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span>2. შერეული რიცხვები</span>
                </button>
              </div>
            </div>

            {/* 2. გვერდით: მოდელები (Side by Side) */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
                მოდელი:
              </span>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner gap-1">
                <button
                  type="button"
                  onClick={() => setModelType('circle')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    modelType === 'circle'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="text-sm leading-none">⭕</span>
                  <span>წრე</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModelType('rectangle')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    modelType === 'rectangle'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="text-sm leading-none">🟩</span>
                  <span>მართკუთხედი</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModelType('segment')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    modelType === 'segment'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="text-sm leading-none">📏</span>
                  <span>მონაკვეთი</span>
                </button>
              </div>

              {/* Quick Denominator Type Indicator */}
              <div className="ml-1">
                {isSameDenominator ? (
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-[11px] font-black flex items-center gap-1">
                    ✓ ტოლი ({leftDen})
                  </span>
                ) : (
                  <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-[11px] font-black flex items-center gap-1">
                    ⚡ განსხვავებული ({leftDen} & {rightDen})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* MAIN VISUAL WORKSPACE CONTAINER (Downloadable) */}
          <div
            id="addition-workspace-container"
            className="flex flex-col items-center bg-white border border-slate-200/80 p-5 md:p-8 rounded-[2.2rem] shadow-xs relative"
          >
            {/* MAIN WORKSPACE ROW: Column-aligned so sliders sit directly over their figures */}
            <div className="flex flex-row items-start justify-center gap-2 sm:gap-3.5 md:gap-5 w-full overflow-x-auto pb-4 pt-2">
              
              {/* COLUMN 1: I წილადი / შერეული რიცხვი */}
              <div className="flex flex-col items-center shrink-0 w-[145px] sm:w-[165px]">
                {/* Sliders directly over figures */}
                <div className={`${topRowHeight} w-full flex flex-col justify-center gap-1.5 pt-1 pb-1 select-none mb-3`}>
                  {category === 'mixed_numbers' ? (
                    <>
                      <MinimalSlider
                        label="მთელი"
                        value={leftWhole}
                        min={1}
                        max={2}
                        onChange={handleLeftWholeChange}
                        color="#0284C7"
                      />
                      <MinimalSlider
                        label="მრიცხველი"
                        value={leftNum}
                        min={1}
                        max={leftDen}
                        onChange={handleLeftNumChange}
                        color="#0284C7"
                      />
                      <MinimalSlider
                        label="მნიშვნელი"
                        value={leftDen}
                        min={2}
                        max={12}
                        onChange={handleLeftDenChange}
                        color="#0284C7"
                      />
                    </>
                  ) : (
                    <>
                      <MinimalSlider
                        label="მრიცხველი"
                        value={leftNum}
                        min={1}
                        max={leftDen}
                        onChange={handleLeftNumChange}
                        color="#0284C7"
                      />
                      <MinimalSlider
                        label="მნიშვნელი"
                        value={leftDen}
                        min={2}
                        max={12}
                        onChange={handleLeftDenChange}
                        color="#0284C7"
                      />
                    </>
                  )}
                </div>

                {/* Figure(s) directly on uniform baseline */}
                <div className="h-[145px] flex items-center justify-center w-full">
                  {renderLeftFigures()}
                </div>

                {/* Bottom math expression */}
                <div className="h-[60px] flex items-center justify-center">
                  {category === 'mixed_numbers' ? (
                    <MixedFractionDisplay
                      whole={leftWhole}
                      num={leftNum}
                      den={leftDen}
                      color="#0284C7"
                      equiv={
                        isNeedCommonDen && isSubdivided
                          ? { whole: leftWhole, num: leftEquivNum, den: commonLcm }
                          : undefined
                      }
                    />
                  ) : (
                    <MixedFractionDisplay
                      num={leftNum}
                      den={leftDen}
                      color="#0284C7"
                      equiv={
                        isNeedCommonDen && isSubdivided
                          ? { num: leftEquivNum, den: commonLcm }
                          : undefined
                      }
                    />
                  )}
                </div>
              </div>

              {/* OPERATOR COLUMN: Compact (+ / −) toggle */}
              <div className="flex flex-col items-center shrink-0 w-[48px] sm:w-[56px] select-none">
                <div className={`${topRowHeight} mb-3`} />

                <div className="h-[145px] flex items-center justify-center">
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-300 shadow-3xs gap-0.5">
                    <button
                      type="button"
                      onClick={() => { setOpType('+'); handleResetSim(); }}
                      className={`w-6 h-6 rounded-md font-black text-xs sm:text-sm flex items-center justify-center transition-all cursor-pointer ${
                        opType === '+'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-200'
                      }`}
                      title="შეკრება (+)"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => { setOpType('-'); handleResetSim(); }}
                      className={`w-6 h-6 rounded-md font-black text-xs sm:text-sm flex items-center justify-center transition-all cursor-pointer ${
                        opType === '-'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-200'
                      }`}
                      title="გამოკლება (−)"
                    >
                      −
                    </button>
                  </div>
                </div>

                <div className="h-[60px] flex items-center justify-center text-2xl sm:text-3xl font-black text-slate-700 leading-none">
                  {opType}
                </div>
              </div>

              {/* COLUMN 2: II წილადი / შერეული რიცხვი */}
              <div className="flex flex-col items-center shrink-0 w-[145px] sm:w-[165px]">
                {/* Sliders directly over figures */}
                <div className={`${topRowHeight} w-full flex flex-col justify-center gap-1.5 pt-1 pb-1 select-none mb-3`}>
                  {category === 'mixed_numbers' ? (
                    <>
                      <MinimalSlider
                        label="მთელი"
                        value={rightWhole}
                        min={1}
                        max={2}
                        onChange={handleRightWholeChange}
                        color={opType === '+' ? '#0284C7' : '#E11D48'}
                      />
                      <MinimalSlider
                        label="მრიცხველი"
                        value={rightNum}
                        min={1}
                        max={rightDen}
                        onChange={handleRightNumChange}
                        color={opType === '+' ? '#0284C7' : '#E11D48'}
                      />
                      <MinimalSlider
                        label="მნიშვნელი"
                        value={rightDen}
                        min={2}
                        max={12}
                        onChange={handleRightDenChange}
                        color={opType === '+' ? '#0284C7' : '#E11D48'}
                      />
                    </>
                  ) : (
                    <>
                      <MinimalSlider
                        label="მრიცხველი"
                        value={rightNum}
                        min={1}
                        max={rightDen}
                        onChange={handleRightNumChange}
                        color={opType === '+' ? '#0284C7' : '#E11D48'}
                      />
                      <MinimalSlider
                        label="მნიშვნელი"
                        value={rightDen}
                        min={2}
                        max={12}
                        onChange={handleRightDenChange}
                        color={opType === '+' ? '#0284C7' : '#E11D48'}
                      />
                    </>
                  )}
                </div>

                {/* Figure(s) directly on uniform baseline */}
                <div className="h-[145px] flex items-center justify-center w-full">
                  {renderRightFigures()}
                </div>

                {/* Bottom math expression */}
                <div className="h-[60px] flex items-center justify-center">
                  {category === 'mixed_numbers' ? (
                    <MixedFractionDisplay
                      whole={rightWhole}
                      num={rightNum}
                      den={rightDen}
                      color={opType === '+' ? '#0284C7' : '#E11D48'}
                      equiv={
                        isNeedCommonDen && isSubdivided
                          ? { whole: rightWhole, num: rightEquivNum, den: commonLcm }
                          : undefined
                      }
                    />
                  ) : (
                    <MixedFractionDisplay
                      num={rightNum}
                      den={rightDen}
                      color={opType === '+' ? '#0284C7' : '#E11D48'}
                      equiv={
                        isNeedCommonDen && isSubdivided
                          ? { num: rightEquivNum, den: commonLcm }
                          : undefined
                      }
                    />
                  )}
                </div>
              </div>

              {/* EQUALS COLUMN */}
              <div className="flex flex-col items-center shrink-0 w-[30px] sm:w-[38px] select-none">
                <div className={`${topRowHeight} mb-3`} />

                <div className="h-[145px] flex items-center justify-center text-2xl sm:text-3xl font-black text-slate-700 leading-none">
                  =
                </div>

                <div className="h-[60px] flex items-center justify-center text-2xl sm:text-3xl font-black text-slate-700 leading-none">
                  =
                </div>
              </div>

              {/* COLUMN 3: RESULT / პასუხი */}
              <div className={`flex flex-col items-center shrink-0 ${resultFiguresNeeded > 1 ? 'w-[260px] sm:w-[290px]' : 'w-[145px] sm:w-[165px]'}`}>
                {/* Top spacer matching slider height + fraction labels over result */}
                <div className={`${topRowHeight} w-full flex items-center justify-center select-none mb-3`}>
                  {hasStarted && isFinished && (
                    <div className="flex flex-col items-center bg-sky-50/90 border border-sky-300 px-3 py-1 rounded-xl shadow-3xs animate-fadeIn">
                      <span className="text-[10px] font-black text-sky-800 leading-none mb-1">შედეგი</span>
                      <VerticalFraction num={currentResultFilled} den={commonLcm} color="#0284C7" size="sm" />
                    </div>
                  )}
                </div>

                {/* Figure(s) directly on uniform baseline */}
                <div className="h-[145px] flex items-center justify-center w-full">
                  {renderResultFigures()}
                </div>

                {/* Bottom math result */}
                <div className="h-[60px] flex items-center justify-center">
                  {!hasStarted ? (
                    <div className="text-xl font-black text-slate-400 font-mono px-3 py-0.5 border border-dashed border-slate-300 rounded-lg">
                      ?
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
                      <VerticalFraction num={animFilledCount} den={commonLcm} color="#0284C7" size="lg" />

                      {/* Mixed number equivalent */}
                      {isFinished && resWhole > 0 && resRemainder > 0 && (
                        <>
                          <span className="text-xl font-black text-slate-400 leading-none">=</span>
                          <div className={`flex items-center gap-1 font-mono font-black px-2 py-0.5 rounded-lg border transition-all ${
                            showMixedNumberDynamic
                              ? 'bg-amber-100 border-amber-300 text-amber-900 ring-2 ring-amber-300 scale-105 shadow-xs'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}>
                            <span className="text-xl text-amber-950 font-black leading-none">{resWhole}</span>
                            <VerticalFraction num={resRemainder} den={resultDen} color="#B45309" size="sm" />
                          </div>
                        </>
                      )}

                      {/* Whole number equivalent */}
                      {isFinished && resRemainder === 0 && resWhole > 0 && (
                        <>
                          <span className="text-xl font-black text-slate-400 leading-none">=</span>
                          <span className="font-mono text-xl font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                            {resWhole}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* SIMULATION CONTROLS PANEL */}
            <div className="flex flex-col items-center gap-3 bg-slate-50 border border-slate-200/80 p-3 sm:p-4 rounded-2xl w-full max-w-2xl shadow-3xs mt-4">
              {/* Step explanation */}
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-700 text-center leading-relaxed">
                <span className="text-base shrink-0">🎬</span>
                <span>{getSimulationStatusText()}</span>
              </div>

              {/* Simulation buttons */}
              <div className="flex items-center gap-2 flex-wrap justify-center">
                {/* 
                  Primary Action Button:
                  - If unlike denominators and not yet subdivided: "გაერთმნიშვნელიანება" (Step 1)
                  - Next: starts piece-by-piece continuous animation (Step 2)
                */}
                <button
                  type="button"
                  onClick={handleStartOrNext}
                  disabled={hasOverlapWarning}
                  className={`px-5 py-2.5 font-black text-xs sm:text-sm rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-2 active:scale-95 ${
                    hasOverlapWarning
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : isAnimRunning
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : isFinished
                      ? 'bg-sky-600 hover:bg-sky-700 text-white'
                      : isNeedCommonDen && !isSubdivided
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white ring-2 ring-indigo-300 animate-pulse'
                      : 'bg-sky-600 hover:bg-sky-700 text-white'
                  }`}
                >
                  {isAnimRunning ? (
                    <>
                      <span>⏸ შეჩერება</span>
                    </>
                  ) : isFinished ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      <span>🔄 თავიდან {opType === '+' ? 'შეკრება' : 'გამოკლება'}</span>
                    </>
                  ) : isNeedCommonDen && !isSubdivided ? (
                    <>
                      <span>▶ შემდეგი: გაერთმნიშვნელიანება</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>▶ შემდეგი: {opType === '+' ? 'შეკრება' : 'გამოკლება'} (ანიმაცია)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Mixed Number Dynamic Transition Button */}
                {resWhole > 0 && resRemainder > 0 && isFinished && (
                  <button
                    type="button"
                    onClick={() => setShowMixedNumberDynamic((prev) => !prev)}
                    className={`px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer shadow-xs flex items-center gap-1.5 active:scale-95 ${
                      showMixedNumberDynamic
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200 ring-2 ring-amber-400'
                        : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-orange-100 animate-pulse'
                    }`}
                  >
                    <span>
                      {showMixedNumberDynamic
                        ? `↩ ჩვეულებრივი წილადი (${resultTotalParts}/${commonLcm})`
                        : `✨ შერეული რიცხვი (${resWhole} ${resRemainder}/${resultDen}) ➔`}
                    </span>
                  </button>
                )}

                {/* Instant full result */}
                <button
                  type="button"
                  onClick={handleInstantFullResult}
                  disabled={hasOverlapWarning}
                  className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-black text-xs rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1.5 active:scale-95"
                  title="აჩვენე სრული შედეგი დაუყოვნებლივ"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>სრული შედეგი</span>
                </button>

                {/* Reset button */}
                <button
                  type="button"
                  onClick={handleResetSim}
                  className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-300 font-black text-xs rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1.5 active:scale-95"
                  title="განულება"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>განულება</span>
                </button>
              </div>
            </div>

          </div>

          {/* Download Button */}
          <div className="flex justify-center w-full mt-2">
            <button
              type="button"
              onClick={() => {
                downloadModelAsJpg(
                  'addition-workspace-container',
                  `წილადების_მოქმედებები_${category}_${leftNum}_${leftDen}_და_${rightNum}_${rightDen}.jpg`
                );
              }}
              className="px-5 py-2.5 bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700 border border-slate-300/80 rounded-2xl text-xs font-black flex items-center gap-2 shadow-3xs hover:shadow-xs transition duration-200 cursor-pointer active:scale-95"
              title="გადმოწერე მათემატიკური გამოსახულების მოდელები JPG ფორმატში"
            >
              <Download className="w-4 h-4" />
              <span>გამოსახულების ჩამოტვირთვა (JPG)</span>
            </button>
          </div>

        </div>
      ) : (
        /* QUIZ MODE */
        <div className="flex flex-col gap-6 relative z-10 p-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 bg-indigo-50/50 p-4 rounded-2xl">
            <div className="text-left">
              <span className="px-2.5 py-0.5 text-[9px] font-black uppercase text-white bg-indigo-600 rounded-full">
                ვიქტორინა
              </span>
              <h4 className="text-sm font-black text-indigo-950 mt-1">
                გამოთვალე წილადების ჯამი
              </h4>
            </div>
            <div className="flex items-center gap-1.5 bg-white px-4 py-1.5 rounded-xl border border-amber-200 shadow-3xs">
              <Star className="w-5 h-5 text-amber-500 fill-amber-400 animate-pulse" />
              <span className="font-mono text-base font-black text-slate-800">{stars}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 bg-slate-50 border border-slate-200/70 p-6 rounded-3xl max-w-xl mx-auto w-full">
            <div className="flex items-center justify-center gap-5 text-2xl font-mono font-black text-slate-800">
              <div className="flex flex-col items-center text-sky-600 bg-white p-3 border border-slate-200 shadow-3xs rounded-2xl w-16">
                <span>{quizLeftNum}</span>
                <span className="w-8 h-0.5 bg-slate-800 my-1" />
                <span>{quizLeftDen}</span>
              </div>

              <span>+</span>

              <div className="flex flex-col items-center text-rose-600 bg-white p-3 border border-slate-200 shadow-3xs rounded-2xl w-16">
                <span>{quizRightNum}</span>
                <span className="w-8 h-0.5 bg-slate-800 my-1" />
                <span>{quizRightDen}</span>
              </div>

              <span>=</span>

              {/* Inputs */}
              <div className="flex flex-col items-center gap-1 bg-white border-2 border-indigo-500 p-2.5 rounded-2xl shadow-sm w-20">
                <input
                  type="number"
                  placeholder="?"
                  value={userNum}
                  onChange={(e) => {
                    setUserNum(e.target.value);
                    setQuizFeedback('idle');
                  }}
                  className="w-12 h-9 text-center font-mono font-black text-base border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <span className="w-12 h-0.5 bg-slate-800 rounded" />
                <input
                  type="number"
                  placeholder="?"
                  value={userDen}
                  onChange={(e) => {
                    setUserDen(e.target.value);
                    setQuizFeedback('idle');
                  }}
                  className="w-12 h-9 text-center font-mono font-black text-base border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              {quizFeedback !== 'correct' ? (
                <button
                  type="button"
                  onClick={checkQuizAnswer}
                  disabled={!userNum || !userDen}
                  className={`py-3 px-8 rounded-2xl font-black text-xs transition duration-200 border flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 ${
                    userNum && userDen
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700'
                      : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>შემოწმება (Check)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={generateQuizQuestion}
                  className="py-3 px-8 bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-750 rounded-2xl font-black text-xs transition duration-200 flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>შემდეგი ამოცანა (Next)</span>
                </button>
              )}
            </div>

            {/* Feedback notification */}
            <AnimatePresence>
              {quizFeedback !== 'idle' && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className={`text-xs font-black p-3.5 rounded-2xl border text-center ${
                    quizFeedback === 'correct'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  {quizFeedback === 'correct'
                    ? '🎉 ყოჩაღ! პასუხი სწორია. დაგემატა 1 ვარსკვლავი! 🌟'
                    : '❌ არასწორია, სცადე თავიდან. გამოიყენე საერთო მნიშვნელი! 💡'}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

    </div>
  );
};
