import React, { useState, lazy, Suspense } from 'react';
import { Utensils, Plus, Trash2, Flame, Droplets, Sparkles, ChevronLeft, ChevronRight, Barcode, Apple, Zap } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';

const FoodLoggerModal = lazy(() => import('../modals/FoodLoggerModal').then(m => ({ default: m.FoodLoggerModal })));
const BarcodeScannerModal = lazy(() => import('../modals/BarcodeScannerModal').then(m => ({ default: m.BarcodeScannerModal })));
const MaintenanceCalorieModal = lazy(() => import('../tools/MaintenanceCalorieModal').then(m => ({ default: m.MaintenanceCalorieModal })));

export const NutritionView: React.FC = () => {
  const { 
    selectedDate, 
    setSelectedDate, 
    mealLogs, 
    removeMealLog, 
    goals,
    waterIntakeMl,
    addWater,
    resetWater
  } = useFitness();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);
  const [isTDEEOpen, setIsTDEEOpen] = useState(false);
  const [activeMealType, setActiveMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');

  const meals = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

  const currentLogs = mealLogs.filter(m => m.date === selectedDate);
  const totalCal = currentLogs.reduce((s, m) => s + m.calories, 0);
  const totalP = currentLogs.reduce((s, m) => s + m.protein, 0);
  const totalC = currentLogs.reduce((s, m) => s + m.carbs, 0);
  const totalF = currentLogs.reduce((s, m) => s + m.fat, 0);
  const totalFiber = currentLogs.reduce((s, m) => s + (m.fiber || 0), 0);
  const totalSugar = currentLogs.reduce((s, m) => s + (m.sugar || 0), 0);

  const waterToday = waterIntakeMl[selectedDate] || 0;
  const remainingCal = Math.max(0, goals.dailyCalories - totalCal);
  const calPct = Math.min(100, Math.round((totalCal / goals.dailyCalories) * 100));

  const changeDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4 pb-24">
      
      {/* Date Switcher */}
      <div className="flex items-center justify-between py-1">
        <div>
          <h2 className="text-lg font-black text-white tracking-tight">Nutrition & Fuel</h2>
          <p className="text-[11px] text-slate-400">
            {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#140B0B] p-1 rounded-xl border border-white/[0.08]">
          <button
            onClick={() => changeDate(-1)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
              isToday ? 'bg-orange-500/20 text-orange-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => changeDate(1)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Calorie Progress Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1C0D0D] to-[#120707] p-4 sm:p-5 border border-orange-500/30 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" />
            Daily Calorie Intake
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {remainingCal} kcal remaining
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl sm:text-4xl font-black font-mono text-white">{totalCal}</span>
            <span className="text-xs text-slate-400 font-mono">/ {goals.dailyCalories} kcal</span>
          </div>
          <span className="text-xs font-mono font-bold text-orange-400">{calPct}%</span>
        </div>

        {/* Calorie Bar */}
        <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden p-[1px] border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 rounded-full transition-all duration-700"
            style={{ width: `${calPct}%` }}
          />
        </div>

        {/* 3 Compact Macro Cards */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] uppercase font-bold text-orange-400">Protein</span>
            <p className="text-xs sm:text-sm font-extrabold font-mono text-white mt-0.5">{totalP}g</p>
            <span className="text-[9px] text-slate-400 font-mono">/ {goals.dailyProteinGrams}g</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] uppercase font-bold text-amber-400">Carbs</span>
            <p className="text-xs sm:text-sm font-extrabold font-mono text-white mt-0.5">{totalC}g</p>
            <span className="text-[9px] text-slate-400 font-mono">/ {goals.dailyCarbsGrams}g</span>
          </div>

          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] uppercase font-bold text-red-400">Fats</span>
            <p className="text-xs sm:text-sm font-extrabold font-mono text-white mt-0.5">{totalF}g</p>
            <span className="text-[9px] text-slate-400 font-mono">/ {goals.dailyFatGrams}g</span>
          </div>
        </div>

        {/* Fiber & Sugar Sub-Row */}
        <div className="flex items-center justify-around pt-2 text-[11px] text-slate-400 font-mono border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Fiber: <strong className="text-emerald-300 font-bold">{totalFiber}g</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400"></span>
            <span>Sugar: <strong className="text-pink-300 font-bold">{totalSugar}g</strong></span>
          </div>
        </div>
      </div>

      {/* Maintenance & TDEE Calculator Callout Card */}
      <div 
        onClick={() => setIsTDEEOpen(true)}
        className="rounded-2xl p-3.5 bg-gradient-to-r from-orange-950/40 via-amber-950/30 to-[#140808] border border-orange-500/30 hover:border-orange-500/50 cursor-pointer transition-all flex items-center justify-between group shadow-md"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-500/20 text-orange-400 group-hover:scale-110 transition-transform">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white group-hover:text-orange-300">
                Maintenance Calorie Calculator
              </h4>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 font-semibold border border-orange-500/30">
                TDEE / BMR
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Calculate exact maintenance calories, cut/bulk targets & optimal macros
            </p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-slate-950 font-black text-xs shadow-md whitespace-nowrap">
          Calculate →
        </span>
      </div>

      {/* Water Intake Section */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Droplets className="w-3.5 h-3.5 text-orange-400" />
            <span>Water Intake</span>
          </div>
          <div className="flex items-baseline gap-1 text-xs font-mono">
            <span className="font-extrabold text-white text-sm">{waterToday}</span>
            <span className="text-slate-400">/ {goals.dailyWaterMl} ml</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => addWater(selectedDate, 250)}
            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-bold text-orange-300 tap-bounce border border-white/5"
          >
            +250ml
          </button>
          <button
            onClick={() => addWater(selectedDate, 500)}
            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-bold text-orange-300 tap-bounce border border-white/5"
          >
            +500ml
          </button>
          {waterToday > 0 && (
            <button
              onClick={() => resetWater(selectedDate)}
              className="p-1.5 text-slate-500 hover:text-slate-300"
              title="Reset water"
            >
              ↺
            </button>
          )}
        </div>
      </div>

      {/* 4 Meal Diary Sections */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Meal Breakdown
          </span>
          <button
            onClick={() => {
              setActiveMealType('breakfast');
              setIsModalOpen(true);
            }}
            className="text-[11px] font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1 tap-bounce"
          >
            <Plus className="w-3 h-3 stroke-[3]" />
            <span>Quick Food Log</span>
          </button>
        </div>

        {meals.map((meal) => {
          const items = currentLogs.filter(m => m.mealType === meal);
          const mealCal = items.reduce((s, i) => s + i.calories, 0);

          return (
            <div key={meal} className="rounded-2xl bg-[#140B0B]/90 p-3.5 border border-white/[0.08] shadow-md space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-white capitalize">
                    {meal}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {mealCal} kcal • {items.length} logged
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setActiveMealType(meal);
                      setIsBarcodeOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/5 text-xs"
                    title="Scan Barcode"
                  >
                    <Barcode className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveMealType(meal);
                      setIsModalOpen(true);
                    }}
                    className="px-2 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[10px] font-bold flex items-center gap-0.5 tap-bounce"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Items in meal */}
              {items.length === 0 ? (
                <p className="text-[10px] text-slate-500 py-1">No items logged yet</p>
              ) : (
                <div className="space-y-1">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between py-1.5 px-2 rounded-xl bg-white/[0.03] border border-white/5 text-xs">
                      <div className="flex-1 pr-2 min-w-0">
                        <p className="font-semibold text-white truncate">{item.foodName}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5 flex flex-wrap gap-x-1.5">
                          <span className="text-red-400 font-semibold">{item.protein}g P</span>
                          <span>•</span>
                          <span className="text-orange-400 font-semibold">{item.carbs}g C</span>
                          <span>•</span>
                          <span className="text-amber-400 font-semibold">{item.fat}g F</span>
                          {item.fiber !== undefined && item.fiber > 0 && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-400">{item.fiber}g Fib</span>
                            </>
                          )}
                          {item.sugar !== undefined && item.sugar > 0 && (
                            <>
                              <span>•</span>
                              <span className="text-pink-400">{item.sugar}g Sug</span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="font-mono text-xs font-bold text-orange-300 whitespace-nowrap">
                          {item.calories} kcal
                        </span>
                        <button
                          onClick={() => removeMealLog(item.id)}
                          className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Lazy Modals */}
      {isModalOpen && (
        <Suspense fallback={null}>
          <FoodLoggerModal
            isOpen={isModalOpen}
            initialMealType={activeMealType}
            onClose={() => setIsModalOpen(false)}
          />
        </Suspense>
      )}

      {isBarcodeOpen && (
        <Suspense fallback={null}>
          <BarcodeScannerModal
            isOpen={isBarcodeOpen}
            defaultMealType={activeMealType}
            onClose={() => setIsBarcodeOpen(false)}
          />
        </Suspense>
      )}

      {isTDEEOpen && (
        <Suspense fallback={null}>
          <MaintenanceCalorieModal
            isOpen={isTDEEOpen}
            onClose={() => setIsTDEEOpen(false)}
          />
        </Suspense>
      )}

    </div>
  );
};
