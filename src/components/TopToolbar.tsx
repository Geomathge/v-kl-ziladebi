import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Scissors, Layers, Puzzle, Scale, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { ActiveTool, ShapeType, PresetColor } from '../types';

interface TopToolbarProps {
  activeTool: ActiveTool;
  onSelectTool: (tool: ActiveTool) => void;
  onClearCanvas: () => void;
  onSpawnItem: (type: ShapeType) => void;
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  activeTool,
  onSelectTool,
  onClearCanvas,
  onSpawnItem,
  selectedColor,
  onSelectColor,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const tools = [
    {
      id: 'cut' as ActiveTool,
      label: 'სამუშაო ფურცელი',
      sublabel: 'Interactive Editor',
      icon: <Scissors className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'equivalence' as ActiveTool,
      label: 'წილადების კედელი',
      sublabel: 'Equivalence Wall',
      icon: <Layers className="w-4 h-4 text-indigo-500" />,
    },
    {
      id: 'puzzle' as ActiveTool,
      label: 'შევსების თამაში',
      sublabel: 'Fill to 1 (Puzzle)',
      icon: <Puzzle className="w-4 h-4 text-blue-500" />,
    },
    {
      id: 'scale' as ActiveTool,
      label: 'წილადების სასწორი',
      sublabel: 'Seesaw Challenge',
      icon: <Scale className="w-4 h-4 text-amber-500" />,
    },
  ];

  const colorPresets: PresetColor[] = [
    { hex: '#60A5FA', nameKa: 'ცისფერი' },
    { hex: '#F87171', nameKa: 'წითელი' },
    { hex: '#34D399', nameKa: 'მწვანე' },
    { hex: '#FBBF24', nameKa: 'ყვითელი' },
    { hex: '#C084FC', nameKa: 'იასამნისფერი' },
    { hex: '#FB923C', nameKa: 'ნარინჯისფერი' },
  ];

  // Exactly Pizza, Chocolate, Apple, Circle, Rectangle, Number Line and Hexagon
  const representationObjects = [
    {
      type: 'circle' as ShapeType,
      label: 'წრე',
      sublabel: 'Circle',
      emoji: '🔵',
      category: 'math',
    },
    {
      type: 'rectangle' as ShapeType,
      label: 'მართკუთხედი',
      sublabel: 'Rectangle',
      emoji: '🟩',
      category: 'math',
    },
    {
      type: 'segment' as ShapeType,
      label: 'მონაკვეთი',
      sublabel: 'Line segment',
      emoji: '📏',
      category: 'math',
    },
    {
      type: 'ruler' as ShapeType,
      label: 'სახაზავი',
      sublabel: 'Ruler',
      emoji: '📐',
      category: 'math',
    },
    {
      type: 'numberline' as ShapeType,
      label: 'რიცხვითი სხივი',
      sublabel: 'Number line',
      emoji: '📈',
      category: 'math',
    },
    {
      type: 'hexagon' as ShapeType,
      label: 'ექვსკუთხედი',
      sublabel: 'Hexagon',
      emoji: '⬡',
      category: 'math',
    },
    {
      type: 'pizza' as ShapeType,
      label: 'პიცა',
      sublabel: 'Pizza',
      emoji: '🍕',
      category: 'real',
    },
    {
      type: 'chocolate' as ShapeType,
      label: 'შოკოლადი',
      sublabel: 'Chocolate',
      emoji: '🍫',
      category: 'real',
    },
    {
      type: 'apple' as ShapeType,
      label: 'ვაშლი',
      sublabel: 'Apple',
      emoji: '🍎',
      category: 'real',
    },
  ];

  return (
    <div className="flex flex-col gap-5 w-full max-w-5xl mx-auto glass-panel-heavy p-6 rounded-[2.5rem] select-none shadow-2xl relative overflow-hidden">
      
      {/* Absolute background accent */}
      <div className="absolute top-0 right-0 w-80 h-32 bg-orange-300/10 rounded-full blur-3xl pointer-events-none" />

      {/* Row 1: App Header, Mode switcher, Clear button */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/5 pb-4">
        
        {/* Title Badges */}
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-amber-400 to-orange-500 shadow-xl shadow-orange-500/10 p-3 rounded-2xl flex items-center justify-center transition-transform hover:scale-110">
            <span className="text-2xl filter drop-shadow font-bold">🎓</span>
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-805 tracking-tight leading-none bg-gradient-to-r from-slate-900 to-indigo-950 bg-clip-text text-transparent">
              წილადების პორტალი
            </h1>
            <p className="text-[10px] text-orange-600 font-extrabold uppercase tracking-wider mt-1.5">
              Fractions Sandbox Playroom
            </p>
          </div>
        </div>

        {/* Application Core Mode Switch */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-100/60 p-1 rounded-2xl border border-black/5">
          {tools.map((t) => {
            const isActive = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onSelectTool(t.id)}
                className={`py-2 px-4 rounded-xl text-xs font-black transition-all flex items-center gap-2 transform active:scale-95 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-md border-transparent'
                    : 'text-slate-600 hover:text-slate-900 bg-transparent'
                }`}
              >
                {t.icon}
                <div className="text-left">
                  <div className="leading-none">{t.label}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Button: Clear & Slide Toggle */}
        <div className="flex items-center gap-3">
          {/* Slide panel toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="border border-[#1E6BDB] rounded-full bg-[#FFFBF4] hover:bg-[#FFF5E7] text-[#FF5500] hover:text-[#E04B00] px-3.5 py-1.5 flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-xs cursor-pointer"
          >
            <span className="text-sm leading-none filter drop-shadow">👁️</span>
            <span className="text-xs font-black font-sans leading-none tracking-wide">
              {isOpen ? 'ჩაკეცვა' : 'გამოჩენა'}
            </span>
          </button>

          <button
            onClick={onClearCanvas}
            className="py-2.5 px-4 bg-red-50 hover:bg-red-500 hover:text-white text-red-650 transition-all duration-300 border border-red-200/50 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-black shadow-sm hover:shadow-md active:scale-95"
            title="სამუშაო სივრცის გაწმენდა"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>გასუფთავება</span>
          </button>
        </div>
      </div>

      {/* Row 2: Demonstration Object Picker (Sliding container) */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/5 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-base">✨</span>
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                აირჩიე ობიექტი სამუშაო ფურცლისთვის:
              </span>
            </div>

            {/* Color palette embedded in top toolbar dynamically */}
            <div className="flex items-center gap-2.5 bg-white/40 border border-white/60 shadow-inner p-1.5 rounded-2xl">
              <span className="text-[10px] font-black uppercase text-slate-500 pl-1">ფერი:</span>
              {colorPresets.map((c) => {
                const isActive = selectedColor === c.hex;
                return (
                  <button
                    key={c.hex}
                    onClick={() => onSelectColor(c.hex)}
                    className={`w-5.5 h-5.5 rounded-lg transition-all border-2 ${
                      isActive
                        ? 'border-slate-800 scale-120 shadow-md'
                        : 'border-transparent hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.nameKa}
                  />
                );
              })}
            </div>
          </div>

          {/* Compact Slider of the representation items to spawn onto workspace */}
          <div className="relative flex items-center w-full mt-1">
            {/* Left Scroll Button */}
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 z-10 w-9 h-9 rounded-full bg-slate-50 hover:bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:scale-105 active:scale-90 transition-all text-slate-700 hover:text-orange-500 hover:border-orange-200 cursor-pointer"
              title="წინა"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Scrollable container with padding to clear buttons */}
            <div
              ref={scrollContainerRef}
              className="w-full flex items-center gap-2 overflow-x-auto py-2 px-10 no-scrollbar scroll-smooth"
            >
              {representationObjects.map((obj) => (
                <button
                  key={obj.type}
                  onClick={() => onSpawnItem(obj.type)}
                  className="group flex-none w-[92px] p-2 bg-white hover:bg-gradient-to-b hover:from-white hover:to-orange-50/50 border border-slate-150 rounded-xl shadow-xs hover:shadow-md hover:border-orange-200/80 transition-all duration-300 flex flex-col items-center justify-start text-center gap-1 transform active:scale-95 cursor-pointer"
                >
                  <div className="text-2xl filter drop-shadow-sm group-hover:scale-110 transition-transform duration-200 select-none">
                    {obj.emoji}
                  </div>
                  <div className="w-full">
                    <div className="text-[10px] font-black text-slate-800 leading-tight group-hover:text-orange-950 truncate">
                      {obj.label}
                    </div>
                    <div className="text-[8px] text-slate-400 font-bold uppercase tracking-wide opacity-80 group-hover:opacity-100 truncate mt-0.5">
                      {obj.sublabel}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Right Scroll Button */}
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 z-10 w-9 h-9 rounded-full bg-slate-50 hover:bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:scale-105 active:scale-90 transition-all text-slate-700 hover:text-orange-500 hover:border-orange-200 cursor-pointer"
              title="შემდეგი"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </motion.div>
      )}

    </div>
  );
};
