import React, { useState, useMemo } from 'react';
import { Activity, RotateCcw, Zap, Sparkles, ChevronRight, Info } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';

export const BodyVisualizer: React.FC = React.memo(() => {
  const { userProfile, workouts } = useFitness();
  const [view, setView] = useState<'front' | 'back'>('front');
  const [activeMuscle, setActiveMuscle] = useState<string | null>(null);

  // Scan recent workouts to determine trained muscles (memoized)
  const trainedStatus = useMemo(() => {
    const recentWorkouts = workouts.slice(0, 5);
    const trainedMuscles = new Set<string>();
    recentWorkouts.forEach(w => {
      (w.musclesTargeted || []).forEach(m => trainedMuscles.add(m.toLowerCase()));
    });

    const isTrained = (keywords: string[]) => {
      return keywords.some(k => 
        Array.from(trainedMuscles).some(m => m.includes(k.toLowerCase()))
      );
    };

    return {
      chest: isTrained(['pectoral', 'chest']),
      delts: isTrained(['deltoid', 'shoulder']),
      arms: isTrained(['bicep', 'tricep', 'arm']),
      core: isTrained(['core', 'abs', 'abdominis', 'oblique']),
      back: isTrained(['lat', 'back', 'rhomboid', 'trap']),
      legs: isTrained(['quad', 'hamstring', 'glute', 'leg', 'calf']),
    };
  }, [workouts]);

  const chestTrained = trainedStatus.chest;
  const deltsTrained = trainedStatus.delts;
  const armsTrained = trainedStatus.arms;
  const coreTrained = trainedStatus.core;
  const backTrained = trainedStatus.back;
  const legsTrained = trainedStatus.legs;

  return (
    <div className="relative overflow-hidden rounded-3xl glass-panel-elevated p-5 sm:p-6 border border-orange-500/30 shadow-2xl">
      {/* Background ambient lighting */}
      <div className="absolute -top-20 -left-20 w-44 h-44 bg-red-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Card Header with View Switcher */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              Body Condition & Muscle Flow
            </h3>
            <p className="text-[11px] text-slate-400">
              State: <span className="text-orange-300 font-bold">{userProfile.bodyCondition}</span>
            </p>
          </div>
        </div>

        {/* Front / Back Toggle */}
        <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold">
          <button
            onClick={() => setView('front')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              view === 'front' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Front
          </button>
          <button
            onClick={() => setView('back')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              view === 'back' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Back
          </button>
        </div>
      </div>

      {/* Body Visualization Area */}
      <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        
        {/* Anatomical Holographic Model */}
        <div className="sm:col-span-6 flex flex-col items-center justify-center relative min-h-[260px]">
          {/* Glowing Aura Ring behind silhouette */}
          <div className="absolute w-44 h-44 rounded-full bg-orange-500/15 blur-2xl pointer-events-none animate-pulse" />

          {/* Stylized Futuristic Vector Body Silhouette */}
          <div className="relative w-48 h-64 flex items-center justify-center select-none">
            <svg viewBox="0 0 160 220" className="w-full h-full drop-shadow-[0_0_15px_rgba(249,115,22,0.35)]">
              {/* Head */}
              <circle 
                cx="80" cy="22" r="14" 
                className="fill-slate-800/80 stroke-orange-500/40" 
                strokeWidth="1.5" 
              />
              
              {/* Neck & Traps */}
              <path 
                d="M72,36 L88,36 L96,44 L64,44 Z" 
                className={`transition-colors cursor-pointer ${
                  backTrained || deltsTrained ? 'fill-orange-500/80 stroke-amber-300' : 'fill-slate-800/80 stroke-white/20'
                }`}
                strokeWidth="1"
                onClick={() => setActiveMuscle('Trapezius & Neck')}
              />

              {view === 'front' ? (
                <>
                  {/* Shoulders / Deltoids (Left & Right) */}
                  <ellipse 
                    cx="52" cy="50" rx="9" ry="8" 
                    className={`transition-all duration-300 cursor-pointer ${
                      deltsTrained 
                        ? 'fill-orange-500/80 stroke-amber-200 animate-pulse' 
                        : 'fill-slate-800/90 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1.2"
                    onClick={() => setActiveMuscle('Deltoids (Shoulders)')}
                  />
                  <ellipse 
                    cx="108" cy="50" rx="9" ry="8" 
                    className={`transition-all duration-300 cursor-pointer ${
                      deltsTrained 
                        ? 'fill-orange-500/80 stroke-amber-200 animate-pulse' 
                        : 'fill-slate-800/90 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1.2"
                    onClick={() => setActiveMuscle('Deltoids (Shoulders)')}
                  />

                  {/* Pectorals / Chest (Pecs) */}
                  <path 
                    d="M62,45 C70,45 78,48 78,64 C68,64 60,60 58,54 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      chestTrained 
                        ? 'fill-red-500/90 stroke-orange-300 drop-shadow-[0_0_8px_#EF4444]' 
                        : 'fill-slate-800/90 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1.2"
                    onClick={() => setActiveMuscle('Pectorals (Chest)')}
                  />
                  <path 
                    d="M98,45 C90,45 82,48 82,64 C92,64 100,60 102,54 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      chestTrained 
                        ? 'fill-red-500/90 stroke-orange-300 drop-shadow-[0_0_8px_#EF4444]' 
                        : 'fill-slate-800/90 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1.2"
                    onClick={() => setActiveMuscle('Pectorals (Chest)')}
                  />

                  {/* Biceps & Arms */}
                  <path 
                    d="M44,57 Q41,74 46,88 Q50,74 48,57 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      armsTrained 
                        ? 'fill-amber-500/80 stroke-orange-200' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Biceps & Forearms')}
                  />
                  <path 
                    d="M116,57 Q119,74 114,88 Q110,74 112,57 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      armsTrained 
                        ? 'fill-amber-500/80 stroke-orange-200' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Biceps & Forearms')}
                  />

                  {/* Abs / Core */}
                  <rect 
                    x="68" y="68" width="24" height="34" rx="4"
                    className={`transition-all duration-300 cursor-pointer ${
                      coreTrained 
                        ? 'fill-orange-600/80 stroke-amber-300' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Rectus Abdominis (Core)')}
                  />

                  {/* Quads & Legs */}
                  <path 
                    d="M62,108 L76,108 L72,160 L58,160 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      legsTrained 
                        ? 'fill-red-600/80 stroke-orange-300' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Quadriceps (Front Thighs)')}
                  />
                  <path 
                    d="M84,108 L98,108 L102,160 L88,160 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      legsTrained 
                        ? 'fill-red-600/80 stroke-orange-300' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Quadriceps (Front Thighs)')}
                  />

                  {/* Calves */}
                  <path 
                    d="M59,165 L71,165 L68,205 L62,205 Z" 
                    className="fill-slate-800/70 stroke-white/20 hover:fill-orange-500/30 cursor-pointer"
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Calves')}
                  />
                  <path 
                    d="M89,165 L101,165 L98,205 L92,205 Z" 
                    className="fill-slate-800/70 stroke-white/20 hover:fill-orange-500/30 cursor-pointer"
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Calves')}
                  />
                </>
              ) : (
                <>
                  {/* Upper Back & Lats */}
                  <path 
                    d="M58,45 L102,45 L94,84 L66,84 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      backTrained 
                        ? 'fill-red-500/90 stroke-orange-300 drop-shadow-[0_0_8px_#EF4444]' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1.2"
                    onClick={() => setActiveMuscle('Latissimus Dorsi (Back)')}
                  />

                  {/* Triceps (Back of arms) */}
                  <path 
                    d="M44,57 Q40,74 46,88 Q50,74 48,57 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      armsTrained 
                        ? 'fill-orange-400/90 stroke-amber-200' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Triceps Brachii')}
                  />
                  <path 
                    d="M116,57 Q120,74 114,88 Q110,74 112,57 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      armsTrained 
                        ? 'fill-orange-400/90 stroke-amber-200' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Triceps Brachii')}
                  />

                  {/* Glutes & Lower Back */}
                  <rect 
                    x="64" y="88" width="32" height="22" rx="6"
                    className={`transition-all duration-300 cursor-pointer ${
                      legsTrained 
                        ? 'fill-red-500/80 stroke-orange-300' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Gluteus Maximus')}
                  />

                  {/* Hamstrings */}
                  <path 
                    d="M62,114 L76,114 L72,160 L58,160 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      legsTrained 
                        ? 'fill-orange-600/80 stroke-amber-300' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Hamstrings (Back of Thighs)')}
                  />
                  <path 
                    d="M84,114 L98,114 L102,160 L88,160 Z" 
                    className={`transition-all duration-300 cursor-pointer ${
                      legsTrained 
                        ? 'fill-orange-600/80 stroke-amber-300' 
                        : 'fill-slate-800/80 stroke-white/20 hover:fill-orange-500/40'
                    }`}
                    strokeWidth="1"
                    onClick={() => setActiveMuscle('Hamstrings (Back of Thighs)')}
                  />
                </>
              )}
            </svg>
          </div>

          <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
            <span className="w-2 h-2 rounded-full bg-orange-400 inline-block animate-ping" />
            Highlighted = Trained in recent sessions
          </p>
        </div>

        {/* Readiness & Muscle Status Panel */}
        <div className="sm:col-span-6 space-y-2 text-xs">
          {activeMuscle && (
            <div className="p-2.5 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-bold mb-2">
              Selected: {activeMuscle}
            </div>
          )}

          <div className="space-y-1.5">
            {[
              { name: 'Chest (Pectorals)', trained: chestTrained, status: chestTrained ? 'Pumped / Stimulated' : 'Ready' },
              { name: 'Deltoids & Shoulders', trained: deltsTrained, status: deltsTrained ? 'Stimulated' : 'Ready' },
              { name: 'Triceps & Arms', trained: armsTrained, status: armsTrained ? 'Stimulated' : 'Ready' },
              { name: 'Back & Lats', trained: backTrained, status: backTrained ? 'Stimulated' : 'Ready' },
              { name: 'Core & Abdominals', trained: coreTrained, status: coreTrained ? 'Active' : 'Ready' },
              { name: 'Legs & Glutes', trained: legsTrained, status: legsTrained ? 'Active' : 'Ready' },
            ].map((m) => (
              <div 
                key={m.name}
                onClick={() => setActiveMuscle(m.name)}
                className={`p-2 rounded-xl flex items-center justify-between cursor-pointer border transition-all ${
                  m.trained 
                    ? 'bg-orange-500/15 border-orange-500/35 text-white' 
                    : 'bg-white/[0.03] border-white/5 text-slate-400 hover:bg-white/[0.08]'
                }`}
              >
                <span className="font-semibold">{m.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  m.trained ? 'bg-orange-500/20 text-orange-300' : 'bg-white/10 text-slate-400'
                }`}>
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
});
