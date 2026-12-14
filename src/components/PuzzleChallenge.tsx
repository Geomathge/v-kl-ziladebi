import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, RefreshCw, CheckCircle } from 'lucide-react';
import { FractionShape } from './FractionShape';
import { ShapeType } from '../types';

interface PuzzleLevel {
  id: number;
  type: ShapeType;
  partsCount: number;
  initialFilled: number; // parts pre-filled (locked)
}

const PUZZLE_LEVELS: PuzzleLevel[] = [
  { id: 1, type: 'pizza', partsCount: 5, initialFilled: 3 }, // needs 2/5
  { id: 2, type: 'chocolate', partsCount: 4, initialFilled: 1 }, // needs 3/4
  { id: 3, type: 'circle', partsCount: 3, initialFilled: 2 }, // needs 1/3
  { id: 4, type: 'apple', partsCount: 6, initialFilled: 4 }, // needs 2/6
  { id: 5, type: 'rectangle', partsCount: 8, initialFilled: 5 }, // needs 3/8
  { id: 6, type: 'pizza', partsCount: 6, initialFilled: 3 }, // needs 3/6
];

export const PuzzleChallenge: React.FC = () => {
  const [levelIdx, setLevelIdx] = useState(0);
  const [playerSelected, setPlayerSelected] = useState<boolean[]>([]);
  const [success, setSuccess] = useState(false);

  const level = PUZZLE_LEVELS[levelIdx];

  // Initialize level
  const initLevel = () => {
    const arr = new Array(level.partsCount).fill(false);
    // prefill the locked items at the start
    for (let i = 0; i < level.initialFilled; i++) {
      arr[i] = true;
    }
    setPlayerSelected(arr);
    setSuccess(false);
  };

  useEffect(() => {
    initLevel();
  }, [levelIdx]);

  // Click handler
  const handlePartClick = (idx: number) => {
    const updated = [...playerSelected];
    updated[idx] = !updated[idx];
    setPlayerSelected(updated);

    // Check if fully filled
    const allFilled = updated.every(Boolean);
    if (allFilled) {
      setSuccess(true);
    }
  };

  const handleNextLevel = () => {
    setLevelIdx((prev) => (prev + 1) % PUZZLE_LEVELS.length);
  };

  const neededPartsText = level.partsCount - level.initialFilled;

  return (
    <div className="w-full max-w-2xl mx-auto p-6 md:p-8 glass-panel-heavy rounded-[2.5rem] flex flex-col gap-6 select-none animate-fadeIn relative overflow-hidden">
      
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.06] pointer-events-none z-0" />

      {/* Decorative Confetti Elements under Success */}
      {success && (
        <div className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center bg-white/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.1, opacity: 1 }}
            className="bg-emerald-500 text-white rounded-[2rem] p-8 shadow-2xl flex flex-col items-center gap-4 border-4 border-white max-w-sm text-center mx-4"
          >
            <div className="text-5.5 text-5xl">🏆</div>
            <h4 className="text-2xl font-black">ყოჩაღ! შენ შეავსე 1 მთელი!</h4>
            <p className="text-xs text-emerald-100 font-extrabold leading-relaxed">
              შენ შეავსე დარჩენილი <span className="font-mono text-base font-extrabold text-yellow-300">{neededPartsText}/{level.partsCount}</span> ნაწილი და მიიღე სრული ფიგურა!
            </p>
            <button
              onClick={handleNextLevel}
              className="mt-3 py-3 px-8 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black rounded-2xl shadow-lg border-b-4 border-yellow-600 active:border-b-0 transition-all flex items-center gap-2 text-sm transform active:scale-95"
            >
              შემდეგი თამაში <RefreshCw className="w-4 h-4 animate-spin-slow" />
            </button>
          </motion.div>
        </div>
      )}

      {/* Title */}
      <div className="flex items-center justify-between border-b pb-3 border-black/5 relative z-10">
        <div className="flex items-center gap-2.5">
          <Award className="w-5 h-5 text-emerald-600" />
          <div>
            <span className="text-xs font-black text-slate-400 font-mono uppercase tracking-wider block">სავარჯიშო:</span>
            <span className="text-sm font-black text-slate-800">შეავსე 1 მთელამდე (Fill to 1 Whole)</span>
          </div>
        </div>
        <div className="bg-emerald-100/70 border border-emerald-200 text-emerald-800 py-1 px-4 rounded-xl font-mono text-xs font-black">
          დონე {levelIdx + 1}/{PUZZLE_LEVELS.length}
        </div>
      </div>

      {/* Body Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center relative z-10">
        
        {/* Left column: Objective Card */}
        <div className="p-5 bg-white/60 border border-white/70 rounded-3xl flex flex-col gap-3.5 justify-center shadow-sm backdrop-blur-md">
          <h4 className="text-sm font-black text-emerald-950 flex items-center gap-1.5 leading-none">
            🎯 დავალება:
          </h4>
          <p className="text-xs text-slate-650 leading-relaxed font-bold">
            ვეებერთელა ფიგურიდან შენ გაქვს <span className="font-mono font-black text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100/50">{level.initialFilled}/{level.partsCount}</span> ნაწილი.
          </p>
          <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-100/70 flex flex-col gap-2">
            <span className="text-[10px] text-emerald-700 font-extrabold uppercase tracking-wider">რამდენი ნაწილი აკლია ფიგურას?</span>
            <span className="text-base font-black text-emerald-900 leading-none flex items-center gap-1.5">
              💡 გაკლია: <span className="font-mono text-lg font-black">{neededPartsText}/{level.partsCount}</span> ნაწილი მწვანედ
            </span>
          </div>

          {/* Quick instructions */}
          <p className="text-[10px] text-slate-400 leading-normal font-bold">
            💡 დააწკაპუნეთ ნებისმიერ ცარიელ (ნაცრისფერ) სეგმენტს მარჯვენა ფიგურაზე, რათა შეავსოთ იგი მწვანე ფერით!
          </p>

          <button
            onClick={() => setLevelIdx((prev) => (prev + 1) % PUZZLE_LEVELS.length)}
            className="w-full mt-2 py-2 px-4 border border-emerald-200 bg-white/80 hover:bg-emerald-50 text-emerald-700 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transform"
          >
            გამოტოვება (Skip)
          </button>
        </div>

        {/* Right column: Interactive Shape Canvas */}
        <div className="flex flex-col items-center justify-center p-5 bg-white/40 border-2 border-white/60 backdrop-blur-md rounded-3xl relative min-h-[220px] shadow-sm">
          
          {/* Locked indicators */}
          <div className="absolute top-3 left-3 bg-indigo-50/90 text-indigo-700 text-[9px] font-black rounded-full px-3 py-1 tracking-wider border border-white/80 shadow-xs uppercase">
            🔒 {level.initialFilled} დაკეტილია
          </div>

          <div className={`p-2 ${level.type === 'circle' ? '' : 'filter drop-shadow'}`}>
            <FractionShape
              type={level.type}
              partsCount={level.partsCount}
              selectedParts={playerSelected}
              color="#10B981" // emerald-500 representation
              size={180}
              onSliceClick={handlePartClick}
              spreadSelected={false}
            />
          </div>

          {/* Slices representation count display under shape */}
          <div className="flex items-center gap-1.5 mt-3 font-mono font-black text-xs bg-white/90 py-1.5 px-4 rounded-xl border border-white shadow-sm">
            <span>მთლიანობა:</span>
            <span className="text-emerald-650">{playerSelected.filter(Boolean).length}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-700">{level.partsCount}</span>
          </div>
        </div>

      </div>

    </div>
  );
};
