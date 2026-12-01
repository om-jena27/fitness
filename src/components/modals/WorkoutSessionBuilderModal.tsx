import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Dumbbell, X, Check, Flame, Plus, Sparkles, 
  ChevronRight, Layers, Target, Play, RotateCcw, Filter
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { Exercise } from '../../types/fitness';

interface WorkoutSessionBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BodyPartOption {
  id: string;
  name: string;
  category: string;
  icon: string;
  subtitle: string;
}

export const WorkoutSessionBuilderModal: React.FC<WorkoutSessionBuilderModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { exercises, startWorkout } = useFitness();

  // Muscle group / body part options
  const bodyPartOptions: BodyPartOption[] = [
    { id: 'Chest', name: 'Chest', category: 'Chest', icon: '🦾', subtitle: 'Pectorals, Upper/Lower Chest' },
    { id: 'Shoulders', name: 'Shoulders', category: 'Shoulders', icon: '🛡️', subtitle: 'Deltoids, Lateral, Rear' },
    { id: 'Back', name: 'Back', category: 'Back', icon: '🏔️', subtitle: 'Lats, Traps, Rhomboids' },
    { id: 'Legs', name: 'Legs', category: 'Legs', icon: '🦵', subtitle: 'Quads, Hamstrings, Calves' },
    { id: 'Arms', name: 'Arms', category: 'Arms', icon: '💪', subtitle: 'Biceps, Triceps, Forearms' },
    { id: 'Core', name: 'Core & Abs', category: 'Core & Abs', icon: '🎯', subtitle: 'Abdominals, Obliques' },
    { id: 'Cardio', name: 'Cardio & Conditioning', category: 'Cardio', icon: '🏃', subtitle: 'HIIT, Stamina, Endurance' },
  ];

  // State: selected body parts (user can pick 1, 2, or more)
  const [selectedBodyParts, setSelectedBodyParts] = useState<string[]>(['Chest', 'Shoulders']);
  
  // State: selected exercise IDs for the session
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>([
    'flat-dumbbell-press',
    'incline-dumbbell-press',
    'cable-chest-fly',
    'dumbbell-lateral-raise',
    'arnold-press',
    'overhead-press-barbell'
  ]);

  const [sessionName, setSessionName] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Toggle body part selection (e.g. 1 or 2 muscle groups)
  const toggleBodyPart = (category: string) => {
    setSelectedBodyParts((prev) => {
      let updated: string[];
      if (prev.includes(category)) {
        // Prevent deselecting all
        if (prev.length === 1) return prev;
        updated = prev.filter((p) => p !== category);
      } else {
        updated = [...prev, category];
      }

      // Auto-suggest default exercises for newly selected body parts
      const relevantExercises = exercises.filter(
        (ex) => updated.some((cat) => ex.category.toLowerCase().includes(cat.toLowerCase()))
      );
      // Keep existing valid selections, or select top 3 from each category
      const newSelected: string[] = [];
      updated.forEach((cat) => {
        const catExs = exercises
          .filter((ex) => ex.category.toLowerCase().includes(cat.toLowerCase()))
          .slice(0, 3)
          .map((e) => e.id);
        newSelected.push(...catExs);
      });
      setSelectedExerciseIds(newSelected);

      return updated;
    });
  };

  // Toggle an exercise selection
  const toggleExercise = (id: string) => {
    setSelectedExerciseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Group exercises available under currently selected body parts
  const groupedExercises = useMemo(() => {
    const map: Record<string, Exercise[]> = {};
    selectedBodyParts.forEach((part) => {
      map[part] = exercises.filter((ex) => {
        const matchesCategory = ex.category.toLowerCase().includes(part.toLowerCase());
        const matchesSearch = searchFilter === '' || 
          ex.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          ex.muscleGroup.toLowerCase().includes(searchFilter.toLowerCase());
        return matchesCategory && matchesSearch;
      });
    });
    return map;
  }, [exercises, selectedBodyParts, searchFilter]);

  // Exercise counts per selected body part
  const countsByBodyPart = useMemo(() => {
    const counts: Record<string, number> = {};
    selectedBodyParts.forEach((bp) => {
      const exsInBp = exercises.filter((ex) =>
        ex.category.toLowerCase().includes(bp.toLowerCase())
      );
      const selectedCount = exsInBp.filter((ex) =>
        selectedExerciseIds.includes(ex.id)
      ).length;
      counts[bp] = selectedCount;
    });
    return counts;
  }, [exercises, selectedBodyParts, selectedExerciseIds]);

  // Auto-calculated session name
  const effectiveSessionName = useMemo(() => {
    if (sessionName.trim()) return sessionName;
    if (selectedBodyParts.length === 0) return 'Custom Workout';
    if (selectedBodyParts.length === 1) return `${selectedBodyParts[0]} Power Workout`;
    if (selectedBodyParts.length === 2) return `${selectedBodyParts[0]} & ${selectedBodyParts[1]} Session`;
    return `${selectedBodyParts.slice(0, 2).join(' & ')} + More Workout`;
  }, [sessionName, selectedBodyParts]);

  const handleStartSession = () => {
    if (selectedExerciseIds.length === 0) {
      alert('Please select at least 1 exercise to start your workout.');
      return;
    }
    startWorkout(effectiveSessionName, selectedExerciseIds);
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl glass-panel-elevated border border-orange-500/35 shadow-2xl overflow-hidden">
        
        {/* Glow Accents */}
        <div className="absolute -top-24 -left-24 w-52 h-52 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-52 h-52 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-5 pb-3 border-b border-white/10 relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-red-500 via-orange-500 to-amber-400 text-slate-950 shadow-lg shadow-orange-500/30">
              <Dumbbell className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                Build Today's Workout
              </h2>
              <p className="text-xs text-slate-400">
                Choose 1 or 2 body parts, then select your exercises
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar relative z-10">
          
          {/* STEP 1: Body Part Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-orange-400" />
                Step 1: Select Target Body Part(s)
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {selectedBodyParts.length} Selected (Tap to toggle)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {bodyPartOptions.map((bp) => {
                const isSelected = selectedBodyParts.includes(bp.category);
                return (
                  <button
                    key={bp.id}
                    onClick={() => toggleBodyPart(bp.category)}
                    className={`p-3 rounded-2xl text-left border transition-all relative overflow-hidden ${
                      isSelected
                        ? 'bg-orange-500/25 border-orange-400/80 shadow-lg shadow-orange-500/20 text-white'
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-orange-400 text-slate-950 flex items-center justify-center text-[10px] font-black">
                        ✓
                      </div>
                    )}
                    <span className="text-xl mb-1 block">{bp.icon}</span>
                    <p className="font-extrabold text-sm">{bp.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{bp.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {/* Selected Summary Pill */}
            <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Focused Muscle Groups:</span>
              <span className="font-bold text-orange-300 font-mono">
                {selectedBodyParts.map((bp) => `${bp} (${countsByBodyPart[bp] || 0} ex)`).join(' + ')}
              </span>
            </div>
          </div>

          {/* STEP 2: Choose Exercises for Selected Body Parts */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-orange-400" />
                  Step 2: Choose Exercises ({selectedExerciseIds.length} Total Selected)
                </label>
                <p className="text-[11px] text-slate-400">
                  Select which exercises to include in today's session
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    const allVisible = Object.values(groupedExercises).flat().map((e) => e.id);
                    setSelectedExerciseIds(Array.from(new Set([...selectedExerciseIds, ...allVisible])));
                  }}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-orange-300 text-[11px] font-bold"
                >
                  Select All
                </button>
                <button
                  onClick={() => setSelectedExerciseIds([])}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 text-[11px]"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Grouped Exercises per Body Part */}
            <div className="space-y-4">
              {selectedBodyParts.map((part) => {
                const exercisesInPart = groupedExercises[part] || [];
                const partSelectedCount = countsByBodyPart[part] || 0;

                return (
                  <div key={part} className="space-y-2 p-3.5 rounded-2xl bg-white/[0.02] border border-white/5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-orange-400 uppercase tracking-wide flex items-center gap-1.5">
                        <span>{part}</span>
                        <span className="text-[11px] text-slate-400 font-normal">
                          ({partSelectedCount} of {exercisesInPart.length} picked)
                        </span>
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {partSelectedCount > 0 ? '✓ Ready' : 'Pick at least 1'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {exercisesInPart.map((ex) => {
                        const isChosen = selectedExerciseIds.includes(ex.id);
                        return (
                          <button
                            key={ex.id}
                            onClick={() => toggleExercise(ex.id)}
                            className={`p-2.5 rounded-xl text-left border flex items-center justify-between transition-all ${
                              isChosen
                                ? 'bg-orange-500/20 border-orange-400/60 text-white shadow-sm shadow-orange-500/20'
                                : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <p className={`text-xs font-bold truncate ${isChosen ? 'text-white' : 'text-slate-300'}`}>
                                {ex.name}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                                {ex.equipment} • {ex.muscleGroup.split(',')[0]}
                              </p>
                            </div>

                            <div
                              className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-black transition-all ${
                                isChosen
                                  ? 'bg-orange-400 text-slate-950'
                                  : 'bg-white/10 text-transparent border border-white/10'
                              }`}
                            >
                              ✓
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Session Name (Optional Customization) */}
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Session Name (Optional)
            </label>
            <input
              type="text"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              placeholder={effectiveSessionName}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
            />
          </div>

        </div>

        {/* Modal Footer / Start CTA */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0A0606]/90 backdrop-blur-md flex items-center justify-between gap-3 relative z-10">
          <div>
            <p className="text-xs font-extrabold text-white truncate">
              {effectiveSessionName}
            </p>
            <p className="text-[11px] text-orange-400 font-mono">
              {selectedExerciseIds.length} Exercises • {selectedBodyParts.join(' + ')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleStartSession}
              disabled={selectedExerciseIds.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 hover:from-red-600 hover:to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Session</span>
            </button>
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
};
