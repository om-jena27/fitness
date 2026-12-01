import React, { useState, useMemo } from 'react';
import { 
  X, 
  Flame, 
  Activity, 
  Target, 
  CheckCircle2, 
  Sparkles, 
  Scale, 
  Zap, 
  HelpCircle,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { 
  calculateTDEE, 
  Gender, 
  ActivityLevel, 
  CalorieGoal, 
  ACTIVITY_MULTIPLIERS, 
  GOAL_CONFIG 
} from '../../services/tdeeCalculatorService';

interface MaintenanceCalorieModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MaintenanceCalorieModal: React.FC<MaintenanceCalorieModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { userProfile, updateGoals } = useFitness();

  const [gender, setGender] = useState<Gender>(userProfile.gender === 'Female' ? 'Female' : 'Male');
  const [age, setAge] = useState<number>(userProfile.age || 26);
  const [weightKg, setWeightKg] = useState<number>(userProfile.weightKg || 78);
  const [heightCm, setHeightCm] = useState<number>(userProfile.heightCm || 178);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [selectedGoal, setSelectedGoal] = useState<CalorieGoal>('maintenance');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // Height conversion helper
  const displayWeight = weightUnit === 'kg' ? weightKg : Math.round(weightKg * 2.20462 * 10) / 10;

  const handleWeightChange = (val: number) => {
    if (weightUnit === 'kg') {
      setWeightKg(val);
    } else {
      setWeightKg(Math.round((val / 2.20462) * 10) / 10);
    }
  };

  const result = useMemo(() => {
    return calculateTDEE({
      gender,
      age: Math.max(14, Math.min(100, age)),
      weightKg: Math.max(30, Math.min(300, weightKg)),
      heightCm: Math.max(100, Math.min(250, heightCm)),
      activityLevel,
      goal: selectedGoal,
    });
  }, [gender, age, weightKg, heightCm, activityLevel, selectedGoal]);

  if (!isOpen) return null;

  const handleApplyToGoals = () => {
    updateGoals({
      dailyCalories: result.targetCalories,
      dailyProteinGrams: result.macros.proteinGrams,
      dailyCarbsGrams: result.macros.carbsGrams,
      dailyFatGrams: result.macros.fatGrams,
    });
    setAppliedSuccess(true);
    setTimeout(() => {
      setAppliedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-3xl glass-panel-elevated border border-white/10 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-orange-400 border border-orange-500/30">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Maintenance & TDEE Calculator</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 font-semibold">
                  Mifflin-St Jeor
                </span>
              </h2>
              <p className="text-xs text-slate-400">Total Daily Energy Expenditure & Macro Breakdown</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">

          {/* User Metrics Inputs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* Gender */}
            <div className="p-2.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gender</label>
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-white/5 border border-white/5">
                {(['Male', 'Female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-1 rounded-lg text-xs font-bold transition-all ${
                      gender === g 
                        ? 'bg-orange-500 text-slate-950 shadow-sm' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Age */}
            <div className="p-2.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Age (yrs)</label>
              <input
                type="number"
                min={15}
                max={99}
                value={age}
                onChange={(e) => setAge(Number(e.target.value) || 20)}
                className="w-full px-3 py-1 rounded-xl glass-input text-xs sm:text-sm font-mono font-bold"
              />
            </div>

            {/* Weight */}
            <div className="p-2.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Weight</label>
                <button
                  type="button"
                  onClick={() => setWeightUnit(prev => prev === 'kg' ? 'lbs' : 'kg')}
                  className="text-[9px] font-bold text-orange-400 hover:text-orange-300"
                >
                  {weightUnit} ⇄
                </button>
              </div>
              <input
                type="number"
                step={0.5}
                value={displayWeight}
                onChange={(e) => handleWeightChange(Number(e.target.value) || 70)}
                className="w-full px-3 py-1 rounded-xl glass-input text-xs sm:text-sm font-mono font-bold"
              />
            </div>

            {/* Height */}
            <div className="p-2.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Height (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 175)}
                className="w-full px-3 py-1 rounded-xl glass-input text-xs sm:text-sm font-mono font-bold"
              />
            </div>
          </div>

          {/* Activity Level Selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Physical Activity Multiplier
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((level) => {
                const info = ACTIVITY_MULTIPLIERS[level];
                const isSelected = activityLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setActivityLevel(level)}
                    className={`p-2.5 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-gradient-to-br from-orange-500/20 to-amber-500/20 border-orange-500 text-white shadow-md shadow-orange-500/10'
                        : 'bg-black/30 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10'
                    }`}
                  >
                    <div>
                      <p className={`text-xs font-bold ${isSelected ? 'text-orange-300' : 'text-white'}`}>
                        {info.label}
                      </p>
                      <span className="text-[9px] font-mono opacity-60">×{info.multiplier}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 px-1 italic">
              {ACTIVITY_MULTIPLIERS[activityLevel].desc}
            </p>
          </div>

          {/* Big Result Dashboard Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#1C0D0D] via-[#140808] to-[#0D0505] border border-orange-500/40 shadow-xl space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Maintenance Calories (TDEE)
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-black font-mono text-white tracking-tight">
                    {result.tdee.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-slate-400 font-mono">kcal / day</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Basal Metabolic Rate</span>
                <p className="text-base font-bold font-mono text-slate-200 mt-0.5">
                  {result.bmr.toLocaleString()} <span className="text-xs text-slate-400 font-normal">kcal (BMR)</span>
                </p>
              </div>
            </div>

            {/* Target Calories for Selected Goal */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-bold text-amber-300 uppercase">Target for {GOAL_CONFIG[selectedGoal].label}</span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-2xl font-black font-mono text-amber-400">
                    {result.targetCalories.toLocaleString()}
                  </span>
                  <span className="text-xs font-mono text-slate-300">kcal/day</span>
                  {result.calorieDifference !== 0 && (
                    <span className={`text-[11px] font-mono font-bold ml-1.5 ${result.calorieDifference < 0 ? 'text-emerald-400' : 'text-pink-400'}`}>
                      ({result.calorieDifference > 0 ? `+${result.calorieDifference}` : result.calorieDifference} kcal)
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase">Weekly Projection</span>
                <p className="text-xs font-bold font-mono text-white mt-0.5">
                  {result.projectedWeightChangeKgPerWeek === 0 ? (
                    'Stable Weight'
                  ) : result.projectedWeightChangeKgPerWeek < 0 ? (
                    <span className="text-emerald-400">{result.projectedWeightChangeKgPerWeek} kg / wk (Fat loss)</span>
                  ) : (
                    <span className="text-pink-400">+{result.projectedWeightChangeKgPerWeek} kg / wk (Muscle gain)</span>
                  )}
                </p>
              </div>
            </div>

            {/* Optimal Macros Split */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Recommended Daily Macronutrients
              </span>

              {/* Visual Macro Ratio Bar */}
              <div className="w-full h-2 rounded-full overflow-hidden flex bg-white/5">
                <div className="bg-red-500 h-full transition-all" style={{ width: `${result.macros.proteinPct}%` }} title={`Protein ${result.macros.proteinPct}%`} />
                <div className="bg-orange-400 h-full transition-all" style={{ width: `${result.macros.carbsPct}%` }} title={`Carbs ${result.macros.carbsPct}%`} />
                <div className="bg-amber-400 h-full transition-all" style={{ width: `${result.macros.fatPct}%` }} title={`Fats ${result.macros.fatPct}%`} />
              </div>

              {/* 3 Macro Cards */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
                <div className="p-2 rounded-xl bg-black/50 border border-red-500/20">
                  <span className="text-[10px] uppercase font-bold text-red-400 block">Protein (4 kcal/g)</span>
                  <span className="text-sm sm:text-base font-black text-white">{result.macros.proteinGrams}g</span>
                  <span className="text-[9px] text-slate-400 block font-normal">{result.macros.proteinPct}%</span>
                </div>

                <div className="p-2 rounded-xl bg-black/50 border border-orange-500/20">
                  <span className="text-[10px] uppercase font-bold text-orange-400 block">Carbs (4 kcal/g)</span>
                  <span className="text-sm sm:text-base font-black text-white">{result.macros.carbsGrams}g</span>
                  <span className="text-[9px] text-slate-400 block font-normal">{result.macros.carbsPct}%</span>
                </div>

                <div className="p-2 rounded-xl bg-black/50 border border-amber-500/20">
                  <span className="text-[10px] uppercase font-bold text-amber-400 block">Fats (9 kcal/g)</span>
                  <span className="text-sm sm:text-base font-black text-white">{result.macros.fatGrams}g</span>
                  <span className="text-[9px] text-slate-400 block font-normal">{result.macros.fatPct}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Goal Selector Switcher */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Select Your Target Goal
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(GOAL_CONFIG) as CalorieGoal[]).map((gKey) => {
                const conf = GOAL_CONFIG[gKey];
                const isSelected = selectedGoal === gKey;
                const targetKcal = result.goalBreakdown[
                  gKey === 'aggressive_cut' ? 'aggressiveCut' :
                  gKey === 'standard_cut' ? 'standardCut' :
                  gKey === 'mild_cut' ? 'mildCut' :
                  gKey === 'maintenance' ? 'maintenance' :
                  gKey === 'lean_bulk' ? 'leanBulk' : 'hypertrophyBulk'
                ];

                return (
                  <button
                    key={gKey}
                    type="button"
                    onClick={() => setSelectedGoal(gKey)}
                    className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-gradient-to-r from-red-500/20 to-orange-500/20 border-orange-500 text-white shadow-md'
                        : 'bg-black/30 border-white/5 text-slate-400 hover:border-white/10'
                    }`}
                  >
                    <div>
                      <p className={`text-xs font-bold ${isSelected ? 'text-orange-300' : 'text-white'}`}>
                        {conf.label}
                      </p>
                      <span className="text-[11px] font-mono font-black text-amber-400 mt-0.5 block">
                        {targetKcal.toLocaleString()} kcal
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-1 line-clamp-2">
                      {conf.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 bg-[#120808] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl bg-white/5 text-slate-400 hover:text-white font-bold text-xs"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handleApplyToGoals}
            className="flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            {appliedSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-slate-950" />
                <span>Applied to Daily Goals!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Apply Targets to PeakForm Goals ({result.targetCalories} kcal)</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
