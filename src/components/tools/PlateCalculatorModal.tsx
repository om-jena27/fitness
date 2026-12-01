import React, { useState } from 'react';
import { X, Dumbbell, Plus, Minus, Check } from 'lucide-react';
import { calculateBarbellPlates } from '../../services/plateCalculatorService';

interface PlateCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialWeight?: number;
}

export const PlateCalculatorModal: React.FC<PlateCalculatorModalProps> = ({
  isOpen,
  onClose,
  initialWeight = 80,
}) => {
  const [targetWeight, setTargetWeight] = useState<number>(initialWeight);
  const [barWeight, setBarWeight] = useState<number>(20);

  if (!isOpen) return null;

  const breakdown = calculateBarbellPlates(targetWeight, barWeight);

  const adjustWeight = (delta: number) => {
    setTargetWeight((prev) => Math.max(barWeight, Number((prev + delta).toFixed(1))));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-orange-500/40 shadow-2xl space-y-5 mobile-scroll">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Barbell Plate Calculator
              </h2>
              <p className="text-[11px] text-slate-400">Exact weights to load per barbell sleeve</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all tap-bounce"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Target Weight & Bar Selector */}
        <div className="space-y-3">
          <div className="text-center">
            <p className="text-[11px] font-bold text-orange-400 uppercase tracking-wider mb-1">
              Target Barbell Weight
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => adjustWeight(-5)}
                className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-base flex items-center justify-center tap-bounce"
              >
                -5
              </button>
              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  step="2.5"
                  min={barWeight}
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(parseFloat(e.target.value) || barWeight)}
                  className="w-28 text-center text-4xl font-mono font-black text-white bg-transparent border-b-2 border-orange-500/60 focus:outline-none"
                />
                <span className="text-sm font-bold text-orange-400">kg</span>
              </div>
              <button
                onClick={() => adjustWeight(5)}
                className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-base flex items-center justify-center tap-bounce"
              >
                +5
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center justify-center gap-1.5 mt-2.5">
              {[60, 80, 100, 120, 140].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setTargetWeight(preset)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                    targetWeight === preset
                      ? 'bg-orange-500 text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {preset}kg
                </button>
              ))}
            </div>
          </div>

          {/* Bar Type Select */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 text-xs">
            <span className="font-semibold text-slate-300">Barbell Type:</span>
            <div className="flex items-center gap-1">
              {[
                { label: 'Olympic (20kg)', weight: 20 },
                { label: 'Short (15kg)', weight: 15 },
                { label: 'EZ-Bar (10kg)', weight: 10 },
              ].map((b) => (
                <button
                  key={b.weight}
                  onClick={() => setBarWeight(b.weight)}
                  className={`px-2 py-1 rounded-lg font-bold text-[10px] ${
                    barWeight === b.weight
                      ? 'bg-orange-500/30 text-orange-300 border border-orange-500/50'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Barbell Graphic */}
        <div className="p-4 rounded-3xl bg-[#0F0808] border border-orange-500/30 text-center space-y-3 shadow-inner">
          <p className="text-[11px] font-bold text-slate-400">
            Per Side: <strong className="text-orange-400 font-mono text-sm">{breakdown.weightPerSideKg} kg</strong> (excluding {barWeight}kg bar)
          </p>

          {/* Graphical Barbell Sleeve Representation */}
          <div className="py-4 flex items-center justify-center overflow-x-auto no-scrollbar">
            <div className="flex items-center">
              {/* Collar / Bar Shaft */}
              <div className="w-16 h-3 bg-slate-500 rounded-l shadow-sm" />
              <div className="w-4 h-9 bg-slate-400 rounded-sm shadow-md border-r border-slate-600" />

              {/* Plates on Sleeve */}
              {breakdown.platesPerSide.length === 0 ? (
                <div className="h-4 w-28 bg-slate-700/60 rounded-r flex items-center justify-center text-[10px] text-slate-400 font-mono">
                  Empty Bar
                </div>
              ) : (
                <div className="flex items-center">
                  {breakdown.platesPerSide.map((plateGroup) => {
                    const heightClass =
                      plateGroup.weightKg >= 20 ? 'h-20 w-3.5' :
                      plateGroup.weightKg >= 15 ? 'h-16 w-3' :
                      plateGroup.weightKg >= 10 ? 'h-14 w-2.5' :
                      plateGroup.weightKg >= 5 ? 'h-11 w-2' : 'h-8 w-1.5';

                    return Array.from({ length: plateGroup.count }).map((_, idx) => (
                      <div
                        key={`${plateGroup.weightKg}-${idx}`}
                        className={`${heightClass} rounded-sm mx-[1px] border border-white/20 shadow-md flex items-center justify-center text-[8px] font-black text-black select-none`}
                        style={{ backgroundColor: plateGroup.colorHex }}
                        title={`${plateGroup.weightKg} kg`}
                      />
                    ));
                  })}
                  {/* Sleeve tip */}
                  <div className="w-8 h-3.5 bg-slate-600 rounded-r shadow-inner" />
                </div>
              )}
            </div>
          </div>

          {/* Plates Breakdown List */}
          <div className="space-y-1.5 text-left pt-2 border-t border-white/10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Plates to slide on each side:
            </p>
            {breakdown.platesPerSide.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No plates needed — just the bare bar.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 text-xs">
                {breakdown.platesPerSide.map((p) => (
                  <div
                    key={p.weightKg}
                    className="p-2 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: p.colorHex }}
                      />
                      <span className="font-bold text-white">{p.weightKg} kg plate</span>
                    </div>
                    <span className="font-mono font-extrabold text-orange-400 text-sm">
                      × {p.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Done */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-red-500 to-amber-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/30 tap-bounce"
        >
          Done Loading
        </button>

      </div>
    </div>
  );
};

export default PlateCalculatorModal;
