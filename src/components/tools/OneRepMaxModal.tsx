import React, { useState } from 'react';
import { X, Trophy, Flame, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';
import { calculateOneRepMax } from '../../services/oneRepMaxService';
import { useFitness } from '../../context/FitnessContext';

interface OneRepMaxModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialWeight?: number;
  initialReps?: number;
  initialExerciseName?: string;
}

export const OneRepMaxModal: React.FC<OneRepMaxModalProps> = ({
  isOpen,
  onClose,
  initialWeight = 80,
  initialReps = 5,
  initialExerciseName = 'Barbell Bench Press',
}) => {
  const { userProfile } = useFitness();
  const [weightKg, setWeightKg] = useState<number>(initialWeight);
  const [reps, setReps] = useState<number>(initialReps);
  const [exerciseName, setExerciseName] = useState<string>(initialExerciseName);

  if (!isOpen) return null;

  const result = calculateOneRepMax(weightKg, reps, userProfile.weightKg, exerciseName);

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Elite':
        return 'bg-amber-500/25 text-amber-300 border-amber-500/50';
      case 'Advanced':
        return 'bg-red-500/25 text-red-300 border-red-500/50';
      case 'Intermediate':
        return 'bg-orange-500/25 text-orange-300 border-orange-500/50';
      case 'Novice':
        return 'bg-amber-600/25 text-amber-200 border-amber-600/40';
      default:
        return 'bg-white/10 text-slate-300 border-white/20';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-orange-500/40 shadow-2xl space-y-5 mobile-scroll">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-1.5">
                1RM Strength Calculator
              </h2>
              <p className="text-[11px] text-slate-400">One-Rep Max Estimator & Percentages</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all tap-bounce"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Select Lift / Exercise
            </label>
            <select
              value={exerciseName}
              onChange={(e) => setExerciseName(e.target.value)}
              className="w-full p-2.5 rounded-2xl glass-input text-xs font-bold"
            >
              <option value="Barbell Bench Press" className="bg-[#120B0B]">Barbell Bench Press</option>
              <option value="Flat Dumbbell Press" className="bg-[#120B0B]">Flat Dumbbell Press</option>
              <option value="Barbell Squat" className="bg-[#120B0B]">Barbell Squat</option>
              <option value="Barbell Deadlift" className="bg-[#120B0B]">Barbell Deadlift</option>
              <option value="Overhead Shoulder Press" className="bg-[#120B0B]">Overhead Shoulder Press</option>
              <option value="Incline Dumbbell Press" className="bg-[#120B0B]">Incline Dumbbell Press</option>
              <option value="General Lift" className="bg-[#120B0B]">Other / General Lift</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                min="1"
                max="500"
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0)}
                className="w-full p-2.5 rounded-2xl glass-input text-base font-extrabold text-center text-orange-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Reps Performed
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={reps}
                onChange={(e) => setReps(parseInt(e.target.value) || 1)}
                className="w-full p-2.5 rounded-2xl glass-input text-base font-extrabold text-center text-white"
              />
            </div>
          </div>
        </div>

        {/* Hero 1RM Display Card */}
        <div className="p-4 rounded-3xl bg-gradient-to-br from-orange-500/25 via-red-500/15 to-transparent border border-orange-500/40 text-center relative overflow-hidden shadow-lg">
          <div className="absolute top-2 right-3">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${getTierColor(result.tier)}`}>
              {result.tier} Tier ({result.ratio}x BW)
            </span>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
            Estimated 1-Rep Max
          </p>
          <div className="flex items-baseline justify-center gap-1 my-1">
            <span className="text-4xl font-black text-white font-mono drop-shadow-[0_0_12px_rgba(249,115,22,0.5)]">
              {result.estimated1RM}
            </span>
            <span className="text-sm font-bold text-orange-400">kg</span>
          </div>
          <p className="text-[10px] text-slate-300 font-medium">
            Based on {weightKg} kg × {reps} reps • Epley: {result.epley} kg | Brzycki: {result.brzycki} kg
          </p>
        </div>

        {/* Training Percentages Grid */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-white flex items-center justify-between">
            <span>Training Percentage Zones</span>
            <span className="text-[10px] text-slate-400 font-normal">Target Reps</span>
          </h4>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {result.percentageTable.map((item) => (
              <div
                key={item.percentage}
                className="p-2 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between"
              >
                <div>
                  <span className="text-orange-400 font-bold">{item.percentage}%</span>
                  <span className="text-[10px] text-slate-400 ml-1.5">(~{item.repsEstimate} reps)</span>
                </div>
                <span className="font-mono font-bold text-white">
                  {item.weightKg} kg
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Done CTA */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-red-500 to-amber-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/30 tap-bounce"
        >
          Close Calculator
        </button>

      </div>
    </div>
  );
};

export default OneRepMaxModal;
