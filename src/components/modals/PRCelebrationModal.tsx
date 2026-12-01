import React, { useEffect } from 'react';
import { Trophy, Flame, Sparkles, X, ArrowUpRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFitness } from '../../context/FitnessContext';

export const PRCelebrationModal: React.FC = () => {
  const { recentPrAlert, clearPrAlert } = useFitness();

  useEffect(() => {
    if (recentPrAlert) {
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#F97316', '#EF4444', '#FBBF24', '#FFFFFF'],
        });
      } catch (e) {}
    }
  }, [recentPrAlert]);

  if (!recentPrAlert) return null;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4 animate-slide-down">
      <div className="p-4 rounded-3xl glass-panel-elevated border-2 border-amber-500/80 shadow-[0_0_30px_rgba(245,158,11,0.4)] flex items-center justify-between text-xs relative overflow-hidden backdrop-blur-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-red-500 p-[1.5px] shadow-lg shadow-orange-500/50 flex-shrink-0">
            <div className="w-full h-full rounded-2xl bg-[#0A0606] flex items-center justify-center text-amber-300 font-black">
              🏆
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                New Personal Record!
              </span>
              <Sparkles className="w-3 h-3 text-amber-300 animate-spin-slow" />
            </div>
            <p className="font-extrabold text-white text-sm">
              {recentPrAlert.maxWeightKg} kg • {recentPrAlert.exerciseName}
            </p>
            <p className="text-[10px] text-slate-300 font-mono">
              {recentPrAlert.repsAtMaxWeight} reps • ~{recentPrAlert.estimated1RM} kg 1RM
            </p>
          </div>
        </div>

        <button
          onClick={clearPrAlert}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all tap-bounce ml-2 flex-shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default PRCelebrationModal;
