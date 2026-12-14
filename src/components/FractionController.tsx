import React from 'react';

interface FractionControllerProps {
  numerator: number;
  denominator: number;
  maxNumerator?: number;
  onNumeratorChange: (num: number) => void;
  onDenominatorChange: (den: number) => void;
}

export const FractionController: React.FC<FractionControllerProps> = ({
  numerator,
  denominator,
  maxNumerator,
  onNumeratorChange,
  onDenominatorChange,
}) => {
  const maxNum = maxNumerator ?? denominator;

  const handleNumUp = () => {
    if (numerator < maxNum) {
      onNumeratorChange(numerator + 1);
    }
  };

  const handleNumDown = () => {
    if (numerator > 0) {
      onNumeratorChange(numerator - 1);
    }
  };

  const handleDenUp = () => {
    if (denominator < 12) {
      onDenominatorChange(denominator + 1);
    }
  };

  const handleDenDown = () => {
    if (denominator > 1) {
      const nextDen = denominator - 1;
      onDenominatorChange(nextDen);
      if (numerator > nextDen) {
        onNumeratorChange(nextDen);
      }
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Georgian label at top of container */}
      <h3 className="text-sm font-black text-slate-500 mb-1.5 select-none tracking-tight uppercase">
        წილადი
      </h3>

      {/* Main controller card exactly copying user design but more compact */}
      <div className="flex flex-col items-center justify-center p-4 bg-white/95 border border-slate-200/80 rounded-[1.75rem] shadow-md w-48 select-none">
        
        {/* Numerator Box Row: Min, Dig, Max */}
        <div className="flex items-center justify-between w-full gap-1.5">
          {/* Decrement numerator (-) */}
          <button
            onClick={handleNumDown}
            disabled={numerator <= 0}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold transition-all transform active:scale-95 select-none ${
              numerator <= 0
                ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                : 'bg-white hover:bg-slate-50 text-slate-800 cursor-pointer'
            }`}
          >
            -
          </button>

          {/* Large Numerator Digit Readout in Rounded box */}
          <div className="flex-1 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-xl font-black font-mono text-slate-800 shadow-inner select-none">
            {numerator}
          </div>

          {/* Increment numerator (+) */}
          <button
            onClick={handleNumUp}
            disabled={numerator >= maxNum}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold transition-all transform active:scale-95 select-none ${
              numerator >= maxNum
                ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                : 'bg-white hover:bg-slate-50 text-slate-800 cursor-pointer'
            }`}
          >
            +
          </button>
        </div>

        {/* Heavy Fraction Divider Bar from layout */}
        <div className="w-[85%] h-0.5 bg-slate-700 rounded-full my-3" />

        {/* Denominator Box Row: Min, Dig, Max */}
        <div className="flex items-center justify-between w-full gap-1.5">
          {/* Decrement denominator (-) */}
          <button
            onClick={handleDenDown}
            disabled={denominator <= 1}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold transition-all transform active:scale-95 select-none ${
              denominator <= 1
                ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                : 'bg-white hover:bg-slate-50 text-slate-800 cursor-pointer'
            }`}
          >
            -
          </button>

          {/* Large Denominator Digit Readout in Rounded box */}
          <div className="flex-1 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-xl font-black font-mono text-slate-800 shadow-inner select-none">
            {denominator}
          </div>

          {/* Increment denominator (+) */}
          <button
            onClick={handleDenUp}
            disabled={denominator >= 12}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 shadow-xs text-xl font-bold transition-all transform active:scale-95 select-none ${
              denominator >= 12
                ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                : 'bg-white hover:bg-slate-50 text-slate-800 cursor-pointer'
            }`}
          >
            +
          </button>
        </div>

      </div>
    </div>
  );
};
