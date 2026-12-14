import {Thematic} from "./thematic/Thematic";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CanvasItem, ShapeType } from './types';
import { FractionShape } from './components/FractionShape';
import { FractionDisplay } from './components/FractionDisplay';
import { FractionMathLine } from './components/FractionMathLine';
import { FractionController } from './components/FractionController';
import { CompareScale } from './components/CompareScale';
import { PuzzleChallenge } from './components/PuzzleChallenge';
import { BalanceScaleGame } from './components/BalanceScaleGame';
import { FractionEquivalenceWall } from './components/FractionEquivalenceWall';
import { FractionOperations } from './components/FractionWorkshop';
import { FractionMultiplication } from './components/FractionMultiplication';
import { FractionSubdivision } from './components/FractionSubdivision';
import { FractionDivision } from './components/FractionDivision';
import { WriteFractionGame } from './components/WriteFractionGame';
import FractionBookAssessmentView from './components/FractionBookAssessmentView';
import { MathTerms } from './components/MathTerms';
import { BookAssessmentTools } from './components/BookAssessmentTools';
import { Award, BookOpen, CheckCircle2, ChevronRight, Laptop, Smartphone, Sparkles, Wand2 } from 'lucide-react';
import { downloadModelAsJpg } from './utils/downloadUtils';

const RECTANGLE_COLORS = [
  { name: 'ლურჯი', hex: '#3B82F6', textDark: false },
  { name: 'ყვითელი', hex: '#EAB308', textDark: true },
  { name: 'წითელი', hex: '#EF4444', textDark: false },
  { name: 'მწვანე', hex: '#10B981', textDark: false },
];

const createInitialItem = (id: string, type: ShapeType, color: string, isSingle: boolean = true): CanvasItem => {
  const names: Record<ShapeType, string> = {
    circle: 'წრე ⭕',
    rectangle: 'მართკუთხედი 🟩',
    square: 'კვადრატი 🟩',
    hexagon: 'ექვსკუთხედი ⬡',
    numberline: 'რიცხვითი სხივი 📈',
    segment: 'მონაკვეთი 📏',
    ruler: 'სახაზავი 📐',
    chocolate: 'შოკოლადის ფილა 🍫',
    cake: 'მარწყვის ტორტი 🎂',
    pizza: 'პიცა ორაგულით 🍕',
    khachapuri: 'მრგვალი ხაჭაპური 🧀',
    apple: 'ვაშლი 🍎',
  };

  const isChocolate = type === 'chocolate';
  const den = isChocolate ? 1 : 4;
  const initialNum = isChocolate ? 1 : 2;
  const maxParts = isSingle ? den * 6 : den;
  const selectedArr = new Array(maxParts).fill(false).map((_, i) => i < initialNum);

  return {
    id,
    type,
    partsCount: den,
    selectedParts: selectedArr,
    color,
    partColors: new Array(maxParts).fill(color),
    activeDrawColor: color,
    x: 0,
    y: 0,
    scale: 1,
    name: names[type],
    orientation: 'vertical',
    showEquivalents: true,
    showNumberLine: true,
    showNumbers: true,
    showPartsLabels: true,
    spreadSelected: false,
    collapsed: true,
    showSegmentPanel: true,
    rulerLength: type === 'ruler' ? 1 : undefined,
    numberlinePoints: type === 'numberline' ? [
      { letter: 'A', coordinate: 1, active: false, color: '#EF4444' }, // Red
      { letter: 'B', coordinate: 2, active: false, color: '#3B82F6' }, // Blue
      { letter: 'C', coordinate: 3, active: false, color: '#10B981' }, // Emerald
      { letter: 'D', coordinate: 4, active: false, color: '#F59E0B' }, // Amber
      { letter: 'E', coordinate: 5, active: false, color: '#8B5CF6' }, // Purple
      { letter: 'F', coordinate: 0, active: false, color: '#EC4899' }, // Pink
    ] : undefined,
    numberlineShowLabelsBelow: type === 'numberline' ? true : undefined,
    numberlineShowLabelsAbove: type === 'numberline' ? false : undefined,
    numberlineShowOne: type === 'numberline' ? true : undefined,
  };
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'menu' | 'model' | 'subdivide' | 'compare' | 'game' | 'comparescale' | 'addsub' | 'multiply' | 'division' | 'writefraction' | 'bookassessment' | 'thematictest' | 'summativetest' | 'mathterms'>('menu');
  const [isTeacherMode, setIsTeacherMode] = useState<boolean>(false);
  const [deviceView, setDeviceView] = useState<'desktop' | 'mobile'>('desktop');
  const [isMenuExpanded, setIsMenuExpanded] = useState(true);
  const [compareSubTab, setCompareSubTab] = useState<'seesaw' | 'wall'>('seesaw');
  const [gameSubTab, setGameSubTab] = useState<'puzzle' | 'balance'>('balance');
  const [selectedColor, setSelectedColor] = useState('#60A5FA'); // Soft Blue default
  const [globalShowNumbers, setGlobalShowNumbers] = useState(true);

  const [workspaceMode, setWorkspaceMode] = useState<'single' | 'double'>('single');
  const [activeSlot, setActiveSlot] = useState<'A' | 'B'>('A');

  // We initialize the workspace with 1 default circular model
  const [items, setItems] = useState<CanvasItem[]>([
    createInitialItem('single-active', 'circle', '#60A5FA', true)
  ]);

  const handleToggleGlobalNumbers = () => {
    const nextVal = !globalShowNumbers;
    setGlobalShowNumbers(nextVal);
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        showNumbers: nextVal,
        showPartsLabels: nextVal,
      }))
    );
    triggerToast(nextVal ? '🔢 რიცხვები ჩაირთო მოდელებზე' : '🙈 რიცხვები გამოირთო მოდელებზე');
  };

  // Toast alert states
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 4000);
  };

  // Set workspace single vs double modes and migrate existing items nicely
  const handleSetWorkspaceMode = (mode: 'single' | 'double') => {
    setWorkspaceMode(mode);
    if (mode === 'single') {
      setItems((prev) => {
        if (prev.length > 0) {
          const first = prev[0];
          const num = first.selectedParts.filter(Boolean).length;
          const maxParts = first.partsCount * 6;
          const nextNum = Math.min(num, maxParts);
          const arr = new Array(maxParts).fill(false).map((_, i) => i < nextNum);
          return [{ ...first, id: 'single-active', selectedParts: arr }];
        }
        return [createInitialItem('single-active', 'circle', selectedColor, true)];
      });
      triggerToast('გადავედით ერთმოდელიან რეჟიმზე 📺');
    } else {
      setItems((prev) => {
        const first = prev[0];
        const numA = first ? first.selectedParts.filter(Boolean).length : 2;
        const denA = first ? first.partsCount : 4;
        const nextNumA = Math.min(numA, denA);
        const arrA = new Array(denA).fill(false).map((_, i) => i < nextNumA);

        const itemA = first ? { ...first, id: 'A', selectedParts: arrA } : createInitialItem('A', 'circle', selectedColor, false);
        const itemB = prev[1] ? { ...prev[1], id: 'B' } : createInitialItem('B', 'rectangle', '#F87171', false);
        return [itemA, itemB];
      });
      setActiveSlot('A');
      triggerToast('გადავედით ორმოდელიან რეჟიმზე გვერდიგვერდ ↔️');
    }
  };

  // Toggle helpers under each model card as requested
  const handleToggleEquivalents = (itemId: string, enabled: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, showEquivalents: enabled } : it))
    );
  };

  const handleToggleNumberLine = (itemId: string, enabled: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, showNumberLine: enabled } : it))
    );
  };

  const handleTogglePartsLabels = (itemId: string, enabled: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, showPartsLabels: enabled } : it))
    );
  };

  const handleToggleNumbers = (itemId: string, enabled: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, showNumbers: enabled } : it))
    );
  };

  const handleToggleSpreadSelected = (itemId: string, enabled: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, spreadSelected: enabled } : it))
    );
  };

  const handleToggleCollapse = (itemId: string, collapsed: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, collapsed } : it))
    );
  };

  const handleSwitchShapeFamily = (itemId: string, newType: 'rectangle' | 'square') => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          return {
            ...it,
            type: newType,
            name: newType === 'rectangle' ? 'მართკუთხედი 🟩' : 'კვადრატი 🟩',
          };
        }
        return it;
      })
    );
    triggerToast(newType === 'rectangle' ? 'არჩეულია მართკუთხედი 🟩' : 'არჩეულია კვადრატი 🟩');
  };

  // 1. Spawn a new representation onto the active slot
  const handleSpawnItem = (type: ShapeType) => {
    const names: Record<ShapeType, string> = {
      circle: 'წრე ⭕',
      rectangle: 'მართკუთხედი 🟩',
      square: 'კვადრატი 🟩',
      hexagon: 'ექვსკუთხედი ⬡',
      numberline: 'რიცხვითი სხივი 📈',
      segment: 'მონაკვეთი 📏',
      ruler: 'სახაზავი 📐',
      chocolate: 'შოკოლადის ფილა 🍫',
      cake: 'მარწყვის ტორტი 🎂',
      pizza: 'პიცა ორაგულით 🍕',
      khachapuri: 'მრგვალი ხაჭაპური 🧀',
      apple: 'ვაშლი 🍎',
    };

    const newItem = {
      ...createInitialItem(
        workspaceMode === 'single' ? 'single-active' : activeSlot,
        type,
        selectedColor,
        workspaceMode === 'single'
      ),
      showNumbers: globalShowNumbers,
      showPartsLabels: globalShowNumbers,
    };

    if (workspaceMode === 'single') {
      setItems([newItem]);
      triggerToast(`მოდელი შეიცვალა: ${names[type]}!`);
    } else {
      setItems((prev) => {
        const itemA = prev.find((it) => it.id === 'A') || {
          ...createInitialItem('A', 'circle', selectedColor, false),
          showNumbers: globalShowNumbers,
          showPartsLabels: globalShowNumbers,
        };
        const itemB = prev.find((it) => it.id === 'B') || {
          ...createInitialItem('B', 'rectangle', '#F87171', false),
          showNumbers: globalShowNumbers,
          showPartsLabels: globalShowNumbers,
        };

        if (activeSlot === 'A') {
          return [newItem, itemB];
        } else {
          return [itemA, newItem];
        }
      });
      triggerToast(`მოდელი ${activeSlot === 'A' ? 'ა' : 'ბ'} შეიცვალა: ${names[type]}!`);
    }
  };

  // 2. Reset sandbox contents to default start states
  const handleClearCanvas = () => {
    if (workspaceMode === 'single') {
      setItems([{
        ...createInitialItem('single-active', 'circle', selectedColor, true),
        showNumbers: globalShowNumbers,
        showPartsLabels: globalShowNumbers,
      }]);
    } else {
      setItems([
        {
          ...createInitialItem('A', 'circle', selectedColor, false),
          showNumbers: globalShowNumbers,
          showPartsLabels: globalShowNumbers,
        },
        {
          ...createInitialItem('B', 'rectangle', '#F87171', false),
          showNumbers: globalShowNumbers,
          showPartsLabels: globalShowNumbers,
        },
      ]);
    }
    triggerToast('მოდელები აღდგა საწყის მდგომარეობაზე! 🧹');
  };

  // 3. Update Numerator of a specific item
  const handleNumeratorChange = (itemId: string, newNum: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          const isSingle = workspaceMode === 'single';
          const maxParts = isSingle ? it.partsCount * 6 : it.partsCount;
          const arr = new Array(maxParts).fill(false).map((_, i) => i < newNum);
          const oldColors = it.partColors || [];
          const activeCol = it.activeDrawColor || it.color || '#3B82F6';
          const newColors = new Array(maxParts).fill(null).map((_, i) => (i < newNum ? (oldColors[i] || activeCol) : null));
          return {
            ...it,
            selectedParts: arr,
            partColors: newColors,
          };
        }
        return it;
      })
    );
  };

  // 4. Update Denominator of a specific item
  const handleDenominatorChange = (itemId: string, newDen: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          const currentNum = it.selectedParts.filter(Boolean).length;
          const isSingle = workspaceMode === 'single';
          const maxParts = isSingle ? newDen * 6 : newDen;
          const nextNum = Math.min(currentNum, maxParts);
          const arr = new Array(maxParts).fill(false).map((_, i) => i < nextNum);
          const oldColors = it.partColors || [];
          const activeCol = it.activeDrawColor || it.color || '#3B82F6';
          const newColors = new Array(maxParts).fill(null).map((_, i) => (i < nextNum ? (oldColors[i] || activeCol) : null));
          return {
            ...it,
            partsCount: newDen,
            selectedParts: arr,
            partColors: newColors,
          };
        }
        return it;
      })
    );
  };

  // 5. Direct click on individual slice in visual shape to toggle it
  const handleSliceStateUpdate = (itemId: string, index: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          const arr = [...it.selectedParts];
          const colors = [...(it.partColors || [])];
          const totalParts = arr.length;
          while (colors.length < totalParts) {
            colors.push(it.color || '#3B82F6');
          }

          if (it.type === 'numberline') {
            const targetNum = index + 1;
            const isAllFilledUpToTarget = arr.slice(0, targetNum).every(Boolean);
            const fillVal = !isAllFilledUpToTarget;
            for (let s = 0; s < it.partsCount; s++) {
              if (s < targetNum) arr[s] = fillVal;
              else arr[s] = false;
            }
          } else {
            const activeColor = it.activeDrawColor || it.color || '#3B82F6';
            const isCurrentlySelected = !!arr[index];
            const currentCellColor = colors[index];

            if (!isCurrentlySelected) {
              arr[index] = true;
              colors[index] = activeColor;
            } else {
              if (currentCellColor === activeColor) {
                arr[index] = false;
                colors[index] = null;
              } else {
                colors[index] = activeColor;
              }
            }
          }
          return {
            ...it,
            selectedParts: arr,
            partColors: colors,
          };
        }
        return it;
      })
    );
  };

  // 6. Change active item colors responsively
  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    setItems((prev) =>
      prev.map((it) => {
        if (workspaceMode === 'single') {
          return { ...it, color, activeDrawColor: color };
        } else {
          const isActiveItem = (activeSlot === 'A' && it.id === 'A') || (activeSlot === 'B' && it.id === 'B');
          if (isActiveItem) {
            return { ...it, color, activeDrawColor: color };
          }
        }
        return it;
      })
    );
  };

  // 7. Toggle rectangular orientation (vertical vs horizontal subdivision)
  const handleOrientationChange = (itemId: string, direction: 'vertical' | 'horizontal') => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          return {
            ...it,
            orientation: direction,
          };
        }
        return it;
      })
    );
    triggerToast(
      direction === 'vertical'
        ? 'დაყოფა: ვერტიკალური (სვეტები) ↔️'
        : 'დაყოფა: ჰორიზონტალური (სტრიქონები) ↕️'
    );
  };

  // Count active colored segments helper
  const getItemNumerator = (item: CanvasItem) => item.selectedParts.filter(Boolean).length;

  return (
    <div className="min-h-screen bg-frosted-radial flex flex-col justify-between font-sans relative pb-12 antialiased">
      
      {/* Grid Background Overlay */}
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.07] pointer-events-none z-0" />

      {/* Toast alert system notifications */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -45, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 py-3 px-6 bg-slate-900 border border-slate-850 text-white font-black rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 max-w-sm text-center text-xs"
          >
            <span>🔔</span>
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brand Header Banner matching Chapter 1 & 2 style */}
      <header className="w-full bg-[#E8F4FC] border-b border-[#D6EAF8] px-4 md:px-8 py-4 z-10 relative">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shadow-2xs">
                ½
              </span>
              <span className="text-xs font-black text-[#0284C7] tracking-wide">
                მათემატიკის ლაბორატორია
              </span>
            </div>
            <h1 className="text-xl md:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight mt-1 leading-tight">
              წილადები, მოქმედებები წილადებზე
            </h1>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center flex-wrap">
            {/* Desktop / Mobile view toggle */}
            <div className="flex items-center p-1 bg-white border border-slate-200/90 rounded-full shadow-2xs">
              <button
                onClick={() => setDeviceView('desktop')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  deviceView === 'desktop'
                    ? 'bg-[#0284C7] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="კომპიუტერის ხედი"
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>კომპიუტერი</span>
              </button>
              <button
                onClick={() => setDeviceView('mobile')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  deviceView === 'mobile'
                    ? 'bg-[#0284C7] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="მობილურის ხედი"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>მობილური</span>
              </button>
            </div>

            {/* Teacher Mode Direct Switcher */}
            <button
              onClick={() => {
                const next = !isTeacherMode;
                setIsTeacherMode(next);
                triggerToast(
                  next
                    ? '👩‍🏫 მასწავლებლის რეჟიმი გააქტიურდა (სრული წვდომა)'
                    : '🎒 მოსწავლის რეჟიმი ჩაირთო'
                );
              }}
              className={`py-1.5 px-3 rounded-full text-xs font-black border transition-all cursor-pointer flex items-center gap-2 active:scale-95 shadow-2xs ${
                isTeacherMode
                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
              title="მასწავლებლის / მოსწავლის რეჟიმის გადართვა"
            >
              <span>{isTeacherMode ? '👩‍🏫 მასწავლებელი' : '🎒 მოსწავლე'}</span>
              <span className={`w-2 h-2 rounded-full ${isTeacherMode ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Cover Menu Page OR Two-Column Responsive Workspace Area */}
      {activeTab === 'menu' ? (
        <motion.div
          key="menu-cover"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className={`flex-grow w-full mx-auto px-4 md:px-6 z-10 relative pt-6 pb-12 flex flex-col items-start justify-start ${
            deviceView === 'mobile' ? 'max-w-md' : 'max-w-5xl'
          }`}
        >
          {/* Section 1: • ძირითადი სიმულაციები */}
          <div className="w-full mb-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] shrink-0" />
              <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                ძირითადი სიმულაციები
              </h2>
            </div>

            <div className={`w-full grid gap-3.5 md:gap-4 ${deviceView === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
              {[
                {
                  id: 'model',
                  index: 1,
                  label: 'წილადი - ნაწილების ჩაწერა',
                  emoji: '🔵',
                  isComingSoon: false,
                },
                {
                  id: 'subdivide',
                  index: 2,
                  label: 'წილადი - სხვადასხვა ნაწილებად დაყოფა',
                  emoji: '🧮',
                  isComingSoon: false,
                },
                {
                  id: 'compare',
                  index: 3,
                  label: 'ტოლი წილადები (ეკვივალენტობა)',
                  emoji: '⚖️',
                  isComingSoon: false,
                },
                {
                  id: 'writefraction',
                  index: 4,
                  label: 'თამაში, ჩაწერე წილადი',
                  emoji: '✍️',
                  isComingSoon: false,
                },
                {
                  id: 'game',
                  index: 5,
                  label: 'თამაში, ტოლი წილადების დადგენა',
                  emoji: '🏆',
                  isComingSoon: false,
                },
                {
                  id: 'comparescale',
                  index: 6,
                  label: 'წილადების შედარება',
                  emoji: '⚖️',
                  isComingSoon: false,
                },
                {
                  id: 'addsub',
                  index: 7,
                  label: 'შეკრება და გამოკლება',
                  emoji: '➕➖',
                  isComingSoon: false,
                },
                {
                  id: 'multidiv',
                  index: 8,
                  label: 'გამრავლება და გაყოფა',
                  emoji: '✖️➗',
                  isComingSoon: true,
                },
              ].map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.isComingSoon && !isTeacherMode) {
                      triggerToast('🚧 მიმდინარეობს მუშაობა - დაემატება მალე (წვდომა მხოლოდ მასწავლებელს)');
                      return;
                    }
                    setActiveTab((item.id === 'multidiv' ? 'multiply' : item.id) as any);
                    setIsMenuExpanded(false);
                    triggerToast(
                      item.isComingSoon && isTeacherMode
                        ? `👩‍🏫 მასწავლებლის წვდომა: გაიხსნა ${item.label}`
                        : `შესრულდა გადასვლა რეჟიმზე: ${item.label}`
                    );
                  }}
                  className="w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#0284C7]/60 hover:shadow-md transition-all duration-200 p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer group select-none shadow-xs"
                >
                  {/* Left soft icon & Title */}
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-[#EAF5FC] border border-sky-100/80 text-[#0284C7] flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
                      <span>{item.emoji}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm md:text-[15px] font-black text-slate-850 group-hover:text-[#0284C7] transition leading-snug">
                        {item.index}. {item.label}
                      </h3>
                    </div>
                  </div>

                  {/* Right Status / Arrow */}
                  <div className="shrink-0 flex items-center gap-2">
                    {item.isComingSoon && (
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                          დაემატება მალე ⏳
                        </span>
                        {isTeacherMode && (
                          <button
                            onClick={() => {
                              setActiveTab((item.id === 'multidiv' ? 'multiply' : item.id) as any);
                              setIsMenuExpanded(false);
                              triggerToast(`👩‍🏫 მასწავლებლის წვდომა: ${item.label}`);
                            }}
                            className="bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 py-1 px-2 rounded-lg text-[10px] font-black transition cursor-pointer"
                            title="მასწავლებლის გახსნა"
                          >
                            🔑
                          </button>
                        )}
                      </div>
                    )}
                    <ChevronRight className="w-5 h-5 text-[#0284C7] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: • დამატებითი რესურსები */}
          <div className="w-full mt-8 mb-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] shrink-0" />
              <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                დამატებითი რესურსები
              </h2>
            </div>

            <div className={`w-full grid gap-3.5 md:gap-4 ${deviceView === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
              {/* Card 1: მათემატიკური ლექსიკონი */}
              <div
                onClick={() => {
                  setActiveTab('mathterms');
                  setIsMenuExpanded(false);
                  triggerToast('გადახვედით მათემატიკურ ლექსიკონზე 📚');
                }}
                className="w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#0284C7]/60 hover:shadow-md transition-all duration-200 p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer group select-none shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-[#EAF5FC] border border-sky-100/80 text-[#0284C7] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm md:text-[15px] font-black text-slate-850 group-hover:text-[#0284C7] transition leading-snug">
                      მათემატიკური ლექსიკონი
                    </h3>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#0284C7] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              {/* Card 2: წიგნის შეფასების ინსტრუმენტები */}
              <div
                onClick={() => {
                  setActiveTab('bookassessment');
                  setIsMenuExpanded(false);
                  triggerToast('გადახვედით წიგნის შეფასების ინსტრუმენტებზე ✨');
                }}
                className="w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#0284C7]/60 hover:shadow-md transition-all duration-200 p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer group select-none shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-[#E6F9F6] border border-teal-100 text-[#0D9488] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm md:text-[15px] font-black text-slate-850 group-hover:text-[#0284C7] transition leading-snug">
                      წიგნის შეფასების ინსტრუმენტები
                    </h3>
                    <div className="mt-1.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F9F6] text-[#0D9488] border border-teal-200/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                        საპილოტე ვერსია
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#0284C7] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              {/* Card 3: შეამოწმე შენი ცოდნა */}
              <div
                onClick={() => {
                  setActiveTab('thematictest');
                  setIsMenuExpanded(false);
                  triggerToast('გადახვედით შეფასების ტესტზე ✅');
                }}
                className="w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#0284C7]/60 hover:shadow-md transition-all duration-200 p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer group select-none shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-[#E6F9F6] border border-teal-100 text-[#0D9488] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm md:text-[15px] font-black text-slate-850 group-hover:text-[#0284C7] transition leading-snug">
                      შეამოწმე შენი ცოდნა
                    </h3>
                    <div className="mt-1.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F9F6] text-[#0D9488] border border-teal-200/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                        საპილოტე ვერსია
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#0284C7] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              {/* Card 4: შემაჯამებელი ტესტი */}
              <div
                onClick={() => {
                  setActiveTab('summativetest');
                  setIsMenuExpanded(false);
                  triggerToast('გადახვედით შემაჯამებელ ტესტზე 🏅');
                }}
                className="w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#0284C7]/60 hover:shadow-md transition-all duration-200 p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer group select-none shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-[#E6F9F6] border border-teal-100 text-[#0D9488] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm md:text-[15px] font-black text-slate-850 group-hover:text-[#0284C7] transition leading-snug">
                      შემაჯამებელი ტესტი
                    </h3>
                    <div className="mt-1.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F9F6] text-[#0D9488] border border-teal-200/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                        საპილოტე ვერსია
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#0284C7] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>
            </div>
          </div>

          {/* Bottom Pilot Mode Notice Banner matching Screenshot 3 */}
          <div className="w-full mt-10 pt-4 pb-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
                <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
                სატესტო რეჟიმი • საპილოტე ვერსია
              </span>
              <span className="text-xs md:text-sm text-slate-800 font-bold">
                აპლიკაცია არის პილოტირების რეჟიმში, მიმდინარეობს განახლება და დახვეწა.
              </span>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="flex-grow flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto w-full px-4 md:px-6 z-10 relative pb-10">
          
          {/* Left Sidebar Menu Card */}
          <aside className={`w-full shrink-0 flex flex-col gap-4 animate-fadeIn transition-all duration-300 ${isMenuExpanded ? 'lg:w-72 block' : 'lg:w-[90px] hidden lg:flex'}`}>
            {isMenuExpanded ? (
              <div className="bg-white border border-slate-200/90 shadow-sm rounded-3xl p-4 md:p-5 flex flex-col gap-3">
                
                {/* Sidebar Header */}
                <div className="flex items-center justify-between w-full border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-slate-900">
                    <span className="w-6 h-6 rounded bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shadow-2xs">
                      ½
                    </span>
                    <span className="text-xs font-black tracking-wide text-slate-850 uppercase select-none">
                      სარჩევი
                    </span>
                  </div>
                  
                  {/* Collapse toggle button */}
                  <button
                    onClick={() => setIsMenuExpanded(false)}
                    className="px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-lg transition cursor-pointer select-none border border-slate-200/60"
                    title="მენიუს ჩაკეცვა"
                  >
                    ჩაკეცვა ◀
                  </button>
                </div>

                {/* List of items inside */}
                <div className="flex flex-col gap-1.5">
                  {[
                    { id: 'menu', label: 'მთავარი სარჩევი (Cover)', icon: '🏠' },
                    { id: 'model', label: '1. ნაწილების ჩაწერა', icon: '🔵' },
                    { id: 'subdivide', label: '2. ნაწილებად დაყოფა', icon: '🧮' },
                    { id: 'compare', label: '3. ტოლი წილადები', icon: '⚖️' },
                    { id: 'writefraction', label: '4. თამაში, ჩაწერე წილადი', icon: '✍️' },
                    { id: 'game', label: '5. თამაში, ტოლი წილადები', icon: '🏆' },
                    { id: 'comparescale', label: '6. წილადების შედარება', icon: '⚖️' },
                    { id: 'addsub', label: '7. შეკრება და გამოკლება', icon: '➕➖', isComingSoon: false },
                    { id: 'multidiv', label: '8. გამრავლება და გაყოფა', icon: '✖️➗', isComingSoon: true },
                    { id: 'mathterms', label: 'მათემატიკური ლექსიკონი', icon: '📚' },
                    { id: 'bookassessment', label: 'შეფასების ინსტრუმენტები', icon: '✨' },
                    { id: 'thematictest', label: 'შეამოწმე შენი ცოდნა', icon: '✅' },
                    { id: 'summativetest', label: 'შემაჯამებელი ტესტი', icon: '🏅' },
                  ].map((it) => {
                    const isActive = activeTab === it.id;
                    return (
                      <button
                        key={it.id}
                        onClick={() => {
                          if (it.isComingSoon && !isTeacherMode) {
                            triggerToast('🚧 მიმდინარეობს მუშაობა - დაემატება მალე (წვდომა მხოლოდ მასწავლებელს)');
                            return;
                          }
                          setActiveTab((it.id === 'multidiv' ? 'multiply' : it.id) as any);
                          if (it.id === 'menu') {
                            setIsMenuExpanded(true);
                          } else {
                            setIsMenuExpanded(false);
                          }
                          triggerToast(
                            it.id === 'menu'
                              ? 'დავბრუნდით მთავარ მენიუში ✨'
                              : it.isComingSoon && isTeacherMode
                              ? `👩‍🏫 მასწავლებლის წვდომა: გაიხსნა ${it.label}`
                              : `გადახვედით რეჟიმზე: ${it.label}`
                          );
                        }}
                        className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2.5 border transform active:scale-98 select-none ${
                          isActive
                            ? 'bg-[#0284C7] text-white shadow-2xs border-[#0284C7]'
                            : it.id === 'menu'
                            ? 'bg-sky-50 text-[#0369A1] hover:bg-sky-100 border-sky-200/60'
                            : it.isComingSoon
                            ? 'bg-amber-50/70 text-amber-800 hover:bg-amber-100/80 border-amber-200/60'
                            : 'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border-slate-200/70'
                        }`}
                      >
                        <span className="text-base shrink-0">{it.icon}</span>
                        <span className="leading-snug flex-1 truncate">{it.label}</span>
                        {it.isComingSoon && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold shrink-0">
                            მალე
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

              </div>
            ) : (
              /* Compact button folded in the left corner (Visible only on Desktop) */
              <div className="hidden lg:flex flex-col gap-2 w-full animate-scaleUp">
                <button
                  onClick={() => setIsMenuExpanded(true)}
                  className="w-full py-5 px-3 bg-[#0284C7] hover:bg-[#0369A1] text-white rounded-2xl shadow-sm flex flex-col items-center justify-center gap-2 transition hover:scale-105 active:scale-95 cursor-pointer border-0 select-none"
                  title="სარჩევის გაშლა"
                >
                  <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center font-black text-sm">
                    ½
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider text-sky-100 leading-none">სარჩევი</span>
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[10px] text-white font-extrabold shadow-inner">
                    ▶
                  </div>
                </button>
              </div>
            )}

            {/* Educational Quick Tip box - visible only when expanded */}
            {isMenuExpanded && (
              <div className="hidden lg:flex bg-[#EAF5FC] border border-[#BAE6FD] p-4 rounded-2xl flex flex-col gap-1.5 shadow-2xs select-none animate-fadeIn">
                <span className="text-[10px] font-black tracking-wider text-[#0369A1] uppercase">💡 მათემატიკის წესი</span>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                  წილადი გამოხატავს მთელის ნაწილს. მრიცხველი (ზედა რიცხვი) გვეუბნება რამდენი ნაწილი გვაქვს აღებული, ხოლო მნიშვნელი (ქვედა რიცხვი) გვიჩვენებს სულ რამდენ თანაბარ ნაწილად გავყავით მთელი!
                </p>
              </div>
            )}
          </aside>

          {/* Right Column: Active Viewport Content Panel Area */}
          <main className="flex-1 min-w-0">
            {/* Quick back navigation helper directly on top of workspace */}
            <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between bg-white border border-slate-200/80 rounded-2xl p-3 md:p-3.5 shadow-2xs mb-4 select-none animate-fadeIn gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setActiveTab('menu');
                    setIsMenuExpanded(true);
                    triggerToast('დავბრუნდით მთავარ სარჩევში ✨');
                  }}
                  className="py-2 px-3.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-bold border border-slate-200/90 rounded-xl text-xs flex items-center gap-1.5 transform active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0"
                >
                  <span>⬅</span>
                  <span>მთავარ სარჩევში დაბრუნება</span>
                </button>

                {/* Mobile side-by-side menu toggle button */}
                <button
                  onClick={() => setIsMenuExpanded(!isMenuExpanded)}
                  className="lg:hidden py-2 px-3.5 bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transform active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0"
                >
                  <span>📋</span>
                  <span>{isMenuExpanded ? 'სარჩევის ჩაკეცვა ◀' : 'სარჩევის გაშლა ▶'}</span>
                </button>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 text-orange-755 border border-orange-150/55 rounded-xl text-[10px] font-extrabold uppercase leading-none self-start sm:sm:self-auto">
                📍 თამაში და სწავლა: {
                  activeTab === 'mathterms' ? '📚 მათემატიკური ლექსიკონი' :
                  activeTab === 'bookassessment' ? '✨ წიგნის შეფასების ინსტრუმენტები' :
                  activeTab === 'model' ? '🔵 წილადი - ნაწილების ჩაწერა' :
                  activeTab === 'subdivide' ? '🧮 წილადი - სხვადასხვა დაყოფა' :
                  activeTab === 'compare' ? '⚖️ ტოლი წილადები (ეკვივალენტობა)' :
                  activeTab === 'game' ? '🏆 თამაში (ტოლი წილადების დადგენა)' :
                  activeTab === 'writefraction' ? '✍️ თამაში, ჩაწერე წილადი' :
                  activeTab === 'comparescale' ? '⚖️ წილადების შედარება' :
                  activeTab === 'addsub' ? '➕➖ შეკრება-გამოკლება' :
                  activeTab === 'multiply' ? '✖️ გამრავლება' :
                  activeTab === 'division' ? '➗ გაყოფა' :
                  activeTab === 'thematictest' ? '✅ შეამოწმე შენი ცოდნა' :
                  activeTab === 'summativetest' ? '📝 შემაჯამებელი ტესტი' : '🏠 მთავარი გვერდი'
                }
              </div>
            </div>

            {/* Dynamic, eye-catching Title and Description Card on Top when tab is opened */}
            {activeTab && activeTab !== 'menu' && activeTab !== 'mathterms' && (
              <div className="w-full bg-white/75 backdrop-blur-md p-5 border border-white/90 rounded-[2rem] shadow-xs mb-6 select-none animate-fadeIn flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${
                    activeTab === 'model' ? 'from-amber-400 to-orange-500' :
                    activeTab === 'subdivide' ? 'from-orange-500 to-amber-600' :
                    activeTab === 'compare' ? 'from-emerald-400 to-teal-500' :
                    activeTab === 'game' ? 'from-red-400 to-rose-500' :
                    activeTab === 'writefraction' ? 'from-pink-400 to-rose-600' :
                    activeTab === 'comparescale' ? 'from-cyan-400 to-blue-500' :
                    activeTab === 'addsub' ? 'from-blue-400 to-indigo-500' :
                    activeTab === 'multiply' ? 'from-purple-400 to-pink-500' :
                    activeTab === 'bookassessment' ? 'from-teal-500 to-emerald-600' :
                    activeTab === 'thematictest' ? 'from-indigo-500 to-blue-600' :
                    activeTab === 'summativetest' ? 'from-amber-500 to-orange-500' :
                    'from-fuchsia-400 to-violet-500'
                  } text-white flex items-center justify-center text-lg shadow-sm font-bold shrink-0`}>
                    {
                      activeTab === 'model' ? '🔵' :
                      activeTab === 'subdivide' ? '🧮' :
                      activeTab === 'compare' ? '⚖️' :
                      activeTab === 'game' ? '🏆' :
                      activeTab === 'writefraction' ? '✍️' :
                      activeTab === 'comparescale' ? '⚖️' :
                      activeTab === 'addsub' ? '➕' :
                      activeTab === 'multiply' ? '✖️' :
                      activeTab === 'bookassessment' ? '✨' :
                      activeTab === 'thematictest' ? '🗂' :
                      activeTab === 'summativetest' ? '📝' : '➗'
                    }
                  </div>
                  <h2 className="text-base md:text-lg font-black text-slate-800 tracking-tight">
                    {
                      activeTab === 'model' ? 'წილადი - ნაწილების ჩაწერა' :
                      activeTab === 'subdivide' ? 'წილადი - სხვადასხვა ნაწილებად დაყოფა' :
                      activeTab === 'compare' ? 'ტოლი წილადები (ეკვივალენტობა)' :
                      activeTab === 'game' ? 'თამაში, ტოლი წილადების დადგენა' :
                      activeTab === 'writefraction' ? 'თამაში, ჩაწერე წილადი' :
                      activeTab === 'comparescale' ? 'წილადების შედარება' :
                      activeTab === 'addsub' ? 'შეკრება-გამოკლება' :
                      activeTab === 'multiply' ? 'გამრავლება' :
                      activeTab === 'bookassessment' ? 'წიგნის შეფასების ინსტრუმენტები' :
                      activeTab === 'thematictest' ? 'შეამოწმე შენი ცოდნა (თემატური ტესტი)' :
                      activeTab === 'summativetest' ? 'შემაჯამებელი ტესტი' : 'გაყოფა'
                    }
                  </h2>
                </div>
                <p className="text-[11px] md:text-xs text-slate-500 font-bold leading-relaxed max-w-4xl whitespace-pre-line">
                  {
                    activeTab === 'model' ? 'შექმენი სეგმენტები, აირჩიე რეალური ობიექტები (პიცა, ვაშლი, შოკოლადი ან მათემატიკური ფორმები), გააფერადე ნაწილები და მართე მრიცხველი და მნიშვნელი!' :
                    activeTab === 'subdivide' ? 'აირჩიე ნებისმიერი ფიგურა, დაყავი სასურველ ნაწილებად და შემდეგ დაფაზე მონიშნე მხოლოდ ერთი კონკრეტული ნაწილი, რათა ის უნიკალურად სხვადასხვა ზომის ნაჭრებად დაჰყო!' :
                    activeTab === 'compare' ? "ააშენე წილადების ფერადი კედელი; გამოიკვლიე ტოლი წილადები (ათწილადები, პროცენტები);\nდააწკაპუნეთ ზოლის ნაწილზე მის შესავსებად; მართვის პანელით მართე პარამეტერები;" :
                    activeTab === 'game' ? 'მოაწყე სწორი ნაჭრები და შეავსე მოთხოვნილი ფიგურები დროში. დააგროვე ქულები და დაადგინე ტოლი წილადები!' :
                    activeTab === 'writefraction' ? 'დააკვირდი ფერად ფიგურებს და თავალსაჩინო მინიშნებებს, დაითვალე გაფერადებული ნაწილები და ჩაწერე მრიცხველი და მნიშვნელი!' :
                    activeTab === 'comparescale' ? 'შეადარე სხვადასხვა წილადები ინტერაქტიული ორმხრივი სასწორის მეშვეობით და განსაზღვრე ტოლობა ან მეტობა-ნაკლებობა!' :
                    activeTab === 'addsub' ? 'შეაერთე სხვადასხვა წილადები ერთმანეთთან, იპოვე საერთო მნიშვნელი და შეკრიბე ან გამოაკელი ინტერაქტიული მოდელებით დაფაზე!' :
                    activeTab === 'multiply' ? 'გაიგე წილადების ნამრავლი ორგანზომილებიანი ბადის გაფერადების გზით, რაც მათემატიკას მარტივს და თვალსაჩინოს ხდის!' :
                    activeTab === 'bookassessment' ? 'აირჩიე წიგნის შეფასების შვიდი ვარიანტიდან ერთ-ერთი; შექმენი მოსწავლის ან მასწავლებლის ვერსია პასუხებით, განმარტებებითა და MAT რუბრიკით.' :
                    activeTab === 'thematictest' ? 'აირჩიე წილადების თემები, მიუთითე კითხვების რაოდენობა და დააგენერირე ტესტი. შეგიძლია ითამაშო საიტზე ან ჩამოტვირთო Word და PDF ფორმატებში!' :
                    activeTab === 'summativetest' ? 'აირჩიე IV ან VII თავის შემაჯამებელი ტესტი.' :
                    'გაყავი წილადი მთელ რიცხვზე ან სხვა წილადზე თვალსაჩინო და ინტერაქტიული მოდელებითა და სქემებით!'
                  }
                </p>
              </div>
            )}

            <AnimatePresence mode="wait">
              
              {/* TAB 1: ნაწილი, წილადის- მოდელი */}
              {activeTab === 'model' && (
              <motion.div
                key="model-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-6"
              >
                
                {/* Embedded spawning options card inside model canvas context */}
                <div className="glass-panel-heavy p-6 rounded-[2.5rem] bg-white/75 shadow-lg border border-white/90 flex flex-col gap-4">
                  
                  {/* Presets and clear canvas widget */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/5 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🎨</span>
                      <span className="text-xs font-black text-slate-800 uppercase tracking-wider select-none">
                        შეცვალე ხატვის ფერი:
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Interactive Presets directly on-tab */}
                      <div className="flex items-center gap-2 bg-white/60 p-1.5 border border-slate-200/80 rounded-xl shadow-inner select-none">
                        {[
                          { hex: '#60A5FA', nameKa: 'ცისფერი' },
                          { hex: '#F87171', nameKa: 'წითელი' },
                          { hex: '#34D399', nameKa: 'მწვანე' },
                          { hex: '#FBBF24', nameKa: 'ყვითელი' },
                          { hex: '#C084FC', nameKa: 'იასამნისფერი' },
                          { hex: '#FB923C', nameKa: 'ნარინჯისფერი' },
                        ].map((c) => (
                          <button
                            key={c.hex}
                            onClick={() => handleSelectColor(c.hex)}
                            className={`w-5.5 h-5.5 rounded-lg border-2 transition transform active:scale-90 ${
                              selectedColor === c.hex ? 'border-slate-850 scale-115 shadow-sm' : 'border-transparent hover:scale-105'
                            }`}
                            style={{ backgroundColor: c.hex }}
                            title={c.nameKa}
                          />
                        ))}
                      </div>

                      {/* Global Numbers toggle button */}
                      <button
                        onClick={handleToggleGlobalNumbers}
                        className={`py-1.5 px-3.5 transition duration-200 border rounded-xl text-[10px] font-black flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 select-none ${
                          globalShowNumbers
                            ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-700'
                            : 'bg-slate-100/70 hover:bg-slate-200/80 border-slate-200/60 text-slate-500'
                        }`}
                        title={globalShowNumbers ? "რიცხვების გამორთვა ყველა მოდელზე" : "რიცხვების ჩართვა ყველა მოდელზე"}
                      >
                        {globalShowNumbers ? '👁️ რიცხვები: ჩართულია' : '🙈 რიცხვები: გამორთულია'}
                      </button>

                      {/* Clean Slate Button */}
                      <button
                        onClick={handleClearCanvas}
                        className="py-1.5 px-3.5 bg-red-50 hover:bg-red-500 hover:text-white text-red-650 transition duration-200 border border-red-200/80 rounded-xl text-[10px] font-black flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 select-none"
                      >
                        🗑️ გაწმენდა
                      </button>
                    </div>
                  </div>

                  {/* Quick Shape Objects generator bar */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none select-none">
                      დაამატე ახალი მათემატიკური ან რეალური ობიექტი სამუშაოზე:
                    </span>

                    <div className="flex flex-wrap gap-2.5">
                      {[
                        { type: 'circle', label: 'წრე', emoji: '🔵' },
                        { type: 'rectangle', label: 'მართკუთხედი', emoji: '🟩' },
                        { type: 'square', label: 'კვადრატი', emoji: '🟩' },
                        { type: 'segment', label: 'მონაკვეთი', emoji: '📏' },
                        { type: 'numberline', label: 'სხივი', emoji: '📈' },
                        { type: 'hexagon', label: 'ექვსკუთხედი', emoji: '⬡' },
                        { type: 'pizza', label: 'პიცა', emoji: '🍕' },
                        { type: 'chocolate', label: 'შოკოლადი', emoji: '🍫' },
                        { type: 'apple', label: 'ვაშლი', emoji: '🍎' },
                      ].map((item) => (
                        <button
                          key={item.type}
                          onClick={() => handleSpawnItem(item.type as ShapeType)}
                          className="group py-2 px-3 bg-white hover:bg-orange-50/55 border border-slate-150 rounded-xl transition duration-200 flex items-center gap-2 transform active:scale-95 cursor-pointer shadow-xs select-none"
                        >
                          <span className="text-lg group-hover:scale-110 transition">{item.emoji}</span>
                          <span className="text-[10px] font-black text-slate-700">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Sub: Dynamic Sandbox Sandbox / Editor Worksheet */}
                <div className="w-full min-h-[500px] bg-white/35 backdrop-blur-md rounded-[2.5rem] border border-white/50 shadow-2xl p-6 md:p-8 flex flex-col items-center justify-start relative overflow-hidden">
                  
                  {/* Canvas Grid lines overlay */}
                  <div className="absolute inset-0 bg-canvas-grid opacity-10 pointer-events-none" />

                  {/* Single column vs double split layout tabs */}
                  <div className="flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/50 mb-6 z-20 shadow-inner scale-102 select-none">
                    <button
                      onClick={() => handleSetWorkspaceMode('single')}
                      className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                        workspaceMode === 'single'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                          : 'text-slate-500 hover:text-slate-805'
                      }`}
                    >
                      📺 1 მოდელი (ერთი სივრცე)
                    </button>
                    <button
                      onClick={() => handleSetWorkspaceMode('double')}
                      className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                        workspaceMode === 'double'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                          : 'text-slate-500 hover:text-slate-805'
                      }`}
                    >
                      ↔️ 2 მოდელი გვერდიგვერდ
                    </button>
                  </div>

                  {/* Dual Mode Active indicator panel */}
                  {workspaceMode === 'double' && (
                    <div className="w-full max-w-lg bg-orange-50/70 border border-orange-200/60 p-3 rounded-2xl mb-6 text-center text-[10.5px] font-black text-orange-850 flex items-center justify-center gap-2 shadow-inner z-10 select-none">
                      <span>💡</span>
                      <span>აქტიურია მოდელი {activeSlot === 'A' ? 'A (მარცხენა)' : 'B (მარჯვენა)'}. დააწკაპუნეთ ფორმას ასარჩევად.</span>
                    </div>
                  )}

                  {/* App Rendering Worksheet List Items */}
                  <div className="w-full relative z-10">
                    <div className={workspaceMode === 'single' ? 'max-w-4xl w-full mx-auto' : 'grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8 w-full'}>
                      {items.map((item) => {
                        const num = getItemNumerator(item);
                        const den = item.partsCount;
                        const isSlotA = item.id === 'A';
                        const isSlotB = item.id === 'B';
                        const isActive = (workspaceMode === 'single') || 
                                         (isSlotA && activeSlot === 'A') || 
                                         (isSlotB && activeSlot === 'B');

                        return (
                          <motion.div
                            layout
                            key={item.id}
                            onClick={() => {
                              if (workspaceMode === 'double') {
                                setActiveSlot(isSlotA ? 'A' : 'B');
                              }
                            }}
                            className={`relative glass-panel-heavy p-6 rounded-[2.5rem] bg-white/70 shadow-lg flex flex-col items-center justify-between transition-all duration-300 ${
                              workspaceMode === 'double' ? 'cursor-pointer' : ''
                            } ${
                              isActive
                                ? 'border-2 border-orange-400/80 shadow-[0_12px_30px_rgba(249,115,22,0.12)] bg-white/95 ring-4 ring-orange-100/50'
                                : 'border border-white/80 hover:bg-white/80 grayscale-[15%] opacity-85 hover:opacity-100 hover:grayscale-0'
                            }`}
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            
                            {workspaceMode === 'double' && (
                              <div className="w-full flex justify-center mb-1 select-none">
                                {isActive ? (
                                  <span className="px-3 py-0.5 text-[9px] font-black tracking-wider uppercase text-white bg-orange-500 rounded-full shadow-sm animate-pulse">
                                    ✨ აქტიური მოდელი {isSlotA ? 'ა' : 'ბ'}
                                  </span>
                                ) : (
                                  <span className="px-3 py-0.5 text-[9px] font-bold tracking-wider uppercase text-slate-500 bg-slate-100 rounded-full hover:bg-slate-200">
                                    მოდელი {isSlotA ? 'ა' : 'ბ'} • დააჭირე ასარჩევად
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="w-full border-b border-black/5 pb-2.5 mb-2 mt-1 px-1 flex flex-col items-center justify-center select-none">
                              {item.type === 'rectangle' || item.type === 'square' ? (
                                <div className="inline-flex items-center p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 shadow-xs mb-1">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSwitchShapeFamily(item.id, 'rectangle');
                                    }}
                                    className={`px-3.5 py-1 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                                      item.type === 'rectangle'
                                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200/90 scale-102'
                                        : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
                                    }`}
                                  >
                                    <span>🟩</span>
                                    <span>მართკუთხედი</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSwitchShapeFamily(item.id, 'square');
                                    }}
                                    className={`px-3.5 py-1 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                                      item.type === 'square'
                                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200/90 scale-102'
                                        : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
                                    }`}
                                  >
                                    <span>🟩</span>
                                    <span>კვადრატი</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="text-base font-black text-slate-800 tracking-tight block">
                                  {item.name}
                                </span>
                              )}
                              <div className="mt-0.5 font-mono text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                                მდგომარეობა: {num}/{den} ნაწილი
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadModelAsJpg(`model-svg-container-${item.id}`, `${item.name.replace(/\s+/g, '_')}_${num}_${den}.jpg`);
                                }}
                                className="mt-2 px-3 py-1 bg-indigo-50/85 hover:bg-indigo-600 hover:text-white text-indigo-700 border border-indigo-150 rounded-xl text-[10px] font-black flex items-center gap-1.5 shadow-2xs hover:shadow-xs transition duration-200 cursor-pointer active:scale-95"
                                title="ჩამოტვირთე მოდელი JPG ფორმატში"
                              >
                                📥 ჩამოტვირთვა (JPG)
                              </button>
                            </div>

                            <div className={`w-full flex ${
                              workspaceMode === 'single' 
                                ? 'flex-col sm:flex-row' 
                                : 'flex-col'
                            } items-center justify-around gap-6 py-4 px-2`}>
                              
                              <div id={`model-svg-container-${item.id}`} className="flex flex-col items-center gap-3">
                                {workspaceMode === 'single' && num > den && item.type !== 'segment' && item.type !== 'ruler' ? (
                                  <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 max-w-3xl mx-auto">
                                    {[0, 1, 2, 3, 4, 5].slice(0, Math.ceil(num / den)).map((w) => {
                                      const labelText = w === 0 ? "1-ლი მთელი" : w === 1 ? "მე-2 მთელი" : w === 2 ? "მე-3 მთელი" : w === 3 ? "მე-4 მთელი" : w === 4 ? "მე-5 მთელი" : "მე-6 მთელი";
                                      const bgClass = w === 0 ? "bg-slate-50/55 border-slate-200/40" : "bg-orange-50/20 border-orange-200/20";
                                      const textClass = w === 0 ? "text-slate-400" : "text-orange-500";
                                      return (
                                        <div key={w} className={`flex flex-col items-center p-3 sm:p-3.5 border rounded-[2rem] shadow-xs animate-fadeIn ${bgClass}`}>
                                          <div className={`flex items-center justify-center scale-95 sm:scale-100 select-none ${item.type === 'circle' ? '' : 'filter drop-shadow'}`}>
                                            <FractionShape
                                              type={item.type}
                                              partsCount={item.partsCount}
                                              selectedParts={item.selectedParts.slice(den * w, den * (w + 1))}
                                              color={item.color}
                                              partColors={item.partColors ? item.partColors.slice(den * w, den * (w + 1)) : undefined}
                                              size={135}
                                              onSliceClick={(index) => handleSliceStateUpdate(item.id, den * w + index)}
                                              spreadSelected={item.spreadSelected ?? false}
                                              interactive={true}
                                              orientation={item.orientation || 'vertical'}
                                              showPartsLabels={item.showPartsLabels ?? false}
                                              gridDivision={item.gridDivision ?? false}
                                              gridCols={item.gridCols ?? 3}
                                              gridRows={item.gridRows ?? 2}
                                              segmentArcStart={item.segmentArcStart !== undefined ? Math.max(0, item.segmentArcStart - den * w) : undefined}
                                              segmentArcEnd={item.segmentArcEnd !== undefined ? Math.max(0, item.segmentArcEnd - den * w) : undefined}
                                              segmentShowArc={item.segmentShowArc ?? true}
                                              segmentWidthMultiplier={item.segmentWidthMultiplier ?? 1.0}
                                              segmentShowPartLabels={item.segmentShowPartLabels ?? true}
                                              segmentShowTickLabels={item.segmentShowTickLabels ?? false}
                                              segmentShowArcLabel={item.segmentShowArcLabel ?? true}
                                              rulerLength={item.rulerLength}
                                              numberlinePoints={item.numberlinePoints}
                                              numberlineShowLabelsBelow={item.numberlineShowLabelsBelow}
                                              numberlineShowLabelsAbove={item.numberlineShowLabelsAbove}
                                              numberlineShowOne={item.numberlineShowOne ?? true}
                                              onArcChange={(start, end) => {
                                                setItems((prev) =>
                                                  prev.map((it) => {
                                                    if (it.id === item.id) {
                                                      const nextStart = start + den * w;
                                                      const nextEnd = end + den * w;
                                                      const newArr = [...it.selectedParts];
                                                      const totalParts = den * 6;
                                                      for (let s = 0; s < totalParts; s++) {
                                                        newArr[s] = (s >= nextStart && s < nextEnd);
                                                      }
                                                      return {
                                                        ...it,
                                                        segmentArcStart: nextStart,
                                                        segmentArcEnd: nextEnd,
                                                        selectedParts: newArr,
                                                      };
                                                    }
                                                    return it;
                                                  })
                                                );
                                              }}
                                            />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className={`flex items-center justify-center scale-105 select-none ${item.type === 'circle' ? '' : 'filter drop-shadow'}`}>
                                    <FractionShape
                                      type={item.type}
                                      partsCount={item.partsCount}
                                      selectedParts={
                                        (item.type === 'segment' || item.type === 'ruler')
                                          ? item.selectedParts
                                          : (workspaceMode === 'single' ? item.selectedParts.slice(0, den) : item.selectedParts)
                                      }
                                      color={item.color}
                                      partColors={item.partColors}
                                      size={workspaceMode === 'single' ? 220 : 160}
                                      onSliceClick={(index) => handleSliceStateUpdate(item.id, index)}
                                      spreadSelected={item.spreadSelected ?? false}
                                      interactive={true}
                                      orientation={item.orientation || 'vertical'}
                                      showPartsLabels={item.showPartsLabels ?? false}
                                      gridDivision={item.gridDivision ?? false}
                                      gridCols={item.gridCols ?? 3}
                                      gridRows={item.gridRows ?? 2}
                                      segmentArcStart={item.segmentArcStart}
                                      segmentArcEnd={item.segmentArcEnd}
                                      segmentShowArc={item.segmentShowArc ?? true}
                                      segmentWidthMultiplier={item.segmentWidthMultiplier ?? 1.0}
                                      segmentShowPartLabels={item.segmentShowPartLabels ?? true}
                                      segmentShowTickLabels={item.segmentShowTickLabels ?? false}
                                      segmentShowArcLabel={item.segmentShowArcLabel ?? true}
                                      rulerLength={item.rulerLength}
                                      numberlinePoints={item.numberlinePoints}
                                      numberlineShowLabelsBelow={item.numberlineShowLabelsBelow}
                                      numberlineShowLabelsAbove={item.numberlineShowLabelsAbove}
                                      numberlineShowOne={item.numberlineShowOne ?? true}
                                      wholesCount={
                                        (item.type === 'segment' || item.type === 'ruler')
                                          ? (workspaceMode === 'single' ? Math.max(1, Math.ceil(num / den)) : 1)
                                          : 1
                                      }
                                      onArcChange={(start, end) => {
                                        setItems((prev) =>
                                          prev.map((it) => {
                                            if (it.id === item.id) {
                                              const newArr = [...it.selectedParts];
                                              const maxS = (it.type === 'segment' || it.type === 'ruler')
                                                ? it.partsCount * 6
                                                : it.partsCount;
                                              for (let s = 0; s < maxS; s++) {
                                                newArr[s] = (s >= start && s < end);
                                              }
                                              return {
                                                ...it,
                                                segmentArcStart: start,
                                                segmentArcEnd: end,
                                                selectedParts: newArr,
                                              };
                                            }
                                            return it;
                                          })
                                        );
                                      }}
                                    />
                                  </div>
                                )}

                                {/* Ruler centimeter control pill directly under the shape */}
                                {item.type === 'ruler' && (
                                  <div className="flex items-center gap-4 bg-white border border-slate-200 shadow-xs px-3 py-1.5 rounded-full mt-3 select-none" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      onClick={() => {
                                        const currentLen = item.rulerLength ?? 1;
                                        if (currentLen > 1) {
                                          const nextLen = currentLen - 1;
                                          setItems((prev) =>
                                            prev.map((it) => (it.id === item.id ? { ...it, rulerLength: nextLen } : it))
                                          );
                                          triggerToast(`სახაზავის სიგრძე: ${nextLen} სმ 📏`);
                                        } else {
                                          triggerToast(`მინიმალური სიგრძეა 1 სმ!`);
                                        }
                                      }}
                                      className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold flex items-center justify-center cursor-pointer active:scale-90 text-sm transition-all"
                                    >
                                      -
                                    </button>
                                    <span className="font-black text-slate-700 font-sans text-xs tracking-wide">
                                      {item.rulerLength ?? 1} სმ
                                    </span>
                                    <button
                                      onClick={() => {
                                        const currentLen = item.rulerLength ?? 1;
                                        if (currentLen < 12) {
                                          const nextLen = currentLen + 1;
                                          setItems((prev) =>
                                            prev.map((it) => (it.id === item.id ? { ...it, rulerLength: nextLen } : it))
                                          );
                                          triggerToast(`სახაზავის სიგრძე: ${nextLen} სმ 📏`);
                                        } else {
                                          triggerToast(`მაქსიმალური სიგრძეა 12 სმ!`);
                                        }
                                      }}
                                      className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold flex items-center justify-center cursor-pointer active:scale-90 text-sm transition-all"
                                    >
                                      +
                                    </button>
                                  </div>
                                )}

                                <div className="flex flex-col items-center gap-1.5 mt-1 scale-95" onClick={(e) => e.stopPropagation()}>
                                  {(item.type === 'chocolate' || item.type === 'rectangle' || item.type === 'square') ? (
                                    <div className="flex flex-col items-center gap-2 bg-slate-50 border border-slate-200/80 p-2.5 text-center rounded-2xl w-[215px] shadow-sm select-none">
                                      <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={item.gridDivision ?? false}
                                          onChange={(e) => {
                                            const checked = e.target.checked;
                                            setItems((prev) =>
                                              prev.map((it) => {
                                                if (it.id === item.id) {
                                                  const cols = it.gridCols || 3;
                                                  const rows = it.gridRows || 2;
                                                  const nextPartsCount = checked ? cols * rows : 6;
                                                  const nextNum = Math.min(getItemNumerator(it), nextPartsCount);
                                                  const newArr = new Array(nextPartsCount).fill(false).map((_, i) => i < nextNum);
                                                  const oldColors = it.partColors || [];
                                                  const activeCol = it.activeDrawColor || it.color || '#3B82F6';
                                                  const newColors = new Array(nextPartsCount).fill(null).map((_, i) => (i < nextNum ? (oldColors[i] || activeCol) : null));
                                                  return {
                                                    ...it,
                                                    gridDivision: checked,
                                                    gridCols: cols,
                                                    gridRows: rows,
                                                    partsCount: nextPartsCount,
                                                    selectedParts: newArr,
                                                    partColors: newColors,
                                                  };
                                                }
                                                return it;
                                              })
                                            );
                                            triggerToast(
                                              checked
                                                ? 'მართობულად დაყოფა ჩაირთო! 🍪'
                                                : 'მართობულად დაყოფა გამოირთო!'
                                            );
                                          }}
                                          className="w-3.5 h-3.5 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                        />
                                        <span className="text-[10px] font-black text-slate-700">🍪 მართობულად დაყოფა</span>
                                      </label>

                                      {item.gridDivision ? (
                                        <div className="flex flex-col gap-1 w-full border-t border-slate-200/50 pt-1.5">
                                          <div className="flex items-center justify-between text-[9px] font-black text-slate-500">
                                            <span>სვეტები (↕️):</span>
                                            <div className="flex items-center gap-1">
                                              <button
                                                onClick={() => {
                                                  const currentCols = item.gridCols || 3;
                                                  if (currentCols > 1) {
                                                    const cols = currentCols - 1;
                                                    const rows = item.gridRows || 2;
                                                    const parts = cols * rows;
                                                    const nextNum = Math.min(getItemNumerator(item), parts);
                                                    const arr = new Array(parts).fill(false).map((_, i) => i < nextNum);
                                                    const oldColors = item.partColors || [];
                                                    const activeCol = item.activeDrawColor || item.color || '#3B82F6';
                                                    const newColors = new Array(parts).fill(null).map((_, i) => (i < nextNum ? (oldColors[i] || activeCol) : null));
                                                    setItems((prev) =>
                                                      prev.map((it) => (it.id === item.id ? { ...it, gridCols: cols, partsCount: parts, selectedParts: arr, partColors: newColors } : it))
                                                    );
                                                  }
                                                }}
                                                className="w-4 h-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold rounded flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
                                              >
                                                -
                                              </button>
                                              <span className="w-4 text-center font-mono font-black text-slate-800 text-[10px]">{item.gridCols || 3}</span>
                                              <button
                                                onClick={() => {
                                                  const currentCols = item.gridCols || 3;
                                                  if (currentCols < 10) {
                                                    const cols = currentCols + 1;
                                                    const rows = item.gridRows || 2;
                                                    const parts = cols * rows;
                                                    const nextNum = Math.min(getItemNumerator(item), parts);
                                                    const arr = new Array(parts).fill(false).map((_, i) => i < nextNum);
                                                    const oldColors = item.partColors || [];
                                                    const activeCol = item.activeDrawColor || item.color || '#3B82F6';
                                                    const newColors = new Array(parts).fill(null).map((_, i) => (i < nextNum ? (oldColors[i] || activeCol) : null));
                                                    setItems((prev) =>
                                                      prev.map((it) => (it.id === item.id ? { ...it, gridCols: cols, partsCount: parts, selectedParts: arr, partColors: newColors } : it))
                                                    );
                                                  }
                                                }}
                                                className="w-4 h-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold rounded flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
                                              >
                                                +
                                              </button>
                                            </div>
                                          </div>

                                          <div className="flex items-center justify-between text-[9px] font-black text-slate-500">
                                            <span>სტრიქონები (↔️):</span>
                                            <div className="flex items-center gap-1">
                                              <button
                                                onClick={() => {
                                                  const currentRows = item.gridRows || 2;
                                                  if (currentRows > 1) {
                                                    const rows = currentRows - 1;
                                                    const cols = item.gridCols || 3;
                                                    const parts = cols * rows;
                                                    const nextNum = Math.min(getItemNumerator(item), parts);
                                                    const arr = new Array(parts).fill(false).map((_, i) => i < nextNum);
                                                    const oldColors = item.partColors || [];
                                                    const activeCol = item.activeDrawColor || item.color || '#3B82F6';
                                                    const newColors = new Array(parts).fill(null).map((_, i) => (i < nextNum ? (oldColors[i] || activeCol) : null));
                                                    setItems((prev) =>
                                                      prev.map((it) => (it.id === item.id ? { ...it, gridRows: rows, partsCount: parts, selectedParts: arr, partColors: newColors } : it))
                                                    );
                                                  }
                                                }}
                                                className="w-4 h-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold rounded flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
                                              >
                                                -
                                              </button>
                                              <span className="w-4 text-center font-mono font-black text-slate-800 text-[10px]">{item.gridRows || 2}</span>
                                              <button
                                                onClick={() => {
                                                  const currentRows = item.gridRows || 2;
                                                  if (currentRows < 10) {
                                                    const rows = currentRows + 1;
                                                    const cols = item.gridCols || 3;
                                                    const parts = cols * rows;
                                                    const nextNum = Math.min(getItemNumerator(item), parts);
                                                    const arr = new Array(parts).fill(false).map((_, i) => i < nextNum);
                                                    const oldColors = item.partColors || [];
                                                    const activeCol = item.activeDrawColor || item.color || '#3B82F6';
                                                    const newColors = new Array(parts).fill(null).map((_, i) => (i < nextNum ? (oldColors[i] || activeCol) : null));
                                                    setItems((prev) =>
                                                      prev.map((it) => (it.id === item.id ? { ...it, gridRows: rows, partsCount: parts, selectedParts: arr, partColors: newColors } : it))
                                                    );
                                                  }
                                                }}
                                                className="w-4 h-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold rounded flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
                                              >
                                                +
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1.5 w-full border-t border-slate-200/50 pt-1.5 justify-around mt-0.5">
                                          <button
                                            onClick={() => handleOrientationChange(item.id, 'vertical')}
                                            className={`px-2 py-0.5 text-[8px] font-black rounded transition-all cursor-pointer ${
                                              (item.orientation || 'vertical') === 'vertical'
                                                ? 'bg-amber-600 text-white shadow-xs'
                                                : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                          >
                                            ↔️ სვეტი
                                          </button>
                                          <button
                                            onClick={() => handleOrientationChange(item.id, 'horizontal')}
                                            className={`px-2 py-0.5 text-[8px] font-black rounded transition-all cursor-pointer ${
                                              item.orientation === 'horizontal'
                                                ? 'bg-amber-600 text-white shadow-xs'
                                                : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                          >
                                            ↕️ სტრიქონი
                                          </button>
                                        </div>
                                      )}

                                      {/* რიცხვების ჩართვა და გამორთვა */}
                                      <div className="flex items-center justify-between w-full border-t border-slate-200/60 pt-2 px-1">
                                        <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                                          🔢 რიცხვები:
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const nextVal = !(item.showPartsLabels ?? false);
                                            setItems((prev) =>
                                              prev.map((it) => (it.id === item.id ? { ...it, showPartsLabels: nextVal } : it))
                                            );
                                            triggerToast(nextVal ? '🔢 რიცხვები ჩაირთო!' : '🙈 რიცხვები გამოირთო!');
                                          }}
                                          className={`px-2 py-0.5 text-[9px] font-black rounded-lg transition-all cursor-pointer border ${
                                            item.showPartsLabels
                                              ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                          }`}
                                        >
                                          {item.showPartsLabels ? 'ჩართულია' : 'გამორთულია'}
                                        </button>
                                      </div>

                                      {/* ფერების არჩევა (სხვადასხვა ნაწილები სხვადასხვა ფერით შევღებო; ლურჯი, ყვითელი, წითელი, მწვანე) */}
                                      <div className="flex flex-col items-center w-full border-t border-slate-200/60 pt-2 gap-1.5">
                                        <div className="flex items-center justify-between w-full px-1">
                                          <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                                            🎨 ფერის არჩევა:
                                          </span>
                                          <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                                            {RECTANGLE_COLORS.find(c => c.hex === (item.activeDrawColor || item.color || '#3B82F6'))?.name || 'ლურჯი'}
                                          </span>
                                        </div>
                                        <div className="flex items-center justify-around w-full py-0.5 px-0.5">
                                          {RECTANGLE_COLORS.map((c) => {
                                            const activeCol = item.activeDrawColor || item.color || '#3B82F6';
                                            const isSelected = activeCol === c.hex;
                                            return (
                                              <button
                                                key={c.hex}
                                                type="button"
                                                onClick={() => {
                                                  setItems((prev) =>
                                                    prev.map((it) => (it.id === item.id ? { ...it, activeDrawColor: c.hex } : it))
                                                  );
                                                  triggerToast(`არჩეულია ${c.name} ფერი!`);
                                                }}
                                                title={c.name}
                                                className={`w-7 h-7 rounded-full transition-all cursor-pointer border-2 shadow-xs flex items-center justify-center ${
                                                  isSelected
                                                    ? 'scale-115 border-slate-900 ring-2 ring-slate-400/80 shadow-md'
                                                    : 'border-white hover:scale-110 opacity-90 hover:opacity-100'
                                                }`}
                                                style={{ backgroundColor: c.hex }}
                                              >
                                                {isSelected && (
                                                  <span className={`text-[10px] font-black leading-none ${c.textDark ? 'text-slate-900' : 'text-white'}`}>✓</span>
                                                )}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </div>
                                  ) : null}

                                  {item.type === 'numberline' ? (
                                    <div className="flex flex-col items-center gap-2.5 bg-slate-50 border border-slate-200/85 p-3 rounded-2xl w-[215px] shadow-sm select-none animate-scaleUp">
                                      <span className="text-[10px] font-black text-slate-700 tracking-tight uppercase block pb-1 border-b border-slate-200/50 w-full text-center">
                                        📍 წერტილების დასმა
                                      </span>
                                      
                                      <div className="flex flex-wrap gap-1 justify-center py-1">
                                        {([
                                          { letter: 'A', coordinate: 1, active: false, color: '#EF4444' },
                                          { letter: 'B', coordinate: 2, active: false, color: '#3B82F6' },
                                          { letter: 'C', coordinate: 3, active: false, color: '#10B981' },
                                          { letter: 'D', coordinate: 4, active: false, color: '#F59E0B' },
                                          { letter: 'E', coordinate: 5, active: false, color: '#8B5CF6' },
                                          { letter: 'F', coordinate: 0, active: false, color: '#EC4899' },
                                        ]).map((pt) => {
                                          const currentPoints = item.numberlinePoints || [
                                            { letter: 'A', coordinate: 1, active: false, color: '#EF4444' },
                                            { letter: 'B', coordinate: 2, active: false, color: '#3B82F6' },
                                            { letter: 'C', coordinate: 3, active: false, color: '#10B981' },
                                            { letter: 'D', coordinate: 4, active: false, color: '#F59E0B' },
                                            { letter: 'E', coordinate: 5, active: false, color: '#8B5CF6' },
                                            { letter: 'F', coordinate: 0, active: false, color: '#EC4899' },
                                          ];
                                          const matchedPt = currentPoints.find(p => p.letter === pt.letter) || pt;
                                          const isPtActive = matchedPt.active;
                                          return (
                                            <button
                                              key={pt.letter}
                                              onClick={() => {
                                                const updated = currentPoints.map((p) =>
                                                  p.letter === pt.letter ? { ...p, active: !p.active } : p
                                                );
                                                setItems((prev) =>
                                                  prev.map((it) => (it.id === item.id ? { ...it, numberlinePoints: updated } : it))
                                                );
                                                triggerToast(`${pt.letter} წერტილი ${!isPtActive ? 'დაისვა სხივზე 📍' : 'მოიხსნა სხივიდან ❌'}`);
                                              }}
                                              style={{
                                                backgroundColor: isPtActive ? pt.color : '#FFFFFF',
                                                borderColor: pt.color,
                                                color: isPtActive ? '#FFFFFF' : pt.color,
                                              }}
                                              className="w-7 h-7 text-xs font-black rounded-full border-2 flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95 shadow-2xs"
                                            >
                                              {pt.letter}
                                            </button>
                                          );
                                        })}
                                      </div>

                                      <div className="flex flex-col items-start gap-1 w-full border-t border-slate-200/50 pt-2 pb-1 text-slate-700">
                                        <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold">
                                          <input
                                            type="checkbox"
                                            checked={item.numberlineShowLabelsBelow ?? true}
                                            onChange={(e) => {
                                              const checked = e.target.checked;
                                              setItems((prev) =>
                                                prev.map((it) => (it.id === item.id ? { ...it, numberlineShowLabelsBelow: checked } : it))
                                              );
                                            }}
                                            className="w-3.5 h-3.5 rounded text-blue-500 focus:ring-blue-400 cursor-pointer accent-blue-500"
                                          />
                                          <span>👇 წილადები დაბლა</span>
                                        </label>

                                        <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold">
                                          <input
                                            type="checkbox"
                                            checked={item.numberlineShowLabelsAbove ?? false}
                                            onChange={(e) => {
                                              const checked = e.target.checked;
                                              setItems((prev) =>
                                                prev.map((it) => (it.id === item.id ? { ...it, numberlineShowLabelsAbove: checked } : it))
                                              );
                                            }}
                                            className="w-3.5 h-3.5 rounded text-blue-500 focus:ring-blue-400 cursor-pointer accent-blue-500"
                                          />
                                          <span>👆 წილადები მაღლა</span>
                                        </label>

                                        <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold">
                                          <input
                                            type="checkbox"
                                            checked={item.numberlineShowOne ?? true}
                                            onChange={(e) => {
                                              const checked = e.target.checked;
                                              setItems((prev) =>
                                                prev.map((it) => (it.id === item.id ? { ...it, numberlineShowOne: checked } : it))
                                              );
                                            }}
                                            className="w-3.5 h-3.5 rounded text-blue-500 focus:ring-blue-400 cursor-pointer accent-blue-500"
                                          />
                                          <span>🔢 1-იანის ჩვენება</span>
                                        </label>
                                      </div>

                                      <div className="flex flex-col gap-1.5 w-full border-t border-slate-200/60 pt-2 text-left">
                                        {!(item.numberlinePoints || []).some(p => p.active) ? (
                                          <span className="text-[9px] text-slate-400 font-bold block text-center py-1">
                                            აირჩიე ასო წერტილის დასასმელად!
                                          </span>
                                        ) : (
                                          (item.numberlinePoints || []).filter(p => p.active).map((pt) => {
                                            const displayFraction = pt.coordinate === 0 ? '0' : pt.coordinate === item.partsCount ? (item.numberlineShowOne ?? true ? '1' : `${item.partsCount}/${item.partsCount}`) : `${pt.coordinate}/${item.partsCount}`;
                                            return (
                                              <div key={pt.letter} className="flex items-center justify-between bg-white border border-slate-200 p-1.5 rounded-xl text-[10px] gap-1 shadow-3xs animate-fadeIn">
                                                <span className="font-extrabold px-1.5 text-center min-w-[14px]" style={{ color: pt.color }}>
                                                  {pt.letter}
                                                </span>
                                                
                                                <span className="font-mono font-black text-slate-650 text-[10.5px]">
                                                  {displayFraction}
                                                </span>

                                                <div className="flex items-center gap-1">
                                                  <button
                                                    onClick={() => {
                                                      const currentPoints = item.numberlinePoints || [];
                                                      const updated = currentPoints.map((p) => {
                                                        if (p.letter === pt.letter) {
                                                          const nextCoord = Math.max(0, p.coordinate - 1);
                                                          return { ...p, coordinate: nextCoord };
                                                        }
                                                        return p;
                                                      });
                                                      setItems((prev) =>
                                                        prev.map((it) => (it.id === item.id ? { ...it, numberlinePoints: updated } : it))
                                                      );
                                                    }}
                                                    className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded flex items-center justify-center cursor-pointer active:scale-90"
                                                  >
                                                    -
                                                  </button>

                                                  <select
                                                    value={pt.coordinate}
                                                    onChange={(e) => {
                                                      const nextCoord = parseInt(e.target.value, 10);
                                                      const currentPoints = item.numberlinePoints || [];
                                                      const updated = currentPoints.map((p) => {
                                                        if (p.letter === pt.letter) {
                                                          return { ...p, coordinate: nextCoord };
                                                        }
                                                        return p;
                                                      });
                                                      setItems((prev) =>
                                                        prev.map((it) => (it.id === item.id ? { ...it, numberlinePoints: updated } : it))
                                                      );
                                                    }}
                                                    className="px-1 py-0.5 text-[9px] font-black border border-slate-200 rounded-md bg-white text-slate-700 cursor-pointer focus:outline-none"
                                                  >
                                                    {Array.from({ length: item.partsCount + 1 }).map((_, i) => (
                                                      <option key={i} value={i}>
                                                        {i === 0 ? '0' : i === item.partsCount ? (item.numberlineShowOne ?? true ? '1' : `${i}/${item.partsCount}`) : `${i}/${item.partsCount}`}
                                                      </option>
                                                    ))}
                                                  </select>

                                                  <button
                                                    onClick={() => {
                                                      const currentPoints = item.numberlinePoints || [];
                                                      const updated = currentPoints.map((p) => {
                                                        if (p.letter === pt.letter) {
                                                          const nextCoord = Math.min(item.partsCount, p.coordinate + 1);
                                                          return { ...p, coordinate: nextCoord };
                                                        }
                                                        return p;
                                                      });
                                                      setItems((prev) =>
                                                        prev.map((it) => (it.id === item.id ? { ...it, numberlinePoints: updated } : it))
                                                      );
                                                    }}
                                                    className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded flex items-center justify-center cursor-pointer active:scale-90"
                                                  >
                                                    +
                                                  </button>
                                                </div>
                                              </div>
                                            );
                                          })
                                        )}
                                      </div>
                                    </div>
                                  ) : null}

                                  {item.type === 'segment' || item.type === 'ruler' ? (
                                    <div className="flex flex-col items-center gap-2 bg-slate-50 border border-slate-200/80 p-2 text-center rounded-2xl w-[215px] shadow-sm select-none animate-scaleUp">
                                      {/* Row with the checkbox and label 'მონაკვეთის/სახაზავის პანელი' */}
                                      <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={item.showSegmentPanel ?? true}
                                          onChange={(e) => {
                                            const checked = e.target.checked;
                                            setItems((prev) =>
                                              prev.map((it) => (it.id === item.id ? { ...it, showSegmentPanel: checked } : it))
                                            );
                                            triggerToast(
                                              checked
                                                ? item.type === 'ruler'
                                                  ? 'სახაზავის პანელი ჩაირთო! 📐'
                                                  : 'მონაკვეთის პანელი ჩაირთო! 📏'
                                                : item.type === 'ruler'
                                                  ? 'სახაზავის პანელი გამოირთო!'
                                                  : 'მონაკვეთის პანელი გამოირთო!'
                                            );
                                          }}
                                          className="w-3.5 h-3.5 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                        />
                                        <span className="text-[10px] font-black text-slate-700">
                                          {item.type === 'ruler' ? '📐 სახაზავის პანელი' : '📏 მონაკვეთის პანელი'}
                                        </span>
                                      </label>

                                      {(item.showSegmentPanel ?? true) && (
                                        <div className="flex flex-col items-center gap-2.5 w-full border-t border-slate-200/50 pt-2 text-center animate-scaleDown">
                                          {/* Controls to specify part (Start to End Tick) */}
                                          <div className="flex flex-col gap-2 w-full text-left">
                                            <div className="flex items-center justify-between">
                                              <span className="text-[9.5px] font-black text-slate-550">დასაწყისი:</span>
                                              <select
                                                value={item.segmentArcStart ?? 0}
                                                onChange={(e) => {
                                                  const nextStart = parseInt(e.target.value, 10);
                                                  const currentEnd = item.segmentArcEnd ?? item.partsCount;
                                                  const nextEnd = Math.max(nextStart + 1, currentEnd);
                                                  
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        const newArr = [...it.selectedParts];
                                                        for (let s = 0; s < it.partsCount; s++) {
                                                          newArr[s] = (s >= nextStart && s < nextEnd);
                                                        }
                                                        return {
                                                          ...it,
                                                          segmentArcStart: nextStart,
                                                          segmentArcEnd: nextEnd,
                                                          selectedParts: newArr,
                                                        };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                }}
                                                className="px-1.5 py-0.5 text-[9.5px] font-bold border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400 cursor-pointer"
                                              >
                                                {Array.from({ length: item.partsCount }).map((_, i) => (
                                                  <option key={i} value={i}>წერტილი {i}</option>
                                                ))}
                                              </select>
                                            </div>

                                            <div className="flex items-center justify-between">
                                              <span className="text-[9.5px] font-black text-slate-550">დასასრული:</span>
                                              <select
                                                value={item.segmentArcEnd ?? item.partsCount}
                                                onChange={(e) => {
                                                  const nextEnd = parseInt(e.target.value, 10);
                                                  const currentStart = item.segmentArcStart ?? 0;
                                                  const nextStart = Math.min(nextEnd - 1, currentStart);
                                                  
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        const newArr = [...it.selectedParts];
                                                        for (let s = 0; s < it.partsCount; s++) {
                                                          newArr[s] = (s >= nextStart && s < nextEnd);
                                                        }
                                                        return {
                                                          ...it,
                                                          segmentArcStart: nextStart,
                                                          segmentArcEnd: nextEnd,
                                                          selectedParts: newArr,
                                                        };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                }}
                                                className="px-1.5 py-0.5 text-[9.5px] font-bold border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400 cursor-pointer"
                                              >
                                                {Array.from({ length: item.partsCount }).map((_, i) => (
                                                  <option key={i + 1} value={i + 1}>წერტილი {i + 1}</option>
                                                ))}
                                              </select>
                                            </div>
                                          </div>

                                          {/* Quick helpers/buttons to make it incredibly engaging */}
                                          <div className="flex flex-col gap-1 w-full border-t border-orange-200/25 pt-2 text-left">
                                            <span className="text-[9px] font-bold text-slate-400">სწრაფი მონიშვნა:</span>
                                            <div className="flex flex-wrap gap-1">
                                              {[
                                                { label: 'ნახევარი', start: 0, end: Math.max(1, Math.round(item.partsCount / 2)) },
                                                { label: 'მთელი', start: 0, end: item.partsCount },
                                              ].map((preset, idx) => (
                                                <button
                                                  key={idx}
                                                  onClick={() => {
                                                    setItems((prev) =>
                                                      prev.map((it) => {
                                                        if (it.id === item.id) {
                                                          const newArr = [...it.selectedParts];
                                                          for (let s = 0; s < it.partsCount; s++) {
                                                            newArr[s] = (s >= preset.start && s < preset.end);
                                                          }
                                                          return {
                                                            ...it,
                                                            segmentArcStart: preset.start,
                                                            segmentArcEnd: preset.end,
                                                            selectedParts: newArr,
                                                          };
                                                        }
                                                        return it;
                                                      })
                                                    );
                                                    triggerToast(`მოვნიშნეთ დიაპაზონი და გავაფერადეთ ✨`);
                                                  }}
                                                  className="px-2 py-0.5 bg-white border border-orange-100 hover:bg-orange-50 hover:text-orange-600 text-[8.5px] font-black text-slate-600 rounded-md transition-all cursor-pointer active:scale-95 text-center flex-1"
                                                >
                                                  {preset.label}
                                                </button>
                                              ))}
                                            </div>
                                          </div>

                                          {/* დამატებითი პარამეტრები */}
                                          <div className="flex flex-col gap-1.5 w-full border-t border-orange-200/25 pt-2 text-left">
                                            <span className="text-[9px] font-black uppercase text-orange-600/80 tracking-wider">⚙️ პარამეტრები:</span>
                                            
                                            {/* მოდელის სიგრძე */}
                                            <div className="flex items-center justify-between">
                                              <span className="text-[9.5px] font-black text-slate-550">📏 სიგრძე:</span>
                                              <select
                                                value={item.segmentWidthMultiplier ?? 1.0}
                                                onChange={(e) => {
                                                  const nextMult = parseFloat(e.target.value);
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        return { ...it, segmentWidthMultiplier: nextMult };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                  triggerToast(`შეიცვალა მოდელის სიგრძე! 📏`);
                                                }}
                                                className="px-1.5 py-0.5 text-[9.5px] font-bold border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-400 cursor-pointer"
                                              >
                                                <option value="0.7">მოკლე (0.7x)</option>
                                                <option value="1.0">სტანდარტული (1.0x)</option>
                                                <option value="1.3">გრძელი (1.3x)</option>
                                                <option value="1.6">ძალიან გრძელი (1.6x)</option>
                                              </select>
                                            </div>

                                            {/* ისრის ჩართვა/გამორთვა */}
                                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                              <input
                                                type="checkbox"
                                                checked={item.segmentShowArc ?? true}
                                                onChange={(e) => {
                                                  const checked = e.target.checked;
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        return { ...it, segmentShowArc: checked };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                  triggerToast(checked ? 'რკალი და ისარი ჩაირთო! 🏹' : 'რკალი და ისარი გამოირთო!');
                                                }}
                                                className="w-3.5 h-3.5 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                              />
                                              <span className="text-[9.5px] font-black text-slate-700">🏹 ისრის ჩვენება</span>
                                            </label>

                                            {/* ისარზე წილადის დაწერა */}
                                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                              <input
                                                type="checkbox"
                                                checked={item.segmentShowArcLabel ?? true}
                                                onChange={(e) => {
                                                  const checked = e.target.checked;
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        return { ...it, segmentShowArcLabel: checked };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                  triggerToast(checked ? 'ისარზე წილადი გამოჩნდება ✍️' : 'ისარზე წილადი დაიმალა');
                                                }}
                                                className="w-3.5 h-3.5 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                              />
                                              <span className="text-[9.5px] font-black text-slate-700">✍️ ისარზე წილადი</span>
                                            </label>

                                            {/* ცალკე ნაწილების აღნიშვნა (1/N) */}
                                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                              <input
                                                type="checkbox"
                                                checked={item.segmentShowPartLabels ?? true}
                                                onChange={(e) => {
                                                  const checked = e.target.checked;
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        return { ...it, segmentShowPartLabels: checked };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                  triggerToast(checked ? 'ნაწილების აღნიშვნები გამოჩნდა! 🏷️' : 'ნაწილების აღნიშვნები დაიმალა');
                                                }}
                                                className="w-3.5 h-3.5 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                              />
                                              <span className="text-[9.5px] font-black text-slate-700">🏷️ თითო ნაწილზე 1/{item.partsCount}</span>
                                            </label>

                                            {/* კოორდინატების (0, 1/N, ..., 1) ჩვენება */}
                                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                              <input
                                                type="checkbox"
                                                checked={item.segmentShowTickLabels ?? false}
                                                onChange={(e) => {
                                                  const checked = e.target.checked;
                                                  setItems((prev) =>
                                                    prev.map((it) => {
                                                      if (it.id === item.id) {
                                                        return { ...it, segmentShowTickLabels: checked };
                                                      }
                                                      return it;
                                                    })
                                                  );
                                                  triggerToast(checked ? 'კოორდინატები ჩაირთო! 📍' : 'კოორდინატები გამოირთო!');
                                                }}
                                                className="w-3.5 h-3.5 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                              />
                                              <span className="text-[9.5px] font-black text-slate-700">📍 კოორდინატები (0, 1/N...)</span>
                                            </label>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  ) : null}
                                </div>
                              </div>

                              <div className="scale-105 filter drop-shadow hover:scale-108 transition-transform duration-300" onClick={(e) => e.stopPropagation()}>
                                <FractionController
                                  numerator={num}
                                  denominator={den}
                                  maxNumerator={workspaceMode === 'single' ? den * 6 : den}
                                  onNumeratorChange={(nextNum) => handleNumeratorChange(item.id, nextNum)}
                                  onDenominatorChange={(nextDen) => handleDenominatorChange(item.id, nextDen)}
                                />
                              </div>

                            </div>

                            <div className="w-full mt-4 flex flex-col items-center gap-2 border-t border-slate-200/50 pt-3 bg-slate-50/80 p-3 rounded-2xl border border-dashed border-slate-200" onClick={(e) => e.stopPropagation()}>
                              <div className="w-full flex items-center justify-between px-1">
                                <div className="w-16 sm:w-20 shrink-0" />
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center flex-1 select-none">
                                  ⚙️ დამხმარე პანელი
                                </div>
                                <button
                                  onClick={() => handleToggleCollapse(item.id, !item.collapsed)}
                                  className={`p-1 px-2 rounded-lg border flex items-center justify-center transition-all duration-200 cursor-pointer shadow-xs active:scale-95 shrink-0 select-none ${
                                    !item.collapsed
                                      ? 'bg-orange-50 border-orange-200/60 text-orange-600 hover:bg-orange-100/65'
                                      : 'bg-slate-100 border-slate-200/60 text-slate-500 hover:bg-slate-200/80'
                                  }`}
                                  title={!item.collapsed ? 'ჩაკეცვა' : 'გამოჩენა'}
                                >
                                  <span className="text-[9px] font-black flex items-center gap-1 whitespace-nowrap">
                                    {!item.collapsed ? '👁️ ჩაკეცვა' : '👁️ გამოჩენა'}
                                  </span>
                                </button>
                              </div>

                              {!item.collapsed && (
                                <div className="flex flex-wrap items-center justify-center gap-4 border-t border-slate-200/30 w-full pt-2.5 animate-scaleUp">
                                  <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={item.showNumberLine ?? true}
                                      onChange={(e) => handleToggleNumberLine(item.id, e.target.checked)}
                                      className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                    />
                                    <span className="text-[11px] font-black text-slate-600">წილადი რიცხვით სხივზე</span>
                                  </label>

                                  <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={item.showEquivalents ?? true}
                                      onChange={(e) => handleToggleEquivalents(item.id, e.target.checked)}
                                      className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                    />
                                    <span className="text-[11px] font-black text-slate-600">ეკვივალენტური წილადები</span>
                                  </label>
                                  
                                  <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={item.showPartsLabels ?? false}
                                      onChange={(e) => handleTogglePartsLabels(item.id, e.target.checked)}
                                      className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                    />
                                    <span className="text-[11px] font-black text-slate-600">ნაწილები</span>
                                  </label>

                                  <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={item.showNumbers ?? true}
                                      onChange={(e) => handleToggleNumbers(item.id, e.target.checked)}
                                      className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                    />
                                    <span className="text-[11px] font-black text-slate-600">რიცხვების ჩვენება</span>
                                  </label>

                                  <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={item.spreadSelected ?? false}
                                      onChange={(e) => handleToggleSpreadSelected(item.id, e.target.checked)}
                                      className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-400 cursor-pointer"
                                    />
                                    <span className="text-[11px] font-black text-orange-600">განცალკევება ✂️</span>
                                  </label>
                                </div>
                              )}
                            </div>

                            {!item.collapsed && (
                              <div className="w-full mt-4 flex flex-col gap-4 animate-fadeIn">
                                {(item.showNumberLine ?? true) && (
                                  <div className="animate-scaleUp bg-white p-4.5 rounded-[1.75rem] border border-slate-100 flex flex-col items-center gap-2.5">
                                    <div id={`numberline-svg-container-${item.id}`} className="flex justify-center items-center">
                                      <FractionMathLine
                                        numerator={num}
                                        denominator={den}
                                        color={item.color}
                                        width={workspaceMode === 'single' ? 440 : 310}
                                      />
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        downloadModelAsJpg(`numberline-svg-container-${item.id}`, `რიცხვითი_სხივი_${num}_${den}.jpg`);
                                      }}
                                      className="py-1 px-3 bg-slate-50 hover:bg-indigo-600 hover:text-white text-slate-500 border border-slate-200 rounded-xl text-[9.5px] font-black flex items-center gap-1.5 transition duration-200 cursor-pointer active:scale-95 shadow-2xs"
                                    >
                                      📥 სხივის ჩამოტვირთვა (JPG)
                                    </button>
                                  </div>
                                )}

                                {(item.showEquivalents ?? true) && (
                                  <div className="animate-scaleUp">
                                    <FractionDisplay
                                      numerator={num}
                                      denominator={den}
                                      highlightColor={item.color}
                                      type={item.type}
                                      orientation={item.orientation || 'vertical'}
                                      gridDivision={item.gridDivision ?? false}
                                      gridCols={item.gridCols ?? 3}
                                      gridRows={item.gridRows ?? 2}
                                      showNumbers={item.showNumbers ?? true}
                                    />
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="mt-4 text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none pt-1 select-none">
                              💡 დააწკაპუნე ნაჭრებს მათ გასაფერადებლად / ასარჩევად
                            </div>

                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </motion.div>
            )}

            {/* TAB: სხვადასხვა დაყოფა */}
            {activeTab === 'subdivide' && (
              <motion.div
                key="subdivide-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full flex flex-col gap-5 animate-fadeIn"
              >
                <FractionSubdivision />
              </motion.div>
            )}

            {/* TAB: ტოლი წილადები (ეკვივალენტობა) */}
            {activeTab === 'compare' && (
              <motion.div
                key="compare-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-5 w-full"
              >
                <FractionEquivalenceWall />
              </motion.div>
            )}

            {/* TAB: წილადების შედარება */}
            {activeTab === 'comparescale' && (
              <motion.div
                key="comparescale-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <CompareScale />
              </motion.div>
            )}

            {/* TAB: შეკრება გამოკლება */}
            {activeTab === 'addsub' && (
              <motion.div
                key="addsub-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <FractionOperations />
              </motion.div>
            )}

            {/* TAB: გამრავლება */}
            {activeTab === 'multiply' && (
              <motion.div
                key="multiply-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <FractionMultiplication />
              </motion.div>
            )}

            {/* TAB: გაყოფა */}
            {activeTab === 'division' && (
              <motion.div
                key="division-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <FractionDivision />
              </motion.div>
            )}

            {/* TAB 5: თამაში */}
            {activeTab === 'game' && (
              <motion.div
                key="game-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full flex flex-col gap-5"
              >
                {/* Secondary Sub-panel toggle */}
                <div className="flex bg-white/85 backdrop-blur-md p-1.5 border border-slate-250/60 shadow-xs max-w-[420px] mx-auto justify-around gap-1.5 rounded-2xl select-none">
                  <button
                    onClick={() => setGameSubTab('balance')}
                    className={`py-1.5 px-4.5 text-[11px] font-black rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                      gameSubTab === 'balance'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-805'
                    }`}
                  >
                    ⚖️ წილადების შედარება (სასწორი)
                  </button>
                  <button
                    onClick={() => setGameSubTab('puzzle')}
                    className={`py-1.5 px-4.5 text-[11px] font-black rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                      gameSubTab === 'puzzle'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-805'
                    }`}
                  >
                    🧩 მთელის შევსება
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {gameSubTab === 'balance' ? (
                    <motion.div key="balance-panel-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
                      <BalanceScaleGame />
                    </motion.div>
                  ) : (
                    <motion.div key="puzzle-panel-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
                      <PuzzleChallenge />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* TAB: ჩაწერე წილადი */}
            {activeTab === 'writefraction' && (
              <motion.div
                key="writefraction-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <WriteFractionGame />
              </motion.div>
            )}

            {/* TAB: თემატური ტესტი */}
            {activeTab === 'bookassessment' && (
              <motion.div
                key="bookassessment-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <BookAssessmentTools />
              </motion.div>
            )}

            {/* TAB: თემატური ტესტი */}
            {activeTab === 'thematictest' && (
              <motion.div
                key="thematictest-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <Thematic />
              </motion.div>
            )}

            {/* TAB: შემაჯამებელი ტესტი */}
            {activeTab === 'summativetest' && (
              <motion.div
                key="summativetest-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <FractionBookAssessmentView scope="summative" />
              </motion.div>
            )}

            {/* TAB: შესავალი */}
            {activeTab === 'mathterms' && (
              <motion.div
                key="mathterms-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <MathTerms />
              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </div>
      )}

      {/* Simple application footer credit */}
      <footer className="w-full text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider relative z-10 my-4 select-none">
        🇬🇪 დამზადებულია მათემატიკის პატარა მკვლევარებისთვის • მრავალფეროვანი წილადები
      </footer>

    </div>
  );
}
