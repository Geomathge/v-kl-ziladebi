import React, { useState } from 'react';
import { HelpCircle, Star, ArrowRight, RefreshCw, Layers, Plus, Minus } from 'lucide-react';

const shapesList = [
  { type: 'circle' as const, emoji: '⭕', label: 'წრე' },
  { type: 'rectangle' as const, emoji: '▮', label: 'მართკუთხედი' },
];

const getFractionNameGe = (den: number): string => {
  const names: Record<number, string> = {
    2: 'ნახევარი', 3: 'მესამედი', 4: 'მეოთხედი', 5: 'მეხუთედი',
    6: 'მეექვსედი', 7: 'მეშვიდედი', 8: 'მერვედი', 9: 'მეცხრედი', 10: 'მეათედი'
  };
  return names[den] || 'ნაწილი';
};

// SVG components
const SvgCircleFraction: React.FC<{ num: number; den: number; color: string; unfilledColor?: string; borderColor?: string; size?: number }> = ({
  num, den, color, unfilledColor = '#f8fafc', borderColor = '#475569', size = 110
}) => {
  const center = size / 2;
  const radius = size / 2 - 6;
  const angleStep = (2 * Math.PI) / den;
  const slices = [];
  for (let i = 0; i < den; i++) {
    const isSelected = i < num;
    const startAngle = i * angleStep - Math.PI / 2;
    const endAngle = (i + 1) * angleStep - Math.PI / 2;
    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);
    const largeArcFlag = angleStep > Math.PI ? 1 : 0;
    const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
    slices.push(
      <path key={i} d={pathData} fill={isSelected ? color : unfilledColor} stroke={borderColor} strokeWidth="1.5" strokeLinejoin="round" />
    );
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="select-none overflow-visible">
      {slices}
      <circle cx={center} cy={center} r={radius} fill="none" stroke={borderColor} strokeWidth="2.5" />
      <circle cx={center} cy={center} r="3.5" fill={borderColor} />
    </svg>
  );
};

const SvgRectangleFraction: React.FC<{ num: number; den: number; color: string; unfilledColor?: string; borderColor?: string; width?: number; height?: number }> = ({
  num, den, color, unfilledColor = '#f8fafc', borderColor = '#475569', width = 240, height = 36
}) => {
  const segmentWidth = width / den;
  return (
    <svg width={width + 4} height={height + 4} viewBox={`0 0 ${width + 4} ${height + 4}`} className="overflow-visible select-none">
      <g transform="translate(2, 2)">
        <rect x="0" y="0" width={width} height={height} rx="6" fill={unfilledColor} stroke={borderColor} strokeWidth="2.5" />
        {num > 0 && (
          <g clipPath="url(#rect-clip-div-div)">
            <rect x="0" y="0" width={num * segmentWidth} height={height} fill={color} />
          </g>
        )}
        {Array.from({ length: den - 1 }).map((_, i) => {
          const x = (i + 1) * segmentWidth;
          return <line key={i} x1={x} y1={0} x2={x} y2={height} stroke={borderColor} strokeWidth="1.5" />;
        })}
        <defs>
          <clipPath id="rect-clip-div-div">
            <rect x="0" y="0" width={width} height={height} rx="6" />
          </clipPath>
        </defs>
      </g>
    </svg>
  );
};

const SvgSubdividedCircleFraction: React.FC<{ num: number; den: number; sub: number; color: string; unfilledColor?: string; borderColor?: string; size?: number }> = ({
  num, den, sub, color, unfilledColor = '#f8fafc', borderColor = '#475569', size = 110
}) => {
  const center = size / 2;
  const radius = size / 2 - 6;
  const totalParts = den * sub;
  const angleStep = (2 * Math.PI) / totalParts;
  const slices = [];
  for (let i = 0; i < totalParts; i++) {
    const isSelected = i < num * sub;
    const startAngle = i * angleStep - Math.PI / 2;
    const endAngle = (i + 1) * angleStep - Math.PI / 2;
    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);
    const largeArcFlag = angleStep > Math.PI ? 1 : 0;
    const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
    slices.push(
      <path key={i} d={pathData} fill={isSelected ? color : unfilledColor} stroke={borderColor} strokeWidth="0.8" strokeLinejoin="round" />
    );
  }
  const majorLines = [];
  const majorAngleStep = (2 * Math.PI) / den;
  for (let i = 0; i < den; i++) {
    const angle = i * majorAngleStep - Math.PI / 2;
    majorLines.push(
      <line key={i} x1={center} y1={center} x2={center + radius * Math.cos(angle)} y2={center + radius * Math.sin(angle)} stroke={borderColor} strokeWidth="2.2" />
    );
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="select-none overflow-visible">
      {slices}
      {majorLines}
      <circle cx={center} cy={center} r={radius} fill="none" stroke={borderColor} strokeWidth="2.5" />
      <circle cx={center} cy={center} r="3.5" fill={borderColor} />
    </svg>
  );
};

const SvgSubdividedRectangleFraction: React.FC<{ num: number; den: number; sub: number; color: string; unfilledColor?: string; borderColor?: string; width?: number; height?: number }> = ({
  num, den, sub, color, unfilledColor = '#f8fafc', borderColor = '#475569', width = 240, height = 36
}) => {
  const totalParts = den * sub;
  const segmentWidth = width / totalParts;
  const majorSegmentWidth = width / den;
  return (
    <svg width={width + 4} height={height + 4} viewBox={`0 0 ${width + 4} ${height + 4}`} className="overflow-visible select-none">
      <g transform="translate(2, 2)">
        <rect x="0" y="0" width={width} height={height} rx="6" fill={unfilledColor} stroke={borderColor} strokeWidth="2.5" />
        {num > 0 && (
          <g clipPath="url(#rect-clip-subdiv-div)">
            <rect x="0" y="0" width={num * majorSegmentWidth} height={height} fill={color} />
          </g>
        )}
        {Array.from({ length: totalParts - 1 }).map((_, i) => {
          if ((i + 1) % sub === 0) return null;
          return <line key={`sub-${i}`} x1={(i + 1) * segmentWidth} y1={0} x2={(i + 1) * segmentWidth} y2={height} stroke={borderColor} strokeWidth="1" strokeDasharray="2,2" />;
        })}
        {Array.from({ length: den - 1 }).map((_, i) => {
          return <line key={`major-${i}`} x1={(i + 1) * majorSegmentWidth} y1={0} x2={(i + 1) * majorSegmentWidth} y2={height} stroke={borderColor} strokeWidth="2.2" />;
        })}
        <defs>
          <clipPath id="rect-clip-subdiv-div">
            <rect x="0" y="0" width={width} height={height} rx="6" />
          </clipPath>
        </defs>
      </g>
    </svg>
  );
};

const SvgDetailedCircleFraction: React.FC<{ den: number; sub: number; activeCount: number; fadedCount: number; activeColor: string; fadedColor: string; unfilledColor?: string; borderColor?: string; size?: number }> = ({
  den, sub, activeCount, fadedCount, activeColor, fadedColor, unfilledColor = '#f8fafc', borderColor = '#475569', size = 110
}) => {
  const center = size / 2;
  const radius = size / 2 - 6;
  const totalParts = den * sub;
  const angleStep = (2 * Math.PI) / totalParts;
  const slices = [];
  for (let i = 0; i < totalParts; i++) {
    const fillColor = i < activeCount ? activeColor : i < activeCount + fadedCount ? fadedColor : unfilledColor;
    const startAngle = i * angleStep - Math.PI / 2;
    const endAngle = (i + 1) * angleStep - Math.PI / 2;
    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);
    const largeArcFlag = angleStep > Math.PI ? 1 : 0;
    slices.push(
      <path key={i} d={`M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`} fill={fillColor} stroke={borderColor} strokeWidth="0.8" strokeLinejoin="round" />
    );
  }
  const majorLines = [];
  for (let i = 0; i < den; i++) {
    const angle = i * (2 * Math.PI / den) - Math.PI / 2;
    majorLines.push(
      <line key={i} x1={center} y1={center} x2={center + radius * Math.cos(angle)} y2={center + radius * Math.sin(angle)} stroke={borderColor} strokeWidth="2.2" />
    );
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="select-none overflow-visible">
      {slices}
      {majorLines}
      <circle cx={center} cy={center} r={radius} fill="none" stroke={borderColor} strokeWidth="2.5" />
      <circle cx={center} cy={center} r="3.5" fill={borderColor} />
    </svg>
  );
};

const SvgDetailedRectangleFraction: React.FC<{ den: number; sub: number; activeCount: number; fadedCount: number; activeColor: string; fadedColor: string; unfilledColor?: string; borderColor?: string; width?: number; height?: number }> = ({
  den, sub, activeCount, fadedCount, activeColor, fadedColor, unfilledColor = '#f8fafc', borderColor = '#475569', width = 240, height = 36
}) => {
  const totalParts = den * sub;
  const segmentWidth = width / totalParts;
  const majorSegmentWidth = width / den;
  return (
    <svg width={width + 4} height={height + 4} viewBox={`0 0 ${width + 4} ${height + 4}`} className="overflow-visible select-none">
      <g transform="translate(2, 2)">
        <rect x="0" y="0" width={width} height={height} rx="6" fill={unfilledColor} stroke={borderColor} strokeWidth="2.5" />
        {activeCount > 0 && (
          <g clipPath="url(#rect-clip-act)">
            <rect x="0" y="0" width={activeCount * segmentWidth} height={height} fill={activeColor} />
          </g>
        )}
        {fadedCount > 0 && (
          <g clipPath="url(#rect-clip-fad)">
            <rect x={activeCount * segmentWidth} y="0" width={fadedCount * segmentWidth} height={height} fill={fadedColor} />
          </g>
        )}
        {Array.from({ length: totalParts - 1 }).map((_, i) => {
          if ((i + 1) % sub === 0) return null;
          return <line key={`sub-${i}`} x1={(i + 1) * segmentWidth} y1={0} x2={(i + 1) * segmentWidth} y2={height} stroke={borderColor} strokeWidth="1" strokeDasharray="2,2" />;
        })}
        {Array.from({ length: den - 1 }).map((_, i) => {
          return <line key={`maj-${i}`} x1={(i + 1) * majorSegmentWidth} y1={0} x2={(i + 1) * majorSegmentWidth} y2={height} stroke={borderColor} strokeWidth="2.2" />;
        })}
        <defs>
          <clipPath id="rect-clip-act"><rect x="0" y="0" width={width} height={height} rx="6" /></clipPath>
          <clipPath id="rect-clip-fad"><rect x="0" y="0" width={width} height={height} rx="6" /></clipPath>
        </defs>
      </g>
    </svg>
  );
};

const SvgExplodedCircle: React.FC<{ den: number; color: string; borderColor: string; size?: number; explodeAmount?: number }> = ({
  den, color, borderColor, size = 95, explodeAmount = 10
}) => {
  const center = size / 2;
  const radius = size / 2 - 10;
  const angleStep = (2 * Math.PI) / den;
  const slices = [];
  for (let i = 0; i < den; i++) {
    const startAngle = i * angleStep - Math.PI / 2;
    const endAngle = (i + 1) * angleStep - Math.PI / 2;
    const bisAngle = startAngle + angleStep / 2;
    const dx = Math.cos(bisAngle) * explodeAmount;
    const dy = Math.sin(bisAngle) * explodeAmount;
    const scX = center + dx;
    const scY = center + dy;
    const x1 = scX + radius * Math.cos(startAngle);
    const y1 = scY + radius * Math.sin(startAngle);
    const x2 = scX + radius * Math.cos(endAngle);
    const y2 = scY + radius * Math.sin(endAngle);
    const largeArcFlag = angleStep > Math.PI ? 1 : 0;
    slices.push(
      <path key={i} d={`M ${scX} ${scY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`} fill={color} stroke={borderColor} strokeWidth="1.8" strokeLinejoin="round" />
    );
  }
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible select-none">{slices}</svg>;
};

const SvgExplodedRectangle: React.FC<{ den: number; color: string; borderColor: string; width?: number; height?: number; gap?: number }> = ({
  den, color, borderColor, width = 180, height = 32, gap = 6
}) => {
  const segmentWidth = (width - (den - 1) * gap) / den;
  return (
    <svg width={width + 4} height={height + 4} viewBox={`0 0 ${width + 4} ${height + 4}`} className="overflow-visible select-none">
      <g transform="translate(2, 2)">
        {Array.from({ length: den }).map((_, i) => {
          return <rect key={i} x={i * (segmentWidth + gap)} y={0} width={segmentWidth} height={height} rx="4" fill={color} stroke={borderColor} strokeWidth="1.8" />;
        })}
      </g>
    </svg>
  );
};

export const FractionDivision: React.FC = () => {
  const [subMode, setSubMode] = useState<'fraction-by-whole' | 'whole-by-fraction'>('fraction-by-whole');
  const [shapeType, setShapeType] = useState<'circle' | 'rectangle'>('circle');

  // Sandbox states - fraction by whole
  const [numA, setNumA] = useState(2);
  const [denA, setDenA] = useState(3);
  const [wholeB, setWholeB] = useState(2);
  const [stepA, setStepA] = useState(1);

  // Sandbox states - whole by fraction
  const [wholeX, setWholeX] = useState(2);
  const [numY, setNumY] = useState(1);
  const [denY, setDenY] = useState(3);

  // Active sub-tab: 'sandbox' or 'quiz'
  const [activeTab, setActiveTab] = useState<'sandbox' | 'quiz'>('sandbox');

  // Quiz States
  const [quizType, setQuizType] = useState<'fraction-by-whole' | 'whole-by-fraction'>('fraction-by-whole');
  const [quizNumA, setQuizNumA] = useState(1);
  const [quizDenA, setQuizDenA] = useState(2);
  const [quizWhole, setQuizWhole] = useState(3);

  const [quizWholeX, setQuizWholeX] = useState(2);
  const [quizNumY, setQuizNumY] = useState(1);
  const [quizDenY, setQuizDenY] = useState(3);

  const [userNum, setUserNum] = useState<string>('');
  const [userDen, setUserDen] = useState<string>('');
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'incorrect' | 'idle'>('idle');

  const generateQuiz = () => {
    const isWholeDiv = Math.random() > 0.5;
    if (isWholeDiv) {
      setQuizType('fraction-by-whole');
      const questions = [
        { n: 1, d: 2, w: 2 },
        { n: 1, d: 3, w: 2 },
        { n: 2, d: 3, w: 2 },
        { n: 3, d: 4, w: 2 },
        { n: 1, d: 2, w: 3 },
        { n: 2, d: 3, w: 3 },
      ];
      const q = questions[Math.floor(Math.random() * questions.length)];
      setQuizNumA(q.n);
      setQuizDenA(q.d);
      setQuizWhole(q.w);
    } else {
      setQuizType('whole-by-fraction');
      const questions = [
        { w: 2, n: 1, d: 3 },
        { w: 2, n: 2, d: 3 },
        { w: 1, n: 1, d: 4 },
        { w: 3, n: 1, d: 2 },
        { w: 2, n: 1, d: 4 },
        { w: 3, n: 3, d: 4 },
      ];
      const q = questions[Math.floor(Math.random() * questions.length)];
      setQuizWholeX(q.w);
      setQuizNumY(q.n);
      setQuizDenY(q.d);
    }
    setUserNum('');
    setUserDen('');
    setQuizFeedback('idle');
  };

  React.useEffect(() => {
    generateQuiz();
  }, []);

  const handleCheckAnswer = () => {
    const uN = parseInt(userNum);
    const uD = parseInt(userDen);
    if (isNaN(uN)) return;

    let correct = false;
    const userDenominator = isNaN(uD) ? 1 : uD;

    if (quizType === 'fraction-by-whole') {
      const correctNum = quizNumA;
      const correctDen = quizDenA * quizWhole;
      if (Math.abs((uN / userDenominator) - (correctNum / correctDen)) < 0.0001) {
        correct = true;
      }
    } else {
      const correctNum = quizWholeX * quizDenY;
      const correctDen = quizNumY;
      if (Math.abs((uN / userDenominator) - (correctNum / correctDen)) < 0.0001) {
        correct = true;
      }
    }

    if (correct) {
      setQuizFeedback('correct');
      setQuizScore(prev => prev + 10);
    } else {
      setQuizFeedback('incorrect');
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 bg-white/70 backdrop-blur-md rounded-[2rem] border border-white/80 shadow-xl flex flex-col gap-5 select-none relative">
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.03] pointer-events-none rounded-[2rem]" />

      {/* Header */}
      <div className="text-center relative z-10 border-b border-slate-250 pb-4 flex flex-col items-center">
        <h2 className="text-lg md:text-xl font-black text-slate-800 flex items-center justify-center gap-2">
          ➗ წილადების გაყოფის ვიზუალიზატორი
        </h2>
        <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mt-1">
          ნაბიჯ-ნაბიჯ დიაგრამები და მსჯელობა ქართული სასწავლო პროგრამით
        </p>

        {/* Mode tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 mt-3 shadow-inner">
          <button
            onClick={() => setActiveTab('sandbox')}
            className={`px-4.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'sandbox' ? 'bg-white text-slate-930 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🧩 შესწავლა (Sandbox)
          </button>
          <button
            onClick={() => {
              setActiveTab('quiz');
              generateQuiz();
            }}
            className={`px-4.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'quiz' ? 'bg-white text-slate-930 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🎯 გამოცდა (Challenge) {quizScore > 0 && <span className="text-amber-500 font-bold">★{quizScore}</span>}
          </button>
        </div>
      </div>

      {activeTab === 'sandbox' ? (
        <div className="flex flex-col gap-5 relative z-10">
          {/* Sub mode selector */}
          <div className="flex bg-orange-50/50 border border-orange-100 p-1 rounded-xl self-center shadow-3xs">
            <button
              onClick={() => setSubMode('fraction-by-whole')}
              className={`px-4 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                subMode === 'fraction-by-whole' ? 'bg-orange-500 text-white shadow-sm' : 'text-orange-900 hover:bg-orange-100/30'
              }`}
            >
              🍰 წილადის გაყოფა მთელზე
            </button>
            <button
              onClick={() => setSubMode('whole-by-fraction')}
              className={`px-4 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                subMode === 'whole-by-fraction' ? 'bg-orange-500 text-white shadow-sm' : 'text-orange-900 hover:bg-orange-100/30'
              }`}
            >
              📏 მთელის გაყოფა წილადზე
            </button>
          </div>

          {/* Controls Bar for shape type */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 border border-slate-200 p-3 rounded-xl shadow-3xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-650">ობიექტის ფორმა:</span>
              <div className="flex gap-1 bg-white p-0.5 rounded-lg border border-slate-200 shadow-inner">
                {shapesList.map((s) => (
                  <button
                    key={s.type}
                    onClick={() => setShapeType(s.type)}
                    className={`py-1 px-3 rounded-md text-xs font-black transition transform active:scale-95 cursor-pointer flex items-center gap-1 ${
                      shapeType === s.type ? 'bg-amber-500 text-white shadow-3xs' : 'text-slate-650 hover:bg-slate-50'
                    }`}
                  >
                    <span>{s.emoji}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-slate-400 font-extrabold uppercase">
              რეჟიმი: {subMode === 'fraction-by-whole' ? 'წილადი ÷ მთელი' : 'მთელი ÷ წილადი'}
            </div>
          </div>

          {subMode === 'fraction-by-whole' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Controller */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="bg-amber-50/40 border border-amber-200 p-4.5 rounded-xl flex flex-col gap-3 shadow-3xs">
                  <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider block">გასაყოფი წილადი</span>
                  
                  <div className="flex items-center justify-between text-xs font-black text-slate-650">
                    <span>მნიშვნელი (დაყოფა):</span>
                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border">
                      <button
                        onClick={() => {
                          if (denA > 2) {
                            setDenA(denA - 1);
                            setNumA(p => Math.min(p, denA - 1));
                          }
                        }}
                        className="w-5.5 h-5.5 hover:bg-slate-100 text-slate-800 rounded flex items-center justify-center cursor-pointer active:scale-90 font-black"
                      >-</button>
                      <span className="w-5 text-center font-mono font-black text-slate-800">{denA}</span>
                      <button
                        onClick={() => denA < 10 && setDenA(denA + 1)}
                        className="w-5.5 h-5.5 hover:bg-slate-100 text-slate-800 rounded flex items-center justify-center cursor-pointer active:scale-90 font-black"
                      >+</button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-black text-slate-650">
                    <span>მრიცხველი (აღება):</span>
                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border">
                      <button
                        onClick={() => setNumA(p => Math.max(1, p - 1))}
                        className="w-5.5 h-5.5 hover:bg-slate-100 text-slate-800 rounded flex items-center justify-center cursor-pointer active:scale-90 font-black"
                      >-</button>
                      <span className="w-5 text-center font-mono font-black text-slate-800">{numA}</span>
                      <button
                        onClick={() => setNumA(p => Math.min(denA, p + 1))}
                        className="w-5.5 h-5.5 hover:bg-slate-100 text-slate-800 rounded flex items-center justify-center cursor-pointer active:scale-90 font-black"
                      >+</button>
                    </div>
                  </div>
                </div>

                <div className="bg-sky-50/40 border border-sky-200 p-4.5 rounded-xl flex flex-col gap-3 shadow-3xs">
                  <span className="text-[11px] font-black text-sky-900 uppercase tracking-wider block">გამყოფი მთელი</span>
                  <div className="flex items-center justify-between text-xs font-black text-slate-650">
                    <span>მთელი (რიცხვი):</span>
                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border">
                      <button
                        onClick={() => setWholeB(p => Math.max(2, p - 1))}
                        className="w-5.5 h-5.5 hover:bg-sky-100 text-slate-800 rounded flex items-center justify-center cursor-pointer active:scale-90 font-black"
                      >-</button>
                      <span className="w-6 text-center font-mono font-black text-sky-600 text-sm">{wholeB}</span>
                      <button
                        onClick={() => setWholeB(p => Math.min(5, p + 1))}
                        className="w-5.5 h-5.5 hover:bg-sky-100 text-slate-800 rounded flex items-center justify-center cursor-pointer active:scale-90 font-black"
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Step interactive layout */}
              <div className="lg:col-span-8 flex flex-col gap-4 bg-white border border-slate-150 p-5 rounded-2xl shadow-sm">
                {/* Stepper controls */}
                <div className="flex items-center justify-center gap-2 mb-2 select-none">
                  {[1, 2, 3].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStepA(s)}
                      className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center cursor-pointer transition-all ${
                        stepA === s ? 'bg-amber-500 text-white shadow-3xs scale-110' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {/* Display Step detail */}
                {stepA === 1 && (
                  <div className="flex flex-col items-center gap-4 bg-slate-50/40 p-5 rounded-xl border border-slate-150 text-center">
                    <span className="text-[11px] font-black text-amber-600 uppercase">ნაბიჯი 1: გასაყოფი წილადის გამოსახვა</span>
                    <div className="py-2">
                      {shapeType === 'circle' ? (
                        <SvgCircleFraction num={numA} den={denA} color="#f59e0b" size={115} />
                      ) : (
                        <SvgRectangleFraction num={numA} den={denA} color="#f59e0b" width={240} height={36} />
                      )}
                    </div>
                    <div className="flex flex-col items-center bg-white px-3 py-1.5 rounded-lg border font-mono font-black text-xs text-slate-800">
                      <span>{numA}</span>
                      <span className="w-5 h-0.5 bg-slate-700 my-0.5" />
                      <span>{denA}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-600 max-w-md leading-relaxed">
                      🔍 ჯერ გამოვსახოთ გასაყოფი წილადი <span className="font-mono text-amber-600 font-black">{numA}/{denA}</span>. 
                      ამისათვის მთელი ობიექტი დავყოთ <span className="text-slate-800 font-black">{denA}</span> ტოლ ნაწილად და გავაფერადოთ <span className="text-slate-800 font-black">{numA}</span> ნაწილი.
                    </p>
                  </div>
                )}

                {stepA === 2 && (
                  <div className="flex flex-col items-center gap-4 bg-slate-50/40 p-5 rounded-xl border border-slate-150 text-center">
                    <span className="text-[11px] font-black text-sky-600 uppercase">ნაბიჯი 2: თითოეული ნაწილის {wholeB}-ად დაყოფა</span>
                    <div className="py-2">
                      {shapeType === 'circle' ? (
                        <SvgSubdividedCircleFraction num={numA} den={denA} sub={wholeB} color="#38bdf8" size={115} />
                      ) : (
                        <SvgSubdividedRectangleFraction num={numA} den={denA} sub={wholeB} color="#38bdf8" width={240} height={36} />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex flex-col items-center bg-white px-2 py-1 rounded border font-mono font-black text-[11px] text-slate-500">
                        <span>{numA}</span>
                        <span className="w-4 h-0.5 bg-slate-400 my-0.5" />
                        <span>{denA}</span>
                      </div>
                      <span className="text-xs font-black text-slate-400">➡️</span>
                      <div className="flex flex-col items-center bg-sky-50 px-2.5 py-1 rounded border border-sky-150 font-mono font-black text-[11px] text-sky-700">
                        <span>{numA * wholeB}</span>
                        <span className="w-4 h-0.5 bg-sky-350 my-0.5" />
                        <span>{denA * wholeB}</span>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-slate-600 max-w-md leading-relaxed">
                      ✂️ წილადის გაყოფა <span className="text-sky-600 font-black">{wholeB}</span>-ზე ნიშნავს, რომ თითოეული ნაწილი უნდა დავყოთ <span className="text-sky-600 font-black">{wholeB}</span> ტოლ ნაჭრად. 
                      ამით მთელ ობიექტში სულ მივიღებთ <span className="font-mono text-slate-800 font-black">{denA} × {wholeB} = {denA * wholeB}</span> ახალ მცირე ნაწილს. თითოეული ახალი ნაჭერი არის მთელის <span className="font-mono text-slate-800 font-black">1/{denA * wholeB}</span>.
                    </p>
                  </div>
                )}

                {stepA === 3 && (
                  <div className="flex flex-col items-center gap-4 bg-slate-50/40 p-5 rounded-xl border border-slate-150 text-center">
                    <span className="text-[11px] font-black text-indigo-600 uppercase">ნაბიჯი 3: საბოლოო შედეგის გამოყოფა</span>
                    <div className="py-2">
                      {shapeType === 'circle' ? (
                        <SvgDetailedCircleFraction den={denA} sub={wholeB} activeCount={numA} fadedCount={numA * wholeB - numA} activeColor="#6366f1" fadedColor="#c7d2fe" size={115} />
                      ) : (
                        <SvgDetailedRectangleFraction den={denA} sub={wholeB} activeCount={numA} fadedCount={numA * wholeB - numA} activeColor="#6366f1" fadedColor="#c7d2fe" width={240} height={36} />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono font-black text-xs text-slate-700">{numA}/{denA} ÷ {wholeB} =</span>
                      <div className="flex flex-col items-center bg-indigo-50 px-2.5 py-1 rounded border border-indigo-200 font-mono font-black text-[11px] text-indigo-700">
                        <span>{numA}</span>
                        <span className="w-4 h-0.5 bg-indigo-400 my-0.5" />
                        <span>{denA * wholeB}</span>
                      </div>
                    </div>
                    <div className="bg-indigo-50/30 border border-indigo-100 p-3 rounded-lg w-full max-w-md">
                      <span className="text-[10px] font-black text-indigo-950 uppercase block mb-1">📐 მსჯელობა და დასკვნა:</span>
                      <p className="text-xs font-bold text-slate-600 leading-relaxed">
                        რადგან გასაყოფი გაფერადებული ნაწილი სულ <span className="font-mono text-slate-800 font-black">{numA}</span> იყო, თითოეულის <span className="text-slate-800 font-black">{wholeB}</span>-ზე გაყოფით მივიღებთ ზუსტად <span className="text-indigo-600 font-black">{numA}</span> ცალ ახალ პატარა ნაწილს.
                        საბოლოო პასუხია: <span className="font-mono font-black text-indigo-600">{numA}/{denA * wholeB}</span>.
                      </p>
                    </div>
                  </div>
                )}

                {/* Back / Next buttons */}
                <div className="flex items-center justify-center gap-4 mt-1 select-none">
                  <button
                    disabled={stepA === 1}
                    onClick={() => setStepA(prev => Math.max(1, prev - 1))}
                    className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 disabled:opacity-40 rounded-lg text-xs font-black transition cursor-pointer active:scale-95 flex items-center gap-1 shadow-3xs"
                  >
                    ⬅️ წინა
                  </button>
                  <span className="text-[10px] font-black text-slate-400 uppercase">ნაბიჯი {stepA} / 3</span>
                  <button
                    disabled={stepA === 3}
                    onClick={() => setStepA(prev => Math.min(3, prev + 1))}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 rounded-lg text-xs font-black transition cursor-pointer active:scale-95 flex items-center gap-1 shadow-3xs"
                  >
                    შემდეგი ➡️
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Controllers for whole by fraction */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-3xs">
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-black text-slate-650 uppercase">გასაყოფი მთელი:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setWholeX(p => Math.max(1, p - 1))}
                      className="w-7 h-7 bg-white hover:bg-slate-100 border text-slate-800 rounded-lg flex items-center justify-center cursor-pointer font-black"
                    >-</button>
                    <span className="w-8 text-center font-mono font-black text-indigo-600 text-base">{wholeX}</span>
                    <button
                      onClick={() => setWholeX(p => Math.min(4, p + 1))}
                      className="w-7 h-7 bg-white hover:bg-slate-100 border text-slate-800 rounded-lg flex items-center justify-center cursor-pointer font-black"
                    >+</button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-black text-slate-650 uppercase">გამყოფი წილადი:</span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 font-bold mr-1">მნიშვნ.:</span>
                      <button
                        onClick={() => {
                          if (denY > 2) {
                            setDenY(denY - 1);
                            setNumY(p => Math.min(p, denY - 1));
                          }
                        }}
                        className="w-6 h-6 bg-white hover:bg-slate-100 border text-slate-800 rounded flex items-center justify-center cursor-pointer font-black"
                      >-</button>
                      <span className="w-5 text-center font-mono font-black text-slate-800">{denY}</span>
                      <button
                        onClick={() => denY < 10 && setDenY(denY + 1)}
                        className="w-6 h-6 bg-white hover:bg-slate-100 border text-slate-800 rounded flex items-center justify-center cursor-pointer font-black"
                      >+</button>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 font-bold mr-1">მრიცხვ.:</span>
                      <button
                        onClick={() => setNumY(p => Math.max(1, p - 1))}
                        className="w-6 h-6 bg-white hover:bg-slate-100 border text-slate-800 rounded flex items-center justify-center cursor-pointer font-black"
                      >-</button>
                      <span className="w-5 text-center font-mono font-black text-slate-800">{numY}</span>
                      <button
                        onClick={() => setNumY(p => Math.min(denY - 1, p + 1))}
                        className="w-6 h-6 bg-white hover:bg-slate-100 border text-slate-800 rounded flex items-center justify-center cursor-pointer font-black"
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exact reproduction of screenshot */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch w-full">
                {/* Left side: Exercises & diagrams */}
                <div className="flex flex-col gap-5 bg-white border border-slate-200 p-5 rounded-[1.8rem] shadow-3xs">
                  {/* Badge */}
                  <div className="self-start px-4 py-1.5 bg-[#b19ffb] text-white font-black text-xs rounded-lg shadow-3xs uppercase tracking-wider">
                    სავარჯიშო:
                  </div>

                  {/* Expression */}
                  <div className="text-xl font-black text-slate-800 font-mono flex items-center gap-1">
                    {wholeX} : <div className="inline-flex flex-col items-center text-sm leading-none"><span className="border-b-2 border-slate-700 px-1 font-black">{numY}</span><span className="font-black">{denY}</span></div>
                  </div>

                  {/* Wholes fully colored */}
                  <div className="flex flex-wrap items-center gap-4 justify-center py-2 bg-slate-50/20 rounded-xl border border-slate-100">
                    {Array.from({ length: wholeX }).map((_, i) => (
                      <div key={i} className="bg-white p-2 border border-slate-200/55 rounded-xl hover:scale-105 transition-all">
                        {shapeType === 'circle' ? (
                          <SvgCircleFraction num={denY} den={denY} color="#86efac" size={85} />
                        ) : (
                          <SvgRectangleFraction num={denY} den={denY} color="#86efac" width={180} height={28} />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Multiplication text */}
                  <div className="text-sm font-black text-slate-800 font-mono text-center bg-slate-50/50 py-2 px-3 rounded-lg border">
                    {wholeX} : <div className="inline-flex flex-col items-center text-xs leading-none mx-0.5 align-middle"><span className="border-b border-slate-800 leading-none pb-0.5">{numY}</span><span className="leading-none">{denY}</span></div> = {wholeX} · {denY} {numY > 1 ? `/ ${numY}` : ''} = {((wholeX * denY) / numY).toFixed(1).replace('.0', '')}
                  </div>

                  {/* Second step exploded */}
                  <div className="flex flex-col gap-4 py-3 border-t border-b border-slate-100 my-1">
                    {Array.from({ length: wholeX }).map((_, wIdx) => (
                      <div key={wIdx} className="flex items-center justify-center gap-3">
                        {/* Empty outline shape */}
                        <div className="shrink-0">
                          {shapeType === 'circle' ? (
                            <SvgCircleFraction num={0} den={denY} color="#ffffff" size={75} />
                          ) : (
                            <SvgRectangleFraction num={0} den={denY} color="#ffffff" width={140} height={24} />
                          )}
                        </div>

                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />

                        {/* Exploded Shape */}
                        <div className="shrink-0">
                          {shapeType === 'circle' ? (
                            <SvgExplodedCircle den={denY} color="#a7f3d0" borderColor="#15803d" size={75} explodeAmount={8} />
                          ) : (
                            <SvgExplodedRectangle den={denY} color="#a7f3d0" borderColor="#15803d" width={140} height={24} gap={5} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Banner */}
                  <div className="bg-[#a3e635]/15 border border-[#84cc16]/30 text-[#3f6212] p-3.5 rounded-xl text-xs font-black text-center leading-relaxed mt-auto">
                    მთელი გავყოთ წილადზე, ნიშნავს მთელი გავამრავლოთ შებრუნებულ წილადზე.
                  </div>
                </div>

                {/* Right side: Discussion */}
                <div className="flex flex-col gap-4 bg-slate-50/50 border border-slate-200 p-5 rounded-[1.8rem] shadow-3xs justify-between">
                  {/* Discussion 1 */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-xl flex flex-col gap-2.5 shadow-3xs">
                    <div className="flex items-center gap-1.5 text-sky-600">
                      <HelpCircle className="w-4.5 h-4.5" />
                      <h3 className="text-xs font-black uppercase tracking-wider">💡 მსჯელობა 1:</h3>
                    </div>
                    <div className="w-full h-0.5 bg-sky-200" />
                    
                    <p className="text-xs font-bold text-slate-700 leading-relaxed">
                      მთელი გავყოთ <span className="inline-flex flex-col items-center justify-center align-middle mx-1"><span className="border-b border-slate-700 leading-none">{numY}</span><span className="leading-none">{denY}</span></span>-ზე, ნიშნავს რამდენი <span className="inline-flex flex-col items-center justify-center align-middle mx-1"><span className="border-b border-slate-700 leading-none">{numY}</span><span className="leading-none">{denY}</span></span> შეიძლება მოთავსდეს {wholeX}-ში?
                    </p>
                    
                    <p className="text-xs font-bold text-slate-700 leading-relaxed mt-1">
                      {wholeX}-მთელში სულ მოთავსდება <span className="text-indigo-600 font-black">{((wholeX * denY) / numY).toFixed(1).replace('.0', '')}</span> ცალი <span className="text-emerald-700 font-extrabold">{getFractionNameGe(denY)}</span> (ან ჯგუფი).
                    </p>
                  </div>

                  <div className="text-center font-black text-indigo-600 text-xs uppercase tracking-widest my-1">
                    ან
                  </div>

                  {/* Discussion 2 */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-xl flex flex-col gap-2.5 shadow-3xs">
                    <div className="flex items-center gap-1.5 text-indigo-600">
                      <HelpCircle className="w-4.5 h-4.5" />
                      <h3 className="text-xs font-black uppercase tracking-wider">💡 მსჯელობა 2:</h3>
                    </div>
                    <div className="w-full h-0.5 bg-indigo-200" />
                    
                    <p className="text-xs font-bold text-slate-700 leading-relaxed">
                      მთელი გავყოთ <span className="inline-flex flex-col items-center justify-center align-middle mx-1"><span className="border-b border-slate-700 leading-none">{numY}</span><span className="leading-none">{denY}</span></span>-ზე, ნიშნავს, რა რიცხვის <span className="inline-flex flex-col items-center justify-center align-middle mx-1"><span className="border-b border-slate-700 leading-none">{numY}</span><span className="leading-none">{denY}</span></span> ნაწილი შეიძლება იყოს {wholeX}?
                    </p>
                    
                    <div className="text-xs font-black text-slate-800 font-mono text-center bg-indigo-50/50 py-1.5 rounded-lg border border-indigo-150 my-1">
                      {((wholeX * denY) / numY).toFixed(1).replace('.0', '')} · <span className="inline-flex flex-col items-center justify-center align-middle mx-1"><span className="border-b border-slate-800 leading-none">{numY}</span><span className="leading-none">{denY}</span></span> = {wholeX}
                    </div>

                    <p className="text-xs font-bold text-slate-700 leading-relaxed">
                      ანუ ვიპოვოთ რიცხვი, რომლის <span className="inline-flex flex-col items-center justify-center align-middle mx-1"><span className="border-b border-slate-700 leading-none">{numY}</span><span className="leading-none">{denY}</span></span> ნაწილია {wholeX}.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-5 relative z-10">
          <div className="bg-indigo-50/40 border border-indigo-200 p-5 rounded-[1.5rem] shadow-3xs flex flex-col items-center">
            <div className="flex items-center gap-1.5 bg-indigo-100 border border-indigo-200 text-indigo-950 font-black text-[10px] px-3.5 py-1 rounded-full mb-4">
              <span>🎯</span>
              <span>გამოიცანი სწორი პასუხი!</span>
            </div>

            {quizType === 'fraction-by-whole' ? (
              <div className="text-center flex flex-col items-center gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase">წილადის გაყოფა მთელ რიცხვზე:</span>
                <div className="flex items-center gap-3 text-xl font-black font-mono text-slate-800">
                  <div className="flex flex-col items-center">
                    <span className="border-b-2 border-slate-700 px-1.5">{quizNumA}</span>
                    <span>{quizDenA}</span>
                  </div>
                  <span>÷</span>
                  <span className="text-2xl text-indigo-650">{quizWhole}</span>
                  <span>=</span>
                  <span className="text-slate-400">?</span>
                </div>
              </div>
            ) : (
              <div className="text-center flex flex-col items-center gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase">მთელი რიცხვის გაყოფა წილადზე:</span>
                <div className="flex items-center gap-3 text-xl font-black font-mono text-slate-800">
                  <span className="text-2xl text-indigo-650">{quizWholeX}</span>
                  <span>÷</span>
                  <div className="flex flex-col items-center">
                    <span className="border-b-2 border-slate-700 px-1.5">{quizNumY}</span>
                    <span>{quizDenY}</span>
                  </div>
                  <span>=</span>
                  <span className="text-slate-400">?</span>
                </div>
              </div>
            )}

            {/* Answers input */}
            <div className="flex items-center gap-3.5 mt-6 bg-white border border-slate-200 p-4 rounded-xl shadow-md">
              <div className="flex flex-col items-center gap-0.5">
                <input
                  type="number"
                  placeholder="მრიცხ."
                  value={userNum}
                  onChange={(e) => setUserNum(e.target.value)}
                  className="w-14 p-1.5 text-center text-xs font-black border-2 border-slate-300 rounded focus:border-indigo-500 focus:outline-none font-mono"
                />
                <div className="w-12 h-0.5 bg-slate-500" />
                <input
                  type="number"
                  placeholder="მნიშვნ."
                  value={userDen}
                  onChange={(e) => setUserDen(e.target.value)}
                  className="w-14 p-1.5 text-center text-xs font-black border-2 border-slate-300 rounded focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <button
                onClick={handleCheckAnswer}
                className="py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 font-black text-white text-xs rounded-lg transition cursor-pointer active:scale-95 shadow-md border-0"
              >
                შემოწმება 🔎
              </button>
            </div>

            <p className="text-[10px] text-slate-400 font-bold mt-2 text-center">
              *თუ პასუხი მთელი რიცხვია, დაწერე მხოლოდ მრიცხველი (მნიშვნელი დატოვე ცარიელი ან დაწერე 1).
            </p>

            {quizFeedback !== 'idle' && (
              <div className="mt-4 animate-scaleUp">
                {quizFeedback === 'correct' ? (
                  <div className="bg-emerald-50 text-emerald-800 border-2 border-emerald-200 p-2.5 px-5 rounded-xl flex items-center gap-2 font-black text-xs shadow-3xs">
                    <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                    <span>სწორია! ყოჩაღ! (+10 ქულა) ✨</span>
                  </div>
                ) : (
                  <div className="bg-rose-50 text-rose-800 border-2 border-rose-200 p-2.5 px-5 rounded-xl flex items-center gap-2 font-black text-xs shadow-3xs">
                    <span>❌ არასწორია, სცადე თავიდან!</span>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={generateQuiz}
              className="mt-5 font-black text-slate-500 hover:text-slate-800 text-[10px] flex items-center gap-1.5 transition cursor-pointer uppercase tracking-wider"
            >
              <RefreshCw className="w-3.5 h-3.5" /> შემდეგი ამოცანა
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
