import {OperationsTerms} from './OperationsTerms'
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Info, Check, Sparkles, HelpCircle, GraduationCap } from 'lucide-react';

// Custom Helper component to render mathematical stacked fractions
const MathFraction: React.FC<{ num: number; den: number; size?: 'sm' | 'md' | 'lg'; colorClass?: string }> = ({ 
  num, 
  den, 
  size = 'md', 
  colorClass = 'text-slate-800' 
}) => {
  const numSize = size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-3xl' : 'text-base';
  const denSize = size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-3xl' : 'text-base';
  const heightClass = size === 'sm' ? 'h-[1.5px]' : size === 'lg' ? 'h-[3px]' : 'h-[2px]';
  const paddingClass = size === 'sm' ? 'px-1' : size === 'lg' ? 'px-3' : 'px-2';

  return (
    <span className={`inline-flex flex-col items-center justify-center font-sans font-black ${colorClass} ${paddingClass} leading-none align-middle select-none`}>
      <span className={`${numSize} pb-0.5`}>{num}</span>
      <span className={`w-full ${heightClass} bg-current rounded-full block`} />
      <span className={`${denSize} pt-0.5`}>{den}</span>
    </span>
  );
};

// Compact vertical fraction builder with interactive controls on the right of numbers
const CompactFractionMaker: React.FC<{
  num: number;
  den: number;
  onChangeNum: (newNum: number) => void;
  onChangeDen: (newDen: number) => void;
  colorClass?: string;
}> = ({ num, den, onChangeNum, onChangeDen, colorClass = 'text-amber-600' }) => {
  return (
    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 p-3.5 rounded-[1.5rem] shadow-xs shrink-0 select-none">
      <div className="flex flex-col items-center justify-center min-w-[55px]">
        {/* Numerator Row */}
        <div className="flex items-center gap-2">
          <span className={`text-2xl font-black font-sans w-7 text-center ${colorClass}`}>{num}</span>
          <div className="flex flex-col gap-0.5">
            <button
              onClick={() => {
                if (num < den) onChangeNum(num + 1);
              }}
              className="w-5 h-5 rounded-full bg-yellow-300 hover:bg-yellow-400 active:scale-90 flex items-center justify-center text-[10px] font-black shadow-3xs cursor-pointer transition-all text-slate-900 border border-yellow-500/20"
              title="გაზრდა"
            >
              ▲
            </button>
            <button
              onClick={() => {
                if (num > 0) onChangeNum(num - 1);
              }}
              className="w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 active:scale-90 flex items-center justify-center text-[10px] font-black shadow-3xs cursor-pointer transition-all text-slate-600 border border-slate-300"
              title="შემცირება"
            >
              ▼
            </button>
          </div>
        </div>

        {/* Fraction Line */}
        <div className="w-14 h-[2.5px] bg-slate-700 rounded-full my-1.5" />

        {/* Denominator Row */}
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black font-sans w-7 text-center text-slate-800">{den}</span>
          <div className="flex flex-col gap-0.5">
            <button
              onClick={() => {
                onChangeDen(Math.min(12, den + 1));
              }}
              className="w-5 h-5 rounded-full bg-yellow-300 hover:bg-yellow-400 active:scale-90 flex items-center justify-center text-[10px] font-black shadow-3xs cursor-pointer transition-all text-slate-900 border border-yellow-500/20"
              title="გაზრდა"
            >
              ▲
            </button>
            <button
              onClick={() => {
                if (den > 1) {
                  const newDen = den - 1;
                  onChangeDen(newDen);
                  if (num > newDen) onChangeNum(newDen);
                }
              }}
              className="w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 active:scale-90 flex items-center justify-center text-[10px] font-black shadow-3xs cursor-pointer transition-all text-slate-600 border border-slate-300"
              title="შემცირება"
            >
              ▼
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MathTerms: React.FC = () => {
  // Active concept selector
  const [activeSubTab, setActiveSubTab] = useState<'structure' | 'equivalence' | 'comparison' | 'whole' | 'operations'>('structure');

  // --- State for Section 1: Interactive Structure ---
  const [structNum, setStructNum] = useState(3);
  const [structDen, setStructDen] = useState(4);
  const [structShape, setStructShape] = useState<'circle' | 'rectangle'>('circle');

  // --- State for Section 2: Equivalence Lab ---
  const [eqNum1, setEqNum1] = useState(1);
  const [eqDen1, setEqDen1] = useState(2);
  const [eqNum2, setEqNum2] = useState(2);
  const [eqDen2, setEqDen2] = useState(4);
  const [showTickMarks, setShowTickMarks] = useState(true);

  // --- State for Section 4: Whole Comparison ---
  const [wholeNum, setWholeNum] = useState(5);
  const [wholeDen, setWholeDen] = useState(4);
  const [wholeShape, setWholeShape] = useState<'circle' | 'rectangle'>('rectangle');

  // Helper to generate circular sector SVG paths
  const getCircleSectorPath = (cx: number, cy: number, r: number, startAngle: number, endAngle: number) => {
    const startRad = (startAngle - 90) * Math.PI / 180;
    const endRad = (endAngle - 90) * Math.PI / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-fadeIn select-none font-sans">
      
      {/* 1. Header Card (Clean & Simple) */}
      <div className="w-full bg-white/80 backdrop-blur-md border border-slate-200/80 p-5 md:p-6 rounded-[2rem] shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center text-2xl shrink-0">
            📚
          </div>
          <div>
            <span className="text-[10px] font-black text-indigo-600 tracking-wider uppercase block">მათემატიკური ლექსიკონი</span>
            <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight">
              გაეცანით მათემატიკურ ტერმინებს
            </h1>
          </div>
        </div>
      </div>

      {/* 2. Interactive Concept Selector (ცნებების ჩამონათვალი და სარჩევი) */}
      <div className="w-full bg-white/70 backdrop-blur-md border border-slate-200/50 p-6 rounded-[2.5rem] shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-black text-slate-800 tracking-tight uppercase text-xs tracking-wider">
            📚 წილადების ტერმინები და ცნებები
          </h2>
        </div>

        {/* Dynamic Concept Buttons list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              id: 'structure',
              title: '🧩 წილადის სტრუქტურა',
              desc: 'მრიცხველი, მნიშვნელი და წილადის ხაზის განმარტება',
              color: 'hover:border-indigo-400',
              activeColor: 'bg-indigo-50 border-indigo-500 text-indigo-800 shadow-xs'
            },
            {
              id: 'equivalence',
              title: '⚖️ წილადების ტოლობა',
              desc: 'ტოლი წილადები, ეკვივალენტობა და ფერადი ზოლების ლაბორატორია',
              color: 'hover:border-amber-400',
              activeColor: 'bg-amber-50 border-amber-500 text-amber-800 shadow-xs'
            },
            {
              id: 'comparison',
              title: '📊 შედარების წესები',
              desc: 'ტოლი მნიშვნელებისა და მრიცხველების შედარება თვალსაჩინოდ',
              color: 'hover:border-rose-400',
              activeColor: 'bg-rose-50 border-rose-500 text-rose-800 shadow-xs'
            },
            {
              id: 'whole',
              title: '🎯 მთელთან შედარება',
              desc: 'წესიერი და არაწესიერი წილადების კლასიფიკაცია მთელთან მიმართებით',
              color: 'hover:border-emerald-400',
              activeColor: 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
            }
            ,{id:'operations',title:'მოქმედებები წილადებზე',desc:'VII თავი · განმარტებები და მაგალითები',color:'hover:border-sky-400',activeColor:'bg-sky-50 border-sky-500 text-sky-800'}
          ].map((concept) => {
            const isActive = activeSubTab === concept.id;
            return (
              <button
                key={concept.id}
                onClick={() => setActiveSubTab(concept.id as any)}
                className={`text-left p-4.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col gap-1.5 hover:scale-102 active:scale-98 select-none ${
                  isActive 
                    ? concept.activeColor + ' border-2' 
                    : 'bg-white border-slate-200/80 text-slate-750 hover:bg-slate-50'
                }`}
              >
                <span className="text-[12.5px] font-black tracking-tight">{concept.title}</span>
                <span className="text-[10px] text-slate-500 font-bold leading-normal">{concept.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Selected Concept Simulation Board */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
          className="w-full"
        >
          {activeSubTab==='operations' && <OperationsTerms/>}
          {activeSubTab === 'structure' && (
            <div className="flex flex-col gap-6 w-full animate-fadeIn">
              {/* Concept Rule at the top */}
              <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-[9px] font-black bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full uppercase tracking-widest block w-fit">ცნება #1</span>
                  <h3 className="text-base font-black text-indigo-700">წილადის ნაწილები და სტრუქტურა</h3>
                </div>
                <p className="text-xs text-slate-500 font-bold leading-relaxed">
                  წილადი გვიჩვენებს მთელი საგნის ან სიდიდის თანაბარ ნაწილებს. ის შედგება მრიცხველისგან (ზედა რიცხვი), წილადის ხაზისა (გაყოფის ნიშანი) და მნიშვნელისგან (ქვედა რიცხვი).
                </p>
              </div>

              {/* Fraction Constructor + Arrows in the Middle */}
              <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col items-center justify-center min-h-[250px] relative">
                <div className="text-center pb-4 border-b border-slate-100 w-full mb-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">ინტერაქტიული წილადის კონსტრუქტორი და წესები</span>
                  <h4 className="text-xs font-black text-slate-700 mt-1">მართეთ წილადი ისრებით და გაეცანით წილადის ნაწილებს</h4>
                </div>

                <svg viewBox="0 0 540 220" className="w-full h-auto max-w-[540px] overflow-visible select-none">
                  <defs>
                    <marker id="arrow-indigo" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#4F46E5" />
                    </marker>
                    <marker id="arrow-slate" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
                    </marker>
                    <marker id="arrow-gray" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
                    </marker>
                  </defs>

                  {/* Interactive Fraction Maker on the Left */}
                  <g transform="translate(190, 20)">
                    {/* Numerator */}
                    <text x="35" y="65" textAnchor="middle" className="text-[48px] font-black fill-indigo-600 font-sans">{structNum}</text>
                    
                    {/* Numerator UP button */}
                    <g 
                      className="cursor-pointer hover:opacity-90 select-none group" 
                      onClick={() => {
                        if (structNum < structDen) setStructNum(prev => prev + 1);
                      }}
                    >
                      <circle cx="-35" cy="44" r="13" fill="#FDE047" stroke="#EAB308" strokeWidth="1" className="transition-all filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.1)] group-active:scale-95" />
                      <path d="M -39 46 L -35 42 L -31 46" stroke="#000000" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
 
                    {/* Numerator DOWN button */}
                    <g 
                      className="cursor-pointer hover:opacity-90 select-none group" 
                      onClick={() => {
                        if (structNum > 0) setStructNum(prev => prev - 1);
                      }}
                    >
                      <circle cx="-35" cy="74" r="13" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" className="transition-all filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.1)] group-active:scale-95" />
                      <path d="M -39 72 L -35 76 L -31 72" stroke="#475569" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
 
                    {/* Fraction line */}
                    <line x1="10" y1="80" x2="90" y2="80" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
 
                    {/* Denominator */}
                    <text x="35" y="125" textAnchor="middle" className="text-[48px] font-black fill-slate-800 font-sans">{structDen}</text>
 
                    {/* Denominator UP button */}
                    <g 
                      className="cursor-pointer hover:opacity-90 select-none group" 
                      onClick={() => {
                        if (structDen < 12) {
                          setStructDen(prev => prev + 1);
                        }
                      }}
                    >
                      <circle cx="-35" cy="110" r="13" fill="#FDE047" stroke="#EAB308" strokeWidth="1" className="transition-all filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.1)] group-active:scale-95" />
                      <path d="M -39 112 L -35 108 L -31 112" stroke="#000000" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
 
                    {/* Denominator DOWN button */}
                    <g 
                      className="cursor-pointer hover:opacity-90 select-none group" 
                      onClick={() => {
                        if (structDen > 1) {
                          const newDen = structDen - 1;
                          setStructDen(newDen);
                          if (structNum > newDen) setStructNum(newDen);
                        }
                      }}
                    >
                      <circle cx="-35" cy="140" r="13" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" className="transition-all filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.1)] group-active:scale-95" />
                      <path d="M -39 138 L -35 142 L -31 138" stroke="#475569" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  </g>

                  {/* Terminology details with arrows pointing from the fraction maker to explanations */}
                  <g>
                    {/* Top Arrow: მრიცხველი (ზედა) */}
                    <path d="M 290 67 Q 315 48 340 45" fill="none" stroke="#4F46E5" strokeWidth="1.75" strokeDasharray="3,3" markerEnd="url(#arrow-indigo)" />
                    <text x="352" y="38" className="text-xs font-black fill-indigo-700 font-sans">მრიცხველი (ზედა)</text>
                    <text x="352" y="52" className="text-[10px] font-bold fill-indigo-500 font-sans">გვიჩვენებს, თუ რამდენი ტოლი ნაწილი ავიღეთ</text>

                    {/* Middle Arrow: წილადის ხაზი */}
                    <path d="M 295 100 H 340" fill="none" stroke="#334155" strokeWidth="1.75" strokeDasharray="3,3" markerEnd="url(#arrow-slate)" />
                    <text x="352" y="93" className="text-xs font-black fill-slate-850 font-sans">წილადის ხაზი</text>
                    <text x="352" y="107" className="text-[10px] font-bold fill-slate-500 font-sans">აღნიშნავს გაყოფის მოქმედებას</text>

                    {/* Bottom Arrow: მნიშვნელი (ქვედა) */}
                    <path d="M 290 133 Q 315 152 340 155" fill="none" stroke="#64748B" strokeWidth="1.75" strokeDasharray="3,3" markerEnd="url(#arrow-gray)" />
                    <text x="352" y="148" className="text-xs font-black fill-slate-800 font-sans">მნიშვნელი (ქვედა)</text>
                    <text x="352" y="162" className="text-[10px] font-bold fill-slate-500 font-sans">გვიჩვენებს, სულ რამდენ ტოლ ნაწილად გაიყო მთელი</text>
                  </g>
                </svg>
              </div>

              {/* Bottom Model Card: "დაბლა მოდელი მართკუთხედის" */}
              <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">ზოლი (მართკუთხედის მოდელი)</span>
                
                {/* Visual Rectangle Model */}
                <div className="w-full max-w-[500px] aspect-[5/1] bg-slate-50 border-2 border-slate-300 rounded-none overflow-hidden flex relative shadow-3xs mb-4">
                  {Array.from({ length: structDen }).map((_, i) => {
                    const isFilled = i < structNum;
                    return (
                      <div
                        key={i}
                        className={`h-full border-r border-slate-200 last:border-r-0 transition-all flex flex-col items-center justify-center font-mono text-[10px] font-black ${
                          isFilled ? 'bg-indigo-600 text-white border-indigo-700/30' : 'text-slate-300 bg-slate-50'
                        }`}
                        style={{ width: `${100 / structDen}%` }}
                      >
                        <div className="flex flex-col items-center">
                          <span className="leading-none text-[11px]">{isFilled ? '1' : ''}</span>
                          <div className={`w-3.5 h-[1.5px] ${isFilled ? 'bg-white' : 'bg-slate-300'} my-0.5`} />
                          <span className="leading-none text-[11px]">{structDen}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 items-center justify-center text-xs font-bold text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-indigo-600 rounded-md" />
                    <span>გაფერადებული ნაწილი ({structNum})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-slate-100 border border-slate-250 rounded-md" />
                    <span>დარჩენილი ნაწილი ({structDen - structNum})</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-indigo-550/5 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100">
                    <span>სულ: <MathFraction num={structNum} den={structDen} size="sm" colorClass="text-indigo-700" /></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'equivalence' && (
            <div className="flex flex-col gap-6 w-full animate-fadeIn">
              {/* Concept Rule at the top */}
              <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-[9px] font-black bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full uppercase tracking-widest block w-fit">ცნება #2</span>
                  <h3 className="text-base font-black text-amber-700">წილადების ეკვივალენტობა (ტოლობა)</h3>
                </div>
                <p className="text-xs text-slate-500 font-bold leading-relaxed">
                  წილადებს, რომლებიც ერთი მთელი საგნის ან სიდიდის <b>ერთსა და იმავე ზომას</b> (სივრცეს) გამოხატავენ, ეწოდებათ <b>ეკვივალენტური</b> ან ტოლი წილადები.
                </p>
              </div>

              {/* Workspace display area */}
              <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col gap-6">
                <div className="text-center pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-left">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">ინტერაქტიული ეკვივალენტობის ლაბორატორია</span>
                    <h4 className="text-xs font-black text-slate-700 mt-0.5">აკონტროლეთ წილადის შემქმნელი და შეადარეთ მოდელები</h4>
                  </div>
                  
                  {/* Tick marks toggle */}
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <span className="text-[11px] font-black text-slate-500">გასწორების ხაზი:</span>
                    <button
                      onClick={() => setShowTickMarks(!showTickMarks)}
                      className={`py-1.5 px-3 rounded-xl text-[10px] font-black transition cursor-pointer ${
                        showTickMarks ? 'bg-amber-500 text-white shadow-3xs' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {showTickMarks ? 'ჩართულია' : 'გამორთულია'}
                    </button>
                  </div>
                </div>

                <div className="my-2 space-y-8 relative">
                  {/* Top Bar 1 Row */}
                  <div className="flex flex-col md:flex-row items-center gap-4 relative">
                    {/* Fraction Maker first */}
                    <div className="shrink-0">
                      <CompactFractionMaker 
                        num={eqNum1} 
                        den={eqDen1} 
                        onChangeNum={setEqNum1} 
                        onChangeDen={setEqDen1} 
                        colorClass="text-amber-600"
                      />
                    </div>

                    {/* Bar Model 1 */}
                    <div className="flex-1 w-full space-y-1.5">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-[11px] font-black text-amber-700 flex items-center gap-1.5">
                          🔴 მოდელი 1: <MathFraction num={eqNum1} den={eqDen1} size="sm" colorClass="text-amber-700" />
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {eqNum1} ნაწილი {eqDen1}-დან
                        </span>
                      </div>
                      
                      <div className="w-full h-14 bg-slate-50 border-2 border-slate-300 rounded-none overflow-hidden flex relative shadow-3xs">
                        {/* Shading Guideline 1 inside the bar for 100% layout safety */}
                        {showTickMarks && (
                          <div 
                            className="absolute top-0 bottom-0 border-r-2 border-dashed border-amber-600 z-20 pointer-events-none" 
                            style={{ left: `${(eqNum1 / eqDen1) * 100}%` }}
                          />
                        )}
                        {Array.from({ length: eqDen1 }).map((_, i) => {
                          const isFilled = i < eqNum1;
                          return (
                            <div
                              key={i}
                              className={`h-full border-r border-slate-200 last:border-r-0 transition-all flex items-center justify-center font-mono text-[9px] font-black ${
                                isFilled ? 'bg-amber-500/95 text-amber-950 border-amber-600/30' : 'text-slate-300'
                              }`}
                              style={{ width: `${100 / eqDen1}%` }}
                            >
                              {isFilled ? '1' : ''}/{eqDen1}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Bar 2 Row */}
                  <div className="flex flex-col md:flex-row items-center gap-4 relative">
                    {/* Fraction Maker first */}
                    <div className="shrink-0">
                      <CompactFractionMaker 
                        num={eqNum2} 
                        den={eqDen2} 
                        onChangeNum={setEqNum2} 
                        onChangeDen={setEqDen2} 
                        colorClass="text-indigo-600"
                      />
                    </div>

                    {/* Bar Model 2 */}
                    <div className="flex-1 w-full space-y-1.5">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-[11px] font-black text-indigo-700 flex items-center gap-1.5">
                          🔵 მოდელი 2: <MathFraction num={eqNum2} den={eqDen2} size="sm" colorClass="text-indigo-700" />
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {eqNum2} ნაწილი {eqDen2}-დან
                        </span>
                      </div>
                      
                      <div className="w-full h-14 bg-slate-50 border-2 border-slate-300 rounded-none overflow-hidden flex relative shadow-3xs">
                        {/* Shading Guideline 2 inside the bar for 100% layout safety */}
                        {showTickMarks && (
                          <div 
                            className="absolute top-0 bottom-0 border-r-2 border-dashed border-indigo-500 z-20 pointer-events-none" 
                            style={{ left: `${(eqNum2 / eqDen2) * 100}%` }}
                          />
                        )}
                        {Array.from({ length: eqDen2 }).map((_, i) => {
                          const isFilled = i < eqNum2;
                          return (
                            <div
                              key={i}
                              className={`h-full border-r border-slate-200 last:border-r-0 transition-all flex items-center justify-center font-mono text-[9px] font-black ${
                                isFilled ? 'bg-indigo-600 text-white border-indigo-700/30' : 'text-slate-300'
                              }`}
                              style={{ width: `${100 / eqDen2}%` }}
                            >
                              {isFilled ? '1' : ''}/{eqDen2}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Result check panel */}
                {(() => {
                  const val1 = eqNum1 / eqDen1;
                  const val2 = eqNum2 / eqDen2;
                  const isEquiv = Math.abs(val1 - val2) < 0.0001;
                  
                  return (
                    <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                      isEquiv 
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                        : 'bg-amber-50/60 border-amber-100 text-amber-800'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl text-white ${isEquiv ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                          <Check className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-black block">შედეგი და შედარება</span>
                          <p className="text-[11px] font-bold opacity-90 mt-0.5">
                            {isEquiv 
                              ? '🎉 წილადები ტოლია (ეკვივალენტურია)! ისინი ერთსა და იმავე ზომას გამოხატავენ.' 
                              : 'წილადები არ არის ტოლი. დაარეგულირეთ მრიცხველი ან მნიშვნელი მათ გასატოლებლად.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-center bg-white px-4 py-2 rounded-xl shadow-3xs">
                        <MathFraction num={eqNum1} den={eqDen1} size="md" colorClass={isEquiv ? 'text-emerald-700' : 'text-slate-800'} />
                        <span className="text-sm font-black mx-1">
                          {isEquiv ? '=' : val1 < val2 ? '<' : '>'}
                        </span>
                        <MathFraction num={eqNum2} den={eqDen2} size="md" colorClass={isEquiv ? 'text-emerald-700' : 'text-slate-800'} />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {activeSubTab === 'comparison' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm">
                <div>
                  <span className="text-[9px] font-black bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full uppercase tracking-widest block w-fit mb-2">ცნება #3</span>
                  <h3 className="text-base font-black text-rose-700">წილადების შედარების მათემატიკური წესები</h3>
                </div>
                <p className="text-xs text-slate-500 font-bold leading-relaxed mt-2">
                  წილადების შესადარებლად ვიყენებთ თვალსაჩინო მოდელებს და ორ ძირითად წესს. დააკვირდით მათემატიკურ წილადებსა და მათ შესაბამის მოდელებს ქვემოთ!
                </p>
              </div>

              {/* Compare Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Rule A: Same Denominators */}
                <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[9px] font-black bg-rose-50 text-rose-700 px-2.5 py-1 rounded-xl uppercase tracking-wider block w-fit">წესი #1</span>
                    <h4 className="text-xs font-black text-slate-800">ტოლი მნიშვნელები</h4>
                    <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                      თუ წილადებს აქვთ <b>ტოლი მნიშვნელები</b>, მაშინ მეტია ის წილადი, რომელსაც აქვს <b>მეტი მრიცხველი</b>.
                    </p>
                  </div>

                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 my-4 flex flex-col items-center justify-center gap-4.5">
                    {/* Shapes Row */}
                    <div className="flex items-center justify-center gap-16">
                      <div className="w-20 h-10 bg-white border border-slate-200 rounded-md overflow-hidden flex shadow-3xs">
                        <div className="h-full bg-rose-500/80 border-r border-slate-200" style={{ width: '25%' }} />
                        <div className="h-full border-r border-slate-100" style={{ width: '25%' }} />
                        <div className="h-full border-r border-slate-100" style={{ width: '25%' }} />
                        <div className="h-full" style={{ width: '25%' }} />
                      </div>
                      
                      <div className="w-20 h-10 bg-white border border-slate-200 rounded-md overflow-hidden flex shadow-3xs">
                        <div className="h-full bg-rose-500/80 border-r border-slate-200" style={{ width: '25%' }} />
                        <div className="h-full bg-rose-500/80 border-r border-slate-200" style={{ width: '25%' }} />
                        <div className="h-full bg-rose-500/80 border-r border-slate-200" style={{ width: '25%' }} />
                        <div className="h-full" style={{ width: '25%' }} />
                      </div>
                    </div>

                    {/* Fractions and Comparison Sign Row */}
                    <div className="flex items-center justify-center gap-7">
                      <MathFraction num={1} den={4} size="md" colorClass="text-rose-650" />

                      <div className="flex flex-col items-center px-1">
                        <span className="text-2xl font-black text-rose-600 font-sans">&lt;</span>
                        <span className="text-[9px] font-black text-rose-500">ნაკლებია</span>
                      </div>

                      <MathFraction num={3} den={4} size="md" colorClass="text-rose-650" />
                    </div>
                  </div>

                  <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100/50 text-[10px] text-rose-800 font-bold leading-relaxed">
                    💡 <b>განმარტება:</b> რადგან ორივე მთელი დაყოფილია 4 ტოლ ნაწილად, 3 ნაწილი აშკარად მეტია, ვიდრე 1 ნაწილი. ამიტომ: <MathFraction num={3} den={4} size="sm" colorClass="text-rose-700" /> &gt; <MathFraction num={1} den={4} size="sm" colorClass="text-rose-700" />.
                  </div>
                </div>

                {/* Rule B: Same Numerators */}
                <div className="bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[9px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-xl uppercase tracking-wider block w-fit">წესი #2</span>
                    <h4 className="text-xs font-black text-slate-800">ტოლი მრიცხველები</h4>
                    <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                      თუ წილადებს აქვთ <b>ტოლი მრიცხველები</b>, მაშინ მეტია ის წილადი, რომელსაც აქვს <b>ნაკლები მნიშვნელი</b>.
                    </p>
                  </div>

                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 my-4 flex flex-col items-center justify-center gap-4.5">
                    {/* Shapes Row */}
                    <div className="flex items-center justify-center gap-16">
                      <div className="w-20 h-10 bg-white border border-slate-200 rounded-md overflow-hidden flex shadow-3xs">
                        <div className="h-full bg-indigo-500/80 border-r border-slate-200" style={{ width: '50%' }} />
                        <div className="h-full" style={{ width: '50%' }} />
                      </div>

                      <div className="w-20 h-10 bg-white border border-slate-200 rounded-md overflow-hidden flex shadow-3xs">
                        <div className="h-full bg-indigo-500/80 border-r border-slate-200" style={{ width: '33.33%' }} />
                        <div className="h-full border-r border-slate-100" style={{ width: '33.33%' }} />
                        <div className="h-full" style={{ width: '33.33%' }} />
                      </div>
                    </div>

                    {/* Fractions and Comparison Sign Row */}
                    <div className="flex items-center justify-center gap-7">
                      <MathFraction num={1} den={2} size="md" colorClass="text-indigo-650" />

                      <div className="flex flex-col items-center px-1">
                        <span className="text-2xl font-black text-indigo-600 font-sans">&gt;</span>
                        <span className="text-[9px] font-black text-indigo-500">მეტია</span>
                      </div>

                      <MathFraction num={1} den={3} size="md" colorClass="text-indigo-650" />
                    </div>
                  </div>

                  <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50 text-[10px] text-indigo-800 font-bold leading-relaxed">
                    💡 <b>განმარტება:</b> მთელის 2 ნაწილად გაყოფისას მივიღებთ უფრო დიდ ნაჭრებს, ვიდრე 3 ნაწილად გაყოფისას. ამიტომ ერთი მეორედი მეტია ერთ მესამედზე: <MathFraction num={1} den={2} size="sm" colorClass="text-indigo-700" /> &gt; <MathFraction num={1} den={3} size="sm" colorClass="text-indigo-700" />.
                  </div>
                </div>

              </div>
            </div>
          )}

          {activeSubTab === 'whole' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Concept Sidebar */}
              <div className="lg:col-span-4 bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="space-y-4">
                    <div>
                      <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full uppercase tracking-widest block w-fit mb-2">ცნება #4</span>
                      <h3 className="text-base font-black text-emerald-700">მთელთან (1-თან) შედარება</h3>
                    </div>
                    <p className="text-xs text-slate-500 font-bold leading-relaxed">
                      წილადი შეგვიძლია შევადაროთ ერთ მთელს. ამის მიხედვით წილადები ორ ძირითად ჯგუფად იყოფა:
                    </p>

                    <div className="space-y-3">
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100/60">
                        <span className="text-[10px] font-black text-emerald-700 block">🟢 წესიერი წილადი</span>
                        <span className="text-[10.5px] font-bold text-slate-600 block mt-0.5 leading-relaxed">
                          მრიცხველი ნაკლებია მნიშვნელზე. ის ყოველთვის <b>ნაკლებია 1 მთელზე</b>.
                        </span>
                      </div>

                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-100/60">
                        <span className="text-[10px] font-black text-amber-700 block">🟡 არაწესიერი წილადი</span>
                        <span className="text-[10.5px] font-bold text-slate-600 block mt-0.5 leading-relaxed">
                          მრიცხველი მეტია ან ტოლია მნიშვნელზე. ის ყოველთვის <b>მეტია ან ტოლია 1 მთელზე</b>.
                        </span>
                      </div>
                    </div>

                    {/* Interactive Whole model controllers */}
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">ცადე ინტერაქტიული მოდელი</span>
                      
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-emerald-600 font-black">მრიცხველი (A):</span>
                          <span className="text-slate-700 font-black">{wholeNum}</span>
                        </div>
                        <input 
                          type="range" 
                          min="1" 
                          max="12" 
                          value={wholeNum}
                          onChange={(e) => setWholeNum(Number(e.target.value))}
                          className="w-full accent-emerald-500 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-700 font-black">მნიშვნელი (B):</span>
                          <span className="text-slate-700 font-black">{wholeDen}</span>
                        </div>
                        <input 
                          type="range" 
                          min="1" 
                          max="12" 
                          value={wholeDen}
                          onChange={(e) => setWholeDen(Number(e.target.value))}
                          className="w-full accent-slate-500 cursor-pointer"
                        />
                      </div>

                      {/* Shape toggle */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setWholeShape('circle')}
                          className={`py-1.5 px-3 rounded-xl text-[10px] font-black transition cursor-pointer ${
                            wholeShape === 'circle' 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          🔵 წრეები
                        </button>
                        <button
                          onClick={() => setWholeShape('rectangle')}
                          className={`py-1.5 px-3 rounded-xl text-[10px] font-black transition cursor-pointer ${
                            wholeShape === 'rectangle' 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          🟥 ზოლები
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Whole Visualizer Canvas */}
              <div className="lg:col-span-8 bg-white border border-slate-200/60 rounded-[2.25rem] p-6 shadow-sm flex flex-col justify-between min-h-[350px]">
                <div className="text-center pb-3 border-b border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">მთელთან შედარების დაფა</span>
                  <h4 className="text-xs font-black text-slate-700 mt-1">დააკვირდით მთელი ფიგურების რაოდენობასა და შევსებას</h4>
                </div>

                <div className="my-6 flex flex-col md:flex-row items-center justify-center gap-10">
                  <div className="flex items-center gap-4 bg-slate-50 px-5 py-4 rounded-2xl border border-slate-100">
                    <MathFraction num={wholeNum} den={wholeDen} size="lg" colorClass="text-emerald-700" />
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-slate-800">
                        {wholeNum < wholeDen ? '<' : wholeNum === wholeDen ? '=' : '>'}
                      </span>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">შედარება</span>
                    </div>
                    <div className="text-center font-sans font-black text-3xl text-slate-800 bg-white border border-slate-150 w-14 h-14 rounded-xl flex items-center justify-center shadow-3xs">
                      1
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-wrap justify-center">
                    {wholeShape === 'circle' ? (
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center gap-1">
                          <svg width="90" height="90" viewBox="0 0 100 100" className="overflow-visible">
                            <circle cx="50" cy="50" r="45" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="2" />
                            {Array.from({ length: wholeDen }).map((_, i) => {
                              const angleStep = 360 / wholeDen;
                              const start = i * angleStep;
                              const end = (i + 1) * angleStep;
                              const isFilled = i < wholeNum;
                              return (
                                <path
                                  key={i}
                                  d={getCircleSectorPath(50, 50, 45, start, end)}
                                  fill={isFilled ? '#10B981' : 'none'}
                                  stroke={isFilled ? '#059669' : '#CBD5E1'}
                                  strokeWidth="1.5"
                                />
                              );
                            })}
                          </svg>
                          <span className="text-[9px] font-black text-slate-400">მთელი 1</span>
                        </div>

                        {wholeNum > wholeDen && (
                          <div className="flex flex-col items-center gap-1 animate-fadeIn">
                            <svg width="90" height="90" viewBox="0 0 100 100" className="overflow-visible">
                              <circle cx="50" cy="50" r="45" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="2" />
                              {Array.from({ length: wholeDen }).map((_, i) => {
                                const angleStep = 360 / wholeDen;
                                const start = i * angleStep;
                                const end = (i + 1) * angleStep;
                                const isFilled = i < (wholeNum - wholeDen);
                                return (
                                  <path
                                    key={i}
                                    d={getCircleSectorPath(50, 50, 45, start, end)}
                                    fill={isFilled ? '#10B981' : 'none'}
                                    stroke={isFilled ? '#059669' : '#CBD5E1'}
                                    strokeWidth="1.5"
                                  />
                                );
                              })}
                            </svg>
                            <span className="text-[9px] font-black text-slate-400">მთელი 2</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4 w-full min-w-[200px]">
                        <div className="space-y-1">
                          <div className="w-full h-8 bg-slate-50 border-2 border-slate-200 rounded-lg overflow-hidden flex shadow-3xs">
                            {Array.from({ length: wholeDen }).map((_, i) => {
                              const isFilled = i < wholeNum;
                              return (
                                <div
                                  key={i}
                                  className={`h-full border-r border-slate-200 last:border-r-0 ${
                                    isFilled ? 'bg-emerald-500' : ''
                                  }`}
                                  style={{ width: `${100 / wholeDen}%` }}
                                />
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[8px] font-black text-slate-400 px-1">
                            <span>მთელი 1</span>
                            <span>{Math.min(wholeNum, wholeDen)} / {wholeDen}</span>
                          </div>
                        </div>

                        {wholeNum > wholeDen && (
                          <div className="space-y-1 animate-fadeIn">
                            <div className="w-full h-8 bg-slate-50 border-2 border-slate-200 rounded-lg overflow-hidden flex shadow-3xs">
                              {Array.from({ length: wholeDen }).map((_, i) => {
                                const isFilled = i < (wholeNum - wholeDen);
                                return (
                                  <div
                                    key={i}
                                    className={`h-full border-r border-slate-200 last:border-r-0 ${
                                      isFilled ? 'bg-emerald-500' : ''
                                    }`}
                                    style={{ width: `${100 / wholeDen}%` }}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex justify-between text-[8px] font-black text-slate-400 px-1">
                              <span>მთელი 2</span>
                              <span>{wholeNum - wholeDen} / {wholeDen}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Explainer banner */}
                <div className={`p-4 rounded-2xl border ${
                  wholeNum < wholeDen 
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                    : wholeNum === wholeDen
                      ? 'bg-slate-50 border-slate-200 text-slate-800'
                      : 'bg-amber-50 border-amber-100 text-amber-800'
                }`}>
                  <span className="text-xs font-black block">📂 წილადის ტიპი და კლასიფიკაცია:</span>
                  <div className="text-[11px] font-bold mt-1 leading-relaxed">
                    {wholeNum < wholeDen ? (
                      <>
                        ეს არის <b>წესიერი წილადი</b>, რადგან მრიცხველი ({wholeNum}) ნაკლებია მნიშვნელზე ({wholeDen}). 
                        ის <b>ნაკლებია 1-ზე</b> და ვერ ავსებს სრულ მთელს.
                      </>
                    ) : wholeNum === wholeDen ? (
                      <>
                        ეს არის <b>არაწესიერი წილადი</b>, რომელიც <b>ზუსტად 1 მთელის ტოლია</b>, რადგან მრიცხველი ტოლია მნიშვნელის ({wholeNum} / {wholeDen}).
                      </>
                    ) : (
                      <>
                        ეს არის <b>არაწესიერი წილადი</b>, რადგან მრიცხველი ({wholeNum}) მეტია მნიშვნელზე ({wholeDen}). 
                        ის <b>მეტია 1-ზე</b> და შეგვიძლია ჩავწეროთ როგორც შერეული რიცხვი: <b>1 მთელი და <MathFraction num={wholeNum - wholeDen} den={wholeDen} size="sm" colorClass="text-amber-800 inline-block align-middle" /></b>.
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
