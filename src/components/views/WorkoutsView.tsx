import React, { useState, useMemo, lazy, Suspense } from 'react';
import { 
  Dumbbell, Plus, Search, Play, Trash2, Flame, 
  Calendar, TrendingUp, ChevronDown, ChevronUp, Sparkles, Edit3, Clock, Layers
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { WorkoutPlan, WorkoutSession } from '../../types/fitness';
import { WorkoutPlanBuilderModal } from '../modals/WorkoutPlanBuilderModal';

const CustomExerciseModal = lazy(() => import('../modals/CustomExerciseModal').then(m => ({ default: m.CustomExerciseModal })));
const OneRepMaxModal = lazy(() => import('../tools/OneRepMaxModal').then(m => ({ default: m.OneRepMaxModal })));
const PlateCalculatorModal = lazy(() => import('../tools/PlateCalculatorModal').then(m => ({ default: m.PlateCalculatorModal })));
const AIWorkoutGeneratorModal = lazy(() => import('../modals/AIWorkoutGeneratorModal').then(m => ({ default: m.AIWorkoutGeneratorModal })));

export const WorkoutsView: React.FC = () => {
  const { 
    exercises, 
    deleteCustomExercise, 
    startWorkout,
    startWorkoutFromPlan,
    workoutPlans,
    deleteWorkoutPlan,
    workouts, 
    deleteWorkout,
    weightUnit
  } = useFitness();

  const [activeTab, setActiveTab] = useState<'plans' | 'library' | 'history'>('plans');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Modals state
  const [isPlanBuilderOpen, setIsPlanBuilderOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<WorkoutPlan | undefined>(undefined);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [is1RmOpen, setIs1RmOpen] = useState(false);
  const [isPlateCalcOpen, setIsPlateCalcOpen] = useState(false);
  const [isAiGeneratorOpen, setIsAiGeneratorOpen] = useState(false);
  const [expandedWorkoutIds, setExpandedWorkoutIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedWorkoutIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const categories = [
    'All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 
    'Core', 'Cardio', 'Calisthenics', 'Mobility', 'Custom'
  ];

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      const q = search.toLowerCase();
      const matchesSearch = 
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q);
      
      const matchesCat = 
        selectedCategory === 'All' ? true :
        selectedCategory === 'Custom' ? ex.isCustom :
        selectedCategory === 'Core' ? ex.category.includes('Core') :
        selectedCategory === 'Mobility' ? ex.category.includes('Mobility') :
        ex.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [exercises, search, selectedCategory]);

  return (
    <div className="space-y-4 pb-24">
      
      {/* Page Title & Main Action Header */}
      <div className="flex items-center justify-between py-1">
        <div>
          <h2 className="text-lg font-black text-white tracking-tight">Workouts & Routines</h2>
          <p className="text-[11px] text-slate-400">Structured progressive overload plans</p>
        </div>

        <button
          onClick={() => {
            setEditingPlan(undefined);
            setIsPlanBuilderOpen(true);
          }}
          className="tap-bounce flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-bold shadow-md shadow-orange-500/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Plan</span>
        </button>
      </div>

      {/* Modern Segmented Navigation Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl bg-[#140B0B] border border-white/[0.08] text-xs font-bold">
        {[
          { id: 'plans', label: 'Routines & Plans' },
          { id: 'library', label: 'Exercise Library' },
          { id: 'history', label: 'Workout Logs' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === tab.id
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* QUICK SMART TOOLS ROW */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-[11px] no-scrollbar">
        <button
          onClick={() => setIsAiGeneratorOpen(true)}
          className="tap-bounce shrink-0 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-300 font-semibold flex items-center gap-1"
        >
          <Sparkles className="w-3 h-3 text-orange-400" />
          <span>AI Workout Builder</span>
        </button>

        <button
          onClick={() => setIs1RmOpen(true)}
          className="tap-bounce shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 font-medium flex items-center gap-1 hover:text-white"
        >
          <span>1RM Calculator</span>
        </button>

        <button
          onClick={() => setIsPlateCalcOpen(true)}
          className="tap-bounce shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 font-medium flex items-center gap-1 hover:text-white"
        >
          <span>Plate Math</span>
        </button>

        <button
          onClick={() => startWorkout('Empty Gym Session')}
          className="tap-bounce shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 font-medium flex items-center gap-1 hover:text-white"
        >
          <Play className="w-3 h-3 text-emerald-400" />
          <span>Quick Empty Session</span>
        </button>
      </div>

      {/* TAB 1: ROUTINES & PLANS */}
      {activeTab === 'plans' && (
        <div className="space-y-3">
          {workoutPlans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/25">
                      {plan.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {plan.exercises.length} exercises
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-white mt-1">{plan.name}</h3>
                  {plan.description && (
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{plan.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingPlan(plan);
                      setIsPlanBuilderOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                    title="Edit Plan"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {plan.isCustom && (
                    <button
                      onClick={() => deleteWorkoutPlan(plan.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                      title="Delete Plan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Clean Vertical Exercise Preview List */}
              <div className="space-y-1 bg-black/40 rounded-xl p-2.5 border border-white/5 text-xs">
                {plan.exercises.slice(0, 4).map((ex, idx) => (
                  <div key={ex.id || idx} className="flex items-center justify-between py-0.5 text-[11px]">
                    <span className="text-slate-300 truncate max-w-[200px]">{idx + 1}. {ex.exerciseName}</span>
                    <span className="text-slate-400 font-mono">
                      {ex.targetSets} × {ex.targetReps} reps {ex.targetWeightKg ? `@ ${ex.targetWeightKg}${weightUnit}` : ''}
                    </span>
                  </div>
                ))}
                {plan.exercises.length > 4 && (
                  <p className="text-[10px] text-orange-400/80 font-medium pt-1">
                    +{plan.exercises.length - 4} more exercises
                  </p>
                )}
              </div>

              {/* Start Workout Button */}
              <button
                onClick={() => startWorkoutFromPlan(plan.id)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-extrabold text-xs shadow-md tap-bounce flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-white stroke-none" />
                <span>START THIS ROUTINE</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: EXERCISE LIBRARY */}
      {activeTab === 'library' && (
        <div className="space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search exercise, muscle, or equipment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#140B0B] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Category Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-[10px] font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-orange-500 text-white'
                    : 'bg-[#140B0B] text-slate-400 border border-white/5 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Exercises List */}
          <div className="space-y-2">
            {filteredExercises.map((ex) => (
              <div
                key={ex.id}
                className="p-3 rounded-2xl bg-[#140B0B]/90 border border-white/[0.07] flex items-center justify-between"
              >
                <div className="space-y-0.5 max-w-[240px]">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white truncate">{ex.name}</h4>
                    {ex.isCustom && (
                      <span className="text-[9px] px-1 rounded bg-orange-500/20 text-orange-300 font-semibold">
                        Custom
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {ex.category} • <span className="text-slate-300">{ex.muscleGroup}</span> • {ex.equipment}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => startWorkout(`Solo: ${ex.name}`, [ex.id])}
                    className="p-2 rounded-xl bg-white/5 hover:bg-orange-500 text-slate-300 hover:text-white tap-bounce"
                    title="Start solo workout"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                  {ex.isCustom && (
                    <button
                      onClick={() => deleteCustomExercise(ex.id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: WORKOUT LOGS / HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          {workouts.length === 0 ? (
            <div className="py-16 text-center text-slate-500 space-y-2">
              <Dumbbell className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-xs font-semibold">No recorded workouts yet</p>
              <p className="text-[10px]">Start your first routine to populate your history.</p>
            </div>
          ) : (
            workouts.map((w) => {
              const isExpanded = Boolean(expandedWorkoutIds[w.id]);
              return (
                <div key={w.id} className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-semibold text-orange-400">
                        {w.date} • {w.startTime}
                      </span>
                      <h3 className="text-sm font-extrabold text-white mt-0.5">{w.name}</h3>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1 font-mono">
                        <span>{w.durationMinutes} min</span>
                        <span>{w.totalSets || 0} sets</span>
                        <span className="text-white font-bold">{w.totalVolumeKg} {weightUnit} volume</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleExpand(w.id)}
                        className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deleteWorkout(w.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Exercise Breakdown */}
                  {isExpanded && (
                    <div className="space-y-2 pt-2 border-t border-white/[0.06] text-xs">
                      {w.exercises.map((ex, eIdx) => (
                        <div key={ex.id || eIdx} className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
                          <span className="font-bold text-white text-xs">{ex.exerciseName}</span>
                          <div className="grid grid-cols-4 gap-1 text-[10px] font-mono text-slate-400 pt-1">
                            {ex.sets.map((s) => (
                              <div key={s.id} className="p-1 rounded bg-white/[0.03] text-center">
                                Set {s.setNumber}: <span className="text-white font-bold">{s.weightKg}{weightUnit}</span> × {s.reps}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Lazy Modals */}
      {isPlanBuilderOpen && (
        <WorkoutPlanBuilderModal
          editingPlan={editingPlan}
          onClose={() => setIsPlanBuilderOpen(false)}
        />
      )}

      {isCustomModalOpen && (
        <Suspense fallback={null}>
          <CustomExerciseModal 
            isOpen={isCustomModalOpen}
            onClose={() => setIsCustomModalOpen(false)} 
          />
        </Suspense>
      )}

      {is1RmOpen && (
        <Suspense fallback={null}>
          <OneRepMaxModal 
            isOpen={is1RmOpen}
            onClose={() => setIs1RmOpen(false)} 
          />
        </Suspense>
      )}

      {isPlateCalcOpen && (
        <Suspense fallback={null}>
          <PlateCalculatorModal 
            isOpen={isPlateCalcOpen}
            onClose={() => setIsPlateCalcOpen(false)} 
          />
        </Suspense>
      )}

      {isAiGeneratorOpen && (
        <Suspense fallback={null}>
          <AIWorkoutGeneratorModal 
            isOpen={isAiGeneratorOpen}
            onClose={() => setIsAiGeneratorOpen(false)}
          />
        </Suspense>
      )}

    </div>
  );
};
