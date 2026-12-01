import React, { useState } from 'react';
import { MuscleRecoveryState } from '../../services/recoveryService';
import { Zap, Activity, Info, BarChart3, Clock, Dumbbell } from 'lucide-react';

interface MuscleHeatmapProps {
  muscles: MuscleRecoveryState[];
  selectedMuscleId?: string | null;
  onSelectMuscle?: (muscle: MuscleRecoveryState) => void;
}

export const MuscleHeatmap: React.FC<MuscleHeatmapProps> = ({
  muscles,
  selectedMuscleId,
  onSelectMuscle,
}) => {
  const [view, setView] = useState<'front' | 'back'>('front');
  const [metricMode, setMetricMode] = useState<'recovery' | 'volume'>('recovery');
  const [activeMuscle, setActiveMuscle] = useState<MuscleRecoveryState | null>(() => {
    return muscles.find(m => m.id === selectedMuscleId) || muscles[0] || null;
  });

  const getMuscle = (id: string) => muscles.find((m) => m.id === id);

  const getMuscleColor = (id: string) => {
    const m = getMuscle(id);
    if (!m) return 'rgba(255, 255, 255, 0.08)';

    if (metricMode === 'recovery') {
      if (m.recoveryPct >= 85) return '#10B981'; // Ready - Green
      if (m.recoveryPct >= 60) return '#F59E0B'; // Repairing - Amber
      return '#EF4444'; // Exhausted - Red
    } else {
      // Volume mode: 0 sets -> dim; 1-9 -> low; 10-20 -> optimal; >20 -> high
      if (m.weeklySets === 0) return 'rgba(255, 255, 255, 0.08)';
      if (m.weeklySets < 10) return '#38BDF8'; // Cyan
      if (m.weeklySets <= 20) return '#F97316'; // Hypertrophy Orange
      return '#EC4899'; // High volume Pink
    }
  };

  const handleMuscleClick = (id: string) => {
    const m = getMuscle(id);
    if (m) {
      setActiveMuscle(m);
      if (onSelectMuscle) onSelectMuscle(m);
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Controls Bar: View Toggle + Metric Mode */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setView('front')}
            className={`px-3 py-1 rounded-lg transition-all ${
              view === 'front'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Front View
          </button>
          <button
            type="button"
            onClick={() => setView('back')}
            className={`px-3 py-1 rounded-lg transition-all ${
              view === 'back'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Back View
          </button>
        </div>

        <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setMetricMode('recovery')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${
              metricMode === 'recovery'
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3 h-3" />
            <span>Recovery</span>
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('volume')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${
              metricMode === 'volume'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3 h-3" />
            <span>Volume</span>
          </button>
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="flex items-center justify-between px-2 text-[10px] text-slate-400">
        {metricMode === 'recovery' ? (
          <>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Primed (85-100%)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Repairing (60-84%)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Fatigued (&lt;60%)
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-slate-600" /> 0 sets
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> 1-9 sets (Low)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-500" /> 10-20 sets (Optimal)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-pink-500" /> &gt;20 sets (High)
            </span>
          </>
        )}
      </div>

      {/* 2D Anatomical SVG Heatmap Canvas */}
      <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#180C0C]/80 to-[#0A0505] p-3 border border-white/[0.08] flex items-center justify-center min-h-[290px] overflow-hidden">
        
        {/* Subtle Silhouette Background Glow */}
        <div className="absolute w-40 h-56 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <svg
          viewBox="0 0 240 320"
          className="w-56 h-72 drop-shadow-lg cursor-pointer transition-all duration-300 select-none"
        >
          {/* Base Head & Neck (Neutral) */}
          <ellipse cx="120" cy="30" rx="14" ry="18" fill="rgba(255,255,255,0.12)" />
          <path d="M113 46 L127 46 L128 58 L112 58 Z" fill="rgba(255,255,255,0.1)" />

          {view === 'front' ? (
            /* ========================================================
               FRONT BODY SILHOUETTE
               ======================================================== */
            <g id="front-body">
              {/* Shoulders / Deltoids (Left & Right) */}
              <path
                id="shoulders-left"
                d="M96 60 C86 63 76 72 74 85 C73 92 78 95 83 93 C88 88 94 77 98 68 Z"
                fill={getMuscleColor('shoulders')}
                stroke={activeMuscle?.id === 'shoulders' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'shoulders' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('shoulders')}
              />
              <path
                id="shoulders-right"
                d="M144 60 C154 63 164 72 166 85 C167 92 162 95 157 93 C152 88 146 77 142 68 Z"
                fill={getMuscleColor('shoulders')}
                stroke={activeMuscle?.id === 'shoulders' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'shoulders' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('shoulders')}
              />

              {/* Chest / Pectorals */}
              <path
                id="chest-left"
                d="M118 64 L102 65 C97 70 95 86 100 95 C108 97 117 96 118 88 Z"
                fill={getMuscleColor('chest')}
                stroke={activeMuscle?.id === 'chest' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'chest' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('chest')}
              />
              <path
                id="chest-right"
                d="M122 64 L138 65 C143 70 145 86 140 95 C132 97 123 96 122 88 Z"
                fill={getMuscleColor('chest')}
                stroke={activeMuscle?.id === 'chest' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'chest' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('chest')}
              />

              {/* Biceps (Arms) */}
              <path
                id="biceps-left"
                d="M74 94 C71 104 69 116 73 125 C77 124 81 114 82 102 C82 96 79 93 74 94 Z"
                fill={getMuscleColor('biceps')}
                stroke={activeMuscle?.id === 'biceps' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'biceps' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('biceps')}
              />
              <path
                id="biceps-right"
                d="M166 94 C169 104 171 116 167 125 C163 124 159 114 158 102 C158 96 161 93 166 94 Z"
                fill={getMuscleColor('biceps')}
                stroke={activeMuscle?.id === 'biceps' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'biceps' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('biceps')}
              />

              {/* Forearms */}
              <path
                d="M70 128 C67 140 64 155 63 166 C67 167 72 155 75 142 C76 135 74 130 70 128 Z"
                fill="rgba(255,255,255,0.14)"
              />
              <path
                d="M170 128 C173 140 176 155 177 166 C173 167 168 155 165 142 C164 135 166 130 170 128 Z"
                fill="rgba(255,255,255,0.14)"
              />

              {/* Core & Abs (Rectus Abdominis + Obliques) */}
              <path
                id="abs-core"
                d="M106 100 L134 100 L130 148 L110 148 Z"
                fill={getMuscleColor('abs')}
                stroke={activeMuscle?.id === 'abs' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'abs' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('abs')}
              />
              {/* Abdominal Segments (Internal Grid Lines) */}
              <line x1="120" y1="102" x2="120" y2="146" stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
              <line x1="108" y1="116" x2="132" y2="116" stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
              <line x1="110" y1="132" x2="130" y2="132" stroke="rgba(0,0,0,0.4)" strokeWidth="1" />

              {/* Pelvis / Hips (Neutral) */}
              <path d="M108 149 L132 149 L136 166 L104 166 Z" fill="rgba(255,255,255,0.1)" />

              {/* Quadriceps (Front Thighs) */}
              <path
                id="quads-left"
                d="M104 168 C98 185 96 212 101 234 C107 236 116 230 118 214 C120 198 118 178 116 168 Z"
                fill={getMuscleColor('quads')}
                stroke={activeMuscle?.id === 'quads' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'quads' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('quads')}
              />
              <path
                id="quads-right"
                d="M136 168 C142 185 144 212 139 234 C133 236 124 230 122 214 C120 198 122 178 124 168 Z"
                fill={getMuscleColor('quads')}
                stroke={activeMuscle?.id === 'quads' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'quads' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('quads')}
              />

              {/* Knees */}
              <circle cx="106" cy="242" r="6" fill="rgba(255,255,255,0.15)" />
              <circle cx="134" cy="242" r="6" fill="rgba(255,255,255,0.15)" />

              {/* Calves (Front Shins & Calves) */}
              <path
                id="calves-left"
                d="M101 250 C98 266 99 285 104 300 C108 300 111 288 112 272 C113 258 111 251 108 250 Z"
                fill={getMuscleColor('calves')}
                stroke={activeMuscle?.id === 'calves' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'calves' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('calves')}
              />
              <path
                id="calves-right"
                d="M139 250 C142 266 141 285 136 300 C132 300 129 288 128 272 C127 258 129 251 132 250 Z"
                fill={getMuscleColor('calves')}
                stroke={activeMuscle?.id === 'calves' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'calves' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('calves')}
              />
            </g>
          ) : (
            /* ========================================================
               BACK BODY SILHOUETTE
               ======================================================== */
            <g id="back-body">
              {/* Upper Back & Traps */}
              <path
                id="traps"
                d="M112 55 L128 55 L138 72 L120 86 L102 72 Z"
                fill={getMuscleColor('traps')}
                stroke={activeMuscle?.id === 'traps' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'traps' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('traps')}
              />

              {/* Rear Deltoids */}
              <path
                id="rear-delts-left"
                d="M96 64 C86 68 76 77 74 88 C76 94 82 92 86 86 C90 80 96 72 98 66 Z"
                fill={getMuscleColor('shoulders')}
                stroke={activeMuscle?.id === 'shoulders' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'shoulders' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('shoulders')}
              />
              <path
                id="rear-delts-right"
                d="M144 64 C154 68 164 77 166 88 C164 94 158 92 154 86 C150 80 144 72 142 66 Z"
                fill={getMuscleColor('shoulders')}
                stroke={activeMuscle?.id === 'shoulders' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'shoulders' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('shoulders')}
              />

              {/* Lats & Mid-Back */}
              <path
                id="lats-left"
                d="M102 76 C95 86 92 108 100 124 C106 122 112 115 116 100 L118 84 Z"
                fill={getMuscleColor('lats')}
                stroke={activeMuscle?.id === 'lats' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'lats' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('lats')}
              />
              <path
                id="lats-right"
                d="M138 76 C145 86 148 108 140 124 C134 122 128 115 124 100 L122 84 Z"
                fill={getMuscleColor('lats')}
                stroke={activeMuscle?.id === 'lats' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'lats' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('lats')}
              />

              {/* Triceps (Arms) */}
              <path
                id="triceps-left"
                d="M74 92 C71 104 70 118 73 126 C78 124 82 112 83 100 C83 94 79 91 74 92 Z"
                fill={getMuscleColor('triceps')}
                stroke={activeMuscle?.id === 'triceps' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'triceps' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('triceps')}
              />
              <path
                id="triceps-right"
                d="M166 92 C169 104 170 118 167 126 C162 124 158 112 157 100 C157 94 161 91 166 92 Z"
                fill={getMuscleColor('triceps')}
                stroke={activeMuscle?.id === 'triceps' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'triceps' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('triceps')}
              />

              {/* Lower Back / Spinal Erectors */}
              <path
                d="M110 126 L130 126 L128 146 L112 146 Z"
                fill="rgba(255,255,255,0.12)"
              />

              {/* Glutes */}
              <path
                id="glutes-left"
                d="M106 148 C98 156 97 172 102 184 C110 188 117 182 118 166 L118 150 Z"
                fill={getMuscleColor('glutes')}
                stroke={activeMuscle?.id === 'glutes' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'glutes' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('glutes')}
              />
              <path
                id="glutes-right"
                d="M134 148 C142 156 143 172 138 184 C130 188 123 182 122 166 L122 150 Z"
                fill={getMuscleColor('glutes')}
                stroke={activeMuscle?.id === 'glutes' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'glutes' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('glutes')}
              />

              {/* Hamstrings (Back Thighs) */}
              <path
                id="hamstrings-left"
                d="M102 188 C98 205 97 222 102 236 C108 236 116 230 118 214 C119 198 117 190 116 188 Z"
                fill={getMuscleColor('hamstrings')}
                stroke={activeMuscle?.id === 'hamstrings' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'hamstrings' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('hamstrings')}
              />
              <path
                id="hamstrings-right"
                d="M138 188 C142 205 143 222 138 236 C132 236 124 230 122 214 C121 198 123 190 124 188 Z"
                fill={getMuscleColor('hamstrings')}
                stroke={activeMuscle?.id === 'hamstrings' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'hamstrings' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('hamstrings')}
              />

              {/* Calves (Back Gastrocnemius) */}
              <path
                id="calves-back-left"
                d="M100 250 C95 264 96 282 103 298 C108 298 113 286 113 268 C113 256 109 250 106 250 Z"
                fill={getMuscleColor('calves')}
                stroke={activeMuscle?.id === 'calves' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'calves' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('calves')}
              />
              <path
                id="calves-back-right"
                d="M140 250 C145 264 144 282 137 298 C132 298 127 286 127 268 C127 256 131 250 134 250 Z"
                fill={getMuscleColor('calves')}
                stroke={activeMuscle?.id === 'calves' ? '#FFFFFF' : 'rgba(0,0,0,0.5)'}
                strokeWidth={activeMuscle?.id === 'calves' ? '1.5' : '0.5'}
                onClick={() => handleMuscleClick('calves')}
              />
            </g>
          )}
        </svg>

        {/* Tap Muscle Hint */}
        <span className="absolute bottom-2 right-3 text-[9px] text-slate-400 bg-black/60 px-2 py-0.5 rounded-full border border-white/5">
          Tap any muscle to inspect
        </span>
      </div>

      {/* Selected Muscle Interactive Drilldown Card */}
      {activeMuscle && (
        <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 shadow-md space-y-2.5 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-orange-400">
                Selected Muscle Group
              </span>
              <h4 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                {activeMuscle.muscle}
              </h4>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono font-black text-white">
                {activeMuscle.recoveryPct}%
              </span>
              <p
                className={`text-[9px] font-bold uppercase ${
                  activeMuscle.recoveryPct >= 85
                    ? 'text-emerald-400'
                    : activeMuscle.recoveryPct >= 60
                    ? 'text-amber-400'
                    : 'text-red-400'
                }`}
              >
                {activeMuscle.status}
              </p>
            </div>
          </div>

          {/* 3 Metric Pills: Weekly Volume, Sets, Frequency */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[9px] text-slate-400 uppercase font-bold">7D Volume</span>
              <p className="text-xs font-mono font-extrabold text-white mt-0.5">
                {activeMuscle.weeklyVolumeKg.toLocaleString()} kg
              </p>
            </div>

            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Total Sets</span>
              <p className="text-xs font-mono font-extrabold text-white mt-0.5">
                {activeMuscle.weeklySets} sets
              </p>
              <span className="text-[8px] text-orange-300 font-medium">
                {activeMuscle.optimalVolumeZone}
              </span>
            </div>

            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Frequency</span>
              <p className="text-xs font-mono font-extrabold text-white mt-0.5">
                {activeMuscle.frequencyThisWeek}x / week
              </p>
              <span className="text-[8px] text-slate-400">
                {activeMuscle.hoursSinceTrained !== null ? `${activeMuscle.hoursSinceTrained}h ago` : 'Rested'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
