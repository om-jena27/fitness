import React, { useState, useMemo } from 'react';
import { Search, X, Plus, Dumbbell, Sparkles, Trash2, Check } from 'lucide-react';
import { Exercise } from '../../types/fitness';
import { useFitness } from '../../context/FitnessContext';
import { CustomExerciseModal } from './CustomExerciseModal';

interface ExerciseBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectExercise: (exercise: Exercise) => void;
  selectedExerciseIds?: string[];
}

export const ExerciseBrowserModal: React.FC<ExerciseBrowserModalProps> = ({
  isOpen,
  onClose,
  onSelectExercise,
  selectedExerciseIds = [],
}) => {
  const { exercises, deleteCustomExercise } = useFitness();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const categories = [
    'All',
    'Chest',
    'Back',
    'Legs',
    'Shoulders',
    'Arms',
    'Core & Abs',
    'Cardio',
    'Calisthenics',
    'Mobility & Yoga',
    'Sports & Martial Arts',
    'Custom',
  ];

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      const matchesSearch = 
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.equipment.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCat = 
        selectedCategory === 'All' ? true :
        selectedCategory === 'Custom' ? ex.isCustom :
        ex.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [exercises, searchQuery, selectedCategory]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn text-slate-100">
        <div className="relative w-full max-w-2xl h-[88vh] flex flex-col rounded-3xl glass-panel-elevated border border-white/10 shadow-2xl overflow-hidden">
          
          {/* Header Glows */}
          <div className="absolute -top-32 -left-32 w-64 h-64 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="p-5 pb-3 border-b border-white/10 relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-orange-400" />
                  Workouts & Activities
                </h2>
                <p className="text-xs text-slate-400">
                  {filteredExercises.length} activities available offline
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsCustomModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md shadow-orange-500/25 active:scale-95 transition-all"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>+ Custom Activity</span>
                </button>

                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative mb-3">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search flat dumbbell press, bench, squats, pullups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl glass-input text-xs sm:text-sm placeholder-slate-500 font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-orange-500 text-white font-bold shadow-sm shadow-orange-500/30'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
                  }`}
                >
                  {cat === 'Custom' ? '★ Custom' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Exercise List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {filteredExercises.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 glass-panel rounded-2xl border border-white/5">
                <Sparkles className="w-10 h-10 text-orange-400/60 mb-2" />
                <p className="text-base font-bold text-white">No matching activities found</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Create your own custom workout or movement anytime.
                </p>
                <button
                  onClick={() => setIsCustomModalOpen(true)}
                  className="mt-4 px-4 py-2 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-bold hover:bg-orange-500/30 transition-all"
                >
                  + Add Custom Activity Now
                </button>
              </div>
            ) : (
              filteredExercises.map((ex) => {
                const isSelected = selectedExerciseIds.includes(ex.id);
                return (
                  <div
                    key={ex.id}
                    onClick={() => onSelectExercise(ex)}
                    className={`group relative flex items-center justify-between p-3.5 rounded-2xl cursor-pointer border transition-all ${
                      isSelected
                        ? 'border-orange-500/70 bg-orange-500/15'
                        : 'border-white/10 bg-slate-900/40 hover:bg-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <div className="flex-1 pr-3">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-sm font-bold text-white group-hover:text-orange-300 transition-colors">
                          {ex.name}
                        </span>
                        {ex.isCustom && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                            Custom
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-medium">
                          {ex.category}
                        </span>
                        {ex.equipment !== 'None' && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 text-[10px] font-medium border border-orange-500/20">
                            {ex.equipment}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                        <span className="text-orange-400 font-medium">{ex.category}</span>
                        <span>•</span>
                        <span>{ex.equipment}</span>
                        <span>•</span>
                        <span className="truncate">{ex.muscleGroup.split(',')[0]}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {ex.isCustom && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Delete custom exercise "${ex.name}"?`)) {
                              deleteCustomExercise(ex.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete Custom Activity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <div className={`p-2 rounded-xl transition-all ${
                        isSelected 
                          ? 'bg-orange-500 text-slate-950 font-bold shadow-md shadow-orange-500/30' 
                          : 'bg-white/5 text-slate-400 group-hover:bg-orange-500/20 group-hover:text-orange-300'
                      }`}>
                        {isSelected ? <Check className="w-4 h-4 stroke-[3]" /> : <Plus className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <CustomExerciseModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onCreated={(id) => {
          const created = exercises.find(e => e.id === id);
          if (created) onSelectExercise(created);
        }}
      />
    </>
  );
};
