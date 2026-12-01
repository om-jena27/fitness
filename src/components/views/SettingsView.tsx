import React, { useState, lazy, Suspense } from 'react';
import { 
  Download, Upload, Target, 
  Smartphone, ShieldCheck, Check, Activity, RefreshCw,
  User, Dumbbell, Clock, Cloud, Trash2, ChevronRight, Scale, Palette, Flame
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { ThemeSelectorModal } from '../modals/ThemeSelectorModal';

const HealthSyncModal = lazy(() => import('../modals/HealthSyncModal').then(m => ({ default: m.HealthSyncModal })));
const EditProfileModal = lazy(() => import('../profile/EditProfileModal').then(m => ({ default: m.EditProfileModal })));
const MaintenanceCalorieModal = lazy(() => import('../tools/MaintenanceCalorieModal').then(m => ({ default: m.MaintenanceCalorieModal })));

export const SettingsView: React.FC = () => {
  const { 
    goals, 
    updateGoals, 
    userProfile,
    theme,
    weightUnit,
    toggleWeightUnit,
    setWeightUnit,
    exportBackupData, 
    importBackupData, 
    resetToDefaults 
  } = useFitness();

  const [cal, setCal] = useState(goals.dailyCalories.toString());
  const [protein, setProtein] = useState(goals.dailyProteinGrams.toString());
  const [carbs, setCarbs] = useState(goals.dailyCarbsGrams.toString());
  const [fat, setFat] = useState(goals.dailyFatGrams.toString());
  const [water, setWater] = useState(goals.dailyWaterMl.toString());

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isHealthSyncOpen, setIsHealthSyncOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isTDEEOpen, setIsTDEEOpen] = useState(false);
  const [showTargetInputs, setShowTargetInputs] = useState(false);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    updateGoals({
      dailyCalories: Number(cal) || 2000,
      dailyProteinGrams: Number(protein) || 150,
      dailyCarbsGrams: Number(carbs) || 200,
      dailyFatGrams: Number(fat) || 65,
      dailyWaterMl: Number(water) || 3000,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const ok = importBackupData(text);
        if (ok) {
          alert('PeakForm backup restored successfully!');
        } else {
          alert('Failed to parse backup JSON.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 pb-24">
      
      {/* Header */}
      <div className="py-1">
        <h2 className="text-lg font-black text-white tracking-tight">Preferences & Settings</h2>
        <p className="text-[11px] text-slate-400">Account, units, targets, and data sync</p>
      </div>

      {/* SECTION 1: PROFILE & ATHLETE INFO */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Profile & Athlete Info
        </span>

        <div className="rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] shadow-sm divide-y divide-white/[0.06]">
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center font-bold text-xs">
                {userProfile.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{userProfile.name}</h4>
                <p className="text-[10px] text-slate-400">{userProfile.bodyCondition} • {userProfile.weightKg} {weightUnit}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-slate-400 text-xs font-semibold">
              <span>Edit</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>

      {/* SECTION: APPEARANCE & AURA */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Appearance & Accent Aura
        </span>

        <div className="rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] shadow-sm divide-y divide-white/[0.06]">
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-white/[0.02]"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-orange-500/15 text-orange-400">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">App Color Palette</h4>
                <p className="text-[10px] text-slate-400">Solar Flame, Cyber Titan, Sovereign Gold, Emerald, Berserker</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <span className="capitalize">{theme.replace('-', ' ')}</span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </div>
          </button>
        </div>
      </div>

      {/* SECTION 2: WORKOUT & MEASUREMENT UNITS */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Workout Preferences
        </span>

        <div className="rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] shadow-sm divide-y divide-white/[0.06]">
          {/* Weight Unit Toggle */}
          <div className="p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/5 text-slate-300">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Default Weight Unit</h4>
                <p className="text-[10px] text-slate-400">Used for sets, exercises, and PR calculations</p>
              </div>
            </div>

            <div className="flex p-0.5 rounded-xl bg-black/50 border border-white/10 text-xs font-mono font-bold">
              <button
                onClick={() => setWeightUnit('kg')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  weightUnit === 'kg' 
                    ? 'bg-orange-500 text-white shadow' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                kg
              </button>
              <button
                onClick={() => setWeightUnit('lbs')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  weightUnit === 'lbs' 
                    ? 'bg-orange-500 text-white shadow' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                lbs
              </button>
            </div>
          </div>

          {/* Wearables Sync */}
          <button
            onClick={() => setIsHealthSyncOpen(true)}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-white/[0.02]"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/5 text-slate-300">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Health Connect & Wearables</h4>
                <p className="text-[10px] text-slate-400">Sync steps, calories, and smart scales</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-slate-400 text-xs">
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>

      {/* SECTION 3: DAILY NUTRITION TARGETS */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Daily Targets & Nutrition
        </span>

        <div className="rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] p-3.5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-white">Daily Macro Budgets</h4>
              <p className="text-[10px] text-slate-400 font-mono">
                {goals.dailyCalories} kcal • {goals.dailyProteinGrams}g P • {goals.dailyCarbsGrams}g C • {goals.dailyFatGrams}g F
              </p>
            </div>

            <button
              onClick={() => setShowTargetInputs(!showTargetInputs)}
              className="px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[10px] font-bold tap-bounce"
            >
              {showTargetInputs ? 'Close' : 'Adjust'}
            </button>
          </div>

          {/* Quick TDEE Calculator Action Row */}
          <button
            type="button"
            onClick={() => setIsTDEEOpen(true)}
            className="w-full p-2.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/15 border border-orange-500/25 text-orange-300 text-xs font-bold flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Calculate Maintenance Calories (TDEE & BMR)</span>
            </div>
            <span className="text-[10px] text-orange-400 font-bold bg-orange-500/20 px-2 py-0.5 rounded-md">Open →</span>
          </button>

          {showTargetInputs && (
            <form onSubmit={handleSaveGoals} className="space-y-3 pt-2 border-t border-white/[0.06] animate-fade-in">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Daily Calorie Target (kcal)
                </label>
                <input
                  type="number"
                  value={cal}
                  onChange={(e) => setCal(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono font-bold text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase">Protein (g)</label>
                  <input
                    type="number"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono text-center text-white"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase">Carbs (g)</label>
                  <input
                    type="number"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono text-center text-white"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase">Fats (g)</label>
                  <input
                    type="number"
                    value={fat}
                    onChange={(e) => setFat(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono text-center text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xs tap-bounce shadow"
              >
                {savedSuccess ? 'Saved Successfully ✓' : 'Save Targets'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* SECTION 4: CLOUD SYNC & DATABASE STATUS */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Cloud & Database
        </span>

        <div className="rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] p-3.5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white/5 text-orange-400">
                <Cloud className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Database & Sync Mode</h4>
                <p className="text-[10px] text-slate-400">
                  {isSupabaseConfigured 
                    ? 'Connected to Supabase PostgreSQL' 
                    : 'Offline-First Local Storage (Zero latency)'}
                </p>
              </div>
            </div>

            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
              isSupabaseConfigured 
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' 
                : 'bg-orange-500/15 text-orange-300 border-orange-500/30'
            }`}>
              {isSupabaseConfigured ? 'Cloud Synced' : 'Offline Mode'}
            </span>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed pt-1">
            PeakForm stores all records instantly on your device with offline availability. Full PostgreSQL schema with Row Level Security is configured in <code className="text-orange-300">supabase/schema.sql</code>.
          </p>
        </div>
      </div>

      {/* SECTION 5: BACKUP & DATA PORTABILITY */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Data Portability & Backup
        </span>

        <div className="rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] p-3.5 shadow-sm space-y-2.5">
          <p className="text-xs text-slate-300">
            Export a full JSON backup of all workouts, plans, meals, and measurements.
          </p>

          <div className="flex gap-2">
            <button
              onClick={exportBackupData}
              className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <label className="flex-1 py-2 px-3 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Restore JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* SECTION 6: DANGER ZONE */}
      <div className="rounded-2xl bg-red-950/20 border border-red-500/20 p-3.5 flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-red-300">Reset Local Logs</h4>
          <p className="text-[10px] text-slate-400">Clear workout history & restore factory baseline</p>
        </div>
        <button
          onClick={() => {
            if (confirm('Are you sure you want to erase all logs and restore factory defaults?')) {
              resetToDefaults();
            }
          }}
          className="px-3 py-1.5 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold hover:bg-red-500/30"
        >
          Reset
        </button>
      </div>

      {/* Lazy Modals */}
      {isHealthSyncOpen && (
        <Suspense fallback={null}>
          <HealthSyncModal
            isOpen={isHealthSyncOpen}
            onClose={() => setIsHealthSyncOpen(false)}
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
