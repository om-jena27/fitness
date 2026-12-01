import React, { useState } from 'react';
import { X, Activity, Moon, Zap, ShieldCheck, Heart, AlertCircle, CheckCircle2, Layers, Flame } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { calculateRecoveryReport } from '../../services/recoveryService';
import { MuscleHeatmap } from '../home/MuscleHeatmap';

interface RecoveryDetailModalProps {
  onClose: () => void;
}

export const RecoveryDetailModal: React.FC<RecoveryDetailModalProps> = ({ onClose }) => {
  const { workouts, addRecoveryCheckIn, recoveryCheckIns } = useFitness();
  const report = calculateRecoveryReport(workouts);
  const [viewMode, setViewMode] = useState<'heatmap' | 'list'>('heatmap');

  const todayStr = new Date().toISOString().split('T')[0];
  const existingTodayCheckIn = recoveryCheckIns.find(r => r.date === todayStr);

  const [sleepHours, setSleepHours] = useState<number>(existingTodayCheckIn?.sleepHours ?? 7.5);
  const [sorenessLevel, setSorenessLevel] = useState<number>(existingTodayCheckIn?.sorenessLevel ?? 2);
  const [fatigueLevel, setFatigueLevel] = useState<number>(existingTodayCheckIn?.fatigueLevel ?? 2);
  const [readinessRating, setReadinessRating] = useState<number>(existingTodayCheckIn?.userReadinessRating ?? 4);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>(existingTodayCheckIn?.soreMuscles ?? ['Chest']);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const muscleZones = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core & Abs'];

  const toggleSoreMuscle = (m: string) => {
    setSelectedMuscles(prev => 
      prev.includes(m) ? prev.filter(item => item !== m) : [...prev, m]
    );
  };

  const handleSaveCheckIn = () => {
    addRecoveryCheckIn({
      date: todayStr,
      sleepHours,
      sorenessLevel,
      fatigueLevel,
      soreMuscles: selectedMuscles,
      userReadinessRating: readinessRating,
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 900);
  };

  const getStatusBadge = (pct: number) => {
    if (pct >= 85) return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    if (pct >= 60) return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
    return 'bg-red-500/20 text-red-300 border-red-500/35';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-500/15 text-orange-400 border border-orange-500/25">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Recovery & Readiness</h3>
              <p className="text-[10px] text-slate-400">Tissue repair analysis & daily check-in</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Calculated vs Reported Transparency Notice */}
        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-[11px] text-slate-300 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-400 text-xs">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Algorithmic Estimate Notice</span>
          </div>
          <p className="leading-relaxed">
            Readiness scores are mathematical estimates calculated from workout volume, elapsed rest intervals, and your self-reported inputs. Central nervous system recovery varies individually.
          </p>
        </div>

        {/* Overall Readiness Score */}
        <div className="p-4 rounded-2xl bg-[#140B0B] border border-orange-500/20 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Estimated Readiness</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl font-black font-mono text-white">{report.overallScore}%</span>
              <span className="text-xs font-bold text-orange-400">
                {report.overallScore >= 80 ? 'Optimal to Train' : report.overallScore >= 55 ? 'Moderate Freshness' : 'Rest Recommended'}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400">Last Session</span>
            <p className="text-xs font-mono font-bold text-white mt-0.5">{workouts[0]?.date || 'No sessions'}</p>
          </div>
        </div>

        {/* Muscle Recovery & Frequency Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Anatomical Recovery & Volume
            </span>
            <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-xl border border-white/5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setViewMode('heatmap')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'heatmap'
                    ? 'bg-gradient-to-r from-red-500 to-orange-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Heatmap
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-red-500 to-orange-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                List
              </button>
            </div>
          </div>

          {viewMode === 'heatmap' ? (
            <div className="rounded-2xl bg-black/40 p-3 border border-white/5">
              <MuscleHeatmap muscles={report.muscles} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {report.muscles.map((m) => (
                <div key={m.muscle} className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate">{m.muscle}</span>
                    <span className="text-[10px] font-mono text-slate-300">{m.recoveryPct}%</span>
                  </div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 rounded-full"
                      style={{ width: `${m.recoveryPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-slate-400">
                    <span>{m.status}</span>
                    <span className="font-mono text-orange-400 font-semibold">{m.weeklySets} sets</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User-Reported Readiness Check-In Section */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3.5">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-red-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Your Daily Check-In</h4>
          </div>

          {/* Sleep Hours */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 flex items-center gap-1">
                <Moon className="w-3.5 h-3.5 text-amber-400" /> Sleep Duration
              </span>
              <span className="font-mono font-bold text-white">{sleepHours} hrs</span>
            </div>
            <input 
              type="range" 
              min={4} 
              max={12} 
              step={0.5} 
              value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Perceived Soreness & Fatigue */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px]">Muscle Soreness (1-5)</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSorenessLevel(lvl)}
                    className={`flex-1 py-1 rounded-lg text-xs font-bold transition-all ${
                      sorenessLevel === lvl 
                        ? 'bg-orange-500 text-white' 
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 text-[10px]">Fatigue Level (1-5)</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setFatigueLevel(lvl)}
                    className={`flex-1 py-1 rounded-lg text-xs font-bold transition-all ${
                      fatigueLevel === lvl 
                        ? 'bg-red-500 text-white' 
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sore Muscles Tags */}
          <div className="space-y-1.5">
            <span className="text-slate-400 text-[10px]">Where do you feel soreness today?</span>
            <div className="flex flex-wrap gap-1.5">
              {muscleZones.map((m) => {
                const isSelected = selectedMuscles.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleSoreMuscle(m)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-semibold transition-all ${
                      isSelected
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                        : 'bg-white/5 text-slate-400 border border-white/5 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveCheckIn}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xs shadow-md shadow-orange-500/20 tap-bounce flex items-center justify-center gap-1.5"
          >
            {savedSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Saved & Calibrated!</span>
              </>
            ) : (
              <span>Save Check-In</span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
