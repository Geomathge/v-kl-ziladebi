import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles, RefreshCw, Trash2, Plus, Equal, Info } from 'lucide-react';

interface RowState {
  den: number; // Denominator (e.g. 2, 3, 4, 6, 8, etc.)
  selectedCount: number; // Selected pieces from left
  color: string; // Tailwind bg class
  labelColor: string; // text color matching
  borderCol: string;
  format: 'fraction' | 'decimal' | 'percentage' | 'mixed';
}

export const FractionEquivalenceWall: React.FC = () => {
  // Pastel and bright segment colors matching our UI design
  const colorsList = [
    { color: 'bg-rose-500', labelColor: 'text-rose-950', borderCol: 'border-rose-600' },
    { color: 'bg-amber-500', labelColor: 'text-amber-955', borderCol: 'border-amber-600' },
    { color: 'bg-violet-500', labelColor: 'text-violet-950', borderCol: 'border-violet-600' },
    { color: 'bg-blue-500', labelColor: 'text-blue-950', borderCol: 'border-blue-600' },
    { color: 'bg-emerald-500', labelColor: 'text-emerald-950', borderCol: 'border-emerald-600' },
    { color: 'bg-cyan-500', labelColor: 'text-cyan-950', borderCol: 'border-cyan-600' },
    { color: 'bg-teal-500', labelColor: 'text-teal-950', borderCol: 'border-teal-600' },
    { color: 'bg-orange-500', labelColor: 'text-orange-950', borderCol: 'border-orange-600' },
    { color: 'bg-indigo-500', labelColor: 'text-indigo-950', borderCol: 'border-indigo-600' },
  ];

  // Tab mode state
  const [wallMode, setWallMode] = useState<'equivalence' | 'conversions'>('equivalence');

  // We track the number of selected blocks for each denominator and their formats
  const [rows, setRows] = useState<RowState[]>([
    { den: 1, selectedCount: 1, color: 'bg-amber-500', labelColor: 'text-amber-950', borderCol: 'border-amber-600', format: 'fraction' },
    { den: 2, selectedCount: 1, color: 'bg-rose-500', labelColor: 'text-rose-950', borderCol: 'border-rose-600', format: 'decimal' },
    { den: 3, selectedCount: 0, color: 'bg-violet-500', labelColor: 'text-violet-950', borderCol: 'border-violet-600', format: 'fraction' },
    { den: 4, selectedCount: 2, color: 'bg-blue-500', labelColor: 'text-blue-950', borderCol: 'border-blue-600', format: 'percentage' },
    { den: 6, selectedCount: 3, color: 'bg-emerald-500', labelColor: 'text-emerald-950', borderCol: 'border-emerald-600', format: 'decimal' },
    { den: 8, selectedCount: 4, color: 'bg-teal-500', labelColor: 'text-teal-950', borderCol: 'border-teal-600', format: 'percentage' },
  ]);

  // Master active color index selected from the top palette
  const [activeColorIndex, setActiveColorIndex] = useState<number>(0);

  // Guide line X position (percentage)
  const [guideLineX, setGuideLineX] = useState<number | null>(null);
  const wallContainerRef = useRef<HTMLDivElement>(null);
  const [showNumbers, setShowNumbers] = useState<boolean>(true);

  // Toggle row block to fill up to point index
  const handleBlockClick = (rowIndex: number, blockIndex: number) => {
    setRows((prev) =>
      prev.map((r, idx) => {
        if (idx !== rowIndex) return r;
        
        const targetCount = blockIndex + 1;
        const newCount = r.selectedCount === targetCount ? targetCount - 1 : targetCount;
        return {
          ...r,
          selectedCount: newCount,
        };
      })
    );
  };

  const handleReset = () => {
    setRows((prev) => prev.map((r) => ({ ...r, selectedCount: 0 })));
    setGuideLineX(null);
  };

  // Add a new row to the wall
  const handleAddRow = () => {
    if (rows.length >= 10) return;
    const selectedColorOpt = colorsList[activeColorIndex];
    
    const lastDen = rows.length > 0 ? rows[rows.length - 1].den : 2;
    const nextDen = Math.min(20, lastDen === 1 ? 2 : lastDen + 1);

    setRows((prev) => [
      ...prev,
      {
        den: nextDen,
        selectedCount: 0,
        color: selectedColorOpt.color,
        labelColor: selectedColorOpt.labelColor,
        borderCol: selectedColorOpt.borderCol,
        format: wallMode === 'equivalence' ? 'fraction' : 'decimal',
      },
    ]);
  };

  // Remove specific row
  const handleRemoveRow = (index: number) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Change denominator for a specific row
  const handleUpdateDenominator = (index: number, newDen: number) => {
    const validDen = Math.max(1, Math.min(20, newDen));
    setRows((prev) =>
      prev.map((r, idx) => {
        if (idx !== index) return r;
        const adjustedCount = Math.min(r.selectedCount, validDen);
        return {
          ...r,
          den: validDen,
          selectedCount: adjustedCount,
        };
      })
    );
  };

  // Format updater routines for conversions panel
  const handleUpdateRowFormat = (rowIndex: number, format: 'fraction' | 'decimal' | 'percentage' | 'mixed') => {
    setRows((prev) =>
      prev.map((r, idx) => (idx === rowIndex ? { ...r, format } : r))
    );
  };

  const handleGlobalFormatChange = (format: 'fraction' | 'decimal' | 'percentage' | 'mixed') => {
    setRows((prev) =>
      prev.map((r) => ({ ...r, format }))
    );
  };

  // Preset templates for equivalence
  const applyPreset = (ratio: number) => {
    setRows((prev) =>
      prev.map((r) => {
        const idealCount = ratio * r.den;
        const isExact = Math.abs(idealCount - Math.round(idealCount)) < 0.001;
        return {
          ...r,
          selectedCount: isExact ? Math.round(idealCount) : 0,
          format: 'fraction',
        };
      })
    );
    if (wallContainerRef.current) {
      setGuideLineX(ratio * 100);
    }
  };

  // Preset templates for conversions (shows direct alignment and mixed representations!)
  const applyConversionPreset = (den: number, num: number) => {
    const ratio = num / den;
    const newRows: RowState[] = [
      { den, selectedCount: num, color: 'bg-rose-500', labelColor: 'text-rose-950', borderCol: 'border-rose-600', format: 'fraction' },
      { den, selectedCount: num, color: 'bg-amber-500', labelColor: 'text-amber-950', borderCol: 'border-amber-600', format: 'decimal' },
      { den, selectedCount: num, color: 'bg-violet-500', labelColor: 'text-violet-950', borderCol: 'border-violet-600', format: 'percentage' },
      { den: Math.max(1, den * 2), selectedCount: num * 2, color: 'bg-blue-500', labelColor: 'text-blue-950', borderCol: 'border-blue-600', format: 'mixed' },
    ];
    setRows(newRows);
    if (wallContainerRef.current) {
      setGuideLineX(ratio * 100);
    }
  };

  // Precise labels helpers for decimals/percentages
  const getBlockDecimalLabel = (den: number): string => {
    const val = 1 / den;
    if (den === 3) return '0.33';
    if (den === 6) return '0.17';
    if (den === 7) return '0.14';
    if (den === 9) return '0.11';
    if (den === 11) return '0.09';
    if (den === 12) return '0.08';
    if (den === 15) return '0.07';
    return (Math.round(val * 100) / 100).toString();
  };

  const getBlockPercentLabel = (den: number): string => {
    const val = 100 / den;
    if (den === 3) return '33.3%';
    if (den === 6) return '16.7%';
    if (den === 8) return '12.5%';
    if (den === 11) return '9.1%';
    if (den === 12) return '8.3%';
    if (den === 15) return '6.7%';
    return `${Math.round(val)}%`;
  };

  // Group active non-empty rows by their fractional sum
  const getEqualityGroups = () => {
    const groups: Record<string, { den: number; num: number; color: string; format: 'fraction' | 'decimal' | 'percentage' | 'mixed' }[]> = {};
    rows.forEach((r) => {
      if (r.selectedCount === 0) return;
      const val = r.selectedCount / r.den;
      const key = val.toFixed(4);
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push({ den: r.den, num: r.selectedCount, color: r.color, format: r.format });
    });

    // In Conversions mode, we show any filled rows (length >= 1) to teach they translate inside the decimal & percent space.
    // In Equivalence mode, we only output groups with 2 or more rows to see the equivalences.
    const minRowsCount = wallMode === 'conversions' ? 1 : 2;

    return Object.entries(groups)
      .filter(([_, list]) => list.length >= minRowsCount)
      .map(([valKey, list]) => ({
        value: parseFloat(valKey),
        list: list.sort((a, b) => a.den - b.den),
      }))
      .sort((a, b) => a.value - b.value);
  };

  const equalityGroups = getEqualityGroups();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!wallContainerRef.current) return;
    const rect = wallContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setGuideLineX(pct);
  };

  return (
    <div className="w-full bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/85 shadow-2xl p-6 md:p-8 flex flex-col items-center select-none relative overflow-hidden text-slate-800">
      
      {/* Background radial effects */}
      <div className="absolute top-0 left-0 w-80 h-32 bg-indigo-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-32 bg-emerald-250/15 rounded-full blur-3xl pointer-events-none" />

      {/* 3. The New Segment Controller requested by the user */}
      <div className="w-full max-w-4xl bg-slate-50 border border-slate-200/60 p-4 rounded-3xl shadow-3xs flex flex-col gap-4 mb-5">
        <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-200/50 pb-3 gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider font-sans">
              ⚙️ მართვის პანელი:
            </span>
            <label className="flex items-center gap-2 cursor-pointer select-none bg-white py-1 px-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-3xs">
              <input
                type="checkbox"
                checked={showNumbers}
                onChange={(e) => setShowNumbers(e.target.checked)}
                className="w-4 h-4 text-indigo-650 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="text-[11px] font-black text-slate-650 font-sans">რიცხვების ჩვენება</span>
            </label>
          </div>
          
          <div className="flex bg-slate-200/70 p-1 rounded-xl w-full sm:w-auto max-w-md select-none border border-slate-200">
            <button
              onClick={() => {
                setWallMode('equivalence');
                // Set all rows back to fraction display format
                setRows((prev) => prev.map((r) => ({ ...r, format: 'fraction' })));
              }}
              className={`flex-1 sm:flex-none py-1.5 px-4 text-xs font-black rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 font-sans ${
                wallMode === 'equivalence'
                  ? 'bg-indigo-650 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-250/60'
              }`}
            >
              ⚖️ ტოლი წილადები
            </button>
            <button
              onClick={() => {
                setWallMode('conversions');
                // Auto distribute standard views for neat visualization
                setRows((prev) =>
                  prev.map((r, i) => ({
                    ...r,
                    format: i % 3 === 0 ? 'fraction' : i % 3 === 1 ? 'decimal' : 'percentage',
                  }))
                );
              }}
              className={`flex-1 sm:flex-none py-1.5 px-4 text-xs font-black rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 font-sans ${
                wallMode === 'conversions'
                  ? 'bg-indigo-650 text-white shadow-xs'
                  : 'text-slate-650 hover:text-slate-800 hover:bg-slate-250/60'
              }`}
            >
              🔢 წილადები ათწილადები პროცენტი
            </button>
          </div>
        </div>

        {/* Presets and controllers display */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={handleReset}
            className="px-3 py-1.5 bg-slate-100/90 border border-slate-200 hover:bg-slate-200 text-[11px] font-black text-slate-600 rounded-xl cursor-pointer transition-all active:scale-95 flex items-center gap-1 shadow-3xs font-sans"
          >
            <RefreshCw className="w-3 w-3" />
            გასუფთავება
          </button>
        </div>
      </div>

      {/* Main interactive wall container */}
      <div className="w-full max-w-4xl bg-white border border-slate-200/80 p-4 sm:p-6 rounded-[2rem] shadow-md relative my-2">
        
        {/* Header toolbar actions */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 flex-wrap gap-2.5">
          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider font-sans">
            <Plus className="w-3.5 h-3.5 text-indigo-500" /> ზოლების მართვა
          </div>

          <button
            onClick={handleAddRow}
            disabled={rows.length >= 10}
            className="px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-black text-indigo-700 rounded-xl cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-3xs disabled:opacity-40 disabled:pointer-events-none font-sans"
          >
            <Plus className="w-3.5 h-3.5" />
            ზოლის დამატება
          </button>
        </div>

        {/* Ruler at the top */}
        <div className="w-full flex justify-between text-[10px] font-mono font-black text-slate-500 pb-2 mb-2 select-none px-1 font-sans">
          <span>0 (ცარიელი)</span>
          <span className="hidden sm:inline">1/4 ნაწილი</span>
          <span>1/2 (ნახევარი)</span>
          <span className="hidden sm:inline">3/4 ნაწილი</span>
          <span>1 მთელი</span>
        </div>

        {/* The Wall Interactive Area */}
        <div 
          ref={wallContainerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {}}
          className="w-full flex flex-col gap-3 relative pointer-events-auto rounded-xl cursor-crosshair pb-1"
          id="equivalence-wall"
        >
          {rows.map((row, rowIndex) => {
            return (
              <div 
                key={rowIndex}
                className="flex flex-row items-center gap-2.5 sm:gap-4 w-full bg-slate-50/50 hover:bg-slate-50 p-2 sm:p-2.5 rounded-2xl border border-slate-200/60 transition-all shadow-3xs"
              >
                {/* 1. Control Panel for this row on the left */}
                <div 
                  className={`flex items-center justify-between gap-1.5 sm:gap-2.5 bg-white border border-slate-200/90 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl shrink-0 shadow-3xs mr-1 sm:mr-3.5 ${
                    wallMode === 'equivalence' 
                      ? 'w-[125px] sm:w-[190px]' 
                      : 'w-[125px] sm:w-[340px]'
                  }`}
                >
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    {/* Delete row */}
                    <button
                      onClick={() => handleRemoveRow(rowIndex)}
                      disabled={rows.length <= 1}
                      className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                      title="ზოლის წაშლა"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    
                    <div className="w-[1px] h-4 bg-slate-200 mx-0.5 sm:mx-1" />

                    {/* Adjust denominator label */}
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-wide select-none font-sans hidden sm:inline mr-1">მნიშვნელი:</span>
                    <span className="text-[9px] font-black text-slate-500 select-none font-sans sm:hidden mr-0.5">M:</span>
                    
                    <button
                      onClick={() => handleUpdateDenominator(rowIndex, row.den - 1)}
                      disabled={row.den <= 1}
                      className="w-4.5 h-4.5 sm:w-5 sm:h-5 bg-slate-50 hover:bg-slate-100 text-slate-705 hover:text-slate-900 border border-slate-200/80 shadow-3xs font-black rounded-md flex items-center justify-center cursor-pointer transition-colors text-xs active:scale-90"
                    >
                      -
                    </button>
                    
                    <span className="min-w-4 sm:min-w-6 text-center font-mono font-black text-slate-900 text-xs select-none">
                      {row.den}
                    </span>

                    <button
                      onClick={() => handleUpdateDenominator(rowIndex, row.den + 1)}
                      disabled={row.den >= 20}
                      className="w-4.5 h-4.5 sm:w-5 sm:h-5 bg-slate-50 hover:bg-slate-100 text-slate-705 hover:text-slate-900 border border-slate-200/80 shadow-3xs font-black rounded-md flex items-center justify-center cursor-pointer transition-colors text-xs active:scale-95"
                    >
                      +
                    </button>
                  </div>

                  {/* 4. Display switcher per row for Conversions Mode, requested by user */}
                  {wallMode === 'conversions' && (
                    <div className="flex bg-slate-150/50 p-0.5 border border-slate-200 rounded-lg shrink-0 scale-95 sm:scale-100">
                      <button
                        onClick={() => handleUpdateRowFormat(rowIndex, 'fraction')}
                        className={`px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[9.5px] font-black rounded-md transition font-sans cursor-pointer ${
                          row.format === 'fraction' ? 'bg-indigo-650 text-white shadow-3xs' : 'text-slate-650 hover:text-slate-900'
                        }`}
                        title="წილადი (½)"
                      >
                        <span className="hidden sm:inline">წილადი</span>
                        <span className="sm:hidden">½</span>
                      </button>
                      <button
                        onClick={() => handleUpdateRowFormat(rowIndex, 'decimal')}
                        className={`px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[9.5px] font-black rounded-md transition font-sans cursor-pointer ${
                          row.format === 'decimal' ? 'bg-indigo-650 text-white shadow-3xs' : 'text-slate-650 hover:text-slate-900'
                        }`}
                        title="ათწილადი (0.50)"
                      >
                        <span className="hidden sm:inline">ათწილადი</span>
                        <span className="sm:hidden">0.5</span>
                      </button>
                      <button
                        onClick={() => handleUpdateRowFormat(rowIndex, 'percentage')}
                        className={`px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[9.5px] font-black rounded-md transition font-sans cursor-pointer ${
                          row.format === 'percentage' ? 'bg-indigo-650 text-white shadow-3xs' : 'text-slate-650 hover:text-slate-900'
                        }`}
                        title="პროცენტი (50%)"
                      >
                        <span className="hidden sm:inline">პროცენტი</span>
                        <span className="sm:hidden">%</span>
                      </button>
                      <button
                        onClick={() => handleUpdateRowFormat(rowIndex, 'mixed')}
                        className={`px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[9.5px] font-black rounded-md transition font-sans cursor-pointer ${
                          row.format === 'mixed' ? 'bg-indigo-650 text-white shadow-3xs' : 'text-slate-650 hover:text-slate-900'
                        }`}
                        title="ყველა ერთად"
                      >
                        <span className="hidden sm:inline">შერეული</span>
                        <span className="sm:hidden">ყველა</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. Main visual rectangle strip segments */}
                <div className="flex-1 min-w-0 h-10 sm:h-11 bg-slate-150/40 rounded-none flex relative border-2 border-slate-400 overflow-hidden shadow-sm">
                  {Array.from({ length: row.den }).map((_, blockIndex) => {
                    const isSelected = blockIndex < row.selectedCount;
                    const format = wallMode === 'equivalence' ? 'fraction' : row.format;
                    
                    return (
                      <div
                        key={blockIndex}
                        onClick={() => handleBlockClick(rowIndex, blockIndex)}
                        style={{ width: `${100 / row.den}%` }}
                        className={`h-full border-r-2 border-slate-400 last:border-r-0 relative transition-all duration-200 flex flex-col items-center justify-center cursor-pointer select-none ${
                          isSelected 
                            ? `${row.color} border-black/10 shadow-[inset_0_-4px_12px_rgba(0,0,0,0.12)] text-white hover:brightness-105` 
                            : 'bg-white hover:bg-slate-50 text-slate-500'
                        }`}
                      >
                        {/* Interactive cell representation depending on active configuration */}
                        {showNumbers && (
                          <div className="flex flex-col items-center justify-center text-center px-1">
                            {format === 'fraction' && (
                              <div className="flex flex-col items-center justify-center text-center">
                                <span className={`text-[10px] md:text-xs font-black font-sans leading-none ${isSelected ? 'text-white' : 'text-slate-550'}`}>
                                  1
                                </span>
                                <div className={`w-3.5 h-[1.2px] rounded-none my-0.5 ${isSelected ? 'bg-white/80' : 'bg-slate-300'}`} />
                                <span className={`text-[10px] md:text-xs font-black font-sans leading-none ${isSelected ? 'text-white/90' : 'text-slate-550'}`}>
                                  {row.den}
                                </span>
                              </div>
                            )}

                            {format === 'decimal' && (
                              <span className={`text-[11px] md:text-xs font-black font-mono leading-none ${isSelected ? 'text-white' : 'text-slate-600'}`}>
                                {getBlockDecimalLabel(row.den)}
                              </span>
                            )}

                            {format === 'percentage' && (
                              <span className={`text-[10.5px] md:text-xs font-black font-mono leading-none ${isSelected ? 'text-white' : 'text-slate-600'}`}>
                                {getBlockPercentLabel(row.den)}
                              </span>
                            )}

                            {format === 'mixed' && (
                              <div className="flex flex-col items-center justify-center leading-none scale-90 sm:scale-100">
                                <span className={`text-[9.5px] font-black font-sans ${isSelected ? 'text-white' : 'text-slate-550'}`}>
                                  1/{row.den}
                                </span>
                                <span className={`text-[8.5px] font-mono font-bold mt-0.5 ${isSelected ? 'text-amber-200' : 'text-slate-400'}`}>
                                  {getBlockDecimalLabel(row.den)}
                                </span>
                                <span className={`text-[8px] font-mono font-black mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-indigo-650'}`}>
                                  {getBlockPercentLabel(row.den)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* White dot indicator */}
                        {isSelected && (
                          <div className="absolute top-1 right-1 w-1 h-1 bg-white/75 rounded-full" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Dotted guideline line to examine alignment */}
          {guideLineX !== null && (
            <div 
              className="absolute top-0 bottom-0 pointer-events-none z-30 flex items-center"
              style={{ left: `${guideLineX}%` }}
            >
              <div className="w-0.5 h-full bg-orange-400 border-l border-dashed border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
              <div className="absolute top-0 -translate-x-1/2 -mt-1 w-3 h-3 bg-orange-500 border-2 border-white rounded-full shadow-md select-none" />
              <div className="absolute bottom-0 -translate-x-1/2 -mb-0.5 w-3 h-3 bg-orange-500 border-2 border-white rounded-full shadow-md select-none" />
            </div>
          )}
        </div>

        {/* Guideline helper */}
        <div className="mt-4 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 font-sans">
          <Info className="w-3.5 h-3.5 text-indigo-400" />
          <span>📏 გააყოლეთ კურსორი კედელს საზომი ვერტიკალური ხაზის დასანახად</span>
        </div>
      </div>

      {/* 2. Visual Equations Equality Display area */}
      <div className="w-full mt-6 max-w-4xl flex flex-col gap-4">
        {equalityGroups.length > 0 ? (
          <div className="bg-emerald-50/50 border border-emerald-200/60 p-5 rounded-[2rem] shadow-sm flex flex-col items-center">
            
            <div className="flex items-center gap-2 mb-3 px-3 py-1 bg-emerald-100/40 border border-emerald-200/30 rounded-full">
              <span className="text-base animate-pulse">✨</span>
              <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest leading-none font-sans">
                {wallMode === 'equivalence' ? 'აღმოჩენილია ტოლი წილადები:' : 'აქტიური მნიშვნელობების კონვერტაცია:'}
              </span>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {equalityGroups.map((group, gIdx) => (
                <div 
                  key={gIdx}
                  className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-emerald-100/80 shadow-3xs"
                >
                  {/* Left part: visual equality rendering */}
                  <div className="flex flex-wrap items-center justify-center gap-2 text-slate-800">
                    {group.list.map((item, fIdx) => {
                      const displayFormat = wallMode === 'equivalence' ? 'fraction' : item.format;
                      
                      return (
                        <React.Fragment key={fIdx}>
                          {fIdx > 0 && <span className="text-xl font-black text-emerald-500 mx-1">＝</span>}
                          
                          <div className="inline-flex flex-col items-center justify-center p-2.5 bg-slate-50 border border-slate-205 rounded-xl min-w-[70px] transform hover:scale-105 transition-transform shadow-3xs">
                            {displayFormat === 'fraction' && (
                              <div className="flex flex-col items-center">
                                <span className="text-base font-black font-sans leading-none text-emerald-600">
                                  {item.num}
                                </span>
                                <div className="w-5 h-[1.8px] bg-slate-700 rounded-sm my-0.5" />
                                <span className="text-base font-black font-sans leading-none text-slate-800">
                                  {item.den}
                                </span>
                              </div>
                            )}

                            {displayFormat === 'decimal' && (
                              <div className="flex flex-col items-center">
                                <span className="text-sm font-black font-mono text-indigo-700">
                                  {(item.num / item.den).toFixed(2).replace(/\.00$/, '')}
                                </span>
                                <span className="text-[8.5px] font-black text-slate-400 uppercase mt-0.5 font-sans leading-none">ათწილადი</span>
                              </div>
                            )}

                            {displayFormat === 'percentage' && (
                              <div className="flex flex-col items-center">
                                <span className="text-sm font-black font-mono text-purple-700">
                                  {Math.round((item.num / item.den) * 100)}%
                                </span>
                                <span className="text-[8.5px] font-black text-slate-400 uppercase mt-0.5 font-sans leading-none">პროცენტი</span>
                              </div>
                            )}

                            {displayFormat === 'mixed' && (
                              <div className="flex flex-col items-center leading-tight">
                                <span className="text-xs font-black text-emerald-600 font-sans">
                                  {item.num}/{item.den}
                                </span>
                                <span className="text-[9.5px] font-mono font-bold text-indigo-650">
                                  {(item.num / item.den).toFixed(2).replace(/\.00$/, '')}
                                </span>
                                <span className="text-[9.5px] font-mono font-black text-amber-600">
                                  {Math.round((item.num / item.den) * 100)}%
                                </span>
                              </div>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Right part: visual explanation summary showing ALL forms aligned */}
                  <div className="shrink-0 px-4 py-2 bg-indigo-50 border border-indigo-150 rounded-2xl flex flex-col text-center">
                    <span className="text-[9px] font-black text-indigo-900 uppercase tracking-wider mb-1 font-sans">საერთო მნიშვნელობა</span>
                    <div className="flex items-center gap-2 justify-center text-xs font-mono font-black text-indigo-950">
                      <span>{(group.value * 100).toFixed(0)}%</span>
                      <span className="text-indigo-300">|</span>
                      <span>{group.value.toFixed(2).replace(/\.00$/, '')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-slate-50/70 border border-slate-200/60 p-6 rounded-[2rem] text-center select-none shadow-inner">
            <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-slate-400">
              <span className="text-2xl mb-1.5 opacity-80">⚖️</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 font-sans">
                მნიშვნელობა ჯერ არ გამოჩენილა
              </span>
              <p className="text-[11px] text-slate-400 mt-1 font-bold font-sans">
                შეაფერადეთ წილადების ზოლები შესაბამისი რეჟიმის მიხედვით, რათა დაინახოთ მათი მათემატიკური მნიშვნელობები!
              </p>
            </div>
          </div>
        )}

        {/* General visual reference reminders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-amber-50/50 border border-amber-200/50 rounded-2.5xl text-center shadow-3xs">
            <span className="block text-lg font-black text-amber-805 font-sans">1/2 = 0.50 = 50%</span>
            <span className="text-[9px] font-bold text-amber-605 uppercase tracking-wide font-sans">უდრის შემდეგ წილადებს:</span>
            <div className="mt-1 font-semibold text-xs text-slate-600 font-mono">2/4 = 3/6 = 4/8 = 5/10</div>
          </div>

          <div className="p-4 bg-rose-50/50 border border-rose-200/50 rounded-2.5xl text-center shadow-3xs">
            <span className="block text-lg font-black text-rose-805 font-sans">1/3 ≈ 0.33 = 33.3%</span>
            <span className="text-[9px] font-bold text-rose-605 uppercase tracking-wide font-sans">უდრის შემდეგ წილადებს:</span>
            <div className="mt-1 font-semibold text-xs text-slate-605 font-mono">2/6 = 3/9 = 4/12</div>
          </div>

          <div className="p-4 bg-blue-50/50 border border-blue-200/50 rounded-2.5xl text-center shadow-3xs">
            <span className="block text-lg font-black text-blue-805 font-sans">1/4 = 0.25 = 25%</span>
            <span className="text-[9px] font-bold text-blue-605 uppercase tracking-wide font-sans">უდრის შემდეგ წილადებს:</span>
            <div className="mt-1 font-semibold text-xs text-slate-605 font-mono">2/8 = 3/12 = 4/16</div>
          </div>
        </div>

      </div>

    </div>
  );
};
