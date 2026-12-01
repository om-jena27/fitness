import React, { useState } from 'react';
import { X, User, Check, Sparkles, Target, Activity } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { BodyConditionType } from '../../types/fitness';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { userProfile, updateUserProfile } = useFitness();

  const [name, setName] = useState(userProfile.name);
  const [weight, setWeight] = useState(userProfile.weightKg.toString());
  const [height, setHeight] = useState(userProfile.heightCm.toString());
  const [age, setAge] = useState(userProfile.age.toString());
  const [gender, setGender] = useState(userProfile.gender);
  const [condition, setCondition] = useState<BodyConditionType>(userProfile.bodyCondition);
  const [goal, setGoal] = useState(userProfile.goal);
  const [targetWeight, setTargetWeight] = useState(userProfile.targetWeightKg.toString());

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || 'Athlete',
      weightKg: Number(weight) || 75,
      heightCm: Number(height) || 175,
      age: Number(age) || 25,
      gender,
      bodyCondition: condition,
      goal: goal.trim() || 'General Fitness & Muscle Growth',
      targetWeightKg: Number(targetWeight) || 75,
    });
    onClose();
  };

  const conditions: BodyConditionType[] = [
    'Athletic & Defined',
    'Muscular & Bulking',
    'Lean & Toned',
    'Strength / Power',
    'Cutting / Fat Loss',
    'General Fitness'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl glass-panel-elevated border border-orange-500/40 p-6 shadow-2xl">
        
        {/* Glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Your Profile & Body Details</h2>
              <p className="text-xs text-slate-400">Customizes your body visualization & stats</p>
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
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Your Name / Athlete Tag
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-semibold"
            />
          </div>

          {/* Weight & Height (2 cols) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-orange-400 uppercase tracking-wider mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-sm font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                required
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-sm font-mono font-bold"
              />
            </div>
          </div>

          {/* Age & Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Age
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm bg-[#131a29]"
              >
                <option value="Male" className="bg-slate-900 text-white">Male</option>
                <option value="Female" className="bg-slate-900 text-white">Female</option>
                <option value="Other" className="bg-slate-900 text-white">Other</option>
              </select>
            </div>
          </div>

          {/* Present Body Condition */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-orange-400" />
              Present Body Condition
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as BodyConditionType)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-medium bg-[#1a0f0f]"
            >
              {conditions.map((c) => (
                <option key={c} value={c} className="bg-slate-900 text-white">{c}</option>
              ))}
            </select>
          </div>

          {/* Fitness Goal */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              Primary Fitness Goal
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Build Muscle & Strength, Drop to 12% BF"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          {/* Target Weight */}
          <div>
            <label className="block text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1">
              Target Weight (kg)
            </label>
            <input
              type="number"
              step="0.5"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              className="w-full px-4 py-2 rounded-xl glass-input text-sm font-mono font-bold"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 active:scale-98"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Save Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
