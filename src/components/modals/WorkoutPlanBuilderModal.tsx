import React, { useState } from 'react';
import { X, Dumbbell, Plus, Trash2, Check, Sparkles, Play } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { WorkoutPlan, WorkoutPlanExercise } from '../../types/fitness';
import { ExerciseBrowserModal } from './ExerciseBrowserModal';

interface WorkoutPlanBuilderModalProps {
  onClose: () => void;
  editingPlan?: WorkoutPlan;
}

export const WorkoutPlanBuilderModal: React.FC<WorkoutPlanBuilderModalProps> = ({
  onClose,
  editingPlan
}) => {
  const { createWorkoutPlan, updateWorkoutPlan, startWorkoutFromPlan, exercises, weightUnit } = useFitness();

  const [name, setName] = useState(editingPlan?.name || '');
  const [description, setDescription] = useState(editingPlan?.description || '');
  const [category, setCategory] = useState(editingPlan?.category || 'Push');
  const [planExercises, setPlanExercises] = useState<WorkoutPlanExercise[]>(
    editingPlan?.exercises || [
      { id: 'pe-1', exerciseId: 'barbell-bench-press', exerciseName: 'Barbell Bench Press', targetSets: 4, targetReps: 8, targetWeightKg: 80 },
      { id: 'pe-2', exerciseId: 'incline-dumbbell-press', exerciseName: 'Incline Dumbbell Press', targetSets: 3, targetReps: 10, targetWeightKg: 28 },
    ]
  );
  const [isBrowserOpen, setIsBrowserOpen] = useState(false);

  const categories = ['Push', 'Pull', 'Legs', 'Upper Body', 'Lower Body', 'Full Body', 'Cardio & Core', 'Custom'];

  const handleAddExerciseFromBrowser = (ex: any) => {
    const newEx: WorkoutPlanExercise = {
      id: `pe-${Date.now()}-${Math.random().toString(36).substr(2, 3)}`,
      exerciseId: ex.id,
      exerciseName: ex.name,
      targetSets: 3,
      targetReps: 10,
      targetWeightKg: ex.trackingType === 'reps_weight' ? 30 : 0
    };
    setPlanExercises(prev => [...prev, newEx]);
    setIsBrowserOpen(false);
  };

  const handleRemoveExercise = (id: string) => {
    setPlanExercises(prev => prev.filter(e => e.id !== id));
  };

  const handleUpdateEx = (id: string, updates: Partial<WorkoutPlanExercise>) => {
    setPlanExercises(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const handleSave = (startNow = false) => {
    if (!name.trim()) return;

    let savedId = editingPlan?.id;
    if (editingPlan) {
      updateWorkoutPlan({
        ...editingPlan,
        name: name.trim(),
        description: description.trim(),
        category,
        exercises: planExercises,
      });
    } else {
      const created = createWorkoutPlan({
        name: name.trim(),
        description: description.trim(),
        category,
        exercises: planExercises,
      });
      savedId = created.id;
    }

    if (startNow && savedId) {
      startWorkoutFromPlan(savedId);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-500/15 text-orange-400 border border-orange-500/25">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">
                {editingPlan ? 'Edit Workout Plan' : 'Create Custom Workout Plan'}
              </h3>
              <p className="text-[10px] text-slate-400">Design your routine with sets, reps & progression</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plan Name & Category */}
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Routine Name
            </label>
            <input
              type="text"
              placeholder="e.g., Heavy Push Hypertrophy"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm font-semibold text-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-semibold transition-all ${
                    category === cat
                      ? 'bg-orange-500 text-white'
                      : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Description / Focus
            </label>
            <input
              type="text"
              placeholder="Targeted chest density and shoulder strength"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-300 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Exercise List */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Exercises ({planExercises.length})
            </span>
            <button
              onClick={() => setIsBrowserOpen(true)}
              className="px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 text-xs font-semibold flex items-center gap-1 tap-bounce"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Exercise</span>
            </button>
          </div>

          <div className="space-y-2">
            {planExercises.map((ex, index) => (
              <div key={ex.id} className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {index + 1}. {ex.exerciseName}
                  </span>
                  <button
                    onClick={() => handleRemoveExercise(ex.id)}
                    className="p-1 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[9px] text-slate-400">Sets</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ex.targetSets}
                      onChange={(e) => handleUpdateEx(ex.id, { targetSets: Number(e.target.value) || 1 })}
                      className="w-full px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-white text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-400">Reps</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={ex.targetReps}
                      onChange={(e) => handleUpdateEx(ex.id, { targetReps: Number(e.target.value) || 1 })}
                      className="w-full px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-white text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-400">Target ({weightUnit})</label>
                    <input
                      type="number"
                      step={0.5}
                      value={ex.targetWeightKg || 0}
                      onChange={(e) => handleUpdateEx(ex.id, { targetWeightKg: Number(e.target.value) || 0 })}
                      className="w-full px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-white text-center"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-white/10 flex gap-2">
          <button
            onClick={() => handleSave(false)}
            disabled={!name.trim() || planExercises.length === 0}
            className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs tap-bounce disabled:opacity-40"
          >
            Save Routine
          </button>

          <button
            onClick={() => handleSave(true)}
            disabled={!name.trim() || planExercises.length === 0}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xs shadow-md tap-bounce flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <Play className="w-3.5 h-3.5 fill-white stroke-none" />
            <span>Save & Start</span>
          </button>
        </div>

      </div>

      {isBrowserOpen && (
        <ExerciseBrowserModal
          isOpen={isBrowserOpen}
          onClose={() => setIsBrowserOpen(false)}
          onSelectExercise={handleAddExerciseFromBrowser}
        />
      )}
    </div>
  );
};
