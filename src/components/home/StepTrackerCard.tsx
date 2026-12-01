import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { 
  Footprints, Plus, RefreshCw, Flame, Navigation, 
  Clock, Edit3, Smartphone
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';

const HealthSyncModal = lazy(() => import('../modals/HealthSyncModal').then(m => ({ default: m.HealthSyncModal })));

export const StepTrackerCard: React.FC = React.memo(() => {
  const { 
    selectedDate, 
    dailySteps, 
    addSteps, 
    setSteps, 
    resetSteps, 
    goals 
  } = useFitness();

  const currentSteps = dailySteps[selectedDate] || 0;
  const targetSteps = goals.dailyStepsTarget || 10000;
  const progressPct = Math.min(100, Math.round((currentSteps / targetSteps) * 100));

  // Walking calculations (memoized)
  const { distanceKm, caloriesBurned, walkingMinutes } = useMemo(() => ({
    distanceKm: (currentSteps * 0.00076).toFixed(2),
    caloriesBurned: Math.round(currentSteps * 0.04),
    walkingMinutes: Math.round(currentSteps / 115),
  }), [currentSteps]);

  const [isEditing, setIsEditing] = useState(false);
  const [isHealthSyncOpen, setIsHealthSyncOpen] = useState(false);
  const [customInput, setCustomInput] = useState(currentSteps.toString());
  const [isLiveTracking, setIsLiveTracking] = useState(false);

  useEffect(() => {
    setCustomInput(currentSteps.toString());
  }, [currentSteps]);

  // Accelerometer step detection algorithm
  useEffect(() => {
    if (!isLiveTracking) return;

    let lastMagnitude = 0;
    let lastStepTime = 0;
    const threshold = 11.5;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

      const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const now = Date.now();

      if (magnitude > threshold && lastMagnitude <= threshold && (now - lastStepTime) > 280) {
        lastStepTime = now;
        addSteps(selectedDate, 1);
      }
      lastMagnitude = magnitude;
    };

    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('devicemotion', handleMotion);
      }
    };
  }, [isLiveTracking, selectedDate, addSteps]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSteps(selectedDate, Math.max(0, Number(customInput) || 0));
    setIsEditing(false);
  };

  return (
    <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/25">
            <Footprints className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-tight">Step Counter</h3>
            <p className="text-[10px] text-slate-400">Pedometer & Walking Distance</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsHealthSyncOpen(true)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-orange-500/20 text-orange-300 text-[10px] font-bold border border-white/5"
            title="Sync with Health Apps"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white"
            title="Edit Steps"
          >
            <Edit3 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Step Numbers & Progress */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black font-mono text-white tracking-tight">
              {currentSteps.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">/ {targetSteps.toLocaleString()}</span>
          </div>

          <span className="text-xs font-mono font-bold text-orange-400">
            {progressPct}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Mini stats row */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
          <div className="p-1.5 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[9px] uppercase font-bold text-slate-400">Distance</span>
            <p className="text-xs font-mono font-bold text-white mt-0.5">{distanceKm} km</p>
          </div>
          <div className="p-1.5 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[9px] uppercase font-bold text-slate-400">Burned</span>
            <p className="text-xs font-mono font-bold text-white mt-0.5">{caloriesBurned} kcal</p>
          </div>
          <div className="p-1.5 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[9px] uppercase font-bold text-slate-400">Walk Time</span>
            <p className="text-xs font-mono font-bold text-white mt-0.5">{walkingMinutes} min</p>
          </div>
        </div>
      </div>

      {/* Quick Step Buttons / Edit Input */}
      {isEditing ? (
        <form onSubmit={handleCustomSubmit} className="pt-1 flex items-center gap-1.5">
          <input
            type="number"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Step count..."
            className="flex-1 px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-lg bg-orange-500 text-white font-bold text-xs tap-bounce"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="p-1 text-slate-400 hover:text-white text-xs"
          >
            ✕
          </button>
        </form>
      ) : (
        <div className="pt-1 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => addSteps(selectedDate, 1000)}
              className="py-1 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-orange-300 text-[10px] font-bold tap-bounce border border-white/5"
            >
              +1k steps
            </button>
            <button
              onClick={() => addSteps(selectedDate, 2500)}
              className="py-1 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-orange-300 text-[10px] font-bold tap-bounce border border-white/5"
            >
              +2.5k steps
            </button>
          </div>

          <button
            onClick={() => resetSteps(selectedDate)}
            className="text-[10px] text-slate-500 hover:text-red-400"
          >
            Reset
          </button>
        </div>
      )}

      {/* Health App Sync Modal */}
      {isHealthSyncOpen && (
        <Suspense fallback={null}>
          <HealthSyncModal
            isOpen={isHealthSyncOpen}
            onClose={() => setIsHealthSyncOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
});
