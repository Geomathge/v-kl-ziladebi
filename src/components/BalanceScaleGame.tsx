import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, RefreshCw, CheckCircle, HelpCircle, Star, Flame, ChevronRight, Check, Lightbulb } from 'lucide-react';
import { FractionShape } from './FractionShape';
import { ShapeType } from '../types';

// Let's define the GameCard interface
interface GameCard {
  id: string; // unique identification
  type: 'number' | 'shape';
  num: number;
  den: number;
  shapeType?: ShapeType;
  color: string;
}

export const BalanceScaleGame: React.FC = () => {
  const [level, setLevel] = useState<1 | 2 | 3 | 4>(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [cards, setCards] = useState<GameCard[]>([]);
  const [leftPanCard, setLeftPanCard] = useState<GameCard | null>(null);
  const [rightPanCard, setRightPanCard] = useState<GameCard | null>(null);
  const [isBalanced, setIsBalanced] = useState(false);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(false);
  const [showHintMsg, setShowHintMsg] = useState(false);

  // New state variables for multi-matching mechanics
  const [solvedCardIds, setSolvedCardIds] = useState<string[]>([]);
  const [starParticles, setStarParticles] = useState<{ id: number; x: number; y: number; size: number; delay: number; color: string }[]>([]);
  const [floatingScore, setFloatingScore] = useState<boolean>(false);

  // Georgian translations of level descriptions
  const levelDetails = {
    1: {
      title: 'დონე 1: ადვილი წილადები',
      desc: 'მარტივი წესიერი წილადები მცირე მნიშვნელებით (2, 3 და 4).',
      badge: '👶 დამწყები'
    },
    2: {
      title: 'დონე 2: რთული წილადები',
      desc: 'წესიერი წილადები უფრო დიდი მნიშვნელებითა და მეტი ნაწილებით (5, 6, 8, 10, 12).',
      badge: '🧠 მკვლევარი'
    },
    3: {
      title: 'დონე 3: შერეული რიცხვები',
      desc: 'წესიერი წილადები და შერეული რიცხვები (მაგალითად 1 მთელი და 1/3) ერთად.',
      badge: '🍰 ექსპერტი'
    },
    4: {
      title: 'დონე 4: ეკვივალენტობა და გამოწვევა',
      desc: 'გაატოლე განსხვავებული ჩაწერის მქონე, მაგრამ მათემატიკურად ტოლი წილადები (მაგ. 2/4 = 3/6).',
      badge: '🏆 დიდოსტატი'
    }
  };

  // Aesthetic pastel colors library for fraction elements mapping
  const colors = [
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#3B82F6', // Blue
    '#10B981', // Green
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#14B8A6', // Teal
    '#6366F1', // Indigo
  ];

  // Helper generator to construct card items
  const createCardItem = (num: number, den: number, cardType: 'number' | 'shape', shapeType?: ShapeType, customColor?: string): GameCard => {
    const colorIndex = (num + den) % colors.length;
    return {
      id: `${cardType}-${num}-${den}-${shapeType || 'plain'}-${Math.random().toString(36).substring(2, 6)}`,
      type: cardType,
      num,
      den,
      shapeType,
      color: customColor || colors[colorIndex]
    };
  };

  // Build the levels randomized challenges with exactly 6 solvable matching pairs
  const generateNewRound = () => {
    setLeftPanCard(null);
    setRightPanCard(null);
    setIsBalanced(false);
    setShowCongratulations(false);
    setHintsUsed(false);
    setShowHintMsg(false);
    setSolvedCardIds([]);

    let deck: GameCard[] = [];
    const shapes: ShapeType[] = ['circle', 'rectangle', 'pizza', 'chocolate', 'apple'];

    if (level === 1) {
      // 6 unique ratios
      const pairs = [
        { num: 1, den: 2 },
        { num: 1, den: 3 },
        { num: 2, den: 3 },
        { num: 1, den: 4 },
        { num: 3, den: 4 },
        { num: 2, den: 4 }
      ];
      pairs.forEach((p, index) => {
        const targetColor = colors[index % colors.length];
        const shape = shapes[index % shapes.length];
        deck.push(createCardItem(p.num, p.den, 'number', undefined, targetColor));
        deck.push(createCardItem(p.num, p.den, 'shape', shape, targetColor));
      });
    } else if (level === 2) {
      // 6 unique harder fractions
      const pairs = [
        { num: 1, den: 5 },
        { num: 3, den: 5 },
        { num: 5, den: 6 },
        { num: 3, den: 8 },
        { num: 7, den: 10 },
        { num: 5, den: 12 }
      ];
      pairs.forEach((p, index) => {
        const targetColor = colors[index % colors.length];
        const shape = shapes[index % shapes.length];
        deck.push(createCardItem(p.num, p.den, 'number', undefined, targetColor));
        deck.push(createCardItem(p.num, p.den, 'shape', shape, targetColor));
      });
    } else if (level === 3) {
      // Mixed / Improper ratios (6 distinct pairs)
      const pairs = [
        { num: 3, den: 2 },
        { num: 4, den: 3 },
        { num: 5, den: 3 },
        { num: 5, den: 4 },
        { num: 6, den: 4 },
        { num: 7, den: 4 }
      ];
      pairs.forEach((p, index) => {
        const targetColor = colors[index % colors.length];
        const shape = shapes[index % shapes.length];
        deck.push(createCardItem(p.num, p.den, 'number', undefined, targetColor));
        deck.push(createCardItem(p.num, p.den, 'shape', shape, targetColor));
      });
    } else {
      // Level 4 equivalents
      const bases = [
        { num: 1, den: 2 },
        { num: 1, den: 3 },
        { num: 2, den: 3 },
        { num: 1, den: 4 },
        { num: 3, den: 4 },
        { num: 2, den: 5 }
      ];
      bases.forEach((p, index) => {
        const targetColor = colors[index % colors.length];
        const shape = shapes[index % shapes.length];
        const multiplier = p.den >= 4 ? 2 : 3;
        deck.push(createCardItem(p.num, p.den, 'number', undefined, targetColor));
        deck.push(createCardItem(p.num * multiplier, p.den * multiplier, 'shape', shape, targetColor));
      });
    }

    // Shuffle the items randomly
    deck.sort(() => Math.random() - 0.5);
    setCards(deck);
  };

  // Regenerate round when level changes
  useEffect(() => {
    generateNewRound();
  }, [level]);

  // Stars Burst generator
  const triggerStarsBurst = () => {
    const newStars = Array.from({ length: 25 }).map((_, i) => ({
      id: Math.random(),
      x: (Math.random() - 0.5) * 450, // horizontal spread
      y: -(Math.random() * 250 + 100), // float upwards
      size: Math.random() * 18 + 12,
      delay: Math.random() * 0.3,
      color: ['#F59E0B', '#FCD34D', '#FBBF24', '#3B82F6', '#EC4899', '#10B981', '#A78BFA'][Math.floor(Math.random() * 7)]
    }));
    setStarParticles(newStars);
    setFloatingScore(true);
    setTimeout(() => {
      setStarParticles([]);
      setFloatingScore(false);
    }, 3000);
  };

  // Handle card click and placement
  const handleCardClick = (card: GameCard) => {
    if (showCongratulations) return;
    if (solvedCardIds.includes(card.id)) return; // Unclickable if solved!

    // Check if card is already placed
    const isPlacedOnLeft = leftPanCard?.id === card.id;
    const isPlacedOnRight = rightPanCard?.id === card.id;

    if (isPlacedOnLeft) {
      setLeftPanCard(null);
      setIsBalanced(false);
      return;
    }
    if (isPlacedOnRight) {
      setRightPanCard(null);
      setIsBalanced(false);
      return;
    }

    // Place on the first available empty plate
    if (!leftPanCard) {
      setLeftPanCard(card);
    } else if (!rightPanCard) {
      setRightPanCard(card);
    } else {
      // Overwrite the right plate if both are full so user experience is ultra smooth!
      setRightPanCard(card);
    }
  };

  // Clear single plate
  const removeLeftCard = () => {
    if (showCongratulations) return;
    setLeftPanCard(null);
    setIsBalanced(false);
  };

  const removeRightCard = () => {
    if (showCongratulations) return;
    setRightPanCard(null);
    setIsBalanced(false);
  };

  // Math value checks and balances triggers
  const getCardValue = (card: GameCard | null): number => {
    if (!card) return 0;
    return card.num / card.den;
  };

  const leftValue = getCardValue(leftPanCard);
  const rightValue = getCardValue(rightPanCard);

  // Dynamic balance beam tilt angle
  const getTiltAngle = (): number => {
    if (!leftPanCard && !rightPanCard) return 0;
    if (leftPanCard && !rightPanCard) return -12; // tilted left
    if (!leftPanCard && rightPanCard) return 12; // tilted right
    
    const diff = leftValue - rightValue;
    if (diff === 0) return 0; // balanced!
    return -Math.sign(diff) * Math.min(15, Math.abs(diff) * 20);
  };

  // Match validation effect
  useEffect(() => {
    if (leftPanCard && rightPanCard) {
      if (Math.abs(leftValue - rightValue) < 0.0001) {
        setIsBalanced(true);
        // Automatically reward 1 point as requested by the user
        setScore((prev) => prev + 1);
        setStreak((prev) => prev + 1);
        
        // Add left and right card to the solved set
        setSolvedCardIds((prev) => [...prev, leftPanCard.id, rightPanCard.id]);
        
        // Shoot gorgeous star particles burst!
        triggerStarsBurst();

        // Clear plates automatically after showing the correct balance for 2 seconds
        const timer = setTimeout(() => {
          setLeftPanCard(null);
          setRightPanCard(null);
          setIsBalanced(false);
        }, 2100);
        return () => clearTimeout(timer);
      } else {
        setIsBalanced(false);
      }
    } else {
      setIsBalanced(false);
    }
  }, [leftPanCard, rightPanCard]);

  // Level completed checker (all cards matched)
  useEffect(() => {
    if (cards.length > 0 && solvedCardIds.length === cards.length) {
      const timer = setTimeout(() => {
        setShowCongratulations(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [solvedCardIds, cards]);

  // Assist students with a visual hint
  const triggerHint = () => {
    setHintsUsed(true);
    setShowHintMsg(true);
    setTimeout(() => {
      setShowHintMsg(false);
    }, 5000);
  };

  // Clean formatted numeric fraction strings generator
  const renderFractionString = (num: number, den: number): React.ReactNode => {
    if (num > den) { // Mixed number display conversion
      const wholePart = Math.floor(num / den);
      const remainingNum = num % den;
      if (remainingNum === 0) {
        return <span className="font-sans text-xl font-black text-rose-600">{wholePart}</span>;
      }
      return (
        <span className="flex items-center gap-1">
          <span className="font-sans text-xl font-black text-rose-600">{wholePart}</span>
          <span className="flex flex-col items-center justify-center font-mono leading-none select-none text-slate-800">
            <span className="text-sm font-black border-b border-slate-700/80 px-1 pb-0.5">{remainingNum}</span>
            <span className="text-sm font-black pt-0.5">{den}</span>
          </span>
        </span>
      );
    }

    return (
      <span className="flex flex-col items-center justify-center font-mono leading-none select-none text-slate-800">
        <span className="text-base font-black border-b border-slate-700/80 px-1 pb-0.5">{num}</span>
        <span className="text-base font-black pt-0.5">{den}</span>
      </span>
    );
  };

  // Helper inside cards to render the visual representations
  const renderCardVisual = (card: GameCard, thumbSize: number = 85) => {
    if (card.type === 'number') {
      return (
        <div className="w-16 h-16 rounded-2xl bg-white/95 border border-slate-150/80 flex items-center justify-center shadow-inner scale-110">
          {renderFractionString(card.num, card.den)}
        </div>
      );
    }

    // Otherwise render the dynamic shapes
    const isImproper = card.num > card.den;
    if (isImproper) {
      // Mixed representations: side-by-side wholes
      return (
        <div className="flex gap-2.5 items-center justify-center scale-90">
          <div className="flex flex-col items-center">
            <FractionShape
              type={card.shapeType || 'circle'}
              partsCount={card.den}
              selectedParts={new Array(card.den).fill(true)}
              color={card.color}
              size={thumbSize - 35}
              interactive={false}
            />
            <span className="text-[7.5px] font-black text-slate-400 mt-1 uppercase">1 მთელი</span>
          </div>
          <div className="flex flex-col items-center">
            <FractionShape
              type={card.shapeType || 'circle'}
              partsCount={card.den}
              selectedParts={new Array(card.den).fill(false).map((_, i) => i < (card.num % card.den))}
              color={card.color}
              size={thumbSize - 35}
              interactive={false}
            />
            <span className="text-[7.5px] font-black text-slate-400 mt-1 uppercase">ნაწილი</span>
          </div>
        </div>
      );
    }

    // Proper regular representations
    return (
      <div className={`flex items-center justify-center ${card.shapeType === 'circle' ? '' : 'filter drop-shadow-sm'}`}>
        <FractionShape
          type={card.shapeType || 'circle'}
          partsCount={card.den}
          selectedParts={new Array(card.den).fill(false).map((_, i) => i < card.num)}
          color={card.color}
          size={thumbSize - 12}
          interactive={false}
        />
      </div>
    );
  };

  return (
    <div id="game-container-panel" className="w-full max-w-4xl mx-auto p-6 md:p-8 glass-panel-heavy rounded-[2.5rem] flex flex-col gap-6 select-none animate-fadeIn relative overflow-hidden">
      
      {/* Background vector canvas subtle aesthetics */}
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.05] pointer-events-none z-0" />

      {/* Level Selector Tabs and Badges */}
      <div id="game-header-section" className="w-full flex flex-col gap-4 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 border-b border-black/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-md flex items-center justify-center font-black text-xl">
              ⚖️
            </div>
            <div>
              <h3 className="text-base font-black text-slate-800 tracking-tight flex items-center gap-2">
                წილადების და წილების შედარება <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full font-black animate-pulse">თამაში 🎮</span>
              </h3>
              <p className="text-[11px] text-slate-500 font-bold mt-0.5 leading-relaxed">
                მიაგენი თანაბარ წილადებს, მოათავსე სასწორის პინებზე და შეინარჩუნე წონასწორობა!
              </p>
            </div>
          </div>

          {/* Real-time score statistics status tracker */}
          <div className="flex items-center gap-2 relative">
            {/* Floating +1 score feedback */}
            <AnimatePresence>
              {floatingScore && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7, y: 15 }}
                  animate={{ opacity: 1, scale: 1.1, y: -30 }}
                  exit={{ opacity: 0 }}
                  className="absolute -top-7 left-4 font-sans text-emerald-600 font-extrabold text-sm z-30 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full shadow-md flex items-center gap-1 select-none"
                >
                  +1 ქულა! 🌟
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-amber-50/75 border border-amber-200/60 shadow-xs px-4 py-2 rounded-2xl flex items-center gap-2">
              <Star className="w-4.5 h-4.5 text-amber-500 fill-amber-400" />
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">ქულები</span>
                <span className="text-base font-mono font-black text-slate-750">{score}</span>
              </div>
            </div>

            <div className="bg-orange-50/75 border border-orange-200/60 shadow-xs px-4 py-2 rounded-2xl flex items-center gap-2">
              <Flame className="w-4.5 h-4.5 text-orange-500 fill-orange-400 animate-pulse" />
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">სერია</span>
                <span className="text-base font-mono font-black text-slate-750">{streak}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Interactive game levels slider */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {([1, 2, 3, 4] as const).map((lvl) => {
            const isActive = level === lvl;
            const details = levelDetails[lvl];
            return (
              <button
                key={lvl}
                id={`level-tab-${lvl}`}
                onClick={() => {
                  setLevel(lvl);
                  setStreak(0);
                }}
                className={`p-3 rounded-2xl border text-left transition transform active:scale-95 cursor-pointer relative ${
                  isActive
                    ? 'border-amber-400/80 bg-amber-500 text-white shadow-[0_8px_20px_rgba(245,158,11,0.25)] ring-2 ring-amber-200'
                    : 'border-slate-150 bg-white/80 text-slate-700 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-amber-100' : 'text-slate-400'}`}>
                    დონე {lvl}
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${isActive ? 'bg-amber-600/50 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {details.badge}
                  </span>
                </div>
                <div className={`text-xs font-black truncate ${isActive ? 'text-white' : 'text-slate-800'}`}>
                  {details.title.split(': ')[1]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Decorative Congratulatory overlay modal underneath balanced state */}
      <AnimatePresence>
        {showCongratulations && (
          <motion.div
            id="congratulations-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/85 backdrop-blur-md z-30 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white border-2 border-emerald-400 p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(16,185,129,0.15)] max-w-md w-full text-center flex flex-col items-center gap-4 relative"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center text-3xl animate-bounce">
                🎉
              </div>
              <h4 className="text-xl font-black text-slate-850 font-sans">გამარჯვება! დაფა შევსებულია! 🏆</h4>
              <p className="text-sm font-bold text-slate-600 font-sans leading-relaxed">
                თქვენ წარმატებით შეუსაბამეთ და გაატოლეთ ყველა ტოლი წილადი და ფიგურა!
              </p>
              
              <div className="bg-indigo-50/60 border border-indigo-150 p-4.5 rounded-2xl w-full text-center">
                <span className="text-[10px] font-black uppercase text-indigo-800 tracking-wider">დაგროვილი ქულები:</span>
                <p className="text-lg font-black text-indigo-950 mt-1 font-sans">
                  მიმდინარე ანგარიში: {score} ქულა
                </p>
                <div className="mt-1.5 flex justify-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-400 animate-pulse" />
                  ))}
                </div>
              </div>

              <div className="w-full flex flex-col gap-2">
                <button
                  id="congrats-new-round-btn"
                  onClick={generateNewRound}
                  className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 border-0 text-white font-black rounded-2xl shadow-lg hover:shadow-xl active:scale-95 transition transform flex items-center justify-center gap-2 cursor-pointer font-sans"
                >
                  კიდევ თამაში / ახალი ხელი <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Real scale balance visualization area ("ჯერ იყოს სასწორი") */}
      <div id="balance-scale-visualization" className="relative h-80 w-full bg-white/45 border border-white/60 backdrop-blur-md rounded-[2.5rem] flex items-center justify-center overflow-hidden shadow-inner relative z-10">
        
        {/* Star Particles burst */}
        {starParticles.map((star) => (
          <motion.div
            key={star.id}
            initial={{ opacity: 1, scale: 0, x: 0, y: 30 }}
            animate={{ 
              opacity: [1, 1, 0], 
              scale: [0.5, 1.4, 0.9],
              x: star.x,
              y: star.y,
              rotate: [0, 360]
            }}
            transition={{
              duration: 2.2,
              delay: star.delay,
              ease: "easeOut"
            }}
            style={{
              position: 'absolute',
              color: star.color,
              fontSize: `${star.size}px`,
              pointerEvents: 'none',
              zIndex: 50,
            }}
            className="select-none"
          >
            ★
          </motion.div>
        ))}

        {/* Tilt dynamic label indicator inside scale */}
        <div className="absolute top-5 z-20 flex flex-col items-center">
          <div className="bg-white/95 backdrop-blur-md shadow-lg border border-slate-100 rounded-2xl px-6 py-2 transition-all flex items-center gap-3">
            <span className="font-mono text-lg font-black text-amber-500">
              {leftPanCard ? `${leftPanCard.num}/${leftPanCard.den}` : '?'}
            </span>
            <span className={`text-xl px-4 py-0.5 rounded-xl font-bold border ${
              isBalanced 
                ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}>
              {isBalanced ? '=' : '≠'}
            </span>
            <span className="font-mono text-lg font-black text-blue-500">
              {rightPanCard ? `${rightPanCard.num}/${rightPanCard.den}` : '?'}
            </span>
          </div>

          <span className={`text-[9.5px] font-black uppercase tracking-wider block mt-1.5 px-3 py-0.5 rounded-full ${
            isBalanced 
              ? 'bg-emerald-500 text-white animate-pulse' 
              : 'bg-slate-100 text-slate-500'
          }`}>
            {isBalanced ? '🎉 წონასწორობა დაცულია! +1 ქულა!' : '⚖️ შეუსაბამე წონასწორობისთვის'}
          </span>
        </div>

        {/* Seesaw Pivot Stand */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[35px] border-l-transparent border-r-[35px] border-r-transparent border-b-[100px] border-b-slate-600/80 z-0 drop-shadow">
          <div className="absolute bottom-[-110px] left-[-35px] w-[70px] h-[10px] bg-slate-700/80 rounded-full" />
        </div>

        {/* Balance dynamic beam & plates container */}
        <div
          className="relative w-full max-w-2xl h-12 transition-transform duration-700 ease-out z-10 flex items-center justify-between"
          style={{ transform: `rotate(${getTiltAngle()}deg)`, transformOrigin: 'center center' }}
        >
          {/* Wooden bar design */}
          <div className="absolute left-16 right-16 top-4 h-5 bg-gradient-to-r from-amber-800 to-amber-700 rounded-full border border-amber-950 shadow-md flex items-center justify-between px-10">
            <div className="w-2.5 h-2.5 bg-white/70 rounded-full shadow-inner" />
            <div className="w-5 h-5 bg-amber-400 border-2 border-amber-950 rounded-full transform scale-125 z-25 shadow-md" /> {/* Pivot point pin */}
            <div className="w-2.5 h-2.5 bg-white/70 rounded-full shadow-inner" />
          </div>

          {/* Left hanging plate container */}
          <div
            className="absolute left-[10px] top-4 flex flex-col items-center origin-top transition-transform duration-700"
            style={{ transform: `rotate(${-getTiltAngle()}deg)` }}
          >
            <svg width="60" height="50" className="opacity-40 filter drop-shadow">
              <line x1="0" y1="50" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
              <line x1="60" y1="50" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
            </svg>
            <div className="w-40 h-2 bg-gradient-to-b from-slate-400 to-slate-450 border-t border-white rounded-full shadow-lg flex items-center justify-center relative bg-slate-400">
              
              {/* Card visual rendering anchor directly on plate top */}
              <AnimatePresence mode="wait">
                {leftPanCard ? (
                  <motion.div
                     key={leftPanCard.id}
                     initial={{ scale: 0.7, opacity: 0, y: -20 }}
                     animate={{ scale: 1, opacity: 1, y: -25 }}
                     exit={{ scale: 0.7, opacity: 0, y: -10 }}
                     onClick={removeLeftCard}
                     className="absolute bg-white/95 rounded-2xl p-2.5 border border-amber-200 shadow-xl cursor-pointer hover:bg-rose-50 flex flex-col items-center gap-1 transition-colors group select-none hover:border-rose-350 min-w-[90px]"
                     title="უკან დაბრუნება"
                  >
                    {renderCardVisual(leftPanCard, 65)}
                    <span className="text-[8px] font-black text-slate-400 group-hover:text-rose-600 block leading-none select-none uppercase mt-0.5">
                      ❌ მოშორება
                    </span>
                  </motion.div>
                ) : (
                  <div className="absolute -translate-y-6 flex flex-col items-center select-none text-slate-400 font-bold text-[10px] uppercase pointer-events-none tracking-wider bg-slate-100/60 transition shadow-inner px-3 py-1.5 rounded-xl border border-dashed border-slate-300">
                    <span>ცარიელი</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
            <span className="text-[10px] font-black text-amber-900 mt-2.5 uppercase tracking-wider select-none">მარცხენა თეფში</span>
          </div>

          {/* Right hanging plate container */}
          <div
            className="absolute right-[10px] top-4 flex flex-col items-center origin-top transition-transform duration-700"
            style={{ transform: `rotate(${-getTiltAngle()}deg)` }}
          >
            <svg width="60" height="50" className="opacity-40 filter drop-shadow">
              <line x1="0" y1="50" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
              <line x1="60" y1="50" x2="30" y2="0" stroke="#000" strokeWidth="2.5" />
            </svg>
            <div className="w-40 h-2 bg-gradient-to-b from-slate-400 to-slate-450 border-t border-white rounded-full shadow-lg flex items-center justify-center relative bg-slate-400">
              
              {/* Card visual rendering anchor directly on plate top */}
              <AnimatePresence mode="wait">
                {rightPanCard ? (
                  <motion.div
                    key={rightPanCard.id}
                    initial={{ scale: 0.7, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: -25 }}
                    exit={{ scale: 0.7, opacity: 0, y: -10 }}
                    onClick={removeRightCard}
                    className="absolute bg-white/95 rounded-2xl p-2.5 border border-blue-250 shadow-xl cursor-pointer hover:bg-rose-50 flex flex-col items-center gap-1 transition-colors group select-none hover:border-rose-350 min-w-[90px]"
                    title="უკან დაბრუნება"
                  >
                    {renderCardVisual(rightPanCard, 65)}
                    <span className="text-[8px] font-black text-slate-400 group-hover:text-rose-600 block leading-none select-none uppercase mt-0.5">
                      ❌ მოშორება
                    </span>
                  </motion.div>
                ) : (
                  <div className="absolute -translate-y-6 flex flex-col items-center select-none text-slate-400 font-bold text-[10px] uppercase pointer-events-none tracking-wider bg-slate-100/60 transition shadow-inner px-3 py-1.5 rounded-xl border border-dashed border-slate-300">
                    <span>ცარიელი</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
            <span className="text-[10px] font-black text-blue-900 mt-2.5 uppercase tracking-wider select-none">მარჯვენა თეფში</span>
          </div>

        </div>

      </div>

      {/* 2. Interactive Hint (Bulb / Lightbulb) row ("მეორე ხაზზე მინიშნება ნათურა და მაგაზე დაკლიკებით გამოჩნდეს ტექსტი") */}
      <div id="hint-controls-wrapper" className="w-full flex flex-col gap-3 relative z-10">
        <div className="flex gap-3 justify-center items-center">
          <button
            id="hint-bulb-button"
            onClick={() => {
              setHintsUsed(true);
              setShowHintMsg(!showHintMsg);
            }}
            className={`px-5 py-3 rounded-2xl flex items-center gap-2 font-sans font-black text-sm border transition transform active:scale-95 cursor-pointer shadow-sm select-none ${
              showHintMsg
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 border-amber-600 text-white shadow-md'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300'
            }`}
          >
            <Lightbulb className={`w-5 h-5 ${showHintMsg ? 'text-white fill-white animate-pulse' : 'text-amber-500 fill-amber-300'}`} />
            <span>მინიშნება 💡</span>
          </button>

          <button
            id="new-round-button"
            onClick={generateNewRound}
            className="px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-sans font-black rounded-2xl shadow-sm transition flex items-center gap-1.5 active:scale-95 cursor-pointer select-none"
          >
            <RefreshCw className="w-4 h-4 text-indigo-500" />
            <span>ახალი ხელი 🔄</span>
          </button>
        </div>

        {/* Real-time hint messaging block */}
        <AnimatePresence>
          {showHintMsg && (
            <motion.div
              id="hint-bubble-msg"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-amber-50 border border-amber-200 text-amber-900 px-5 py-4 rounded-2xl text-center text-xs font-black select-none z-10 font-sans shadow-inner max-w-xl mx-auto relative leading-relaxed"
            >
              💡 მინიშნება: ორჯერ დააწკაპე თითოეულს რომ განთავსდეს სასწორზე; მოძებნე ბარათები, რომელთა მათემატიკური წილი ერთნაირია! 
              {level === 4 && <span className="block mt-1.5 text-amber-700">მაგალითად, მარტივი წილადი 1/2 და მისი გაორმაგებული სახე 2/4 წარმოადგენს ერთსა და იმავე ზომას!</span>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Cards pool grid ("მერე მოდიოდეს ნაწილებიდა რიცხვები") */}
      <div id="cards-depository-section" className="w-full flex flex-col gap-3.5 relative z-10 mt-2">
        <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest text-left select-none font-sans flex items-center gap-2">
          <span>📦 ასარჩევი ბარათების საცავი:</span>
          <span className="text-[10px] lowercase text-slate-400 font-bold">(ნაწილები და რიცხვები)</span>
        </h4>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 font-sans">
          {cards.map((card) => {
            const isLeft = leftPanCard?.id === card.id;
            const isRight = rightPanCard?.id === card.id;
            const isPlaced = isLeft || isRight;
            const isSolved = solvedCardIds.includes(card.id);

            return (
              <motion.button
                layout
                id={`card-item-${card.id}`}
                key={card.id}
                onClick={() => handleCardClick(card)}
                onDoubleClick={() => handleCardClick(card)}
                whileHover={(!isPlaced && !isSolved) ? { scale: 1.05, y: -3 } : {}}
                whileTap={(!isPlaced && !isSolved) ? { scale: 0.95 } : {}}
                className={`h-36 p-3.5 border-2 rounded-[2rem] flex flex-col items-center justify-between relative transition-all cursor-pointer shadow-sm select-none ${
                  isSolved
                    ? 'border-emerald-100 bg-emerald-50/20 opacity-25 grayscale pointer-events-none'
                    : isPlaced
                      ? 'border-indigo-400 bg-indigo-50/50 opacity-40 hover:opacity-50 cursor-not-allowed scale-[0.98]'
                      : card.type === 'number'
                        ? 'border-white bg-slate-50 hover:bg-white hover:border-orange-355 hover:shadow-md'
                        : 'border-white bg-white/70 hover:bg-white hover:border-amber-350 hover:shadow-md'
                }`}
                disabled={isSolved}
              >
                {/* Visual Representation */}
                <div className="flex-1 flex items-center justify-center">
                  {renderCardVisual(card)}
                </div>

                {/* Placement indicator badge */}
                {isPlaced && !isSolved && (
                  <div className="absolute inset-0 rounded-[1.75rem] bg-indigo-950/5 flex items-center justify-center">
                    <span className="px-2.5 py-1.5 text-[9px] font-black uppercase text-indigo-700 bg-white border border-indigo-200 rounded-xl shadow-sm leading-none flex items-center gap-1 select-none font-sans">
                      <Check className="w-2.5 h-2.5" /> {isLeft ? 'მარცხნივ' : 'მარჯვნივ'}
                    </span>
                  </div>
                )}

                {/* Solved badge */}
                {isSolved && (
                  <div className="absolute inset-0 bg-white/10 rounded-[1.75rem] flex items-center justify-center">
                    <span className="px-2 py-1 text-[8.5px] font-bold text-emerald-700 bg-emerald-55 border border-emerald-200 rounded-lg shadow-3xs font-sans">
                      ✓ ტოლია
                    </span>
                  </div>
                )}
                
                {/* Small indicator label - PLACED DIRECTLY BELOW THE OBJECT ("ტექსტი იყოს სადაც ობიეტებია იმის დაბლა") */}
                {!isPlaced && !isSolved && (
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-sans mt-2 shrink-0">
                    {card.type === 'number' ? '🔢 რიცხვი' : '🎨 ფიგურა'}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 4. Description block at the very bottom ("დაბლა იყოს აღწერა") */}
      <div id="game-description-box" className="w-full bg-slate-50/80 border border-slate-205/60 p-5 rounded-3xl flex gap-3.5 items-start mt-4 relative z-10 transition">
        <HelpCircle className="w-5.5 h-5.5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-650 font-bold leading-relaxed text-left font-sans">
          <strong className="text-slate-800 text-sm block mb-1">როგორ ვითამაშოთ:</strong>
          დემო ბარათები მოცემულია ზემოთ. აირჩიე ორი ტოლი მნიშვნელობის მქონე ბარათი (მაგალითად, რიცხვი და მისი შესაბამისი ფიგურა) და განათავსე ისინი სასწორის თეფშებზე. ორჯერ დაწკაპუნებითაც შეგიძლიათ ბარათის განთავსება!
        </div>
      </div>

    </div>
  );
};
