import React, { useState, lazy, Suspense } from 'react';
import { 
  Flame, Dumbbell, Droplets, Plus, Play,
  ChevronLeft, ChevronRight, Sparkles, Scale, Zap, User, Edit3, Target, Activity, Barcode, ChevronDown, ChevronUp
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { StepTrackerCard } from '../home/StepTrackerCard';
import { DragonRankCard } from '../home/DragonRankCard';
import { MuscleRecoveryCard } from '../home/MuscleRecoveryCard';

// Mobile optimization: Lazy-load heavy modals only when opened
const BarcodeScannerModal = lazy(() => import('../modals/BarcodeScannerModal').then(m => ({ default: m.BarcodeScannerModal })));
const FoodLoggerModal = lazy(() => import('../modals/FoodLoggerModal').then(m => ({ default: m.FoodLoggerModal })));
const BodyMetricModal = lazy(() => import('../modals/BodyMetricModal').then(m => ({ default: m.BodyMetricModal })));
const EditProfileModal = lazy(() => import('../profile/EditProfileModal').then(m => ({ default: m.EditProfileModal })));

export const TodayView: React.FC<{ onNavigateToWorkouts: () => void }> = ({ onNavigateToWorkouts }) => {
  const { 
    selectedDate, 
    setSelectedDate, 
    mealLogs, 
    goals, 
    waterIntakeMl,
    addWater,
    resetWater,
    workouts,
    startWorkout,
    startWorkoutFromPlan,
    workoutPlans,
    bodyMetrics,
    userProfile,
    weightUnit
  } = useFitness();

  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isProfileExpanded, setIsProfileExpanded] = useState(false);

  // Nutrition calculations
  const todayMeals = mealLogs.filter(m => m.date === selectedDate);
  const totalCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);
  const totalCarbs = todayMeals.reduce((sum, m) => sum + m.carbs, 0);
  const totalFat = todayMeals.reduce((sum, m) => sum + m.fat, 0);

  const waterToday = waterIntakeMl[selectedDate] || 0;
  const todayWorkouts = workouts.filter(w => w.date === selectedDate && w.completed);
  const todayWeight = bodyMetrics.find(b => b.date === selectedDate)?.weightKg || userProfile.weightKg;

  // BMI Calculation: weight (kg) / [height (m)]^2
  const heightM = userProfile.heightCm / 100;
  const bmi = (userProfile.weightKg / (heightM * heightM)).toFixed(1);

  // Weekly workout completion progress (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const hasWorkout = workouts.some(w => w.date === dateStr && w.completed);
    const dayName = d.toLocaleDateString(undefined, { weekday: 'narrow' });
    const isCurrent = dateStr === selectedDate;
    return { dateStr, hasWorkout, dayName, isCurrent };
  });

  const weeklyCompletedCount = last7Days.filter(d => d.hasWorkout).length;

  // Recommended plan for today
  const defaultRecommendedPlan = workoutPlans[0] || {
    id: 'default-plan',
    name: 'Push Hypertrophy',
    exercises: [1, 2, 3, 4],
    category: 'Chest & Arms'
  };

  const changeDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];
  const calProgress = Math.min(100, Math.round((totalCalories / goals.dailyCalories) * 100));

  return (
    <div className="space-y-4 pb-24">
      
      {/* Date Switcher & Personalized Greeting */}
      <div className="flex items-center justify-between py-1">
        <div>
          <p className="text-[11px] font-semibold text-slate-400">
            {isToday ? 'Today' : 'Viewing Log'} • {new Date(selectedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' })}
          </p>
          <h2 className="text-lg font-black text-white tracking-tight">
            Welcome back, {userProfile.name.split(' ')[0]} 👋
          </h2>
        </div>

        <div className="flex items-center gap-1 bg-[#140B0B] p-1 rounded-xl border border-white/[0.08]">
          <button
            onClick={() => changeDate(-1)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
              isToday ? 'bg-orange-500/20 text-orange-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Now
          </button>
          <button
            onClick={() => changeDate(1)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. HIERARCHY PRIORITY #1: Today's Planned Workout & Start Workout Action */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1C0D0D] to-[#120707] p-4 border border-orange-500/30 shadow-xl">
        <div className="absolute top-0 right-0 w-36 h-36 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-400 flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5" />
              Today's Recommended Session
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 font-medium border border-white/5">
              ~45 min • 4-5 exercises
            </span>
          </div>

          <div>
            <h3 className="text-base font-black text-white">{defaultRecommendedPlan.name}</h3>
            <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
              {defaultRecommendedPlan.description || 'Targeted progressive overload training session'}
            </p>
          </div>

          <div className="pt-1 flex items-center gap-2">
            <button
              onClick={() => {
                if (defaultRecommendedPlan.id && workoutPlans.some(p => p.id === defaultRecommendedPlan.id)) {
                  startWorkoutFromPlan(defaultRecommendedPlan.id);
                } else {
                  startWorkout(defaultRecommendedPlan.name);
                }
              }}
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-xs shadow-lg shadow-orange-500/25 tap-bounce flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-white stroke-none" />
              <span>START WORKOUT</span>
            </button>

            <button
              onClick={onNavigateToWorkouts}
              className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/5 tap-bounce"
            >
              Change Plan
            </button>
          </div>
        </div>
      </div>

      {/* 2. HIERARCHY PRIORITY #2: Weekly Workout Completion Flow */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-3.5 border border-white/[0.07] shadow-md flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Weekly Consistency</span>
          <p className="text-xs font-extrabold text-white mt-0.5">
            {weeklyCompletedCount} of 7 Days Completed
          </p>
        </div>

        {/* 7-Day Indicators */}
        <div className="flex items-center gap-1.5">
          {last7Days.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-mono text-slate-400">{day.dayName}</span>
              <div 
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold transition-all ${
                  day.hasWorkout
                    ? 'bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm'
                    : day.isCurrent
                    ? 'bg-white/10 text-slate-200 border border-orange-500/40'
                    : 'bg-white/[0.04] text-slate-500'
                }`}
              >
                {day.hasWorkout ? '✓' : ''}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. HIERARCHY PRIORITY #3: Dragon Evolution Card */}
      <DragonRankCard />

      {/* 4. HIERARCHY PRIORITY #4: Compact Recovery & Readiness Summary */}
      <MuscleRecoveryCard />

      {/* 5. Daily Nutrition Summary Widget */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.07] shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/25">
              <Flame className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white">Daily Nutrition</h3>
              <p className="text-[10px] text-slate-400">{totalCalories} / {goals.dailyCalories} kcal ({calProgress}%)</p>
            </div>
          </div>

          <button
            onClick={() => setIsFoodModalOpen(true)}
            className="text-[11px] font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-0.5 tap-bounce"
          >
            <Plus className="w-3 h-3 stroke-[3]" />
            <span>Log Meal</span>
          </button>
        </div>

        {/* Calorie Bar */}
        <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full transition-all duration-500"
            style={{ width: `${calProgress}%` }}
          />
        </div>

        {/* 3 Compact Macro Split Columns */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="p-2 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[9px] uppercase font-bold text-slate-400">Protein</span>
            <p className="text-xs font-mono font-extrabold text-white mt-0.5">{totalProtein}g</p>
            <span className="text-[9px] text-slate-500">/ {goals.dailyProteinGrams}g</span>
          </div>

          <div className="p-2 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[9px] uppercase font-bold text-slate-400">Carbs</span>
            <p className="text-xs font-mono font-extrabold text-white mt-0.5">{totalCarbs}g</p>
            <span className="text-[9px] text-slate-500">/ {goals.dailyCarbsGrams}g</span>
          </div>

          <div className="p-2 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[9px] uppercase font-bold text-slate-400">Fats</span>
            <p className="text-xs font-mono font-extrabold text-white mt-0.5">{totalFat}g</p>
            <span className="text-[9px] text-slate-500">/ {goals.dailyFatGrams}g</span>
          </div>
        </div>
      </div>

      {/* 6. Daily Step Counter Card */}
      <StepTrackerCard />

      {/* 7. Hydration Tracker Card */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/25">
              <Droplets className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white tracking-tight">Daily Hydration</h3>
              <p className="text-[10px] text-slate-400">Clean water intake & fluid balance</p>
            </div>
          </div>

          <div className="flex items-baseline gap-1 text-xs font-mono">
            <span className="font-extrabold text-white text-sm">{waterToday.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400">/ {goals.dailyWaterMl.toLocaleString()} ml</span>
            <span className="text-orange-400 font-bold ml-1">
              ({Math.min(100, Math.round((waterToday / goals.dailyWaterMl) * 100))}%)
            </span>
          </div>
        </div>

        <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, (waterToday / goals.dailyWaterMl) * 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => addWater(selectedDate, 250)}
              className="py-1 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-orange-300 text-[10px] font-bold tap-bounce border border-white/5"
            >
              +250 ml
            </button>
            <button
              onClick={() => addWater(selectedDate, 500)}
              className="py-1 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-orange-300 text-[10px] font-bold tap-bounce border border-white/5"
            >
              +500 ml
            </button>
            <button
              onClick={() => addWater(selectedDate, 1000)}
              className="py-1 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-orange-300 text-[10px] font-bold tap-bounce border border-white/5"
            >
              +1L
            </button>
          </div>

          {waterToday > 0 && (
            <button
              onClick={() => resetWater(selectedDate)}
              className="text-[10px] text-slate-500 hover:text-red-400"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 7. Compact Athlete Profile & Body Metrics Card */}
      <div className="rounded-2xl bg-[#140B0B]/80 p-4 border border-white/[0.07] shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center font-bold text-orange-400 text-xs">
              {userProfile.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-white truncate max-w-[150px]">{userProfile.name}</h3>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-orange-500/15 text-orange-300 font-semibold border border-orange-500/20">
                  {userProfile.bodyCondition}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-[200px]">Goal: {userProfile.goal}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white"
              title="Edit Profile"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsProfileExpanded(!isProfileExpanded)}
              className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white"
            >
              {isProfileExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Body Metrics Grid */}
        {isProfileExpanded && (
          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/[0.06] text-center animate-fade-in">
            <div className="p-2 rounded-xl bg-black/40">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Weight</span>
              <p className="text-xs font-mono font-bold text-white mt-0.5">{todayWeight} {weightUnit}</p>
            </div>
            <div className="p-2 rounded-xl bg-black/40">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Height</span>
              <p className="text-xs font-mono font-bold text-white mt-0.5">{userProfile.heightCm} cm</p>
            </div>
            <div className="p-2 rounded-xl bg-black/40">
              <span className="text-[9px] text-slate-400 uppercase font-bold">BMI</span>
              <p className="text-xs font-mono font-bold text-white mt-0.5">{bmi}</p>
            </div>
          </div>
        )}
      </div>

      {/* Lazy Modals */}
      {isFoodModalOpen && (
        <Suspense fallback={null}>
          <FoodLoggerModal 
            isOpen={isFoodModalOpen}
            initialMealType="breakfast"
            onClose={() => setIsFoodModalOpen(false)} 
          />
        </Suspense>
      )}

      {isProfileModalOpen && (
        <Suspense fallback={null}>
          <EditProfileModal 
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)} 
          />
        </Suspense>
      )}

      {isWeightModalOpen && (
        <Suspense fallback={null}>
          <BodyMetricModal 
            isOpen={isWeightModalOpen}
            onClose={() => setIsWeightModalOpen(false)} 
          />
        </Suspense>
      )}

    </div>
  );
};
