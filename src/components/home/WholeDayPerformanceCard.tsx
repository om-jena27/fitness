import React, { useState, useMemo, lazy, Suspense } from 'react';
import { 
  Dumbbell, Flame, Plus, ChevronDown, ChevronUp, 
  Check, Zap, Activity, Clock, Trophy
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { WorkoutSessionExercise } from '../../types/fitness';

const WorkoutSessionBuilderModal = lazy(() =>
  import('../modals/WorkoutSessionBuilderModal').then((m) => ({
    default: m.WorkoutSessionBuilderModal,
  }))
);

export const WholeDayPerformanceCard: React.FC = React.memo(() => {
  const { selectedDate, workouts } = useFitness();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  // Memoized daily calculations for smooth 60fps mobile scrolling
  const {
    dayWorkouts,
    allDayExercises,
    dayVolume,
    dayCalories,
    dayDuration,
    daySets,
    dayReps,
    categoryGroups,
  } = useMemo(() => {
    const dWorkouts = workouts.filter((w) => w.date === selectedDate);
    const exercises: WorkoutSessionExercise[] = [];
    let volume = 0;
    let calories = 0;
    let duration = 0;
    let sets = 0;
    let reps = 0;

    dWorkouts.forEach((w) => {
      volume += w.totalVolumeKg || 0;
      calories += w.caloriesBurned || 0;
      duration += w.durationMinutes || 0;
      w.exercises.forEach((ex) => {
        exercises.push(ex);
        const compSets = ex.sets.filter((s) => s.completed);
        sets += compSets.length;
        reps += compSets.reduce((sum, s) => sum + (s.reps || 0), 0);
      });
    });

    const groups: Record<
      string,
      {
        category: string;
        exercises: WorkoutSessionExercise[];
        totalSets: number;
        totalVolume: number;
      }
    > = {};

    exercises.forEach((ex) => {
      const cat = ex.category || 'General';
      if (!groups[cat]) {
        groups[cat] = {
          category: cat,
          exercises: [],
          totalSets: 0,
          totalVolume: 0,
        };
      }
      groups[cat].exercises.push(ex);
      const compSets = ex.sets.filter((s) => s.completed);
      groups[cat].totalSets += compSets.length;
      groups[cat].totalVolume += compSets.reduce(
        (sum, s) => sum + ((s.weightKg || 0) * (s.reps || 0)),
        0
      );
    });

    return {
      dayWorkouts: dWorkouts,
      allDayExercises: exercises,
      dayVolume: volume,
      dayCalories: calories,
      dayDuration: duration,
      daySets: sets,
      dayReps: reps,
      categoryGroups: groups,
    };
  }, [selectedDate, workouts]);

  const groupKeys = Object.keys(categoryGroups);

  return (
    <div className="relative overflow-hidden rounded-3xl glass-panel-elevated p-5 sm:p-6 border border-orange-500/35 shadow-2xl">
      {/* Background ambient lighting */}
      <div className="absolute -top-20 -left-20 w-44 h-44 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              Whole-Day Workout Performance
            </h3>
            <p className="text-[11px] text-slate-400">
              {dayWorkouts.length > 0 ? (
                <>
                  <span className="text-orange-300 font-bold">{dayWorkouts.length} Session(s)</span>
                  {' • '}
                  <span>{allDayExercises.length} Activities Logged</span>
                </>
              ) : (
                'No workout logged for this date'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsBuilderOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md shadow-orange-500/25 hover:opacity-95 active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>+ Session</span>
          </button>

          {dayWorkouts.length > 0 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
              title="Expand Details"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {dayWorkouts.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          <p>No workouts recorded for this day.</p>
          <button 
            onClick={() => setIsBuilderOpen(true)}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 font-bold border border-orange-500/30 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Pick Muscle Group & Start
          </button>
        </div>
      ) : (
        <div className="pt-4 space-y-4">
          
          {/* Day Vital Performance Numbers (Burn, Volume, Sets, Duration) */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2.5 rounded-2xl glass-panel border border-white/5">
              <p className="text-[9px] uppercase font-bold text-amber-400">Burned</p>
              <p className="text-sm font-extrabold font-mono text-white mt-0.5">
                🔥 {dayCalories}
              </p>
              <p className="text-[9px] text-slate-400">kcal</p>
            </div>

            <div className="p-2.5 rounded-2xl glass-panel border border-white/5">
              <p className="text-[9px] uppercase font-bold text-orange-400">Volume</p>
              <p className="text-sm font-extrabold font-mono text-white mt-0.5">
                {(dayVolume / 1000).toFixed(1)} t
              </p>
              <p className="text-[9px] text-slate-400">{dayVolume.toLocaleString()} kg</p>
            </div>

            <div className="p-2.5 rounded-2xl glass-panel border border-white/5">
              <p className="text-[9px] uppercase font-bold text-red-400">Sets / Reps</p>
              <p className="text-sm font-extrabold font-mono text-white mt-0.5">
                {daySets} / {dayReps}
              </p>
              <p className="text-[9px] text-slate-400">completed</p>
            </div>

            <div className="p-2.5 rounded-2xl glass-panel border border-white/5">
              <p className="text-[9px] uppercase font-bold text-rose-400">Duration</p>
              <p className="text-sm font-extrabold font-mono text-white mt-0.5">
                {dayDuration} m
              </p>
              <p className="text-[9px] text-slate-400">training</p>
            </div>
          </div>

          {/* Muscle Split Visual Pill Bar (e.g. Chest 3 exercises, Shoulders 4 exercises) */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-300">Daily Muscle Focus & Split:</span>
              <span className="font-mono text-orange-400 text-[11px]">
                {groupKeys.map((k) => `${k} (${categoryGroups[k].exercises.length})`).join(' • ')}
              </span>
            </div>

            {/* Split pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {groupKeys.map((k) => {
                const group = categoryGroups[k];
                return (
                  <span
                    key={k}
                    className="px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-bold"
                  >
                    {k}: {group.exercises.length} exercise{group.exercises.length > 1 ? 's' : ''} ({group.totalSets} sets)
                  </span>
                );
              })}
            </div>
          </div>

          {/* Detailed Exercise Breakdown (What All Activities You Did) */}
          {isExpanded && (
            <div className="pt-2 space-y-3 border-t border-white/10 animate-fadeIn">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                All Activities Completed Today:
              </p>

              {groupKeys.map((k) => {
                const group = categoryGroups[k];
                return (
                  <div key={k} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-orange-400 uppercase tracking-wide">
                        {group.category} ({group.exercises.length} Exercises)
                      </span>
                      <span className="font-mono text-slate-400 text-[11px]">
                        {group.totalSets} sets • {group.totalVolume.toLocaleString()} kg
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {group.exercises.map((ex) => {
                        const compSets = ex.sets.filter((s) => s.completed);
                        const exVol = compSets.reduce(
                          (sum, s) => sum + ((s.weightKg || 0) * (s.reps || 0)),
                          0
                        );
                        const totalExReps = compSets.reduce(
                          (sum, s) => sum + (s.reps || 0),
                          0
                        );
                        const avgWeight = compSets.length > 0 && exVol > 0
                          ? Math.round(exVol / totalExReps)
                          : 0;

                        return (
                          <div
                            key={ex.id}
                            className="p-2 rounded-xl bg-white/5 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-md bg-orange-500/20 text-orange-400 text-[10px] font-bold flex items-center justify-center">
                                ✓
                              </span>
                              <div>
                                <p className="font-bold text-white">{ex.exerciseName}</p>
                                <p className="text-[10px] text-slate-400 font-mono">
                                  {compSets.length} sets completed
                                  {avgWeight > 0 ? ` • ~${avgWeight} kg` : ''}
                                  {totalExReps > 0 ? ` • ${totalExReps} reps` : ''}
                                </p>
                              </div>
                            </div>

                            {exVol > 0 && (
                              <span className="font-mono font-bold text-orange-400 text-[11px]">
                                {exVol.toLocaleString()} kg
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Workout Session Builder Modal */}
      {isBuilderOpen && (
        <Suspense fallback={null}>
          <WorkoutSessionBuilderModal
            isOpen={isBuilderOpen}
            onClose={() => setIsBuilderOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
});
