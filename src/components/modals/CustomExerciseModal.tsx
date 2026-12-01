import React, { useState } from 'react';
import { X, Plus, Sparkles, Dumbbell, Flame } from 'lucide-react';
import { ExerciseCategory, EquipmentType, TrackingType } from '../../types/fitness';
import { useFitness } from '../../context/FitnessContext';

interface CustomExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (exerciseId: string) => void;
}

export const CustomExerciseModal: React.FC<CustomExerciseModalProps> = ({ isOpen, onClose, onCreated }) => {
  const { addCustomExercise } = useFitness();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExerciseCategory>('Custom');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [equipment, setEquipment] = useState<EquipmentType>('Dumbbell');
  const [trackingType, setTrackingType] = useState<TrackingType>('reps_weight');
  const [caloriesBurn, setCaloriesBurn] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newEx = addCustomExercise({
      name: name.trim(),
      category,
      muscleGroup: muscleGroup.trim() || 'Chest / General Fitness',
      equipment,
      trackingType,
      caloriesBurnEstimatePerHour: caloriesBurn ? Number(caloriesBurn) : undefined,
      description: description.trim() || 'Custom user activity',
    });

    setName('');
    setCategory('Custom');
    setMuscleGroup('');
    setEquipment('Dumbbell');
    setTrackingType('reps_weight');
    setCaloriesBurn('');
    setDescription('');

    if (onCreated) {
      onCreated(newEx.id);
    }
    onClose();
  };

  const categories: ExerciseCategory[] = [
    'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 
    'Core & Abs', 'Cardio', 'Calisthenics', 
    'Mobility & Yoga', 'Sports & Martial Arts', 'Custom'
  ];

  const equipments: EquipmentType[] = [
    'Dumbbell', 'Barbell', 'Machine', 'Cable', 'Bodyweight', 
    'Kettlebell', 'Bands', 'Cardio Equipment', 'None', 'Other'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl glass-panel-elevated border border-orange-500/30 p-6 shadow-2xl">
        
        {/* Ambient Top Glow (Red & Orange) */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-orange-500/20 border border-orange-500/40 text-orange-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">Create Custom Activity</h2>
              <p className="text-xs text-slate-400">Add any workout or movement to PeakForm</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Activity / Workout Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Incline DB Fly, Weighted Dips, Heavy Bag Rounds"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl glass-input text-sm placeholder-slate-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExerciseCategory)}
                className="w-full px-3.5 py-3 rounded-xl glass-input text-sm font-medium bg-[#131a29]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900 text-white">{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Equipment
              </label>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as EquipmentType)}
                className="w-full px-3.5 py-3 rounded-xl glass-input text-sm font-medium bg-[#131a29]"
              >
                {equipments.map((eq) => (
                  <option key={eq} value={eq} className="bg-slate-900 text-white">{eq}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              How do you track it?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { type: 'reps_weight', label: 'Weight & Reps', sub: 'Gym / Strength sets' },
                { type: 'reps_only', label: 'Reps Only', sub: 'Bodyweight / Calisthenics' },
                { type: 'duration_distance', label: 'Distance & Time', sub: 'Running, Cycling, Laps' },
                { type: 'duration_only', label: 'Duration Only', sub: 'Sports, Yoga, Planks' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.type}
                  onClick={() => setTrackingType(item.type as TrackingType)}
                  className={`p-3 rounded-xl text-left border transition-all ${
                    trackingType === item.type 
                      ? 'border-orange-500/70 bg-orange-500/20 text-white shadow-sm shadow-orange-500/30' 
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <p className="text-xs font-bold text-white">{item.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{item.sub}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Primary Muscle(s) / Focus
            </label>
            <input
              type="text"
              placeholder="e.g. Chest (Pectorals), Anterior Deltoids, Triceps"
              value={muscleGroup}
              onChange={(e) => setMuscleGroup(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm placeholder-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Est. Calories Burned Per Hour (Optional)
            </label>
            <input
              type="number"
              placeholder="e.g. 450"
              value={caloriesBurn}
              onChange={(e) => setCaloriesBurn(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm placeholder-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Notes or Technique Cue
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Deep chest stretch at bottom, squeeze at peak..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm placeholder-slate-500 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 active:scale-98 transition-all"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              Save Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
