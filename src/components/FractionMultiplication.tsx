import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, Star, ArrowRight, Check, RefreshCw, Plus, Minus, Layers, Grid, Sparkles, Download } from 'lucide-react';
import { downloadModelAsJpg } from '../utils/downloadUtils';

export const FractionMultiplication: React.FC = () => {
  // Mode: 'whole_fraction' | 'fraction_fraction' | 'quiz'
  const [activeTab, setActiveTab ] = useState<'whole_fraction' | 'fraction_fraction' | 'quiz'>('fraction_fraction');

  // STEP 1: Fraction * Fraction States
  // 0: Setup (two separate models, editable)
  // 1: Overlap (the overlapping visualization, with intersection highlighted)
  // 2: Whole (entire grid is fully subdivided into cols * rows cells)
  const [step, setStep] = useState<0 | 1 | 2>(0);

  // Multiply factor A: columns (vertical subdivisions)
  const [cols, setCols] = useState(3);
  const [selectedCols, setSelectedCols] = useState(2); // 2/3

  // Multiply factor B: rows (horizontal subdivisions)
  const [rows, setRows] = useState(4);
  const [selectedRows, setSelectedRows] = useState(3); // 3/4

  // STEP 2: Whole * Fraction States
  // 0: Setup (separate whole number of rectangles with shaded parts)
  // 1: Consolidated/Merged (pieces compiled into full rectangles to see product)
  const [wfStep, setWfStep] = useState<0 | 1>(0);
  const [wfWhole, setWfWhole] = useState(3); // multiplier (whole number)
  const [wfDen, setWfDen] = useState(4);     // fraction denominator
  const [wfNum, setWfNum] = useState(2);     // fraction numerator (2/4)

  // Quiz States
  const [targetNum, setTargetNum] = useState(1);
  const [targetDen, setTargetDen] = useState(6);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'incorrect' | 'idle'>('idle');

  const generateQuiz = () => {
    const possibleFractions = [
      { n1: 1, d1: 2, n2: 1, d2: 3, resN: 1, resD: 6 },
      { n1: 2, d1: 3, n2: 1, d2: 2, resN: 2, resD: 6 },
      { n1: 1, d1: 2, n2: 3, d2: 4, resN: 3, resD: 8 },
      { n1: 2, d1: 3, n2: 3, d2: 4, resN: 6, resD: 12 },
      { n1: 1, d1: 3, n2: 1, d2: 4, resN: 1, resD: 12 },
      { n1: 2, d1: 5, n2: 1, d2: 2, resN: 2, resD: 10 },
      { n1: 3, d1: 4, n2: 2, d2: 3, resN: 6, resD: 12 },
    ];
    
    // Choose randomly
    const item = possibleFractions[Math.floor(Math.random() * possibleFractions.length)];
    setTargetNum(item.resN);
    setTargetDen(item.resD);
    setQuizFeedback('idle');
    setCols(2);
    setSelectedCols(0);
    setRows(2);
    setSelectedRows(0);
  };

  useEffect(() => {
    generateQuiz();
  }, []);

  // Safe handlers for parameter modification (Fraction * Fraction)
  const changeCols = (newCols: number) => {
    if (newCols >= 2 && newCols <= 10) {
      setCols(newCols);
      if (selectedCols > newCols) {
        setSelectedCols(newCols);
      }
    }
  };

  const changeSelectedCols = (newSel: number) => {
    if (newSel >= 0 && newSel <= cols) {
      setSelectedCols(newSel);
    }
  };

  const changeRows = (newRows: number) => {
    if (newRows >= 2 && newRows <= 10) {
      setRows(newRows);
      if (selectedRows > newRows) {
        setSelectedRows(newRows);
      }
    }
  };

  const changeSelectedRows = (newSel: number) => {
    if (newSel >= 0 && newSel <= rows) {
      setSelectedRows(newSel);
    }
  };

  // Safe handlers for Whole * Fraction
  const changeWfWhole = (val: number) => {
    if (val >= 1 && val <= 5) {
      setWfWhole(val);
    }
  };

  const changeWfDen = (val: number) => {
    if (val >= 2 && val <= 8) {
      setWfDen(val);
      if (wfNum > val) {
        setWfNum(val);
      }
    }
  };

  const changeWfNum = (val: number) => {
    if (val >= 0 && val <= wfDen) {
      setWfNum(val);
    }
  };

  // Render Left independent rectangle: vertical columns (Purple)
  const renderLeftRect = (width = 160, height = 160) => {
    const cellW = width / cols;
    return (
      <svg width={width} height={height} className="border border-slate-350 rounded-xl overflow-hidden bg-white shadow-sm">
        {/* Shading */}
        {Array.from({ length: selectedCols }).map((_, i) => (
          <rect
            key={i}
            x={i * cellW}
            y={0}
            width={cellW}
            height={height}
            fill="#7C3AED"
            fillOpacity={0.4}
          />
        ))}
        {/* Grid lines */}
        {Array.from({ length: cols + 1 }).map((_, i) => (
          <line
            key={i}
            x1={i * cellW}
            y1={0}
            x2={i * cellW}
            y2={height}
            stroke="#1E293B"
            strokeWidth={i === 0 || i === cols ? "3.5" : "1.75"}
          />
        ))}
      </svg>
    );
  };

  // Render Right independent rectangle: horizontal rows (Pink)
  const renderRightRect = (width = 160, height = 160) => {
    const cellH = height / rows;
    return (
      <svg width={width} height={height} className="border border-slate-350 rounded-xl overflow-hidden bg-white shadow-sm">
        {/* Shading */}
        {Array.from({ length: selectedRows }).map((_, j) => (
          <rect
            key={j}
            x={0}
            y={j * cellH}
            width={width}
            height={cellH}
            fill="#EC4899"
            fillOpacity={0.4}
          />
        ))}
        {/* Grid lines */}
        {Array.from({ length: rows + 1 }).map((_, j) => (
          <line
            key={j}
            x1={0}
            y1={j * cellH}
            x2={width}
            y2={j * cellH}
            stroke="#1E293B"
            strokeWidth={j === 0 || j === rows ? "3.5" : "1.75"}
          />
        ))}
      </svg>
    );
  };

  // Render the overlays when rectangles fully merge at step > 0
  const renderOverlaidGrid = (width = 160, height = 160) => {
    const colW = width / cols;
    const rowH = height / rows;

    return (
      <svg 
        id="multiply-svg-element"
        width={width} 
        height={height} 
        className="border-2 border-slate-700 bg-white shadow-xl overflow-visible relative rounded-xl"
      >
        {/* Transparent Background */}
        <rect width={width} height={height} fill="#FFFFFF" rx="10" />

        {/* 1. Shaded Columns (Vertical) */}
        {Array.from({ length: selectedCols }).map((_, i) => (
          <rect
            key={`frac1-bg-${i}`}
            x={i * colW}
            y={0}
            width={colW}
            height={height}
            fill="#7C3AED"
            fillOpacity={0.25}
          />
        ))}

        {/* 2. Shaded Rows (Horizontal) */}
        {Array.from({ length: selectedRows }).map((_, j) => (
          <rect
            key={`frac2-bg-${j}`}
            x={0}
            y={j * rowH}
            width={width}
            height={rowH}
            fill="#EC4899"
            fillOpacity={0.25}
          />
        ))}

        {/* 3. Highlighted Intersection (Overlap) */}
        {selectedCols > 0 && selectedRows > 0 && (
          <rect
            x={0}
            y={0}
            width={selectedCols * colW}
            height={selectedRows * rowH}
            fill="#4F46E5"
            fillOpacity={0.35}
          />
        )}

        {/* Stars on active intersected units */}
        {selectedCols > 0 && selectedRows > 0 && (
          Array.from({ length: selectedCols }).map((_, i) => (
            Array.from({ length: selectedRows }).map((_, j) => (
              <text
                key={`star-${i}-${j}`}
                x={i * colW + colW / 2}
                y={j * rowH + rowH / 2 + 5}
                textAnchor="middle"
                fill="#4F46E5"
                fontSize={Math.min(16, colW * 0.55)}
                fontWeight="900"
                className="font-black select-none pointer-events-none"
              >
                ★
              </text>
            ))
          ))
        )}

        {/* Glowing dashed border outline around overlap region */}
        {selectedCols > 0 && selectedRows > 0 && (
          <rect
            x={0.5}
            y={0.5}
            width={selectedCols * colW - 1}
            height={selectedRows * rowH - 1}
            fill="none"
            stroke="#4F46E5"
            strokeWidth="3.2"
            strokeDasharray="4 3"
            className="animate-pulse"
          />
        )}

        {/* 4. Column Lines */}
        {Array.from({ length: cols + 1 }).map((_, i) => {
          let opacity = 1;
          let color = "#1E293B";
          
          if (step === 1) {
            if (i <= selectedCols) {
              opacity = 0.9;
              color = "#7C3AED";
            } else {
              opacity = 0.15;
              color = "#94A3B8";
            }
          }

          return (
            <line
              key={`v-line-${i}`}
              x1={i * colW}
              y1={0}
              x2={i * colW}
              y2={height}
              stroke={color}
              strokeWidth={i === 0 || i === cols ? "3.5" : "1.75"}
              strokeOpacity={opacity}
            />
          );
        })}

        {/* 5. Row Lines */}
        {Array.from({ length: rows + 1 }).map((_, j) => {
          let opacity = 1;
          let color = "#1E293B";
          
          if (step === 1) {
            if (j <= selectedRows) {
              opacity = 0.9;
              color = "#EC4899";
            } else {
              opacity = 0.15;
              color = "#94A3B8";
            }
          }

          return (
            <line
              key={`h-line-${j}`}
              x1={0}
              y1={j * rowH}
              x2={width}
              y2={j * rowH}
              stroke={color}
              strokeWidth={j === 0 || j === rows ? "3.5" : "1.75"}
              strokeOpacity={opacity}
            />
          );
        })}
      </svg>
    );
  };

  // Whole * Fraction block renderer
  const renderWholeFractionBlock = (boxIndex: number, isConsolidated: boolean) => {
    const width = 110;
    const height = 110;
    const cellW = width / wfDen;
    
    // Calculate how many strips are colored in this box
    let shadedStrips = wfNum;
    let fillCol = "#7C3AED"; // original purple style
    
    if (isConsolidated) {
      const totalColored = wfWhole * wfNum;
      const startForThisBox = boxIndex * wfDen;
      shadedStrips = Math.max(0, Math.min(wfDen, totalColored - startForThisBox));
      fillCol = "#10B981"; // elegant green representation for consolidated whole
    }

    return (
      <div 
        key={`wf-block-${boxIndex}`}
        className="flex flex-col items-center gap-2 bg-white/90 border border-slate-200/85 p-3 rounded-2xl.5 shadow-3xs hover:scale-103 transition duration-200"
      >
        <div className="relative">
          <svg width={width} height={height} className="rounded-xl overflow-hidden bg-white border border-slate-300">
            {/* Shaded blocks */}
            {Array.from({ length: shadedStrips }).map((_, i) => (
              <rect
                key={`strip-${i}`}
                x={i * cellW}
                y={0}
                width={cellW}
                height={height}
                fill={fillCol}
                fillOpacity={0.45}
              />
            ))}
            {/* Grid lines */}
            {Array.from({ length: wfDen + 1 }).map((_, i) => (
              <line
                key={`line-${i}`}
                x1={i * cellW}
                y1={0}
                x2={i * cellW}
                y2={height}
                stroke="#1E293B"
                strokeWidth={i === 0 || i === wfDen ? "2.5" : "1.25"}
              />
            ))}
          </svg>
        </div>
        
        {/* Label fraction under each card */}
        <span className="font-mono text-[11px] font-black tracking-wider text-slate-800">
          {isConsolidated ? (
            shadedStrips === wfDen ? (
              <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-150">1 (მთელი)</span>
            ) : shadedStrips === 0 ? (
              <span className="text-slate-400">0</span>
            ) : (
              <span className="text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-150">{shadedStrips} / {wfDen}</span>
            )
          ) : (
            `${wfNum} / ${wfDen}`
          )}
        </span>
      </div>
    );
  };

  const totalCells = cols * rows;
  const overlappedCells = selectedCols * selectedRows;

  // Render Whole * Fraction Tab Content
  const renderWholeFractionView = () => {
    const totalColoredParts = wfWhole * wfNum;
    const wholeVal = Math.floor(totalColoredParts / wfDen);
    const remVal = totalColoredParts % wfDen;

    return (
      <div className="flex flex-col gap-6 relative z-10 w-full animate-fadeIn">
        {/* Helper guide */}
        <div className="bg-amber-50/50 border border-amber-200/60 p-4 rounded-xl text-center">
          <p className="text-xs text-slate-850 font-extrabold leading-relaxed">
            💡 <span className="text-amber-800 font-black">მთელი რიცხვის წილადზე გამრავლებისას, წილადი მეორდება მთელი რიცხვის შესაბამისად. ღილაკზე "შემდეგი" დაკლიკებით გაფერადებული ნაწილები გაერთიანდება და შეავსებს მთელ მართკუთხედებს!</span>
          </p>
        </div>

        {wfStep === 0 ? (
          /* SETUP STATE */
          <div className="flex flex-col gap-7">
            {/* Grid display with multiples of fraction inputs */}
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">წილადების განაწილება ({wfWhole} ცალი):</span>
              <div id="whole-fraction-setup" className="flex flex-wrap items-center justify-center gap-4 py-3 bg-indigo-50/15 border border-indigo-100/10 p-5 rounded-3xl w-full">
                {Array.from({ length: wfWhole }).map((_, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    {renderWholeFractionBlock(idx, false)}
                    {idx < wfWhole - 1 && (
                      <span className="text-xl font-bold text-slate-400 font-mono">+</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Picker controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-3xl mx-auto w-full">
              {/* Whole Multiplier */}
              <div className="bg-indigo-50/20 border border-indigo-100/60 p-4 rounded-2xl flex flex-col items-center gap-2.5 shadow-3xs">
                <span className="text-xs font-black text-indigo-900 tracking-wide">1. მთელი (რამდენჯერმე განმეორდეს)</span>
                <div className="flex items-center gap-3 font-mono">
                  <button 
                    onClick={() => changeWfWhole(wfWhole - 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-black cursor-pointer shadow-3xs disabled:opacity-30"
                    disabled={wfWhole <= 1}
                  >
                    <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                  </button>
                  <span className="text-base font-black text-slate-800 w-5 text-center">{wfWhole}</span>
                  <button 
                    onClick={() => changeWfWhole(wfWhole + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-black cursor-pointer shadow-3xs disabled:opacity-30"
                    disabled={wfWhole >= 5}
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                  </button>
                </div>
              </div>

              {/* Numerator */}
              <div className="bg-pink-50/20 border border-pink-100/60 p-4 rounded-2xl flex flex-col items-center gap-2.5 shadow-3xs">
                <span className="text-xs font-black text-pink-900 tracking-wide">2. მრიცხველი (გაფერადებული)</span>
                <div className="flex items-center gap-3 font-mono">
                  <button 
                    onClick={() => changeWfNum(wfNum - 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-black cursor-pointer shadow-3xs disabled:opacity-30"
                    disabled={wfNum <= 0}
                  >
                    <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                  </button>
                  <span className="text-base font-black text-slate-800 w-5 text-center">{wfNum}</span>
                  <button 
                    onClick={() => changeWfNum(wfNum + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-black cursor-pointer shadow-3xs disabled:opacity-30"
                    disabled={wfNum >= wfDen}
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                  </button>
                </div>
              </div>

              {/* Denominator */}
              <div className="bg-emerald-50/20 border border-emerald-100/60 p-4 rounded-2xl flex flex-col items-center gap-2.5 shadow-3xs">
                <span className="text-xs font-black text-emerald-900 tracking-wide">3. მნიშვნელი (სრულად დაყოფა)</span>
                <div className="flex items-center gap-3 font-mono">
                  <button 
                    onClick={() => changeWfDen(wfDen - 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-black cursor-pointer shadow-3xs disabled:opacity-30"
                    disabled={wfDen <= 2}
                  >
                    <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                  </button>
                  <span className="text-base font-black text-slate-800 w-5 text-center">{wfDen}</span>
                  <button 
                    onClick={() => changeWfDen(wfDen + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-black cursor-pointer shadow-3xs disabled:opacity-30"
                    disabled={wfDen >= 8}
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* CONSOLIDATED MERGE STATE */
          <div className="flex flex-col gap-6 animate-fadeIn">
            {/* Merged Blocks Visual representation */}
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">გადაჯგუფებული მთელები:</span>
              <div id="whole-fraction-consolidated" className="flex flex-wrap items-center justify-center gap-5 py-4 bg-emerald-50/20 border border-emerald-150/60 p-5 rounded-3xl w-full">
                {Array.from({ length: wfWhole }).map((_, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    {renderWholeFractionBlock(idx, true)}
                    {idx < wfWhole - 1 && (
                      <span className="text-xl font-bold text-slate-400 font-mono">+</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Summarized visual caption */}
            <div className="bg-emerald-50/50 border border-emerald-150/60 px-5 py-3 rounded-2xl.7 flex flex-col items-center max-w-xl mx-auto w-full">
              <p className="text-xs text-slate-800 font-black">
                სულ გაფერადებული იყო <span className="text-indigo-600 underline">{wfWhole} × {wfNum} = {totalColoredParts}</span> სეგმენტი.
              </p>
              <p className="text-emerald-700 font-black text-xs mt-1">
                გაერთიანების შემდეგ მივიღეთ: <span className="bg-emerald-100 border border-emerald-250 font-mono text-sm px-2.5 py-0.5 rounded">{wholeVal}</span> მთელი და <span className="bg-teal-100 border border-teal-250 font-mono text-sm px-2.5 py-0.5 rounded">{remVal} / {wfDen}</span> ნაწილი.
              </p>
            </div>
          </div>
        )}

        {/* MATH FORMULA DISPLAY */}
        <div className="bg-indigo-50/45 border border-indigo-150/50 p-4.5 rounded-2xl w-full flex items-center justify-center gap-4 shadow-3xs font-mono font-black text-slate-800 text-sm md:text-base select-none">
          {/* multiplier whole */}
          <span className="text-indigo-705 text-lg md:text-xl">{wfWhole}</span>
          <span className="text-slate-400">×</span>
          
          {/* multiplicand fraction */}
          <div className="flex flex-col items-center text-pink-600">
            <span>{wfNum}</span>
            <span className="w-5 h-0.5 bg-pink-650" />
            <span>{wfDen}</span>
          </div>

          <span className="text-slate-400 text-lg md:text-xl">=</span>

          {wfStep === 0 ? (
            /* Setup formula question mark helper */
            <>
              <div className="flex flex-col items-center text-slate-400 text-xs text-center px-1">
                <span>{wfWhole} × {wfNum}</span>
                <span className="w-12 h-0.5 bg-slate-300 my-0.5" />
                <span>{wfDen}</span>
              </div>
              <span className="text-slate-400 font-sans font-black bg-slate-100 px-3 py-1 border border-slate-205 rounded-xl animate-pulse">?</span>
            </>
          ) : (
            /* Merged fully showing everything */
            <>
              <div className="flex flex-col items-center text-teal-650">
                <span>{wfWhole * wfNum}</span>
                <span className="w-7 h-0.5 bg-teal-600" />
                <span>{wfDen}</span>
              </div>
              
              {wholeVal > 0 && remVal > 0 && (
                <>
                  <span className="text-slate-400">=</span>
                  <div className="flex items-center gap-1 bg-emerald-50 text-emerald-850 px-3 py-1 rounded-xl border border-emerald-200 shadow-3xs text-sm">
                    <span className="text-base text-emerald-700">{wholeVal}</span>
                    <div className="flex flex-col items-center text-xs">
                      <span>{remVal}</span>
                      <span className="w-4 h-0.5 bg-emerald-700" />
                      <span>{wfDen}</span>
                    </div>
                  </div>
                </>
              )}

              {wholeVal > 0 && remVal === 0 && (
                <>
                  <span className="text-slate-400">=</span>
                  <div className="bg-emerald-50 text-emerald-750 font-sans font-black text-sm px-3.5 py-1.5 border border-emerald-200 rounded-xl shadow-3xs">
                    {wholeVal} (მთელი)
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Action button workflow */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 border-t border-slate-200/40 pt-5 pr-1 pl-1 w-full">
          {wfStep > 0 ? (
            <button
              onClick={() => setWfStep(0)}
              className="w-full sm:w-auto py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl cursor-pointer transition border border-slate-200 flex items-center justify-center gap-1.5 active:scale-95"
            >
              ⬅️ უკან (ხელით პარამეტრები)
            </button>
          ) : (
            <div className="hidden sm:block w-28" />
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto font-sans">
            <button
              onClick={() => {
                downloadModelAsJpg(
                  wfStep === 0 ? 'whole-fraction-setup' : 'whole-fraction-consolidated',
                  `მთელი_წილადზე_ფაზა_${wfStep}_${wfWhole}_x_${wfNum}_${wfDen}.jpg`
                );
              }}
              className="w-full sm:w-auto py-2.5 px-4.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-3xs"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>ჩამოტვირთვა (JPG)</span>
            </button>

            {wfStep === 0 ? (
              <button
                onClick={() => setWfStep(1)}
                className="w-full sm:w-auto py-2.5 px-6.5 bg-indigo-650 hover:bg-indigo-750 text-white font-black text-xs rounded-xl transition shadow-3xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>შემდეგი: გაერთიანება</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setWfStep(0)}
                className="w-full sm:w-auto py-2.5 px-6.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl transition shadow-3xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>თავიდან აწყობა</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-8 bg-white/70 backdrop-blur-md rounded-[2.5rem] border border-white/80 shadow-xl flex flex-col gap-6 select-none animate-fadeIn relative">
      <div className="absolute inset-0 bg-canvas-grid opacity-[0.05] pointer-events-none rounded-[2.5rem]" />

      {/* Title Header */}
      <div className="text-center relative z-10 border-b border-slate-200/50 pb-4 flex flex-col items-center">
        <h2 className="text-xl font-black text-slate-850 flex items-center justify-center gap-2">
          ✖️ წილადების გამრავლება (Fraction Multiplication)
        </h2>
        <p className="text-[11px] text-slate-500 font-extrabold uppercase tracking-wide mt-1">
          წარმოიდგინე და იპოვე ნამრავლი ინტერაქციული მოდელების Overlapping-ით
        </p>

        {/* Mode tabs - EXACTLY 3 requested panels/tabs at top with clean designs */}
        <div className="flex flex-wrap justify-center bg-slate-100 p-1 rounded-2xl border border-slate-200/55 mt-4.5 shadow-inner gap-1 max-w-2xl font-sans">
          <button
            onClick={() => {
              setActiveTab('whole_fraction');
              setWfStep(0);
            }}
            className={`px-4.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'whole_fraction'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
            }`}
          >
            🔢 მთელის გამრავლება წილადზე
          </button>
          
          <button
            onClick={() => {
              setActiveTab('fraction_fraction');
              setStep(0);
            }}
            className={`px-4.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'fraction_fraction'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
            }`}
          >
            🧮 წილადის გამრავლება წილადზე
          </button>
          
          <button
            onClick={() => {
              setActiveTab('quiz');
              generateQuiz();
            }}
            className={`px-4.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'quiz'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
            }`}
          >
            🎯 გამოცდა {quizScore > 0 && <span className="text-amber-300 font-bold ml-0.5">★{quizScore}</span>}
          </button>
        </div>
      </div>

      {activeTab === 'whole_fraction' ? (
        renderWholeFractionView()
      ) : activeTab === 'fraction_fraction' ? (
        /* Fraction Multiplication view with sliding animation overlap */
        <div className="flex flex-col gap-6 relative z-10 w-full animate-fadeIn font-sans">
          
          {/* Interactive Step Progress Tracker */}
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-10 bg-slate-50/50 p-3 border border-slate-200/40 rounded-2xl w-full max-w-2xl mx-auto select-none">
            {[
              { label: '1. პარამეტრები', desc: 'წილადების შერჩევა', active: step === 0 },
              { label: '2. გადაკვეთა', desc: 'მოცურება და საერთო ნაწილი', active: step === 1 },
              { label: '3. მთელის დაყოფა', desc: 'ნამრავლის პასუხი', active: step === 2 },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black border transition duration-300 ${
                  item.active 
                    ? 'bg-indigo-605 text-white border-indigo-600 shadow-md ring-4 ring-indigo-100' 
                    : idx < step 
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                      : 'bg-white text-slate-400 border-slate-200'
                }`}>
                  {idx < step ? '✓' : idx + 1}
                </div>
                <div className="flex flex-col text-left">
                  <span className={`text-[10px] leading-tight font-black ${item.active ? 'text-slate-800' : 'text-slate-400'}`}>{item.label}</span>
                  <span className="text-[9px] text-slate-400 font-bold leading-none">{item.desc}</span>
                </div>
                {idx < 2 && (
                  <span className="text-slate-350 text-xs font-light pl-3 hidden md:inline">→</span>
                )}
              </div>
            ))}
          </div>

          {/* Unified continuous animation stage */}
          <div className="flex flex-col gap-5 w-full">
            {/* Info Hint Banner */}
            <div className="bg-amber-50/50 border border-amber-200/65 p-4 rounded-xl text-center select-none">
              <p className="text-xs text-slate-850 font-extrabold flex items-center justify-center gap-1.5 leading-relaxed">
                💡{" "}
                {step === 0 ? (
                  <span className="text-amber-800 font-extrabold">
                    გვერდითა პანელებზე აირჩიე მრიცხველი და მნიშვნელი. შემდეგ დააჭირე ღილკს{" "}
                    <b className="text-indigo-650 font-black">"გამრავლება"</b>, რათა მოდელები ერთმანეთს გადაეკვეთოს და იპოვო ნამრავლი!
                  </span>
                ) : step === 1 ? (
                  <span className="text-indigo-900 font-extrabold">
                    მოდელები გაერთიანდა! ფერადი ზოლების გადაკვეთის შედეგად მიღებული ორჯერ გაფერადებული უჯრები (★) არის
                    ნამრავლის მრიცხველი:{" "}
                    <b className="font-black px-2 py-0.5 bg-indigo-50 border border-indigo-150 rounded font-mono text-xs">{selectedCols} × {selectedRows} = {selectedCols * selectedRows}</b>.
                  </span>
                ) : (
                  <span className="text-emerald-950 font-extrabold">
                    მოდელი მთლიანად დაიყო{" "}
                    <b className="font-black px-2 py-0.5 bg-emerald-50 border border-emerald-150 rounded font-mono text-xs">{cols} × {rows} = {cols * rows}</b> თანაბარ უჯრად. ეს არის ნამრავლის მნიშვნელი!
                    პასუხია: <b className="font-black text-indigo-700">{selectedCols * selectedRows} / {cols * rows}</b>.
                  </span>
                )}
              </p>
            </div>

            {/* Side-by-Side Unified Arena Setup */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 select-none w-full">
              {/* Left Panel: Factor A (cols) */}
              <AnimatePresence>
                {step < 2 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, width: 0 }}
                    animate={{ opacity: step === 0 ? 1 : 0.4, scale: 1, width: 'auto' }}
                    exit={{ opacity: 0, scale: 0.9, width: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`shrink-0 bg-indigo-50/20 border border-indigo-100/70 rounded-3xl p-5 flex flex-col items-center justify-center gap-4 shadow-3xs hover:shadow-2xs transition-all duration-300 ${
                      step === 1 ? 'pointer-events-none' : ''
                    }`}
                    style={{ width: '160px' }}
                  >
                    <span className="text-[11px] font-black text-indigo-700 uppercase tracking-widest text-center">
                      I წილადი (სვეტები)
                    </span>
                    
                    {/* Numeric picker */}
                    <div className="flex flex-col items-center gap-1.5 font-mono text-center bg-white border border-indigo-100 p-3 rounded-2xl shadow-3xs w-full">
                      <span className="text-[9px] font-black uppercase text-slate-450 tracking-wide">მრიცხველი</span>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => changeSelectedCols(selectedCols - 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-90 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={selectedCols <= 0}
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                        <span className="w-6 font-black text-sm text-slate-850">{selectedCols}</span>
                        <button 
                          onClick={() => changeSelectedCols(selectedCols + 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-90 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={selectedCols >= cols}
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                      </div>
                      
                      <div className="w-10 h-0.5 bg-indigo-750 rounded my-1" />
                      
                      <span className="text-[9px] font-black uppercase text-slate-450 tracking-wide">მნიშვნელი</span>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => changeCols(cols - 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-90 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={cols <= 2}
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                        <span className="w-6 font-black text-sm text-slate-850">{cols}</span>
                        <button 
                          onClick={() => changeCols(cols + 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-90 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={cols >= 10}
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-indigo-650 text-white font-mono font-black text-xs px-3.5 py-1 rounded-xl shadow-3xs">
                      {selectedCols} / {cols}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Center Stage Workspace (The Arena) */}
              <div 
                id="multiply-diagram-container"
                className="flex-1 max-w-[380px] h-[250px] relative bg-slate-50 border border-slate-200/50 rounded-[2.2rem] flex items-center justify-center overflow-hidden shadow-inner p-4 transition-all duration-300"
              >
                {/* Left animated rectangle (Purple, vertical cols) */}
                <motion.div
                  animate={{
                    x: step === 0 ? -90 : 0,
                    opacity: step === 0 ? 1 : 0.8,
                    scale: step === 0 ? 1 : 1.02,
                  }}
                  transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                  className="absolute z-10"
                >
                  {renderLeftRect(150, 150)}
                </motion.div>

                {/* Multiplication sign, visible ONLY in step 0 */}
                <AnimatePresence>
                  {step === 0 && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 0.65, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      key="multiplier-sign"
                      className="text-2xl text-slate-400 font-black z-0 font-mono"
                    >
                      ×
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Right animated rectangle (Pink, horizontal rows) */}
                <motion.div
                  animate={{
                    x: step === 0 ? 90 : 0,
                    opacity: step === 0 ? 1 : 0.8,
                    scale: step === 0 ? 1 : 1.02,
                  }}
                  transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                  className="absolute z-10"
                >
                  {renderRightRect(150, 150)}
                </motion.div>

                {/* Consolidated Overlapping Highlight Grid */}
                <AnimatePresence>
                  {step > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1.02 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: 0.12, duration: 0.3 }}
                      key="overlap-layer"
                      className="absolute z-20 pointer-events-none"
                    >
                      {renderOverlaidGrid(150, 150)}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Panel: Factor B (rows) */}
              <AnimatePresence>
                {step < 2 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, width: 0 }}
                    animate={{ opacity: step === 0 ? 1 : 0.4, scale: 1, width: 'auto' }}
                    exit={{ opacity: 0, scale: 0.9, width: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`shrink-0 bg-pink-50/20 border border-pink-100/70 rounded-3xl p-5 flex flex-col items-center justify-center gap-4 shadow-3xs hover:shadow-2xs transition-all duration-300 ${
                      step === 1 ? 'pointer-events-none' : ''
                    }`}
                    style={{ width: '160px' }}
                  >
                    <span className="text-[11px] font-black text-pink-700 uppercase tracking-widest text-center">
                      II წილადი (ზოლები)
                    </span>
                    
                    {/* Numeric picker */}
                    <div className="flex flex-col items-center gap-1.5 font-mono text-center bg-white border border-pink-100 p-3 rounded-2xl shadow-3xs w-full">
                      <span className="text-[9px] font-black uppercase text-slate-450 tracking-wide">მრიცხველი</span>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => changeSelectedRows(selectedRows - 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-95 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={selectedRows <= 0}
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                        <span className="w-6 font-black text-sm text-slate-850">{selectedRows}</span>
                        <button 
                          onClick={() => changeSelectedRows(selectedRows + 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-95 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={selectedRows >= rows}
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                      </div>
                      
                      <div className="w-10 h-0.5 bg-pink-705 rounded my-1" />
                      
                      <span className="text-[9px] font-black uppercase text-slate-450 tracking-wide">მნიშვნელი</span>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => changeRows(rows - 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-95 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={rows <= 2}
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                        <span className="w-6 font-black text-sm text-slate-850">{rows}</span>
                        <button 
                          onClick={() => changeRows(rows + 1)}
                          className="w-7 h-7 bg-white border border-slate-205 hover:bg-slate-50 rounded-lg flex items-center justify-center active:scale-95 transition font-black text-slate-650 cursor-pointer disabled:opacity-30"
                          disabled={rows >= 10}
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-pink-600 text-white font-mono font-black text-xs px-3.5 py-1 rounded-xl shadow-3xs">
                      {selectedRows} / {rows}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Persistent Formula display box below models */}
          <div className="bg-indigo-50/45 border border-indigo-150/60 rounded-2xl p-4.5 w-full flex items-center justify-center gap-4.5 shadow-3xs font-mono font-black text-slate-850">
            {/* Factor 1 fraction display */}
            <div className="flex flex-col items-center text-indigo-750 text-base">
              <span>{selectedCols}</span>
              <span className="w-6 h-0.5 bg-indigo-805" />
              <span>{cols}</span>
            </div>
            <span className="text-lg">×</span>
            
            {/* Factor 2 fraction display */}
            <div className="flex flex-col items-center text-pink-650 text-base">
              <span>{selectedRows}</span>
              <span className="w-6 h-0.5 bg-pink-705" />
              <span>{rows}</span>
            </div>
            <span className="text-lg">=</span>
            
            {step === 0 ? (
              /* Phase 0: displaying a question mark */
              <span className="text-slate-400 font-sans font-black text-xl bg-slate-100/50 px-4 py-1.5 border border-slate-200/50 rounded-xl animate-pulse">?</span>
            ) : step === 1 ? (
              /* Phase 1: showing numerator and hollow denominator */
              <>
                <div className="flex flex-col items-center text-xs text-slate-500">
                  <span>{selectedCols} × {selectedRows}</span>
                  <span className="w-16 h-0.5 bg-slate-400" />
                  <span className="text-slate-400 font-sans font-black text-sm">?</span>
                </div>
                <span className="text-lg">=</span>
                <div className="flex flex-col items-center bg-indigo-50 text-indigo-850 px-3.5 py-1 rounded-xl border border-indigo-150 text-base">
                  <span>{overlappedCells}</span>
                  <span className="w-7 h-0.75 bg-indigo-500" />
                  <span className="font-sans font-black text-slate-400 text-sm">?</span>
                </div>
              </>
            ) : (
              /* Phase 2: fully calculated product displays */
              <>
                <div className="flex flex-col items-center text-xs text-slate-500">
                  <span>{selectedCols} × {selectedRows}</span>
                  <span className="w-16 h-0.5 bg-slate-400" />
                  <span>{cols} × {rows}</span>
                </div>
                <span className="text-lg">=</span>
                <div className="flex flex-col items-center bg-emerald-50 text-emerald-850 px-3.5 py-1 rounded-xl border border-emerald-150 text-base shadow-3xs">
                  <span>{overlappedCells}</span>
                  <span className="w-7 h-0.75 bg-emerald-500" />
                  <span>{totalCells}</span>
                </div>
              </>
            )}
          </div>

          {/* Step Controls Workflow Action Panel */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 select-none border-t border-slate-200/40 pt-5 pr-1 pl-1 w-full">
            {/* Back button (only shown when in steps 1 or 2) */}
            {step > 0 ? (
              <button
                onClick={() => setStep(0)}
                className="w-full sm:w-auto py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl cursor-pointer transition border border-slate-200 flex items-center justify-center gap-1.5 active:scale-95 animate-fadeIn"
              >
                🔄 რედაქტირება / თავიდან დაწყება
              </button>
            ) : (
              <div className="hidden sm:block w-28" /> /* balance layout placeholder */
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              
              {/* Download diagram as high-resolution JPG */}
              <button
                onClick={() => {
                  downloadModelAsJpg(
                    'multiply-diagram-container', 
                    `ნამრავლი_ფაზა_${step}_${selectedCols}_${cols}_x_${selectedRows}_${rows}.jpg`
                  );
                }}
                className="w-full sm:w-auto py-2.5 px-4.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-3xs"
                title="გადმოწერე მათემატიკური ნახაზის ფოტო"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>ჩამოტვირთვა (JPG)</span>
              </button>

              {/* Multiply Button */}
              <button
                onClick={() => setStep(1)}
                className={`w-full sm:w-auto py-2.5 px-6.5 font-black text-xs rounded-xl transition shadow-3xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 ${
                  step === 1 
                    ? 'bg-indigo-600 text-white shadow-md ring-4 ring-indigo-100' 
                    : 'bg-indigo-650 hover:bg-indigo-750 text-white'
                }`}
              >
                <span>გამრავლება</span>
              </button>

              {/* Next active step button */}
              <button
                onClick={() => setStep(2)}
                disabled={step === 0}
                className={`w-full sm:w-auto py-2.5 px-6.5 font-black text-xs rounded-xl transition shadow-3xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 ${
                  step === 0 
                    ? 'opacity-40 cursor-not-allowed bg-slate-200 text-slate-400' 
                    : step === 2 
                      ? 'bg-emerald-600 text-white shadow-md ring-4 ring-emerald-100' 
                      : 'bg-indigo-650 hover:bg-indigo-750 text-white'
                }`}
              >
                <span>შემდეგი ➡️</span>
              </button>
              
            </div>
          </div>

        </div>
      ) : (
        /* Quiz active challenge tab */
        <div className="flex flex-col gap-6 relative z-10">
          
          <div className="bg-indigo-50/50 border border-indigo-150 rounded-2xl p-4.5 flex items-center justify-between">
            <div className="text-left font-sans">
              <span className="px-2.5 py-0.5 text-[9px] font-black uppercase text-white bg-indigo-600 rounded-full">მოცემული ამოცანა</span>
              <div className="text-sm font-black text-slate-850 mt-1 flex items-center gap-2">
                დააკონფიგურირე ბადე ისე, რომ მიიღო შემდეგი ნამრავლი:
              </div>
            </div>

            {/* Target Display target size */}
            <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-2xl border border-emerald-200 shadow-sm">
              <span className="text-xs font-black text-slate-400 uppercase tracking-wide leading-none font-sans">სამიზნე:</span>
              <div className="flex flex-col items-center font-mono font-black text-[#10B981] text-base leading-none">
                <span>{targetNum}</span>
                <span className="w-6 h-0.5 bg-emerald-600 my-0.5" />
                <span>{targetDen}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            
            {/* Grid control board left */}
            <div className="flex flex-col gap-4 bg-slate-50 border border-slate-200/50 p-6 rounded-3xl font-sans">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest block">ააგე წილადები ბადის დახმარებით:</span>

              {/* Adjust Columns */}
              <div className="flex items-center justify-between text-xs font-black text-slate-700">
                <span>I წილადი (სვეტები):</span>
                <div className="flex items-center gap-1.5 font-mono">
                  <button onClick={() => selectedCols > 0 && setSelectedCols(selectedCols - 1)} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">-</button>
                  <span className="w-4 text-center">{selectedCols}</span>
                  <button onClick={() => selectedCols < cols && setSelectedCols(selectedCols + 1)} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">+</button>
                  <span className="text-slate-400 italic">დან</span>
                  <button onClick={() => cols > 1 && (setCols(cols - 1), setSelectedCols(prev => Math.min(prev, cols - 1)))} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">-</button>
                  <span className="w-4 text-center text-orange-600">{cols}</span>
                  <button onClick={() => cols < 10 && setCols(cols + 1)} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">+</button>
                </div>
              </div>

              {/* Adjust Rows */}
              <div className="flex items-center justify-between text-xs font-black text-slate-700">
                <span>II წილადი (ზოლები):</span>
                <div className="flex items-center gap-1.5 font-mono">
                  <button onClick={() => selectedRows > 0 && setSelectedRows(selectedRows - 1)} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">-</button>
                  <span className="w-4 text-center">{selectedRows}</span>
                  <button onClick={() => selectedRows < rows && setSelectedRows(selectedRows + 1)} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">+</button>
                  <span className="text-slate-400 italic">დან</span>
                  <button onClick={() => rows > 1 && (setRows(rows - 1), setSelectedRows(prev => Math.min(prev, rows - 1)))} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">-</button>
                  <span className="w-4 text-center text-sky-600">{rows}</span>
                  <button onClick={() => rows < 10 && setRows(rows + 1)} className="w-5 h-5 bg-white border rounded font-black active:scale-95 shadow-xs cursor-pointer">+</button>
                </div>
              </div>

              {/* Evaluate Button */}
              <div className="flex justify-center border-t border-slate-200/50 pt-4 flex-col gap-3">
                
                <div className="text-center font-mono text-sm font-black text-slate-755">
                  შენი ბადე ამჟამად აჩვენებს: <span className="text-[#10B981]">{overlappedCells}/{totalCells}</span>
                </div>

                <div className="flex items-center gap-2.5 justify-center">
                  {quizFeedback !== 'correct' ? (
                    <button
                      onClick={() => {
                        const targetValue = targetNum / targetDen;
                        const userValue = totalCells > 0 ? overlappedCells / totalCells : 0;
                        if (Math.abs(userValue - targetValue) < 0.001) {
                          setQuizFeedback('correct');
                          setQuizScore(prev => prev + 1);
                        } else {
                          setQuizFeedback('incorrect');
                        }
                      }}
                      className="py-2.5 px-6.5 bg-indigo-650 hover:bg-indigo-750 text-white font-black text-xs rounded-xl transition shadow-xs active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>შემოწმება (Check)</span>
                    </button>
                  ) : (
                    <button
                      onClick={generateQuiz}
                      className="py-2.5 px-6.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl transition shadow-sm active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>შემდეგი ამოცანა</span>
                    </button>
                  )}
                </div>

                {/* Feedback Box */}
                <AnimatePresence>
                  {quizFeedback !== 'idle' && (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className={`text-xs font-black p-3 rounded-xl text-center border mt-1.5 ${
                        quizFeedback === 'correct'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-850'
                          : 'bg-rose-50 border-rose-200 text-rose-850'
                      }`}
                    >
                      {quizFeedback === 'correct'
                        ? '🎉 შესანიშნავია! შენმა აგებულმა ნამრავლმა წარმატებით დაფარა სწორი ნაწილი! (+1 ვარსკვლავი ⭐️)'
                        : `❌ უი! შენი შედეგია ${overlappedCells}/${totalCells}, ხოლო სამიზნეა ${targetNum}/${targetDen}. დაარეგულირე სვეტები და ზოლები!`}
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </div>

            {/* Live visual display right side */}
            <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200/50 p-6 rounded-3xl min-h-[250px]">
              <div 
                className="relative bg-white border border-slate-300 rounded-xl overflow-hidden shadow-inner flex items-center justify-center animate-scaleUp"
                style={{ width: 180, height: 180 }}
              >
                {/* Visual overlap lines */}
                {Array.from({ length: selectedCols }).map((_, i) => (
                  <div key={i} className="absolute top-0 bottom-0 bg-orange-500/20" style={{ left: i * (180/cols), width: 180/cols }} />
                ))}
                {Array.from({ length: selectedRows }).map((_, j) => (
                  <div key={j} className="absolute left-0 right-0 bg-sky-500/20" style={{ top: j * (180/rows), height: 180/rows }} />
                ))}
                {Array.from({ length: selectedCols }).map((_, colIdx) => (
                  Array.from({ length: selectedRows }).map((_, rowIdx) => (
                    <div
                      key={`${colIdx}-${rowIdx}`}
                      className="absolute bg-emerald-500/35 border border-emerald-650/15"
                      style={{ left: colIdx * (180/cols), top: rowIdx * (180/rows), width: 180/cols, height: 180/rows }}
                    />
                  ))
                ))}

                {/* Overlying lines */}
                {Array.from({ length: cols + 1 }).map((_, i) => (
                  <div key={`col-${i}`} className="absolute top-0 bottom-0 w-[1px] bg-slate-300" style={{ left: i * (180/cols) }} />
                ))}
                {Array.from({ length: rows + 1 }).map((_, j) => (
                  <div key={`row-${j}`} className="absolute left-0 right-0 h-[1px] bg-slate-300" style={{ top: j * (180/rows) }} />
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
