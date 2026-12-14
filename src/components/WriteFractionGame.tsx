import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Trophy, Sparkles, RefreshCw, Star, CheckCircle, AlertCircle, Play } from 'lucide-react';
import { FractionShape } from './FractionShape';
import { ShapeType } from '../types';

interface GameTask {
  shape: ShapeType;
  denominator: number;
  numerator: number;
  gridDivision?: boolean;
  gridCols?: number;
  gridRows?: number;
}

interface CompareTask {
  shape: ShapeType;
  denominatorL: number;
  numeratorL: number;
  denominatorR: number;
  numeratorR: number;
  gridDivisionL?: boolean;
  gridColsL?: number;
  gridRowsL?: number;
  gridDivisionR?: boolean;
  gridColsR?: number;
  gridRowsR?: number;
}

// Sound effects generator using Web Audio API
const safePlaySound = (type: 'success' | 'fail') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    if (type === 'success') {
      // Pleasant ding-ding synth chord
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 chord
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.15, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.6);
      });
    } else {
      // Gentle soft error buzz
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.25);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  } catch (e) {
    console.error("Web Audio API not supported or blocked", e);
  }
};

export const WriteFractionGame: React.FC = () => {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [subTab, setSubTab] = useState<'write' | 'compare'>('write');
  const [score, setScore] = useState<number>(0);
  const [questionCount, setQuestionCount] = useState<number>(1);
  
  // Single task state
  const [currentTask, setCurrentTask] = useState<GameTask | null>(null);
  const [inputNum, setInputNum] = useState<string>('');
  const [inputDen, setInputDen] = useState<string>('');

  // Compare task state
  const [compareTask, setCompareTask] = useState<CompareTask | null>(null);
  const [leftInputNum, setLeftInputNum] = useState<string>('');
  const [leftInputDen, setLeftInputDen] = useState<string>('');
  const [rightInputNum, setRightInputNum] = useState<string>('');
  const [rightInputDen, setRightInputDen] = useState<string>('');
  const [chosenOperator, setChosenOperator] = useState<'' | '<' | '>' | '='>('');
  
  // Game states
  const [hasChecked, setHasChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [starsProgress, setStarsProgress] = useState<boolean[]>([false, false, false, false, false]);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Generate a random task based on current level (For write mode)
  const generateTask = (currentLevel: 1 | 2 | 3): GameTask => {
    const shapes: ShapeType[] = ['circle', 'rectangle', 'square', 'segment'];
    const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
    
    let den = 4;
    let num = 1;
    let gridDivision = false;
    let gridCols = 3;
    let gridRows = 2;

    if (currentLevel === 1) {
      // Level 1: Proper fractions
      const possibleDens = [2, 3, 4, 5, 6, 8, 10];
      den = possibleDens[Math.floor(Math.random() * possibleDens.length)];
      num = 1 + Math.floor(Math.random() * (den - 1));
    } else if (currentLevel === 2) {
      // Level 2: Improper fractions
      const possibleDens = [2, 3, 4, 5];
      den = possibleDens[Math.floor(Math.random() * possibleDens.length)];
      
      const maxWholes = randomShape === 'segment' ? 1 : 3;
      const minNum = den;
      const maxNum = den * maxWholes;
      num = minNum + Math.floor(Math.random() * (maxNum - minNum + 1));
      
      if (num > 18) num = 18;
    } else {
      // Level 3: Harder grid representations
      const useGrid = (randomShape === 'rectangle' || randomShape === 'square') && Math.random() > 0.3;
      if (useGrid) {
        gridDivision = true;
        gridCols = 3 + Math.floor(Math.random() * 2);
        gridRows = 2 + Math.floor(Math.random() * 2);
        den = gridCols * gridRows;
        num = 1 + Math.floor(Math.random() * (den * 2 - 1));
      } else {
        const possibleDens = [5, 6, 8, 10, 12];
        den = possibleDens[Math.floor(Math.random() * possibleDens.length)];
        const isImproper = Math.random() > 0.4;
        const maxWholes = randomShape === 'segment' ? 1 : 2;
        num = isImproper 
          ? den + Math.floor(Math.random() * (den * maxWholes - den))
          : 1 + Math.floor(Math.random() * (den - 1));
      }
    }

    return {
      shape: randomShape,
      denominator: den,
      numerator: num,
      gridDivision,
      gridCols,
      gridRows
    };
  };

  // Generate a random comparing task based on level
  const generateCompareTask = (currentLevel: 1 | 2 | 3): CompareTask => {
    const shapes: ShapeType[] = ['circle', 'rectangle', 'square', 'segment'];
    const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
    
    let denL = 4;
    let numL = 1;
    let denR = 4;
    let numR = 2;
    
    let gridDivisionL = false;
    let gridColsL = 3;
    let gridRowsL = 2;
    
    let gridDivisionR = false;
    let gridColsR = 3;
    let gridRowsR = 2;

    if (currentLevel === 1) {
      // Level 1: Same denominators, proper fractions (easy)
      const possibleDens = [2, 3, 4, 5, 6, 8];
      denL = possibleDens[Math.floor(Math.random() * possibleDens.length)];
      denR = denL; 
      
      const nums = Array.from({ length: denL - 1 }, (_, i) => i + 1);
      if (nums.length >= 2) {
        const idx1 = Math.floor(Math.random() * nums.length);
        numL = nums[idx1];
        nums.splice(idx1, 1);
        numR = nums[Math.floor(Math.random() * nums.length)];
      } else {
        numL = 1;
        numR = 2;
        denL = 3;
        denR = 3;
      }
    } else if (currentLevel === 2) {
      // Level 2: Same numerators but different denominators, or easy distinct values
      const choice = Math.random() < 0.5;
      if (choice) {
        const possibleDens = [2, 3, 4, 5, 6];
        const idx1 = Math.floor(Math.random() * possibleDens.length);
        denL = possibleDens[idx1];
        const restDens = possibleDens.filter(d => d !== denL);
        denR = restDens[Math.floor(Math.random() * restDens.length)];
        
        const maxNum = Math.min(denL, denR) - 1;
        numL = Math.max(1, Math.floor(Math.random() * maxNum));
        numR = numL;
      } else {
        const possibleFractions = [
          { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 },
          { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 }, { n: 3, d: 5 }
        ];
        const f1 = possibleFractions[Math.floor(Math.random() * possibleFractions.length)];
        denL = f1.d;
        numL = f1.n;
        
        const rest = possibleFractions.filter(f => f.d !== denL || f.n !== numL);
        const f2 = rest[Math.floor(Math.random() * rest.length)];
        denR = f2.d;
        numR = f2.n;
      }
    } else {
      // Level 3: Different denominators, improper fractions or grid templates
      const isImproper = Math.random() < 0.5;
      if (isImproper && randomShape !== 'segment') {
        denL = 2 + Math.floor(Math.random() * 3);
        denR = 2 + Math.floor(Math.random() * 3);
        
        numL = denL + Math.floor(Math.random() * denL); 
        numR = 1 + Math.floor(Math.random() * (denR * 2 - 1));
      } else {
        if ((randomShape === 'rectangle' || randomShape === 'square') && Math.random() < 0.5) {
          gridDivisionL = true;
          gridColsL = 3;
          gridRowsL = 2;
          denL = 6;
          numL = 1 + Math.floor(Math.random() * 5);
          
          denR = 3;
          numR = 1 + Math.floor(Math.random() * 2);
        } else {
          const possibleDens = [5, 6, 8, 10, 12];
          denL = possibleDens[Math.floor(Math.random() * possibleDens.length)];
          const rest = possibleDens.filter(d => d !== denL);
          denR = rest[Math.floor(Math.random() * rest.length)];
          
          numL = 1 + Math.floor(Math.random() * (denL - 1));
          numR = 1 + Math.floor(Math.random() * (denR - 1));
        }
      }
    }

    return {
      shape: randomShape,
      denominatorL: denL,
      numeratorL: numL,
      denominatorR: denR,
      numeratorR: numR,
      gridDivisionL,
      gridColsL,
      gridRowsL,
      gridDivisionR,
      gridColsR,
      gridRowsR
    };
  };

  // Start / Reset levels or subtabs
  const startNewQuestion = (nextLevel = level, activeTab = subTab) => {
    if (activeTab === 'write') {
      const task = generateTask(nextLevel);
      setCurrentTask(task);
      setCompareTask(null);
      setInputNum('');
      setInputDen('');
    } else {
      const cTask = generateCompareTask(nextLevel);
      setCompareTask(cTask);
      setCurrentTask(null);
      setLeftInputNum('');
      setLeftInputDen('');
      setRightInputNum('');
      setRightInputDen('');
      setChosenOperator('');
    }
    
    setHasChecked(false);
    setIsCorrect(false);
    setShowConfetti(false);
    setShowHint(false);
  };

  useEffect(() => {
    startNewQuestion(level, subTab);
  }, [level, subTab]);

  // Auto-advance to next question after 2 seconds when answered correctly
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showConfetti && isCorrect) {
      timer = setTimeout(() => {
        handleNext();
      }, 2000);
    }
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [showConfetti, isCorrect]);

  const handleCheck = () => {
    if (subTab === 'write') {
      if (!currentTask) return;
      const userNum = parseInt(inputNum.trim());
      const userDen = parseInt(inputDen.trim());

      if (isNaN(userNum) || isNaN(userDen) || userDen === 0) return;

      setHasChecked(true);
      
      const userValue = userNum / userDen;
      const taskValue = currentTask.numerator / currentTask.denominator;
      const matchValue = Math.abs(userValue - taskValue) < 1e-9;

      if (matchValue) {
        setIsCorrect(true);
        setShowConfetti(true);
        safePlaySound('success');
        setScore((prev) => prev + 10);
        
        setStarsProgress((prev) => {
          const next = [...prev];
          const nextIndex = next.indexOf(false);
          if (nextIndex !== -1) {
            next[nextIndex] = true;
          }
          return next;
        });
      } else {
        setIsCorrect(false);
        safePlaySound('fail');
      }
    } else {
      // compare mode validation
      if (!compareTask) return;
      const valL = parseInt(leftInputNum.trim());
      const valDenL = parseInt(leftInputDen.trim());
      const valR = parseInt(rightInputNum.trim());
      const valDenR = parseInt(rightInputDen.trim());

      if (isNaN(valL) || !valDenL || isNaN(valR) || !valDenR || !chosenOperator) return;

      setHasChecked(true);

      const leftFractionValue = valL / valDenL;
      const rightFractionValue = valR / valDenR;
      const leftTaskValue = compareTask.numeratorL / compareTask.denominatorL;
      const rightTaskValue = compareTask.numeratorR / compareTask.denominatorR;

      // Check left/right fraction matches
      const leftIsCorrect = Math.abs(leftFractionValue - leftTaskValue) < 1e-9;
      const rightIsCorrect = Math.abs(rightFractionValue - rightTaskValue) < 1e-9;

      // Check comparison operator correctness
      let operatorIsCorrect = false;
      const diff = leftTaskValue - rightTaskValue;
      if (chosenOperator === '<' && diff < -1e-9) operatorIsCorrect = true;
      else if (chosenOperator === '>' && diff > 1e-9) operatorIsCorrect = true;
      else if (chosenOperator === '=' && Math.abs(diff) < 1e-9) operatorIsCorrect = true;

      const answeredCorrectly = leftIsCorrect && rightIsCorrect && operatorIsCorrect;

      if (answeredCorrectly) {
        setIsCorrect(true);
        setShowConfetti(true);
        safePlaySound('success');
        setScore((prev) => prev + 15); // comparisons give slightly more score!
        
        setStarsProgress((prev) => {
          const next = [...prev];
          const nextIndex = next.indexOf(false);
          if (nextIndex !== -1) {
            next[nextIndex] = true;
          }
          return next;
        });
      } else {
        setIsCorrect(false);
        safePlaySound('fail');
      }
    }
  };

  const handleNext = () => {
    setQuestionCount((prev) => prev + 1);
    
    const activeStarsCount = starsProgress.filter(Boolean).length;
    if (activeStarsCount >= 5) {
      if (level < 3) {
        const nextLvl = (level + 1) as 1 | 2 | 3;
        setLevel(nextLvl);
        setStarsProgress([false, false, false, false, false]);
        triggerMiniToast(`🎉 ყოჩაღ! გადახვედი მე-${nextLvl} დონეზე!`);
      } else {
        setStarsProgress([false, false, false, false, false]);
        triggerMiniToast(`🏆 უმაღლესი დონე დახურულია! განაგრძე ვარჯიში!`);
      }
    }
    
    startNewQuestion(level, subTab);
  };

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const triggerMiniToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const getGeorgianShapeName = (sh: ShapeType) => {
    switch (sh) {
      case 'circle': return 'წრე ⭕';
      case 'rectangle': return 'მართკუთხედი 🟩';
      case 'square': return 'კვადრატი ⬜';
      case 'segment': return 'მონაკვეთი 📏';
      default: return 'ფიგურა 🧁';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 md:p-8 bg-white/75 backdrop-blur-xl border border-white/80 rounded-[2.5rem] shadow-xl flex flex-col gap-6 select-none animate-fadeIn relative overflow-hidden">
      
      {/* Decorative success alert layer */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center bg-emerald-500/10 backdrop-blur-3xs">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-tr from-amber-505 to-yellow-400 text-slate-900 rounded-[2rem] p-8 shadow-2xl flex flex-col items-center gap-4 border-4 border-white max-w-sm text-center mx-4"
          >
            <div className="text-5xl animate-bounce">⭐🎉⭐</div>
            <h4 className="text-2xl font-black text-slate-800">სწორია! ყოჩაღ!</h4>
            
            {subTab === 'write' && currentTask ? (
              <p className="text-xs font-extrabold leading-relaxed text-slate-700">
                შესანიშნავად ამოხსენი! გაფერადებული ნაწილია:{' '}
                <span className="font-mono text-base font-black px-1.5 py-0.5 bg-white/80 rounded shadow-3xs">
                  {inputNum}/{inputDen}
                </span>
              </p>
            ) : (
              <p className="text-xs font-extrabold leading-relaxed text-slate-700 flex flex-col gap-1 items-center">
                <span>შესანიშნავი შედარებაა!</span>
                <span className="font-mono text-sm font-black px-2 py-1 bg-white/80 rounded shadow-3xs flex items-center gap-1.5 mt-1">
                  <span className="flex flex-col items-center scale-90 leading-none">
                    <span>{leftInputNum}</span>
                    <span className="w-4 h-[1px] bg-slate-900 my-0.5" />
                    <span>{leftInputDen}</span>
                  </span>
                  <span className="text-xs text-indigo-600">{chosenOperator}</span>
                  <span className="flex flex-col items-center scale-90 leading-none">
                    <span>{rightInputNum}</span>
                    <span className="w-4 h-[1px] bg-slate-900 my-0.5" />
                    <span>{rightInputDen}</span>
                  </span>
                </span>
              </p>
            )}

            <button
              onClick={handleNext}
              className="mt-2 py-3 px-8 bg-slate-900 hover:bg-slate-805 text-white font-black rounded-2xl shadow-lg hover:shadow-xl active:scale-95 transition-all text-sm flex items-center gap-2 border-0 cursor-pointer"
            >
              შემდეგი დავალება ➔
            </button>
          </motion.div>
        </div>
      )}

      {/* Mini Toast notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-indigo-600 text-white font-black text-xs py-2 px-5 rounded-2xl shadow-lg border border-indigo-400"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dashboard Top Header Bar with Scores */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b pb-4 border-slate-200/60 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-505 text-white flex items-center justify-center shadow-md shadow-indigo-500/15">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-wider block">ახალი თამაში</span>
            <span className="text-sm font-black text-slate-800">
              {subTab === 'write' ? 'ჩაწერე წილადი (Write)' : 'შეადარე ნაწილები (Compare)'}
            </span>
          </div>
        </div>

        {/* Level Selection Controls */}
        <div className="flex items-center gap-1.5 bg-slate-105/85 p-1 rounded-2xl border border-slate-200/55">
          {(['1', '2', '3'] as const).map((lvlStr) => {
            const lvl = parseInt(lvlStr) as 1 | 2 | 3;
            const isActive = level === lvl;
            const labels = ['წესიერი', 'არაწესიერი', 'რთული'];
            return (
              <button
                key={lvl}
                onClick={() => {
                  setLevel(lvl);
                  setScore(0);
                  setStarsProgress([false, false, false, false, false]);
                }}
                className={`py-1.5 px-3.5 text-[10px] font-black rounded-xl transition cursor-pointer border-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                }`}
              >
                დონე {lvl} ({labels[lvl-1]})
              </button>
            );
          })}
        </div>

        {/* Scores & Rewards count */}
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/10 border border-amber-300/40 text-amber-700 py-1.5 px-4 rounded-2xl flex items-center gap-1.5 shadow-3xs">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            <span className="text-xs font-black font-mono">ქულა: {score}</span>
          </div>
        </div>
      </div>

      {/* WINDOW-LIKE MODE SWITCHER (ერთს ეწეროს ჩაწერე ნაწილი, მეორეს შეადარე ნაწილები) */}
      <div className="flex items-center justify-center bg-slate-100 p-1.5 rounded-2xl max-w-md mx-auto border border-slate-200/60 shadow-inner w-full">
        <button
          onClick={() => {
            setSubTab('write');
          }}
          className={`flex-1 py-3 px-5 rounded-xl text-xs font-bold tracking-tight transition-all border-0 cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'write'
              ? 'bg-white text-indigo-700 shadow-md font-black scale-[1.02]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          ✍️ ჩაწერე ნაწილი
        </button>
        <button
          onClick={() => {
            setSubTab('compare');
          }}
          className={`flex-1 py-3 px-5 rounded-xl text-xs font-bold tracking-tight transition-all border-0 cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'compare'
              ? 'bg-white text-indigo-700 shadow-md font-black scale-[1.02]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          ⚖️ შეადარე ნაწილები
        </button>
      </div>

      {/* Progress tracking star bar */}
      <div className="flex items-center justify-center gap-3.5 bg-slate-50/50 py-3 px-6 rounded-3xl border border-slate-100/80 max-w-sm mx-auto w-full select-none">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">წინსვლა:</span>
        {starsProgress.map((filled, idx) => (
          <motion.div
            key={idx}
            animate={filled ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <Star
              className={`w-5 h-5 ${
                filled
                  ? 'text-amber-400 fill-amber-300 drop-shadow'
                  : 'text-slate-300'
              }`}
            />
          </motion.div>
        ))}
      </div>

      {/* SUB-TAB 1: ✍️ ჩაწერე წილადი */}
      {subTab === 'write' && currentTask && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center mt-2 animate-fadeIn">
          
          {/* Left Panel: visual shade representation */}
          <div className="md:col-span-7 flex flex-col items-center justify-center p-6 bg-slate-50/25 border-2 border-dashed border-slate-200 rounded-[2.25rem] min-h-[300px] relative overflow-hidden">
            
            <div className="absolute top-4 left-4 bg-indigo-50/90 text-indigo-700 text-[9.5px] font-black rounded-lg px-3 py-1.5 tracking-wider border border-white/60 shadow-3xs uppercase">
              {getGeorgianShapeName(currentTask.shape)}
            </div>

            <div className="absolute top-4 right-4 text-[9px] text-slate-400 font-bold uppercase font-mono">
              დანაწილება: 1 მთელი = {currentTask.denominator} ნაწილი
            </div>

            {/* Visual model viewport */}
            <div className="w-full flex flex-col items-center justify-center my-6 gap-5">
              {Math.ceil(currentTask.numerator / currentTask.denominator) > 1 ? (
                // Multi Wholes
                <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 max-w-full">
                  {Array.from({ length: Math.ceil(currentTask.numerator / currentTask.denominator) }).map((_, w) => {
                    const labelText = w === 0 ? "1-ლი მთელი" : w === 1 ? "მე-2 მთელი" : "მე-3 მთელი";
                    const completeSelectionArr = new Array(currentTask.denominator * Math.ceil(currentTask.numerator / currentTask.denominator)).fill(false).map((_, idx) => idx < currentTask.numerator);
                    return (
                      <div key={w} className="flex flex-col items-center p-3.5 bg-white border border-slate-200/50 rounded-[2rem] shadow-xs hover:shadow-sm transition-all duration-300">
                        <span className="text-[9.5px] font-extrabold text-slate-400 mb-2">{labelText}</span>
                        <div className="scale-95 sm:scale-100">
                          <FractionShape
                            type={currentTask.shape}
                            partsCount={currentTask.denominator}
                            selectedParts={completeSelectionArr.slice(currentTask.denominator * w, currentTask.denominator * (w + 1))}
                            color="#3B82F6" 
                            size={120}
                            spreadSelected={false}
                            interactive={false}
                            segmentShowPartLabels={false}
                            segmentShowArcLabel={false}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                // Single Whole
                <div className="p-5 bg-white border border-slate-200/50 rounded-[2.5rem] shadow-xs hover:shadow-sm transition-all duration-300 animate-scaleIn">
                  <div className="scale-105 sm:scale-110">
                    <FractionShape
                      type={currentTask.shape}
                      partsCount={currentTask.denominator}
                      selectedParts={new Array(currentTask.denominator).fill(false).map((_, idx) => idx < currentTask.numerator)}
                      color="#3B82F6"
                      size={180}
                      spreadSelected={false}
                      interactive={false}
                      gridDivision={currentTask.gridDivision}
                      gridCols={currentTask.gridCols}
                      gridRows={currentTask.gridRows}
                      segmentShowPartLabels={false}
                      segmentShowArcLabel={false}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="text-[11px] font-black text-slate-500 bg-white/50 border border-slate-150 py-1.5 px-4 rounded-xl mt-2 flex items-center gap-1.5">
              <span>💡 დააკვირდი გაფერადებული ნაწილების რაოდენობას მთლიან(ებ)ში!</span>
            </div>
          </div>

          {/* Right Panel: inputs for writing fraction */}
          <div className="md:col-span-5 p-6 bg-white border border-slate-200/60 rounded-[2.25rem] shadow-lg flex flex-col gap-6 relative">
            
            <div className="text-center">
              <h4 className="text-xs font-black text-indigo-700 uppercase tracking-widest mb-1">დაწერე პასუხი</h4>
              <p className="text-[11px] text-slate-450 leading-relaxed font-bold">
                რა ნაწილია გაფერადებული? ჩაწერე წილადის სახით:
              </p>
            </div>

            {/* Fraction inputs card */}
            <div className="flex flex-col items-center justify-center py-4 bg-slate-50/50 border border-slate-100 rounded-3xl relative">
              <div className="flex flex-col items-center gap-3">
                
                {/* Numerator Picker */}
                <div className="flex flex-col items-center gap-1 bg-white p-2 rounded-2xl border border-slate-200 shadow-3xs">
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-wider select-none leading-none pt-1">მრიცხველი</div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        const val = parseInt(inputNum || '0') - 1;
                        setInputNum(Math.max(0, val).toString());
                      }}
                      className="w-7 h-7 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl font-bold flex items-center justify-center transition border-0 cursor-pointer active:scale-90 text-sm"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={inputNum}
                      onChange={(e) => setInputNum(e.target.value)}
                      placeholder="?"
                      className="w-14 h-12 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 rounded-xl text-center text-lg font-black font-mono focus:outline-none focus:ring-0 p-0"
                    />
                    <button
                      onClick={() => {
                        const val = parseInt(inputNum || '0') + 1;
                        setInputNum(val.toString());
                      }}
                      className="w-7 h-7 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl font-bold flex items-center justify-center transition border-0 cursor-pointer active:scale-90 text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="w-32 h-1 bg-slate-700/80 rounded-full my-0.5" />

                {/* Denominator Picker */}
                <div className="flex flex-col items-center gap-1 bg-white p-2 rounded-2xl border border-slate-200 shadow-3xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        const val = parseInt(inputDen || '0') - 1;
                        setInputDen(Math.max(1, val).toString());
                      }}
                      className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold flex items-center justify-center transition border-0 cursor-pointer active:scale-90 text-sm"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={inputDen}
                      onChange={(e) => setInputDen(e.target.value)}
                      placeholder="?"
                      className="w-14 h-12 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 rounded-xl text-center text-lg font-black font-mono focus:outline-none focus:ring-0 p-0"
                    />
                    <button
                      onClick={() => {
                        const val = parseInt(inputDen || '0') + 1;
                        setInputDen(val.toString());
                      }}
                      className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold flex items-center justify-center transition border-0 cursor-pointer active:scale-90 text-sm"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-wider select-none leading-none pb-1">მნიშვნელი</div>
                </div>

              </div>
            </div>

            {/* Check/Next button actions */}
            <div className="flex flex-col gap-3">
              {hasChecked && (
                <div className="animate-fadeIn">
                  {isCorrect ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-center text-xs font-black flex items-center justify-center gap-2 animate-bounce">
                      <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span>სწორია! ყოჩაღ! 🎉 ქულა დაგემატა!</span>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-center text-xs font-black flex flex-col gap-1.5 items-center justify-center animate-shake">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                        <span>ჯერ სწორი არ არის, სცადე თავიდან! 🧐</span>
                      </div>
                      <button
                        onClick={() => setHasChecked(false)}
                        className="mt-1 py-1.5 px-4 bg-rose-200/60 hover:bg-rose-200 text-rose-900 border-0 text-[10px] font-black rounded-lg cursor-pointer transition active:scale-95"
                      >
                        ხელახლა მცდელობა 🔁
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5 mt-1">
                <button
                  disabled={!inputNum || !inputDen || hasChecked}
                  onClick={handleCheck}
                  className={`py-3.5 px-4 font-black rounded-2xl text-xs transition border-0 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95 ${
                    !inputNum || !inputDen || hasChecked
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-md'
                  }`}
                >
                  შემოწმება 🔎
                </button>
                <button
                  onClick={handleNext}
                  className="py-3.5 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-black rounded-2xl text-xs transition shadow-3xs flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95"
                >
                  მომდევნო ➔
                </button>
              </div>

              {/* Hint toggle list */}
              <div className="border-t border-slate-150 pt-3 mt-1 text-center">
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="text-[10px] font-black text-indigo-600 hover:text-indigo-805 hover:underline bg-transparent border-0 cursor-pointer"
                >
                  {showHint ? '❌ მინიშნების დამალვა' : '💡 მინიშნების ჩვენება'}
                </button>
                <AnimatePresence>
                  {showHint && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 bg-indigo-50/55 rounded-xl border border-indigo-100/50 text-[10px] font-bold text-slate-650 text-left leading-relaxed mt-2.5"
                    >
                      💡 **დახმარება:** <br />
                      1. დაითვალე, სულ რამდენ თანაბარ ნაწილად არის დაყოფილი **ერთი მთელი ფიგურა**. ეს რიცხვი დაწერე **მნიშვნელში** (ქვემოთ). <br />
                      2. დაითვალე, სულ რამდენი ნაწილია გაფერადებული **ჯამში ყველა ფიგურაზე**. ეს რიცხვი დაწერე **მრიცხველში** (ზემოთ).
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* SUB-TAB 2: ⚖️ შეადარე ნაწილები (Two side by side models, each has fraction inputs beneath it, middle operator switcher) */}
      {subTab === 'compare' && compareTask && (
        <div className="flex flex-col gap-6 animate-fadeIn mt-2">
          
          <div className="text-center mb-1">
            <span className="bg-rose-50 text-rose-700 border border-rose-100 py-1.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider inline-block">
              ფიგურები: {getGeorgianShapeName(compareTask.shape)}
            </span>
            <p className="text-[11px] text-slate-500 font-bold mt-1 max-w-lg mx-auto">
              დააკვირდი ფიგურებს, ჩაწერე თითოეულის წილადი და დასვი სწორი შედარების ნიშანი (&lt;, =, &gt;)!
            </p>
          </div>

          {/* Interactive Workspace: Left Model | Operator | Right Model */}
          <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-center">
            
            {/* L1: LEFT MODEL & COMPACT INPUTS CONTAINER */}
            <div className="md:col-span-4 p-5 bg-slate-50/30 border border-slate-200/60 rounded-[2rem] flex flex-col items-center justify-between min-h-[340px] shadow-sm hover:shadow-md transition-all duration-300">
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-3">მარცხენა ფიგურა</span>
              
              {/* Left Model image scale */}
              <div className="flex-1 flex items-center justify-center p-3.5 bg-white border border-slate-100 rounded-3xl w-full min-h-[140px] shadow-3xs">
                {Math.ceil(compareTask.numeratorL / compareTask.denominatorL) > 1 ? (
                  <div className="flex flex-wrap items-center justify-center gap-2 max-w-full scale-75">
                    {Array.from({ length: Math.ceil(compareTask.numeratorL / compareTask.denominatorL) }).map((_, w) => {
                      const selectionArr = new Array(compareTask.denominatorL * Math.ceil(compareTask.numeratorL / compareTask.denominatorL)).fill(false).map((_, idx) => idx < compareTask.numeratorL);
                      return (
                        <div key={w} className="bg-slate-50 border p-1 rounded-2xl">
                          <FractionShape
                            type={compareTask.shape}
                            partsCount={compareTask.denominatorL}
                            selectedParts={selectionArr.slice(compareTask.denominatorL * w, compareTask.denominatorL * (w + 1))}
                            color="#3B82F6"
                            size={70}
                            spreadSelected={false}
                            interactive={false}
                            segmentShowPartLabels={false}
                            segmentShowArcLabel={false}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="scale-95">
                    <FractionShape
                      type={compareTask.shape}
                      partsCount={compareTask.denominatorL}
                      selectedParts={new Array(compareTask.denominatorL).fill(false).map((_, idx) => idx < compareTask.numeratorL)}
                      color="#3B82F6"
                      size={110}
                      spreadSelected={false}
                      interactive={false}
                      gridDivision={compareTask.gridDivisionL}
                      gridCols={compareTask.gridColsL}
                      gridRows={compareTask.gridRowsL}
                      segmentShowPartLabels={false}
                      segmentShowArcLabel={false}
                    />
                  </div>
                )}
              </div>

              {/* L1 Compact Fraction Input beneath Left shape */}
              <div className="flex flex-col items-center bg-white p-3 rounded-2xl border border-slate-200 shadow-3xs w-32 mt-4 select-none">
                
                {/* Numerator */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const val = parseInt(leftInputNum || '0') - 1;
                      setLeftInputNum(Math.max(0, val).toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={leftInputNum}
                    onChange={(e) => setLeftInputNum(e.target.value)}
                    placeholder="?"
                    className="w-9 h-8 text-center text-xs font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-0 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const val = parseInt(leftInputNum || '0') + 1;
                      setLeftInputNum(val.toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    +
                  </button>
                </div>

                <div className="w-16 h-0.5 bg-slate-700/80 rounded-full my-1.5" />

                {/* Denominator */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const val = parseInt(leftInputDen || '0') - 1;
                      setLeftInputDen(Math.max(1, val).toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={leftInputDen}
                    onChange={(e) => setLeftInputDen(e.target.value)}
                    placeholder="?"
                    className="w-9 h-8 text-center text-xs font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-0 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const val = parseInt(leftInputDen || '0') + 1;
                      setLeftInputDen(val.toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>

            </div>

            {/* M2: OPERATOR INTERACTIVE CONTROLS */}
            <div className="md:col-span-3 flex flex-col items-center justify-center p-3 bg-slate-100/50 border border-slate-200/50 rounded-[2rem] gap-4 min-h-[340px]">
              <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider text-center">ამის შემდეგ შეადარე</span>

              {/* Big Comparison Operator bubble wrapper */}
              <div className="w-20 h-20 rounded-full bg-white border-2 border-dashed border-indigo-200 flex items-center justify-center shadow-inner relative">
                <AnimatePresence mode="wait">
                  {chosenOperator ? (
                    <motion.span
                      key={chosenOperator}
                      initial={{ scale: 0, opacity: 0, rotate: -25 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      className="text-3xl font-black text-indigo-700 font-mono"
                    >
                      {chosenOperator}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="empty-operator"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.5 }}
                      className="text-2xl text-slate-350 cursor-pointer animate-pulse"
                    >
                      ❓
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Operator Button Selectors */}
              <div className="flex items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-3xs">
                {(['<', '=', '>'] as const).map((op) => {
                  const isSelected = chosenOperator === op;
                  return (
                    <button
                      key={op}
                      onClick={() => {
                        setChosenOperator(op);
                      }}
                      className={`w-10 h-10 rounded-xl leading-none font-bold text-lg font-mono flex items-center justify-center transition cursor-pointer border-0 active:scale-90 ${
                        isSelected
                          ? 'bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white shadow-md font-black'
                          : 'bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600'
                      }`}
                    >
                      {op}
                    </button>
                  );
                })}
              </div>

              <div className="text-[9px] text-slate-400 font-bold uppercase text-center tracking-tight leading-normal max-w-full px-2">
                აირჩიე სწორი ნიშანი
              </div>
            </div>

            {/* R3: RIGHT MODEL & COMPACT INPUTS CONTAINER */}
            <div className="md:col-span-4 p-5 bg-slate-50/30 border border-slate-200/60 rounded-[2rem] flex flex-col items-center justify-between min-h-[340px] shadow-sm hover:shadow-md transition-all duration-300">
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-3">მარჯვენა ფიგურა</span>
              
              {/* Right Model image scale */}
              <div className="flex-1 flex items-center justify-center p-3.5 bg-white border border-slate-100 rounded-3xl w-full min-h-[140px] shadow-3xs">
                {Math.ceil(compareTask.numeratorR / compareTask.denominatorR) > 1 ? (
                  <div className="flex flex-wrap items-center justify-center gap-2 max-w-full scale-75">
                    {Array.from({ length: Math.ceil(compareTask.numeratorR / compareTask.denominatorR) }).map((_, w) => {
                      const selectionArr = new Array(compareTask.denominatorR * Math.ceil(compareTask.numeratorR / compareTask.denominatorR)).fill(false).map((_, idx) => idx < compareTask.numeratorR);
                      return (
                        <div key={w} className="bg-slate-50 border p-1 rounded-2xl">
                          <FractionShape
                            type={compareTask.shape}
                            partsCount={compareTask.denominatorR}
                            selectedParts={selectionArr.slice(compareTask.denominatorR * w, compareTask.denominatorR * (w + 1))}
                            color="#3B82F6"
                            size={70}
                            spreadSelected={false}
                            interactive={false}
                            segmentShowPartLabels={false}
                            segmentShowArcLabel={false}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="scale-95">
                    <FractionShape
                      type={compareTask.shape}
                      partsCount={compareTask.denominatorR}
                      selectedParts={new Array(compareTask.denominatorR).fill(false).map((_, idx) => idx < compareTask.numeratorR)}
                      color="#3B82F6"
                      size={110}
                      spreadSelected={false}
                      interactive={false}
                      gridDivision={compareTask.gridDivisionR}
                      gridCols={compareTask.gridColsR}
                      gridRows={compareTask.gridRowsR}
                      segmentShowPartLabels={false}
                      segmentShowArcLabel={false}
                    />
                  </div>
                )}
              </div>

              {/* R3 Compact Fraction Input beneath Right shape */}
              <div className="flex flex-col items-center bg-white p-3 rounded-2xl border border-slate-200 shadow-3xs w-32 mt-4 select-none">
                
                {/* Numerator */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const val = parseInt(rightInputNum || '0') - 1;
                      setRightInputNum(Math.max(0, val).toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={rightInputNum}
                    onChange={(e) => setRightInputNum(e.target.value)}
                    placeholder="?"
                    className="w-9 h-8 text-center text-xs font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-0 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const val = parseInt(rightInputNum || '0') + 1;
                      setRightInputNum(val.toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    +
                  </button>
                </div>

                <div className="w-16 h-0.5 bg-slate-700/80 rounded-full my-1.5" />

                {/* Denominator */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const val = parseInt(rightInputDen || '0') - 1;
                      setRightInputDen(Math.max(1, val).toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={rightInputDen}
                    onChange={(e) => setRightInputDen(e.target.value)}
                    placeholder="?"
                    className="w-9 h-8 text-center text-xs font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-0 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const val = parseInt(rightInputDen || '0') + 1;
                      setRightInputDen(val.toString());
                    }}
                    className="w-6 h-6 hover:bg-slate-100 text-slate-650 rounded-lg font-bold flex items-center justify-center transition border-0 cursor-pointer text-xs active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* Action checking button underneath */}
          <div className="flex flex-col gap-3 mt-4 max-w-md mx-auto w-full">
            
            {hasChecked && (
              <div className="animate-fadeIn">
                {isCorrect ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-center text-xs font-black flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>სწორია! ყოჩაღ! 🎉 ქულა დაგემატა!</span>
                  </div>
                ) : (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-center text-xs font-black flex flex-col gap-1.5 items-center justify-center animate-shake">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      <span>ჯერ სწორი არ არის, სცადე თავიდან! 🧐</span>
                    </div>
                    <button
                      onClick={() => setHasChecked(false)}
                      className="mt-1 py-1.5 px-4 bg-rose-200/60 hover:bg-rose-200 text-rose-900 border-0 text-[10px] font-black rounded-lg cursor-pointer transition active:scale-95"
                    >
                      ხელახლა მცდელობა 🔁
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3.5 w-full">
              <button
                disabled={!leftInputNum || !leftInputDen || !rightInputNum || !rightInputDen || !chosenOperator || hasChecked}
                onClick={handleCheck}
                className={`py-3.5 px-4 font-black rounded-2xl text-xs transition border-0 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95 ${
                  !leftInputNum || !leftInputDen || !rightInputNum || !rightInputDen || !chosenOperator || hasChecked
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-md'
                }`}
              >
                შემოწმება 🔎
              </button>
              <button
                onClick={handleNext}
                className="py-3.5 px-4 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-black rounded-2xl text-xs transition shadow-3xs flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95"
              >
                მომდევნო ➔
              </button>
            </div>

            {/* Hint toggler for comparing */}
            <div className="border-t border-slate-150 pt-3 mt-1 text-center">
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-[10px] font-black text-indigo-600 hover:text-indigo-805 hover:underline bg-transparent border-0 cursor-pointer"
              >
                {showHint ? '❌ მინიშნების დამალვა' : '💡 მინიშნების ჩვენება'}
              </button>
              
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 bg-indigo-50/55 rounded-xl border border-indigo-100/50 text-[10px] font-bold text-slate-650 text-left leading-relaxed mt-2.5"
                  >
                    💡 **როგორ შევადაროთ:** <br />
                    1. ჩაწერე მარცხენა ფიგურის წილადი (გაფერადებული / სულ). <br />
                    2. ჩაწერე მარჯვენა ფიგურის წილადი (გაფერადებული / სულ). <br />
                    3. შეადარე მათი ფერადი ნაწილების ჯამური ზომა ერთმანეთს და აირჩიე სწორი ნიშანი: ნაკლებია (&lt;), ტოლია (=), ან მეტია (&gt;)!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
