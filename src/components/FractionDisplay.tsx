import React from 'react';
import { motion } from 'motion/react';
import { simplifyFraction, toMixedFraction } from '../utils/mathUtils';
import { ShapeType } from '../types';
import { FractionShape } from './FractionShape';
import { downloadModelAsJpg } from '../utils/downloadUtils';

interface FractionDisplayProps {
  numerator: number;
  denominator: number;
  highlightColor?: string;
  type?: ShapeType;
  orientation?: 'horizontal' | 'vertical';
  gridDivision?: boolean;
  gridCols?: number;
  gridRows?: number;
  showNumbers?: boolean;
}

export const FractionDisplay: React.FC<FractionDisplayProps> = ({
  numerator,
  denominator,
  highlightColor = '#3B82F6',
  type = 'circle',
  orientation = 'vertical',
  gridDivision = false,
  gridCols = 3,
  gridRows = 2,
  showNumbers = true,
}) => {
  const { numerator: simpNum, denominator: simpDen, isSimplified } = simplifyFraction(numerator, denominator);
  const mixed = toMixedFraction(numerator, denominator);

  const isImproper = numerator > denominator;
  const isWhole = numerator === denominator && denominator > 0;
  const isEmpty = numerator === 0;

  const [dragKey, setDragKey] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Find equivalent fraction pair for visual demonstration
  const getEquivalentFraction = (num: number, den: number): { num: number; den: number } | null => {
    if (den <= 0 || num < 0) return null;
    
    // Greatest common divisor helper
    const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
    const divisor = gcd(num, den);
    
    if (divisor > 1) {
      // If it can be simplified, return the simplified version
      return { num: num / divisor, den: den / divisor };
    } else {
      // Already simplified, let's scale it up to double density
      if (den * 2 <= 12) {
        return { num: num * 2, den: den * 2 };
      } else if (den * 3 <= 12) {
        return { num: num * 3, den: den * 3 };
      }
    }
    return null;
  };

  const eqInfo = getEquivalentFraction(numerator, denominator);

  const handleResetPosition = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDragKey(prev => prev + 1);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full select-none">
      
      {/* 1. Equivalent Models Section (SHOWN AT THE TOP WHEN ACTIVE) */}
      {eqInfo && (
        <div className="w-full flex flex-col items-center gap-2 mb-4">
          
          {/* Side-by-side models container */}
          <div 
            id={`equivalent-models-container-${numerator}-${denominator}`}
            ref={containerRef}
            className="relative flex flex-row items-center justify-center gap-2 sm:gap-3.5 md:gap-4 w-full min-h-[140px] overflow-hidden bg-white p-2.5 rounded-2xl border border-slate-100"
          >
            {/* Left Model (original, draggable to place on the right) */}
            <div className="flex flex-col items-center">
              {showNumbers ? (
                <div className="flex flex-col items-center mb-2.5 select-none hover:scale-105 transition-transform">
                  <span className="text-base font-black font-sans leading-none" style={{ color: highlightColor }}>
                    {numerator}
                  </span>
                  <div className="w-4 h-[1.5px] bg-slate-700 rounded-xs my-0.5" />
                  <span className="text-base font-black font-sans leading-none text-slate-800">
                    {denominator}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center mb-2.5 select-none opacity-40">
                  <span className="text-base font-black font-sans leading-none text-slate-400">?</span>
                  <div className="w-4 h-[1.5px] bg-slate-300 rounded-xs my-0.5" />
                  <span className="text-base font-black font-sans leading-none text-slate-400">?</span>
                </div>
              )}
              
              <div className="relative w-20 h-20 flex items-center justify-center">
                {/* Visual shadow guide when dragged away */}
                <div className="absolute inset-0 bg-slate-200/40 rounded-xl border border-dashed border-slate-300 flex items-center justify-center pointer-events-none opacity-50 text-[9px] font-extrabold text-slate-400">
                  საწყისი
                </div>

                <motion.div
                  key={dragKey}
                  drag
                  dragConstraints={containerRef}
                  dragElastic={0.2}
                  whileDrag={{ scale: 1.12, zIndex: 40, opacity: 0.75 }}
                  className="absolute z-10 bg-white p-1 rounded-xl shadow-xs border border-slate-200 flex items-center justify-center cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow duration-200"
                >
                  <FractionShape
                    type={type}
                    partsCount={denominator}
                    selectedParts={new Array(denominator).fill(false).map((_, idx) => idx < numerator)}
                    color={highlightColor}
                    size={type === 'numberline' ? 140 : 66}
                    interactive={false}
                    spreadSelected={false}
                    orientation={orientation}
                    gridDivision={gridDivision}
                    gridCols={gridCols}
                    gridRows={gridRows}
                  />
                </motion.div>
              </div>
            </div>

            {/* Equals symbol in between */}
            <div className="flex flex-col items-center justify-center px-0.5 pointer-events-none self-end pb-8">
              <span className="text-xl font-black text-slate-400">＝</span>
            </div>

            {/* Right Model (equivalent, target landing pad) */}
            <div className="flex flex-col items-center">
              {showNumbers ? (
                <div className="flex flex-col items-center mb-2.5 select-none hover:scale-105 transition-transform">
                  <span className="text-base font-black font-sans leading-none text-emerald-600">
                    {eqInfo.num}
                  </span>
                  <div className="w-4 h-[1.5px] bg-slate-700 rounded-xs my-0.5" />
                  <span className="text-base font-black font-sans leading-none text-slate-800">
                    {eqInfo.den}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center mb-2.5 select-none opacity-40">
                  <span className="text-base font-black font-sans leading-none text-slate-400">?</span>
                  <div className="w-4 h-[1.5px] bg-slate-300 rounded-xs my-0.5" />
                  <span className="text-base font-black font-sans leading-none text-slate-400">?</span>
                </div>
              )}
              
              <div className="bg-white p-1 rounded-xl shadow-xs border border-slate-200 flex items-center justify-center w-20 h-20">
                <FractionShape
                  type={type}
                  partsCount={eqInfo.den}
                  selectedParts={new Array(eqInfo.den).fill(false).map((_, idx) => idx < eqInfo.num)}
                  color="#10B981" // distinct emerald color
                  size={type === 'numberline' ? 140 : 66}
                  interactive={false}
                  spreadSelected={false}
                  orientation={orientation}
                />
              </div>
            </div>
          </div>

          {/* Interactive tips and reset button */}
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2 px-1">
            <span className="text-[9px] font-black text-orange-600 animate-pulse text-center sm:text-left">
              👉 გადაათრიე პირველი მოდელი და დაადე მეორეს!
            </span>
            <div className="flex items-center gap-1.5 justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  downloadModelAsJpg(`equivalent-models-container-${numerator}-${denominator}`, `ეკვივალენტური_მოდელები_${numerator}_${denominator}.jpg`);
                }}
                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-600 hover:text-white text-[9.5px] font-black text-indigo-700 border border-indigo-150 rounded-xl transition duration-200 shadow-2xs hover:shadow-xs cursor-pointer flex items-center gap-1 active:scale-95"
              >
                📥 ჩამოტვირთვა (JPG)
              </button>
              <button
                onClick={handleResetPosition}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-[9.5px] font-black text-slate-600 transition duration-200 shadow-2xs hover:shadow-xs cursor-pointer active:scale-95"
              >
                🔄 საწყისი
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Dynamic Status / Badge & equations ONLY if showNumbers is enabled */}
      {showNumbers && (
        <div className="w-full flex flex-col items-center mt-2 border-t border-slate-100/30 pt-3">
          {/* Badge */}
          <div className="mb-2 flex flex-col items-center gap-2">
            {isWhole ? (
              <span className="px-3.5 py-1 text-[10px] font-black tracking-wider uppercase text-emerald-800 bg-emerald-50/80 rounded-full border border-emerald-200 animate-pulse">
                ✨ 1 მთელი (1 Whole)
              </span>
            ) : isImproper ? (
              <span className="px-3.5 py-1 text-[10px] font-black tracking-wider uppercase text-amber-800 bg-amber-50/80 rounded-full border border-amber-200">
                🥞 არაწესიერი წილადი (Improper)
              </span>
            ) : isEmpty ? (
              <span className="px-3.5 py-1 text-[10px] font-black tracking-wider uppercase text-slate-500 bg-white/80 rounded-full border border-slate-100">
                ცარიელი (Empty)
              </span>
            ) : (
              <span className="px-3.5 py-1 text-[10px] font-black tracking-wider uppercase text-blue-800 bg-blue-50/80 rounded-full border border-blue-200">
                🍕 წესიერი წილადი (Proper)
              </span>
            )}
          </div>

          <div className="w-full flex flex-col items-center">
            {/* 3. Equations / Math Fraction Numbers Section */}
            <div className="flex items-center gap-6 justify-center w-full">
              {/* Main Equation Portion */}
              <div className="flex items-center gap-2">
                {/* Main Fraction Block */}
                <div className="flex flex-col items-center">
                  {/* Numerator */}
                  <motion.div
                    key={`num-${numerator}`}
                    initial={{ scale: 0.8, y: -5, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    className="text-4xl md:text-5xl font-black font-sans text-center px-2"
                    style={{ color: highlightColor }}
                  >
                    {numerator}
                  </motion.div>
                  
                  {/* Division Line */}
                  <div className="w-12 h-1 bg-slate-800 rounded mx-1 my-1.5" />
                  
                  {/* Denominator */}
                  <motion.div
                    key={`den-${denominator}`}
                    initial={{ scale: 0.8, y: 5, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    className="text-4xl md:text-5xl font-black font-sans text-center text-slate-800 px-2"
                  >
                    {denominator}
                  </motion.div>
                </div>
              </div>

              {/* Equivalences and Simplifications */}
              {(isSimplified || mixed.isMixed) && (
                <div className="flex items-center gap-4 text-slate-400">
                  <span className="text-3xl font-light font-serif">=</span>

                  <div className="flex flex-col gap-2">
                    {/* Simplified Block */}
                    {isSimplified && simpNum > 0 && simpNum !== simpDen && (
                      <div className="flex flex-col items-center p-2.5 bg-white/70 rounded-xl border border-dashed border-slate-200 shadow-xs">
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 -mb-0.5">მარტივი (Simp)</span>
                        <div className="flex items-center gap-1">
                          <div className="flex flex-col items-center">
                            <span className="text-lg font-black text-emerald-600">{simpNum}</span>
                            <div className="w-5 h-0.5 bg-slate-600" />
                            <span className="text-lg font-black text-slate-700">{simpDen}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Mixed Fraction Block */}
                    {mixed.isMixed && (
                      <div className="flex flex-col items-center p-2.5 bg-white/80 rounded-xl border border-dashed border-indigo-100 shadow-xs">
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-400 -mb-0.5">შერეული (Mixed)</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-2xl font-black text-indigo-700">{mixed.whole}</span>
                          <div className="flex flex-col items-center">
                            <span className="text-sm font-bold text-indigo-600">{mixed.numerator}</span>
                            <div className="w-4 h-0.5 bg-indigo-700" />
                            <span className="text-sm font-bold text-slate-700">{mixed.denominator}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Label explanation in Georgian */}
            <div className="mt-4 text-center text-[11px] text-slate-500 font-bold w-full">
              <div>
                <span style={{ color: highlightColor }} className="font-black">{numerator}</span> ნაწილი შეფერილია, სულ გაჭრილია <span className="text-slate-755 font-black">{denominator}</span> ტოლ ნაჭრად.
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
