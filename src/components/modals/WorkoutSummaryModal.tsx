import React from 'react';
import { 
  Trophy, Flame, Clock, Dumbbell, Zap, Check, Share2, 
  Sparkles, ArrowRight, Activity
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { WorkoutSession } from '../../types/fitness';

interface WorkoutSummaryModalProps {
  workout: WorkoutSession | null;
  onClose: () => void;
}

export const WorkoutSummaryModal: React.FC<WorkoutSummaryModalProps> = ({ workout, onClose }) => {
  if (!workout) return null;

  // Trigger celebration confetti
  React.useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#3B82F6', '#06B6D4', '#8B5CF6', '#F59E0B']
    });
  }, []);

  const totalVolume = workout.totalVolumeKg || 0;
  const durationMin = Math.max(1, workout.durationMinutes || 35);
  const totalSets = workout.totalSets || workout.exercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0);
  const totalReps = workout.totalReps || workout.exercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).reduce((rAcc, s) => rAcc + (s.reps || 0), 0), 0);
  const caloriesBurned = workout.caloriesBurned || Math.round((durationMin * 6.5) + (totalVolume * 0.035));
  const intensity = workout.intensityRating || 'High-Power Hypertrophy';
  const score = workout.peakFormScore || 9.4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl glass-panel-elevated border border-orange-500/40 shadow-2xl overflow-hidden">
        
        {/* Glow Spheres */}
        <div className="absolute -top-24 -left-24 w-52 h-52 bg-red-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-orange-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-6 pb-4 text-center border-b border-white/10 relative z-10">
          <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-red-500 via-orange-500 to-amber-400 p-[1px] shadow-lg shadow-orange-500/30 flex items-center justify-center mb-3">
            <div className="w-full h-full rounded-3xl bg-[#0A0606] flex items-center justify-center text-orange-400">
              <Trophy className="w-7 h-7" />
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-300 font-bold text-[10px] uppercase tracking-wider">
            Workout Complete • Peak Form Achieved
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-2 tracking-tight">
            {workout.name}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {workout.date} • Session Intensity: <span className="text-orange-300 font-bold">{intensity}</span>
          </p>
        </div>

        {/* Scrollable Summary Stats */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* Main Hero Stat: Calories Burned */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-red-500/15 via-orange-500/15 to-amber-500/15 border border-orange-500/30 text-center relative overflow-hidden shadow-lg">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Flame className="w-4 h-4" />
              Estimated Calories Burned
            </div>
            <div className="my-1.5 flex items-baseline justify-center gap-1">
              <span className="text-4xl sm:text-5xl font-mono font-black text-white tracking-tight">
                {caloriesBurned}
              </span>
              <span className="text-sm font-bold text-amber-300">kcal</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Computed from MET exertion rates, duration ({durationMin} min), and mechanical workload.
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3.5 rounded-2xl glass-panel border border-white/10">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-red-400">
                <Dumbbell className="w-3.5 h-3.5" />
                Volume
              </div>
              <p className="text-lg font-mono font-extrabold text-white mt-1">
                {totalVolume > 0 ? `${totalVolume.toLocaleString()} kg` : 'Bodyweight'}
              </p>
              <p className="text-[10px] text-slate-400">Total Lifted</p>
            </div>

            <div className="p-3.5 rounded-2xl glass-panel border border-white/10">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-orange-400">
                <Clock className="w-3.5 h-3.5" />
                Duration
              </div>
              <p className="text-lg font-mono font-extrabold text-white mt-1">
                {durationMin} min
              </p>
              <p className="text-[10px] text-slate-400">Active Work</p>
            </div>

            <div className="p-3.5 rounded-2xl glass-panel border border-white/10">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-amber-400">
                <Zap className="w-3.5 h-3.5" />
                Sets & Reps
              </div>
              <p className="text-lg font-mono font-extrabold text-white mt-1">
                {totalSets} / {totalReps}
              </p>
              <p className="text-[10px] text-slate-400">Sets / Total Reps</p>
            </div>
          </div>

          {/* Targeted Muscles Breakdown */}
          <div className="p-4 rounded-2xl glass-panel border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-orange-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Targeted Muscle Groups
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(workout.musclesTargeted && workout.musclesTargeted.length > 0 
                ? workout.musclesTargeted 
                : ['Pectoralis Major (Chest)', 'Anterior Deltoids', 'Triceps Brachii', 'Core Stabilizers']
              ).map((muscle) => (
                <span 
                  key={muscle}
                  className="px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-500/25 text-orange-300 text-xs font-medium"
                >
                  ✓ {muscle}
                </span>
              ))}
            </div>
          </div>

          {/* Exercise-by-Exercise Breakdown */}
          <div className="p-4 rounded-2xl glass-panel border border-white/10 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-2">
              Activities Logged in Session
            </h4>
            {workout.exercises.map((ex) => {
              const compSets = ex.sets.filter(s => s.completed);
              const exVolume = compSets.reduce((sum, s) => sum + ((s.weightKg || 0) * (s.reps || 0)), 0);
              return (
                <div key={ex.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{ex.exerciseName}</p>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                      {compSets.length} sets completed • {ex.category}
                    </p>
                  </div>
                  {exVolume > 0 && (
                    <span className="font-mono font-bold text-orange-400">
                      {exVolume.toLocaleString()} kg
                    </span>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Modal Actions */}
        <div className="p-4 border-t border-white/10 glass-panel flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Save & Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
