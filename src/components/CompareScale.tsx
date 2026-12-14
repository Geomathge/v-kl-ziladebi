import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FractionShape } from './FractionShape';
import { ShapeType } from '../types';

export const CompareScale: React.FC = () => {
  // Balanced left & right fraction states
  const [leftType, setLeftType] = useState<ShapeType>('circle');
  const [leftParts, setLeftParts] = useState(4);
  const [leftSelected, setLeftSelected] = useState<boolean[]>([true, true, false, false]); // 2/4

  const [rightType, setRightType] = useState<ShapeType>('circle');
  const [rightParts, setRightParts] = useState(3);
  const [rightSelected, setRightSelected] = useState<boolean[]>([true, false, false]); // 1/3

  // Slices counts togglers
  const handleLeftSliceClick = (idx: number) => {
    const updated = [...leftSelected];
    updated[idx] = !updated[idx];
    setLeftSelected(updated);
  };

  const handleRightSliceClick = (idx: number) => {
    const updated = [...rightSelected];
    updated[idx] = !updated[idx];
    setRightSelected(updated);
  };

  // Preset divisions slider changes
  const changeLeftParts = (p: number) => {
    setLeftParts(p);
    setLeftSelected(new Array(p).fill(true).map((_, i) => i < Math.ceil(p / 2)));
  };

  const changeRightParts = (p: number) => {
    setRightParts(p);
    setRightSelected(new Array(p).fill(true).map((_, i) => i < Math.ceil(p / 3)));
  };

  // Values calculations
  const leftNumerator = leftSelected.filter(Boolean).length;
  const leftVal = leftParts > 0 ? leftNumerator / leftParts : 0;

  const rightNumerator = rightSelected.filter(Boolean).length;
  const rightVal = rightParts > 0 ? rightNumerator / rightParts : 0;

  const comparison = leftVal > rightVal ? '>' : leftVal < rightVal ? '<' : '=';

  // Seesaw tilt angle - heavier side tilts downwards
  const diff = leftVal - rightVal;
  const baseTilt = -Math.sign(diff) * Math.min(15, Math.abs(diff) * 25);

  const presets = [2, 3, 4, 6, 8, 12];
  const shapes: { type: ShapeType; emoji: string; label: string }[] = [
    { type: 'circle', emoji: '🔵', label: 'წრე' },
    { type: 'rectangle', emoji: '🟩', label: 'მართკუთხედი' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-8 glass-panel-heavy rounded-[2.5rem] flex flex-col gap-6 select-none animate-fadeIn relative overflow-hidden">
      
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.06] pointer-events-none z-0" />

      {/* Description */}
      <div className="text-center relative z-10">
        <h3 className="text-lg font-black text-slate-800 flex items-center justify-center gap-2">
          ⚖️ წილადების სასწორი (Fraction Seesaw Challenge)
        </h3>
        <p className="text-xs text-slate-705 mt-2 font-bold bg-white/60 border border-white/80 rounded-full inline-block px-4 py-1.5 shadow-sm backdrop-blur-xs">
          დაადე წილადები სასწორის თეფშებს და შეადარე ისინი ერთმანეთს!
        </p>
      </div>

      {/* Real scale balance visual engine */}
      <div className="relative h-72 w-full bg-white/40 border border-white/60 backdrop-blur-md rounded-[2rem] flex items-center justify-center overflow-hidden shadow-inner relative z-10">
        
        {/* Comparison Bubble sign */}
        <div className="absolute top-4 z-20 bg-white/95 backdrop-blur-md shadow-xl border border-white px-7 py-3 rounded-2xl text-center transition-transform hover:scale-105">
          <div className="flex items-center gap-3.5 text-2xl font-black font-mono">
            <span className="text-orange-600">{leftNumerator}/{leftParts}</span>
            <span className={`text-3xl px-4 py-1 rounded-2xl font-black transition-all ${
              comparison === '=' ? 'text-blue-600 bg-blue-50/80 border border-blue-100' : comparison === '>' ? 'text-emerald-600 bg-emerald-50/80 border border-emerald-100' : 'text-rose-600 bg-rose-50/80 border border-rose-100'
            }`}>
              {comparison}
            </span>
            <span className="text-blue-600">{rightNumerator}/{rightParts}</span>
          </div>
          <span className="text-[10px] text-slate-500 font-extrabold tracking-wider uppercase block mt-1">
            {comparison === '=' ? 'ტოლობა (Equal)' : comparison === '>' ? 'მეტია (Greater)' : 'ნაკლებია (Lesser)'}
          </span>
        </div>

        {/* Seesaw Pivot Stand */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[35px] border-l-transparent border-r-[35px] border-r-transparent border-b-[90px] border-b-slate-600/80 z-0 drop-shadow-md">
          <div className="absolute bottom-[-100px] left-[-35px] w-[70px] h-[10px] bg-slate-700/80 rounded-full" />
        </div>

        {/* Dynamic balance beam and plates */}
        <div 
          className="relative w-full max-w-2xl h-8 transition-transform duration-700 ease-out z-10 flex items-center justify-between"
          style={{ transform: `rotate(${baseTilt}deg)`, transformOrigin: 'center center' }}
        >
          {/* Wooden balance bar */}
          <div className="absolute left-12 right-12 top-2 h-4.5 bg-gradient-to-r from-amber-800 to-amber-700 rounded-full border border-amber-950 shadow-md flex items-center justify-between px-8">
            <div className="w-2.5 h-2.5 bg-white/80 rounded-full shadow-inner" />
            <div className="w-5 h-5 bg-orange-500 border-2 border-amber-950 rounded-full transform scale-125 z-20 shadow-lg" /> {/* center pivot pin */}
            <div className="w-2.5 h-2.5 bg-white/80 rounded-full shadow-inner" />
          </div>

          {/* Left hanging plate container */}
          <div 
            className="absolute left-0 top-3 flex flex-col items-center origin-top transition-transform duration-700"
            style={{ transform: `rotate(${-baseTilt}deg)` }} // keep plate level
          >
            {/* Hanging rods */}
            <svg width="60" height="40" className="opacity-40 filter drop-shadow">
              <line x1="0" y1="40" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
              <line x1="60" y1="40" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
            </svg>
             {/* Round metal scale plate */}
             <div className="w-36 h-2 bg-slate-450 border-t border-slate-300 rounded-full shadow-xl flex items-center justify-center relative">
               {/* Dynamic miniature on top */}
               <div className={`absolute bottom-2 ${leftType === 'circle' ? '' : 'filter drop-shadow-md'}`}>
                 <FractionShape 
                   type={leftType}
                   partsCount={leftParts}
                   selectedParts={leftSelected}
                   color="#F59E0B"
                   size={100}
                   onSliceClick={handleLeftSliceClick}
                   spreadSelected={false}
                 />
               </div>
             </div>
           </div>
 
           {/* Right hanging plate container */}
           <div 
             className="absolute right-0 top-3 flex flex-col items-center origin-top transition-transform duration-700"
             style={{ transform: `rotate(${-baseTilt}deg)` }} // keep plate level
           >
             {/* Hanging rods */}
             <svg width="60" height="40" className="opacity-40 filter drop-shadow">
               <line x1="0" y1="40" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
               <line x1="60" y1="40" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
             </svg>
             {/* Round metal scale plate */}
             <div className="w-36 h-2 bg-slate-450 border-t border-slate-300 rounded-full shadow-xl flex items-center justify-center relative">
               {/* Dynamic miniature on top */}
               <div className={`absolute bottom-2 ${rightType === 'circle' ? '' : 'filter drop-shadow-md'}`}>
                 <FractionShape 
                   type={rightType}
                   partsCount={rightParts}
                   selectedParts={rightSelected}
                   color="#3B82F6"
                   size={100}
                   onSliceClick={handleRightSliceClick}
                   spreadSelected={false}
                 />
               </div>
             </div>
           </div>

        </div>

      </div>

      {/* Control panels underneath */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
        
        {/* Left Side Control Panel */}
        <div className="p-5 bg-white/60 border border-white/80 rounded-3xl flex flex-col gap-3 shadow-sm backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-black/5 pb-2">
            <span className="text-xs font-black text-amber-900">👈 მარცხენა მხარე (Left Scale)</span>
            <span className="font-mono text-sm font-black text-amber-600 bg-white/70 px-2.5 py-0.5 rounded-lg border border-white">{leftNumerator}/{leftParts}</span>
          </div>

          {/* Shape Types selector */}
          <div className="flex gap-1.5 flex-wrap">
            {shapes.map((s) => (
              <button
                key={s.type}
                onClick={() => setLeftType(s.type)}
                className={`py-1.5 px-3 rounded-xl text-xs font-black border transition transform active:scale-95 ${
                  leftType === s.type
                    ? 'bg-amber-400 text-slate-800 border-amber-300 shadow-sm'
                    : 'bg-white/80 border-white/90 text-slate-600 hover:bg-white'
                }`}
              >
                {s.emoji} {s.label}
              </button>
            ))}
          </div>

          {/* Slices preset list */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider mr-1.5">გაჭრა:</span>
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => changeLeftParts(p)}
                className={`w-9 h-9 rounded-xl font-mono text-xs font-black border transition transform active:scale-90 ${
                  leftParts === p
                    ? 'bg-orange-500 text-white border-transparent shadow-[0_5px_15px_rgba(249,115,22,0.3)]'
                    : 'bg-white/90 text-slate-705 border-white/60 hover:bg-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <p className="text-[10px] text-slate-450 font-bold mt-1">💡 დააწკაპუნეთ მარცხენა ნამცხვრის ნაჭრებს მათ გასაფერადებლად</p>
        </div>

        {/* Right Side Control Panel */}
        <div className="p-5 bg-white/60 border border-white/80 rounded-3xl flex flex-col gap-3 shadow-sm backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-black/5 pb-2">
            <span className="text-xs font-black text-sky-900">👉 მარჯვენა მხარე (Right Scale)</span>
            <span className="font-mono text-sm font-black text-sky-600 bg-white/70 px-2.5 py-0.5 rounded-lg border border-white">{rightNumerator}/{rightParts}</span>
          </div>

          {/* Shape Types selector */}
          <div className="flex gap-1.5 flex-wrap">
            {shapes.map((s) => (
              <button
                key={s.type}
                onClick={() => setRightType(s.type)}
                className={`py-1.5 px-3 rounded-xl text-xs font-black border transition transform active:scale-95 ${
                  rightType === s.type
                    ? 'bg-sky-450 bg-blue-400 text-white border-transparent shadow-sm'
                    : 'bg-white/80 border-white/90 text-slate-605 hover:bg-white'
                }`}
              >
                {s.emoji} {s.label}
              </button>
            ))}
          </div>

          {/* Slices preset list */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="text-[10px] text-slate-505 font-extrabold uppercase tracking-wider mr-1.5">გაჭრა:</span>
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => changeRightParts(p)}
                className={`w-9 h-9 rounded-xl font-mono text-xs font-black border transition transform active:scale-90 ${
                  rightParts === p
                    ? 'bg-blue-605 bg-blue-600 text-white border-transparent shadow-[0_5px_15px_rgba(37,99,235,0.3)]'
                    : 'bg-white/90 text-slate-705 border-white/60 hover:bg-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <p className="text-[10px] text-slate-450 font-bold mt-1">💡 დააწკაპუნეთ მარჯვენა ნამცხვრის ნაჭრებს მათ გასაფერადებლად</p>
        </div>

      </div>

    </div>
  );
};
