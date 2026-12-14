import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Minus, Info } from 'lucide-react';
import { simplifyFraction } from '../utils/mathUtils';

type SubdivShapeType = 'circle' | 'rectangle' | 'square' | 'segment' | 'ruler' | 'chocolate';

interface PartState {
  id: number;
  subLevel: number; // into how many pieces this main part is split (default 1)
  shaded: (boolean | string)[]; // size of subLevel: which slices are colored with color string or false
}

export const FractionSubdivision: React.FC = () => {
  // 1. Shapes states
  const [shape, setShape] = useState<SubdivShapeType>('circle');
  const [color, setColor] = useState<string>('#60A5FA'); // Default soft blue
  
  // 2. Underlying partition logical state
  const [mainPartsCount, setMainPartsCount] = useState<number>(3);
  const [parts, setParts] = useState<PartState[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<number>(0);
  const [arrowTickIdx, setArrowTickIdx] = useState<number>(1);

  // 3. Sync parts list when mainPartsCount changes
  useEffect(() => {
    setParts((prev) => {
      const next: PartState[] = [];
      for (let i = 0; i < mainPartsCount; i++) {
        const existing = prev.find((p) => p.id === i);
        if (existing) {
          next.push(existing);
        } else {
          next.push({
            id: i,
            subLevel: 1,
            shaded: [false],
          });
        }
      }
      return next;
    });
    // Safely clamp selected part
    setSelectedPartId((prev) => Math.min(prev, mainPartsCount - 1));
  }, [mainPartsCount]);

  // 4. Safely clamp arrow tick index when parts structure changes
  useEffect(() => {
    const totalTicks = parts.reduce((acc, p) => acc + p.subLevel, 0);
    setArrowTickIdx((prev) => Math.min(prev, totalTicks));
  }, [parts]);

  // Color options
  const colors = [
    { hex: '#60A5FA', label: 'ცისფერი' },
    { hex: '#F87171', label: 'წითელი' },
    { hex: '#34D399', label: 'მწვანე' },
    { hex: '#FBBF24', label: 'ყვითელი' },
    { hex: '#C084FC', label: 'იასამნისფერი' },
    { hex: '#FB923C', label: 'ნარინჯისფერი' },
  ];

  // Helper: Click toggles a specific sub-slice state (supports multi-coloring)
  const toggleSubSlice = (partIndex: number, sliceIndex: number) => {
    setParts((prev) =>
      prev.map((p) => {
        if (p.id === partIndex) {
          const arr = [...p.shaded];
          const currentVal = arr[sliceIndex];
          if (currentVal && typeof currentVal === 'string') {
            if (currentVal === color) {
              arr[sliceIndex] = false;
            } else {
              arr[sliceIndex] = color;
            }
          } else {
            arr[sliceIndex] = color;
          }
          return { ...p, shaded: arr };
        }
        return p;
      })
    );
  };

  // Helper: check if a part is completely shaded
  const getPartShadedCount = (p: PartState) => {
    return p.shaded.filter(Boolean).length;
  };

  // Panel 1: Main shaded parts numerator controls
  const mainDenominator = mainPartsCount;
  // Let's count how many WHOLE main parts are selected (fully colored) or sum them
  const getMainShadedNumerator = () => {
    let sum = 0;
    parts.forEach((p) => {
      const count = getPartShadedCount(p);
      sum += count / p.subLevel;
    });
    return Math.round(sum * 10) / 10;
  };

  const handleMainNumChange = (dir: 'up' | 'down') => {
    setParts((prev) => {
      const currentFullyShadedSum = prev.reduce((acc, p) => acc + (p.shaded.every(Boolean) ? 1 : 0), 0);
      let target = dir === 'up' ? currentFullyShadedSum + 1 : currentFullyShadedSum - 1;
      target = Math.max(0, Math.min(mainPartsCount, target));

      return prev.map((p, idx) => {
        const shouldBeShaded = idx < target;
        return {
          ...p,
          shaded: new Array(p.subLevel).fill(shouldBeShaded ? color : false),
        };
      });
    });
  };

  // Panel 2: controls for subdivided part
  const activePart = parts.find((p) => p.id === selectedPartId) || { id: 0, subLevel: 1, shaded: [false] };
  const subDenominator = activePart.subLevel;
  const subNumerator = getPartShadedCount(activePart);
  
  const handleSubNumChange = (newNum: number) => {
    setParts((prev) =>
      prev.map((p) => {
        if (p.id === selectedPartId) {
          const arr = new Array(p.subLevel).fill(false).map((_, i) => i < newNum ? color : false);
          return { ...p, shaded: arr };
        }
        return p;
      })
    );
  };

  const handleSubDenChange = (newDen: number) => {
    setParts((prev) =>
      prev.map((p) => {
        if (p.id === selectedPartId) {
          const currentShadedCount = getPartShadedCount(p);
          // Distribute shading proportionally
          let nextShadedCount = Math.min(newDen, currentShadedCount);
          if (currentShadedCount > 0 && nextShadedCount === 0) {
            nextShadedCount = 1;
          }
          const arr = new Array(newDen).fill(false).map((_, i) => i < nextShadedCount ? (p.shaded[i] || color) : false);
          return { ...p, subLevel: newDen, shaded: arr };
        }
        return p;
      })
    );
  };

  // Math calculation of total fraction sum
  const calculateTotalFraction = () => {
    // We compute: Sum( shaded_slices / (M * subLevel) )
    // Let's find common denominator of all parts counts
    // For simplicity, let's just use LCD or evaluate numerical decimal
    let numDecimal = 0;
    parts.forEach((p) => {
      const coloredCount = getPartShadedCount(p);
      numDecimal += coloredCount / (mainPartsCount * p.subLevel);
    });

    // Approximate to rational fraction
    // Since denominators are small (1 to 100), we can loop to find a nice matched denominator
    let bestNum = 0;
    let bestDen = 1;
    let minErr = 999;
    for (let d = 1; d <= 120; d++) {
      const n = Math.round(numDecimal * d);
      const err = Math.abs(n / d - numDecimal);
      if (err < minErr) {
        minErr = err;
        bestNum = n;
        bestDen = d;
      }
      if (err < 1e-7) break;
    }

    const { numerator: simplifiedNum, denominator: simplifiedDen } = simplifyFraction(bestNum, bestDen);
    return {
      decimal: numDecimal,
      num: simplifiedNum,
      den: simplifiedDen,
    };
  };

  const fractionResult = calculateTotalFraction();

  // Clear workspace
  const handleClear = () => {
    setParts((prev) =>
      prev.map((p) => ({
        ...p,
        subLevel: 1,
        shaded: [false],
      }))
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
      {/* Top Controls & Presets Header */}
      <div className="glass-panel-heavy p-6 rounded-[2.5rem] bg-white/75 shadow-lg border border-white/90 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/5 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎨</span>
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider select-none">
              შეცვალე ფერი:
            </span>
            <div className="flex items-center gap-1.5 ml-2 bg-white/60 p-1 border border-slate-200/80 rounded-xl shadow-inner">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => setColor(c.hex)}
                  className={`w-5.5 h-5.5 rounded-lg border-2 transition transform active:scale-90 ${
                    color === c.hex ? 'border-slate-850 scale-110 shadow-sm' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          <button
            onClick={handleClear}
            className="py-1.5 px-3.5 bg-red-50 hover:bg-red-500 hover:text-white text-red-650 transition duration-200 border border-red-200/80 rounded-xl text-[10px] font-black flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 select-none"
          >
            🗑️ დასუფთავება
          </button>
        </div>

        {/* Shape Types Row */}
        <div className="flex flex-col gap-2.5">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none select-none">
            აირჩიე თვალსაჩინოების ფორმა:
          </span>

          <div className="flex flex-wrap gap-2.5">
            {[
              { id: 'circle', label: 'წრე', emoji: '🔵' },
              { id: 'rectangle', label: 'მართკუთხედი', emoji: '🟩' },
              { id: 'square', label: 'კვადრატი', emoji: '⬜' },
              { id: 'segment', label: 'მონაკვეთი', emoji: '📏' },
              { id: 'ruler', label: 'სახაზავი', emoji: '📐' },
              { id: 'chocolate', label: 'შოკოლადი', emoji: '🍫' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setShape(item.id as SubdivShapeType);
                }}
                className={`group py-2 px-4 border rounded-xl transition duration-200 flex items-center gap-2 transform active:scale-95 cursor-pointer shadow-xs select-none ${
                  shape === item.id
                    ? 'bg-orange-50 border-orange-300 text-orange-950 font-black'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <span className="text-lg group-hover:scale-110 transition">{item.emoji}</span>
                <span className="text-xs">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main interactive visualization container */}
      <div className="w-full min-h-[500px] bg-white/45 backdrop-blur-md rounded-[2.5rem] border border-white/60 shadow-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        
        {/* Decorative Grid overlays */}
        <div className="absolute inset-0 bg-canvas-grid opacity-10 pointer-events-none" />

        {/* Left pane: The custom interactive visualizer */}
        <div className="flex-1 w-full flex flex-col items-center justify-center min-h-[300px] relative z-10 select-none">
          <h2 className="text-base font-black text-slate-800 mb-6 flex items-center gap-2">
            <span>{shape === 'circle' ? 'წრე ⭕' : shape === 'rectangle' ? 'მართკუთხედი 🟩' : shape === 'square' ? 'კვადრატი ⬜' : shape === 'segment' ? 'მონაკვეთი 📏' : shape === 'ruler' ? 'სახაზავი 📐' : 'შოკოლადი 🍫'}</span>
            <span className="text-xs px-2.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-500 rounded-full font-mono">
              დაყოფილია {mainPartsCount} ნაწილად
            </span>
          </h2>

          <div className="relative w-full max-w-[340px] aspect-square flex items-center justify-center p-4 bg-white/65 border border-white/95 rounded-[2rem] shadow-inner mb-6">
            <SvgShapeRenderer
              shape={shape}
              color={color}
              parts={parts}
              selectedPartId={selectedPartId}
              onPartSelect={setSelectedPartId}
              onSubSliceClick={toggleSubSlice}
              arrowTickIdx={arrowTickIdx}
              onArrowTickChange={setArrowTickIdx}
            />
          </div>

          {/* Quick interactive note */}
          <p className="text-[10px] text-slate-400 font-extrabold uppercase mt-2 text-center select-none flex items-center gap-1 justify-center">
            <Info className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            <span>დააწკაპუნე ნაწილებს გასაფერადებლად. ჩარჩოთი მონიშნულია აქტიური ნაწილი: #{selectedPartId + 1}</span>
          </p>


        </div>

        {/* Right pane: Beautiful Dual Fraction Panels exactly matching requested specification */}
        <div className="w-full md:w-[260px] shrink-0 flex flex-col items-center gap-6 relative z-10 select-none">
          
          {/* PANEL 1: წილადი - ნაწილების ჩაწერა (მთავარი დაყოფა) */}
          <div className="w-full bg-slate-50/70 p-4 border border-slate-200/50 rounded-[2rem] shadow-xs flex flex-col items-center justify-start text-center">
            <h3 className="text-[11px] font-black text-slate-505 mb-3 select-none tracking-widest uppercase flex items-center gap-1.5">
              <span>🔵 წილადი</span>
              <span>•</span>
              <span className="text-slate-500">ნაწილების ჩაწერა</span>
            </h3>

            {/* Main fraction controller mimic card */}
            <div className="flex flex-col items-center justify-center p-4 bg-white/95 border border-slate-200/80 rounded-[1.75rem] shadow-md w-full max-w-[200px] select-none">
              
              {/* Numerator Box Row: Colored whole parts */}
              <div className="flex items-center justify-between w-full gap-1.5">
                <button
                  onClick={() => handleMainNumChange('down')}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 transition active:scale-95"
                >
                  -
                </button>

                <div className="flex-1 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-lg font-black font-mono text-slate-805 shadow-inner">
                  {getMainShadedNumerator()}
                </div>

                <button
                  onClick={() => handleMainNumChange('up')}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 transition active:scale-95"
                >
                  +
                </button>
              </div>

              {/* Fraction Separator Line */}
              <div className="w-[85%] h-0.5 bg-slate-750 rounded-full my-3" />

              {/* Denominator Box Row: Main Parts */}
              <div className="flex items-center justify-between w-full gap-1.5">
                <button
                  onClick={() => setMainPartsCount((prev) => Math.max(1, prev - 1))}
                  disabled={mainPartsCount <= 1}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 disabled:opacity-40 transition active:scale-95"
                >
                  -
                </button>

                <div className="flex-1 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-lg font-black font-mono text-slate-805 shadow-inner">
                  {mainPartsCount}
                </div>

                <button
                  onClick={() => setMainPartsCount((prev) => Math.min(10, prev + 1))}
                  disabled={mainPartsCount >= 10}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 disabled:opacity-40 transition active:scale-95"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* PANEL 2: წილადი - სხვადასხვა ნაწილებად დაყოფა (active selected part sub-division) */}
          <div className="w-full bg-orange-50/50 p-4 border border-orange-200/40 rounded-[2rem] shadow-xs flex flex-col items-center justify-start text-center">
            
            <h3 className="text-[10px] font-black text-orange-650 mb-3 select-none tracking-tight uppercase flex flex-col gap-0.5">
              <span>🧮 წილადი</span>
              <span className="text-[11px] text-orange-800 font-black">სხვადასხვა ნაწილებად დაყოფა</span>
            </h3>

            {/* active segment selector controller */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200/70 p-1.5 rounded-2xl w-full mb-4 justify-between shadow-xs">
              <button
                onClick={() => setSelectedPartId((prev) => (prev > 0 ? prev - 1 : mainPartsCount - 1))}
                className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 flex items-center justify-center transition active:scale-90"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex-1 text-center">
                <span className="text-[9.5px] font-black text-slate-400 block uppercase leading-none mb-1">აქტიური</span>
                <span className="text-xs font-black text-slate-800">ნაწილი {selectedPartId + 1} / {mainPartsCount}</span>
              </div>

              <button
                onClick={() => setSelectedPartId((prev) => (prev < mainPartsCount - 1 ? prev + 1 : 0))}
                className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 flex items-center justify-center transition active:scale-90"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-division controller block */}
            <div className="flex flex-col items-center justify-center p-4 bg-white/95 border border-orange-200/80 rounded-[1.75rem] shadow-md w-full max-w-[200px] select-none">
              
              {/* Numerator Box Row: Colored slices inside this part */}
              <div className="flex items-center justify-between w-full gap-1.5">
                <button
                  onClick={() => handleSubNumChange(Math.max(0, subNumerator - 1))}
                  disabled={subNumerator <= 0}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-250 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 disabled:opacity-30 transition active:scale-95"
                >
                  -
                </button>

                <div className="flex-1 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-lg font-black font-mono text-orange-650 shadow-inner">
                  {subNumerator}
                </div>

                <button
                  onClick={() => handleSubNumChange(Math.min(subDenominator, subNumerator + 1))}
                  disabled={subNumerator >= subDenominator}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-250 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 disabled:opacity-30 transition active:scale-95"
                >
                  +
                </button>
              </div>

              {/* Fraction Separator Line */}
              <div className="w-[85%] h-0.5 bg-orange-600 rounded-full my-3" />

              {/* Denominator Box Row: Sub-division level count */}
              <div className="flex items-center justify-between w-full gap-1.5">
                <button
                  onClick={() => handleSubDenChange(Math.max(1, subDenominator - 1))}
                  disabled={subDenominator <= 1}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-250 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 disabled:opacity-30 transition active:scale-95"
                >
                  -
                </button>

                <div className="flex-1 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-lg font-black font-mono text-slate-805 shadow-inner">
                  {subDenominator}
                </div>

                <button
                  onClick={() => handleSubDenChange(Math.min(10, subDenominator + 1))}
                  disabled={subDenominator >= 10}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-250 shadow-xs text-xl font-bold bg-white hover:bg-slate-50 text-slate-800 disabled:opacity-30 transition active:scale-95"
                >
                  +
                </button>
              </div>
            </div>

            {/* Micro descriptor text below */}
            <div className="mt-2 text-[9px] text-slate-400 font-extrabold uppercase">
              ამ ნაწილის 1 ნაჭერი = 1 / {mainPartsCount * subDenominator}
            </div>

          </div>

        </div>
      </div>

      {/* Visual mathematical sum & equation panel */}
      <div className="glass-panel-heavy p-6 md:p-8 rounded-[2.5rem] bg-white/80 shadow-xl border border-white/80 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden select-none animate-scaleUp">
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-orange-400 via-amber-400 to-emerald-400" />
        
        <div className="text-center md:text-left">
          <h4 className="text-xs font-black text-orange-600/80 uppercase tracking-widest mb-1.5">📐 სავარჯიშო მათემატიკური ანალიზი</h4>
          <h3 className="text-lg font-black text-slate-850 tracking-tight leading-tight">
            სხვადასხვანაირად დაყოფილი ნაწილების ჯამური ნაწილი:
          </h3>
          <p className="text-xs text-slate-550 mt-1.5 font-bold leading-relaxed max-w-xl">
            თითოეული ნაწილის გაფერადებით იცვლება მთლიანი სისტემის შეფასება, სადაც სხვადასხვა ზომის წილადები ერთიანდება და მცირდება უმარტივეს ეკვივალენტამდე.
          </p>
        </div>

        {/* Display of the total Equation in stylized box */}
        <div className="bg-white/95 px-6 py-4 rounded-3xl border border-slate-205 flex items-center gap-4.5 shadow-lg select-none hover:scale-102 transition duration-200">
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2">ათწილადი</span>
            <span className="text-lg font-black font-mono text-slate-805 leading-none">
              {fractionResult.decimal.toFixed(3)}
            </span>
          </div>

          <div className="w-px h-10 bg-slate-200" />

          {/* Fully styled display fraction */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-slate-100 rounded-2xl">
            <div className="flex flex-col items-center text-center">
              <span className="text-[9px] font-black text-orange-600 uppercase tracking-wider mb-1">ჯამური წილადი</span>
              
              <div className="flex items-center gap-1">
                {fractionResult.num === 0 ? (
                  <span className="text-2xl font-mono font-black text-slate-800">0</span>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-black font-mono text-slate-850 leading-none">
                      {fractionResult.num}
                    </span>
                    <div className="w-6 h-0.5 bg-slate-700 my-0.5 rounded-full" />
                    <span className="text-lg font-black font-mono text-slate-850 leading-none">
                      {fractionResult.den}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


// Inner rendering component of the various visual partitions
interface SvgShapeProps {
  shape: SubdivShapeType;
  color: string;
  parts: PartState[];
  selectedPartId: number;
  onPartSelect: (id: number) => void;
  onSubSliceClick: (partId: number, sliceId: number) => void;
  arrowTickIdx: number;
  onArrowTickChange: (idx: number) => void;
}

const SvgShapeRenderer: React.FC<SvgShapeProps> = ({
  shape,
  color,
  parts,
  selectedPartId,
  onPartSelect,
  onSubSliceClick,
  arrowTickIdx,
  onArrowTickChange,
}) => {
  const size = 280;
  const center = size / 2;
  const radius = size * 0.45;

  // React hooks must be at top level!
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  const getSliceColor = (p: PartState, s: number, fallbackColor: string): string => {
    const val = p.shaded[s];
    return (val && typeof val === 'string') ? val : fallbackColor;
  };

  // Render Circle Subdivided
  if (shape === 'circle') {
    const angleStep = (2 * Math.PI) / parts.length;
    const paths: React.ReactNode[] = [];

    parts.forEach((p, partIdx) => {
      const partStartAngle = partIdx * angleStep - Math.PI / 2;
      const subAngleStep = angleStep / p.subLevel;

      // Draw each sub-slice of this part
      for (let s = 0; s < p.subLevel; s++) {
        const sliceStart = partStartAngle + s * subAngleStep;
        const sliceEnd = partStartAngle + (s + 1) * subAngleStep;

        const x1 = center + radius * Math.cos(sliceStart);
        const y1 = center + radius * Math.sin(sliceStart);
        const x2 = center + radius * Math.cos(sliceEnd);
        const y2 = center + radius * Math.sin(sliceEnd);

        const isLargeArc = subAngleStep > Math.PI ? 1 : 0;
        const isShaded = !!p.shaded[s];
        const sliceColor = getSliceColor(p, s, color);

        const pathData = parts.length === 1 && p.subLevel === 1
          ? `M ${center} ${center} m -${radius}, 0 a ${radius},${radius} 0 1,0 ${radius * 2},0 a ${radius},${radius} 0 1,0 -${radius * 2},0`
          : `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${isLargeArc} 1 ${x2} ${y2} Z`;

        const isPartSelected = selectedPartId === partIdx;

        paths.push(
          <path
            key={`circle-${partIdx}-${s}`}
            d={pathData}
            fill={isShaded ? sliceColor : '#FFFFFF'}
            stroke={isPartSelected ? '#F97316' : '#475569'}
            strokeWidth={isPartSelected ? '3' : '1.5'}
            className="transition-all duration-200 cursor-pointer hover:opacity-90"
            onClick={(e) => {
              e.stopPropagation();
              onPartSelect(partIdx);
              onSubSliceClick(partIdx, s);
            }}
          />
        );
      }
    });

    // Outer separator lines for the Main parts to make the unequal division extremely readable
    const boundaryLines: React.ReactNode[] = [];
    if (parts.length > 1) {
      parts.forEach((_, idx) => {
        const boundaryAngle = idx * angleStep - Math.PI / 2;
        const bx = center + radius * Math.cos(boundaryAngle);
        const by = center + radius * Math.sin(boundaryAngle);
        boundaryLines.push(
          <line
            key={`boundary-${idx}`}
            x1={center}
            y1={center}
            x2={bx}
            y2={by}
            stroke="#1E293B"
            strokeWidth="3.5"
            className="pointer-events-none"
          />
        );
      });
    }

    // Selected Part golden perimeter outline for crisp UI highlight
    const selectHighlights: React.ReactNode[] = [];
    if (selectedPartId < parts.length && parts.length > 1) {
      const startA = selectedPartId * angleStep - Math.PI / 2;
      const endA = (selectedPartId + 1) * angleStep - Math.PI / 2;
      const x1 = center + radius * Math.cos(startA);
      const y1 = center + radius * Math.sin(startA);
      const x2 = center + radius * Math.cos(endA);
      const y2 = center + radius * Math.sin(endA);
      const isLargeArc = angleStep > Math.PI ? 1 : 0;
      
      const perimeterPath = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${isLargeArc} 1 ${x2} ${y2} Z`;
      selectHighlights.push(
        <path
          key="selection-highlight"
          d={perimeterPath}
          fill="none"
          stroke="#EF560C"
          strokeWidth="3.5"
          className="pointer-events-none animate-pulse"
        />
      );
    }

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* Outer perfect circle background */}
        <circle cx={center} cy={center} r={radius} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        
        {/* Shaded slices */}
        {paths}

        {/* Thick Main divider slices */}
        {boundaryLines}

        {/* Outer perfect circle circumference - rendered on top of slices to be beautifully outlined */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#334155" strokeWidth="3.5" className="pointer-events-none" />

        {/* Active Golden Highlight overlay */}
        {selectHighlights}

        {/* Inner center pin decoration */}
        <circle cx={center} cy={center} r="5" fill="#1E293B" />
      </svg>
    );
  }

  // Render Horizontal Segment Line Subdivided
  if (shape === 'segment' || shape === 'ruler') {
    const margin = 20;
    const len = size - margin * 2;
    const lineY = center;
    const partWidth = len / parts.length;

    const ticks: React.ReactNode[] = [];
    const selectionFrame: React.ReactNode[] = [];
    const fillSegments: React.ReactNode[] = [];

    const getTickPoints = () => {
      const pts: { x: number; fractionLabel: string }[] = [];
      pts.push({ x: margin, fractionLabel: '0' });

      let currentX = margin;
      parts.forEach((p, partIdx) => {
        const subWidth = partWidth / p.subLevel;
        for (let s = 1; s <= p.subLevel; s++) {
          const x = currentX + s * subWidth;

          let subSum = 0;
          for (let i = 0; i < parts.length; i++) {
            const partP = parts[i];
            const partW = 1 / parts.length;
            if (i < partIdx) {
              subSum += partW;
            } else if (i === partIdx) {
              subSum += (s / partP.subLevel) * partW;
            }
          }
          
          let bestNum = 0;
          let bestDen = 1;
          let minErr = 999;
          for (let d = 1; d <= 120; d++) {
            const n = Math.round(subSum * d);
            const err = Math.abs(n / d - subSum);
            if (err < minErr) {
              minErr = err;
              bestNum = n;
              bestDen = d;
            }
            if (err < 1e-7) break;
          }
          const { numerator: simplifiedNum, denominator: simplifiedDen } = simplifyFraction(bestNum, bestDen);
          const label = simplifiedNum === 0 ? '0' : (simplifiedNum === simplifiedDen ? '1' : `${simplifiedNum}/${simplifiedDen}`);

          pts.push({ x, fractionLabel: label });
        }
        currentX += partWidth;
      });
      return pts;
    };

    const points = getTickPoints();
    const activeArrowIdx = Math.min(arrowTickIdx, points.length - 1);
    const arrowX = points[activeArrowIdx]?.x ?? margin;

    const updateArrowFromClientX = (clientX: number) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const relativeX = clientX - rect.left;
      const viewBoxWidth = size;
      const actualWidth = rect.width;
      const scaleFactor = viewBoxWidth / actualWidth;
      const svgX = relativeX * scaleFactor;

      let closestIdx = 0;
      let minDistance = Infinity;
      points.forEach((pt, idx) => {
        const dist = Math.abs(pt.x - svgX);
        if (dist < minDistance) {
          minDistance = dist;
          closestIdx = idx;
        }
      });
      onArrowTickChange(closestIdx);
    };

    const handlePointerDown = (e: React.PointerEvent) => {
      e.preventDefault();
      const targetElement = e.target as Element;
      targetElement.setPointerCapture(e.pointerId);
      setIsDragging(true);
      updateArrowFromClientX(e.clientX);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
      if (!isDragging) return;
      updateArrowFromClientX(e.clientX);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
      if (isDragging) {
        const targetElement = e.target as Element;
        targetElement.releasePointerCapture(e.pointerId);
        setIsDragging(false);
      }
    };

    parts.forEach((p, partIdx) => {
      const partStartX = margin + partIdx * partWidth;
      const subWidth = partWidth / p.subLevel;

      // Draw sub-slices colors along line segment
      for (let s = 0; s < p.subLevel; s++) {
        const xStart = partStartX + s * subWidth;
        const isShaded = !!p.shaded[s];
        const sliceColor = getSliceColor(p, s, color);

        fillSegments.push(
          <g key={`seg-part-${partIdx}-${s}`} onClick={() => {
            onPartSelect(partIdx);
            onSubSliceClick(partIdx, s);
          }} className="cursor-pointer">
            {/* If ruler, draw beautiful soft background highlight inside the ruler for selected pieces */}
            {shape === 'ruler' && isShaded && (
              <rect
                x={xStart}
                y={lineY - 23}
                width={subWidth}
                height={46}
                fill={sliceColor}
                fillOpacity={0.25}
                className="pointer-events-none transition-all duration-300"
              />
            )}
            {/* The main colored line track representing each subdivision - solid and elegantly filled or backed */}
            <line
              x1={xStart}
              y1={lineY}
              x2={xStart + subWidth}
              y2={lineY}
              stroke={isShaded ? sliceColor : (shape === 'ruler' ? '#E2E8F0' : '#E2E8F0')}
              strokeWidth={isShaded ? (shape === 'ruler' ? '8' : '12') : (shape === 'ruler' ? '2.5' : '6')}
              strokeLinecap="square"
            />
            {/* Invisible clickable layer that is very roomy and user-friendly */}
            <rect
              x={xStart}
              y={lineY - 20}
              width={subWidth}
              height="40"
              fill="transparent"
            />
          </g>
        );

        // Subpart tick marks crossing the line
        if (s > 0) {
          ticks.push(
            <line
              key={`sub-tick-${partIdx}-${s}`}
              x1={xStart}
              y1={shape === 'ruler' ? lineY - 23 : lineY - 8}
              x2={xStart}
              y2={shape === 'ruler' ? lineY + 23 : lineY + 8}
              stroke={shape === 'ruler' ? '#94A3B8' : '#475569'}
              strokeWidth={shape === 'ruler' ? '1' : '2'}
              strokeDasharray={shape === 'ruler' ? "2,2" : "2,2"}
              className="pointer-events-none"
            />
          );
        }
      }

      // Highlight selected partition box/segment
      if (selectedPartId === partIdx) {
        selectionFrame.push(
          <rect
            key="selected-segment"
            x={partStartX}
            y={shape === 'ruler' ? lineY - 25 : lineY - 10}
            width={partWidth}
            height={shape === 'ruler' ? 50 : 20}
            fill="none"
            stroke="#EA580C"
            strokeWidth="2.5"
            rx="5"
            className="pointer-events-none animate-pulse"
          />
        );
      }
    });

    // Broad boundaries between main partitions
    const partitionBoundaries: React.ReactNode[] = [];
    for (let i = 0; i <= parts.length; i++) {
      const bx = margin + i * partWidth;
      partitionBoundaries.push(
        <g key={`main-tick-group-${i}`} className="pointer-events-none">
          <line
            x1={bx}
            y1={shape === 'ruler' ? lineY - 23 : lineY - 14}
            x2={bx}
            y2={shape === 'ruler' ? lineY + 23 : lineY + 14}
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          {/* Coordinate label 0, 1/M, 2/M..., 1 */}
          <text
            x={bx}
            y={lineY + 36}
            textAnchor="middle"
            className="font-mono text-[11px] font-black fill-slate-800"
          >
            {i === 0 ? '0' : i === parts.length ? '1' : `${i}/${parts.length}`}
          </text>
        </g>
      );
    }

    return (
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible select-none touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Ruler Wooden/Yellow background strip */}
        {shape === 'ruler' && (
          <rect
            x={margin}
            y={lineY - 23}
            width={size - margin * 2}
            height={46}
            rx={8}
            fill="#EDF1F8"
            stroke="#94A3B8"
            strokeWidth="2.2"
            className="pointer-events-none filter drop-shadow-xs"
          />
        )}

        {/* Underpinning straight dark-gray mathematical line segment axis */}
        <line
          x1={margin}
          y1={lineY}
          x2={size - margin}
          y2={lineY}
          stroke={shape === 'ruler' ? '#64748B' : '#334155'}
          strokeWidth={shape === 'ruler' ? '2.5' : '6'}
          className="pointer-events-none"
        />
        
        {/* Render filled intervals */}
        {fillSegments}

        {/* Render small subdivisions ticks */}
        {ticks}

        {/* Selected golden bracket block */}
        {selectionFrame}

        {/* Primary Main partition tick bars */}
        {partitionBoundaries}

        {/* Distinct solid mathematical end-point dots to represent [0,1] endpoints */}
        <circle cx={margin} cy={lineY} r="7.5" fill="#1E293B" className="pointer-events-none" />
        <circle cx={size - margin} cy={lineY} r="7.5" fill="#1E293B" className="pointer-events-none" />

        {/* Draggable Emerald Green Arrow Handle */}
        <g 
          className="cursor-grab active:cursor-grabbing group"
          onPointerDown={handlePointerDown}
        >
          {/* Arrow visual line */}
          <path
            d={`M ${arrowX} ${lineY - 34} L ${arrowX} ${lineY - 10} M ${arrowX - 5} ${lineY - 16} L ${arrowX} ${lineY - 10} L ${arrowX + 5} ${lineY - 16}`}
            stroke="#10B981"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="group-hover:stroke-emerald-500 transition-colors pointer-events-none"
          />
          {/* Top circular touch handle */}
          <circle
            cx={arrowX}
            cy={lineY - 34}
            r="8"
            fill="#10B981"
            stroke="#047857"
            strokeWidth="1.5"
            className="group-hover:fill-emerald-400 group-hover:scale-110 transition pointer-events-none shadow-sm"
          />
          {/* Numeric Label of Point over Arrow */}
          <g transform={`translate(${arrowX}, ${lineY - 50})`} className="pointer-events-none">
            <rect
              x="-18"
              y="-14"
              width="36"
              height="18"
              rx="5"
              fill="#10B981"
              stroke="#047857"
              strokeWidth="0.5"
            />
            <text
              x="0"
              y="11"
              textAnchor="middle"
              fill="#FFFFFF"
              className="font-mono text-[10px] font-black leading-none"
            >
              {points[activeArrowIdx]?.fractionLabel || '0'}
            </text>
          </g>
        </g>
      </svg>
    );
  }

  // Render Rectangle Subdivided (Cols as main partitions, subdivided into horizontal Rows)
  if (shape === 'rectangle' || shape === 'square') {
    const rectW = shape === 'square' ? size * 0.8 : size * 0.95;
    const rectH = shape === 'square' ? size * 0.8 : size * 0.6;
    const paddingX = (size - rectW) / 2;
    const paddingY = (size - rectH) / 2;

    const columnWidth = rectW / parts.length;
    const svgGrid: React.ReactNode[] = [];
    const outlines: React.ReactNode[] = [];

    parts.forEach((p, partIdx) => {
      const colStartX = paddingX + partIdx * columnWidth;
      const subRowHeight = rectH / p.subLevel;

      for (let s = 0; s < p.subLevel; s++) {
        const rowStartY = paddingY + s * subRowHeight;
        const isShaded = !!p.shaded[s];
        const sliceColor = getSliceColor(p, s, color);

        svgGrid.push(
          <rect
            key={`grid-${partIdx}-${s}`}
            x={colStartX}
            y={rowStartY}
            width={columnWidth}
            height={subRowHeight}
            fill={isShaded ? sliceColor : '#FFFFFF'}
            stroke="#475569"
            strokeWidth="1.5"
            className="cursor-pointer hover:opacity-90 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              onPartSelect(partIdx);
              onSubSliceClick(partIdx, s);
            }}
          />
        );
      }

      // Draw horizontal sub lines strictly within this column range
      if (p.subLevel > 1) {
        for (let s = 1; s < p.subLevel; s++) {
          const rowY = paddingY + s * subRowHeight;
          svgGrid.push(
            <line
              key={`sub-divider-${partIdx}-${s}`}
              x1={colStartX}
              y1={rowY}
              x2={colStartX + columnWidth}
              y2={rowY}
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="3,3"
              className="pointer-events-none"
            />
          );
        }
      }

      // Selection overlay pulsing frame around column
      if (selectedPartId === partIdx) {
        outlines.push(
          <rect
            key={`highlight-${partIdx}`}
            x={colStartX}
            y={paddingY}
            width={columnWidth}
            height={rectH}
            fill="none"
            stroke="#EA580C"
            strokeWidth="3.5"
            rx="6"
            className="pointer-events-none animate-pulse"
          />
        );
      }
    });

    // Thicker vertical boundary separators between Column partitions
    const mainDividers: React.ReactNode[] = [];
    if (parts.length > 1) {
      for (let i = 1; i < parts.length; i++) {
        const divX = paddingX + i * columnWidth;
        mainDividers.push(
          <line
            key={`main-div-${i}`}
            x1={divX}
            y1={paddingY}
            x2={divX}
            y2={paddingY + rectH}
            stroke="#1E293B"
            strokeWidth="3.5"
            className="pointer-events-none"
          />
        );
      }
    }

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {svgGrid}
        {mainDividers}
        {outlines}

        {/* Base card canvas wrapping shape - rendered at the end to overlap perfectly and prevent cutting */}
        <rect
          x={paddingX}
          y={paddingY}
          width={rectW}
          height={rectH}
          fill="none"
          stroke="#334155"
          strokeWidth="3.5"
          rx="8"
          className="pointer-events-none"
        />
      </svg>
    );
  }

  // Render Chocolate Bar Subdivided
  if (shape === 'chocolate') {
    const chW = size * 0.95;
    const chH = size * 0.65;
    const startX = (size - chW) / 2;
    const startY = (size - chH) / 2;

    const columnWidth = chW / parts.length;
    const chocolateBlocks: React.ReactNode[] = [];
    const highlights: React.ReactNode[] = [];

    parts.forEach((p, partIdx) => {
      const colStartX = startX + partIdx * columnWidth;
      const rowHeight = chH / p.subLevel;

      for (let s = 0; s < p.subLevel; s++) {
        const rowStartY = startY + s * rowHeight;
        const isEaten = !p.shaded[s]; // Let's makeshaded parts look like yummy brown chocolate and unshaded parts as golden foil!
        const sliceColor = getSliceColor(p, s, '#78350F');

        chocolateBlocks.push(
          <g key={`choc-block-${partIdx}-${s}`} onClick={() => {
            onPartSelect(partIdx);
            onSubSliceClick(partIdx, s);
          }} className="cursor-pointer">
            {/* outer block */}
            <rect
              x={colStartX + 2}
              y={rowStartY + 2}
              width={columnWidth - 4}
              height={rowHeight - 4}
              rx="6"
              fill={isEaten ? '#C4B5FD' : sliceColor} // Purple foil wrapper VS mouth-watering dark chocolate!
              stroke={isEaten ? '#818CF8' : '#451A03'}
              strokeWidth="1.5"
            />
            {/* 3D Inner bevel shine layer */}
            {!isEaten && (
              <rect
                x={colStartX + 5}
                y={rowStartY + 5}
                width={columnWidth - 10}
                height={rowHeight - 10}
                rx="4"
                fill="#92400E"
                stroke="#B45309"
                strokeWidth="1"
              />
            )}
            {/* Shiny glossy bubble dot */}
            {!isEaten && columnWidth > 20 && rowHeight > 20 && (
              <circle
                cx={colStartX + columnWidth * 0.3}
                cy={rowStartY + rowHeight * 0.3}
                r={Math.min(columnWidth, rowHeight) * 0.12}
                fill="#F59E0B"
                className="opacity-25"
              />
            )}
          </g>
        );
      }

      // Column Highlight selection contour
      if (selectedPartId === partIdx) {
        highlights.push(
          <rect
            key={`highlight-choc-${partIdx}`}
            x={colStartX}
            y={startY}
            width={columnWidth}
            height={chH}
            fill="none"
            stroke="#F97316"
            strokeWidth="3.5"
            rx="8"
            className="pointer-events-none animate-pulse"
          />
        );
      }
    });

    // Dark brown gaps for chocolate bars
    const grids: React.ReactNode[] = [];
    if (parts.length > 1) {
      for (let i = 1; i < parts.length; i++) {
        const colX = startX + i * columnWidth;
        grids.push(
          <line
            key={`choc-grid-col-${i}`}
            x1={colX}
            y1={startY}
            x2={colX}
            y2={startY + chH}
            stroke="#1E293B"
            strokeWidth="3"
            className="pointer-events-none"
          />
        );
      }
    }

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {chocolateBlocks}
        {grids}
        {highlights}

        {/* Outer cardboard carton wrapper around chocolate bar - rendered at the end to overlap perfectly */}
        <rect
          x={startX - 3}
          y={startY - 3}
          width={chW + 6}
          height={chH + 6}
          fill="none"
          stroke="#451A03"
          strokeWidth="4"
          rx="10"
          className="pointer-events-none"
        />
      </svg>
    );
  }

  return null;
};
