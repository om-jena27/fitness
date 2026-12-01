import React, { useState } from 'react';
import { 
  X, Sparkles, Clock, Dumbbell, Zap, Flame, 
  Play, RefreshCw, Check, ArrowRight, ShieldCheck 
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { 
  generateSmartWorkout, 
  GeneratedRoutine, 
  GeneratorParams 
} from '../../services/aiWorkoutGeneratorService';
import { calculateRecoveryReport } from '../../services/recoveryService';

interface AIWorkoutGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIWorkoutGeneratorModal: React.FC<AIWorkoutGeneratorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { exercises, startWorkout, workouts } = useFitness();

  const [timeMinutes, setTimeMinutes] = useState<number>(30);
  const [equipment, setEquipment] = useState<GeneratorParams['equipment']>('Dumbbell Only');
  const [focus, setFocus] = useState<GeneratorParams['focus']>('Smart Recovery');
  const [generatedRoutine, setGeneratedRoutine] = useState<GeneratedRoutine | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const recoveryReport = calculateRecoveryReport(workouts);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const routine = generateSmartWorkout(exercises, {
        timeMinutes,
        equipment,
        focus,
        readinessReport: recoveryReport,
      });
      setGeneratedRoutine(routine);
      setIsGenerating(false);
    }, 280);
  };

  const handleStartWorkout = () => {
    if (!generatedRoutine) return;
    const exerciseIds = generatedRoutine.exercises.map((e) => e.exercise.id);
    startWorkout(generatedRoutine.name, exerciseIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-orange-500/40 shadow-2xl space-y-4 mobile-scroll">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-red-500 via-orange-500 to-amber-400 p-[1px] shadow-lg shadow-orange-500/30 flex items-center justify-center">
              <div className="w-full h-full rounded-2xl bg-[#0A0606] flex items-center justify-center text-orange-400">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-1.5">
                AI Instant Workout Generator
              </h2>
              <p className="text-[11px] text-slate-400">Custom routine built from your gear, time & recovery</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all tap-bounce"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Configuration Controls */}
        <div className="space-y-3.5">
          {/* 1. Time Available */}
          <div>
            <label className="text-[11px] font-bold text-orange-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Available Training Time</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 30, 45, 60].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTimeMinutes(t);
                    setGeneratedRoutine(null);
                  }}
                  className={`py-2 rounded-2xl border text-center transition-all ${
                    timeMinutes === t
                      ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white font-black border-transparent shadow-md shadow-orange-500/30'
                      : 'bg-white/5 text-slate-300 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs font-bold">{t}m</span>
                  <span className="text-[9px] block opacity-80">
                    {t <= 15 ? 'Express' : t <= 30 ? 'Power' : t <= 45 ? 'Full' : 'Volume'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Equipment Available */}
          <div>
            <label className="text-[11px] font-bold text-orange-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>Available Equipment</span>
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'All Gym', label: 'Full Gym' },
                { id: 'Dumbbell Only', label: 'Dumbbells' },
                { id: 'Bodyweight', label: 'Bodyweight' },
                { id: 'Resistance Bands', label: 'Bands' },
                { id: 'Kettlebell', label: 'Kettlebells' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setEquipment(item.id as any);
                    setGeneratedRoutine(null);
                  }}
                  className={`p-2 rounded-2xl border text-center font-bold transition-all ${
                    equipment === item.id
                      ? 'bg-orange-500 text-white border-transparent shadow-sm'
                      : 'bg-white/5 text-slate-300 border-white/5 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Target Focus */}
          <div>
            <label className="text-[11px] font-bold text-orange-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Target Split / Focus</span>
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'Smart Recovery', label: '⚡ Smart Recovery (Auto)', desc: 'Picks freshest muscle today' },
                { id: 'Push (Chest, Shoulders, Arms)', label: 'Push (Chest & Delts)', desc: 'Pressing focus' },
                { id: 'Pull (Back, Biceps)', label: 'Pull (Back & Arms)', desc: 'Lats & rows' },
                { id: 'Legs & Core', label: 'Legs & Core Shred', desc: 'Quads & glutes' },
                { id: 'Full Body Flow', label: 'Full Body Flow', desc: 'Balanced circuit' },
                { id: 'Cardio & Shred', label: 'Conditioning & Cardio', desc: 'High calorie burn' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFocus(f.id as any);
                    setGeneratedRoutine(null);
                  }}
                  className={`p-2.5 rounded-2xl border text-left transition-all ${
                    focus === f.id
                      ? 'bg-orange-500/20 border-orange-500/60 shadow-md text-white'
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <p className="font-extrabold text-xs">{f.label}</p>
                  <p className="text-[9px] text-slate-400">{f.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Action Button */}
        {!generatedRoutine && (
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 tap-bounce transition-all"
          >
            <Sparkles className="w-4 h-4 fill-current" />
            <span>{isGenerating ? 'Analyzing & Building Routine...' : '⚡ Generate Optimal Routine'}</span>
          </button>
        )}

        {/* Generated Routine Display */}
        {generatedRoutine && (
          <div className="space-y-3.5 pt-2 border-t border-white/10 animate-fade-in">
            {/* Hero Card */}
            <div className="p-4 rounded-3xl bg-gradient-to-br from-orange-500/20 via-red-500/15 to-transparent border border-orange-500/40 relative overflow-hidden shadow-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-orange-500 text-black font-black text-[10px] uppercase">
                  AI Generated
                </span>
                <span className="text-orange-400 font-mono font-bold text-xs flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  ~{generatedRoutine.estBurnKcal} kcal burn
                </span>
              </div>

              <div>
                <h3 className="text-base font-black text-white">{generatedRoutine.name}</h3>
                <p className="text-[11px] text-slate-300 leading-snug mt-1">
                  {generatedRoutine.whyThisWorks}
                </p>
              </div>

              {/* Dynamic Warmup Tip */}
              <div className="p-2.5 rounded-2xl bg-black/40 border border-white/5 text-[10px] text-amber-200 flex items-start gap-2">
                <span className="text-sm">🔥</span>
                <div>
                  <strong className="block text-white">Suggested Warm-Up:</strong>
                  {generatedRoutine.warmupNote}
                </div>
              </div>
            </div>

            {/* Generated Exercise Flow */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span>Routine Activities ({generatedRoutine.exercises.length})</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  Target Sets & Reps
                </span>
              </div>

              <div className="space-y-2">
                {generatedRoutine.exercises.map((item, idx) => (
                  <div
                    key={item.exercise.id}
                    className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-orange-500/20 text-orange-300 font-mono font-bold flex items-center justify-center text-xs">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-extrabold text-white">{item.exercise.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {item.exercise.category} • {item.exercise.equipment}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-bold text-orange-400 text-xs">
                        {item.setsCount} sets × {item.targetReps}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {item.restSec}s rest
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Start Live Workout Action */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                onClick={handleGenerate}
                className="py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 tap-bounce border border-white/10"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-Roll</span>
              </button>

              <button
                onClick={handleStartWorkout}
                className="col-span-2 py-3 rounded-2xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/35 flex items-center justify-center gap-2 tap-bounce"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Generated Workout</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AIWorkoutGeneratorModal;
