import React, { useState, useEffect, lazy, Suspense } from 'react';
import { 
  Home, Dumbbell, Utensils, TrendingUp, Settings, 
  Plus, ChevronUp, Loader2, Palette
} from 'lucide-react';
import { FitnessProvider, useFitness } from './context/FitnessContext';
import { TodayView } from './components/views/TodayView';
import { DragonLogo } from './components/common/DragonLogo';
import { PRCelebrationModal } from './components/modals/PRCelebrationModal';
import { APP_THEMES } from './types/theme';
import { ThemeSelectorModal } from './components/modals/ThemeSelectorModal';

// Mobile optimization: Code-split secondary views & heavy modals
const WorkoutsView = lazy(() => import('./components/views/WorkoutsView').then(m => ({ default: m.WorkoutsView })));
const NutritionView = lazy(() => import('./components/views/NutritionView').then(m => ({ default: m.NutritionView })));
const ProgressView = lazy(() => import('./components/views/ProgressView').then(m => ({ default: m.ProgressView })));
const SettingsView = lazy(() => import('./components/views/SettingsView').then(m => ({ default: m.SettingsView })));

const ActiveWorkoutModal = lazy(() => import('./components/modals/ActiveWorkoutModal').then(m => ({ default: m.ActiveWorkoutModal })));
const CustomExerciseModal = lazy(() => import('./components/modals/CustomExerciseModal').then(m => ({ default: m.CustomExerciseModal })));
const WorkoutSummaryModal = lazy(() => import('./components/modals/WorkoutSummaryModal').then(m => ({ default: m.WorkoutSummaryModal })));

type TabType = 'today' | 'workouts' | 'nutrition' | 'progress' | 'settings';

const ViewFallback = () => (
  <div className="flex flex-col items-center justify-center py-24 text-orange-400">
    <Loader2 className="w-6 h-6 animate-spin" />
    <span className="text-xs text-slate-400 mt-2 font-mono">Loading PeakForm...</span>
  </div>
);

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('today');
  const [isQuickCustomOpen, setIsQuickCustomOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const { activeWorkout, completedWorkoutSummary, closeWorkoutSummary, theme } = useFitness();

  const currentTheme = APP_THEMES.find(t => t.id === theme) || APP_THEMES[0];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div 
      data-theme={theme}
      className="min-h-screen bg-[#0A0606] text-slate-100 flex flex-col items-center bg-mesh relative selection:bg-orange-500 selection:text-white font-['Plus_Jakarta_Sans',sans-serif]"
    >
      
      {/* Dynamic Ambient Aura from Active Theme */}
      <div 
        className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-xl h-64 blur-3xl pointer-events-none -z-10 opacity-35 transition-all duration-700" 
        style={{
          background: `radial-gradient(ellipse at top, ${currentTheme.primaryColor} 0%, transparent 75%)`
        }}
      />

      {/* Main Responsive Mobile Frame */}
      <main className="w-full max-w-lg min-h-screen flex flex-col px-4 safe-top-padding safe-bottom-padding relative">
        
        {/* Clean, Refined Header */}
        <header className="flex items-center justify-between py-2.5 mb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-8 h-8 rounded-xl p-[1px] shadow-sm flex items-center justify-center transition-all duration-500"
              style={{ background: currentTheme.primaryColor }}
            >
              <div className="w-full h-full rounded-xl bg-[#0A0606] flex items-center justify-center p-1">
                <DragonLogo 
                  className="w-full h-full transition-colors duration-500" 
                  style={{ color: currentTheme.primaryColor }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white">PEAKFORM</span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/[0.08] text-slate-300 border border-white/[0.08]">
                PRO
              </span>
            </div>
          </div>

          {/* Compact Actions: Theme Switcher + Add Custom */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsThemeModalOpen(true)}
              className="tap-bounce p-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-orange-500/30 text-slate-300 hover:text-orange-400 text-xs transition-all flex items-center gap-1"
              title="Change Color Theme"
            >
              <Palette className="w-3.5 h-3.5" />
              <span className="text-[10px] hidden sm:inline capitalize">{theme.replace('-', ' ')}</span>
            </button>

            <button
              onClick={() => setIsQuickCustomOpen(true)}
              className="tap-bounce flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-orange-500/30 text-slate-200 hover:text-orange-300 text-xs font-semibold transition-all"
              title="Create Custom Exercise"
            >
              <Plus className="w-3.5 h-3.5 text-orange-400 stroke-[2.5]" />
              <span>Custom</span>
            </button>
          </div>
        </header>

        {/* Dynamic View Router with Suspense */}
        {activeTab === 'today' && <TodayView onNavigateToWorkouts={() => setActiveTab('workouts')} />}
        
        <Suspense fallback={<ViewFallback />}>
          {activeTab === 'workouts' && <WorkoutsView />}
          {activeTab === 'nutrition' && <NutritionView />}
          {activeTab === 'progress' && <ProgressView />}
          {activeTab === 'settings' && <SettingsView />}
        </Suspense>
      </main>

      {/* Persistent Mini-Player Banner if Workout is Active in Background */}
      {activeWorkout && (
        <div className="fixed bottom-20 z-30 w-full max-w-md px-4 animate-fade-in">
          <div className="p-3 rounded-2xl bg-[#180E0E]/95 border border-orange-500/40 shadow-xl flex items-center justify-between text-xs backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
              <div>
                <p className="font-bold text-white text-xs">{activeWorkout.name}</p>
                <p className="text-[10px] text-orange-300/90 font-mono">
                  In progress • {activeWorkout.exercises.length} exercises
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="tap-bounce flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xs shadow-md"
            >
              Resume
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Floating Navigation Bar */}
      <nav className="fixed nav-safe-bottom z-30 w-full max-w-md px-3">
        <div className="bg-[#140B0B]/95 rounded-2xl p-1.5 border border-white/[0.08] shadow-2xl backdrop-blur-xl flex items-center justify-around">
          {[
            { id: 'today', label: 'Today', icon: Home },
            { id: 'workouts', label: 'Workouts', icon: Dumbbell },
            { id: 'nutrition', label: 'Nutrition', icon: Utensils },
            { id: 'progress', label: 'Progress', icon: TrendingUp },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`tap-bounce flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all relative ${
                  isActive
                    ? 'text-orange-400 font-bold bg-orange-500/10 border border-orange-500/25'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Modals - Lazy loaded on demand */}
      {activeWorkout && (
        <Suspense fallback={null}>
          <ActiveWorkoutModal />
        </Suspense>
      )}

      {completedWorkoutSummary && (
        <Suspense fallback={null}>
          <WorkoutSummaryModal 
            workout={completedWorkoutSummary} 
            onClose={closeWorkoutSummary} 
          />
        </Suspense>
      )}

      <PRCelebrationModal />

      {isQuickCustomOpen && (
        <Suspense fallback={null}>
          <CustomExerciseModal isOpen={isQuickCustomOpen} onClose={() => setIsQuickCustomOpen(false)} />
        </Suspense>
      )}

      {isThemeModalOpen && (
        <ThemeSelectorModal onClose={() => setIsThemeModalOpen(false)} />
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <FitnessProvider>
      <AppContent />
    </FitnessProvider>
  );
};

export default App;
