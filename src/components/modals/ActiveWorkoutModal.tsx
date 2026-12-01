import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, Plus, Check, Trash2, Clock, Dumbbell, 
  Flame, Sparkles, ChevronDown, ChevronUp, Bell, Play, Pause, 
  RotateCcw, Trophy, Calculator, History, Eye, ChevronLeft, ChevronRight, Target
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { WorkoutSessionExercise, WorkoutSet, Exercise } from '../../types/fitness';
import { ExerciseBrowserModal } from './ExerciseBrowserModal';
import { PlateCalculatorModal } from '../tools/PlateCalculatorModal';
import { OneRepMaxModal } from '../tools/OneRepMaxModal';
import { playRestCompleteAlert } from '../../services/audioCoachService';

export const ActiveWorkoutModal: React.FC = () => {
  const { 
    activeWorkout, 
    updateActiveWorkout, 
    finishActiveWorkout, 
    cancelActiveWorkout,
    checkAndLogPR,
    getPreviousPerformance,
    weightUnit
  } = useFitness();

  const [isBrowserOpen, setIsBrowserOpen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // View Mode: 'table' (standard list) vs 'focus' (gym single-set focus mode)
  const [viewMode, setViewMode] = useState<'table' | 'focus'>('table');
  const [focusExIndex, setFocusExIndex] = useState(0);
  const [focusSetIndex, setFocusSetIndex] = useState(0);

  // Tools modal states
  const [isPlateCalcOpen, setIsPlateCalcOpen] = useState(false);
  const [plateTargetWeight, setPlateTargetWeight] = useState(80);
  const [is1RmOpen, setIs1RmOpen] = useState(false);
  const [oneRmWeight, setOneRmWeight] = useState(80);
  const [oneRmReps, setOneRmReps] = useState(5);
  const [oneRmName, setOneRmName] = useState('Barbell Bench Press');

  // Rest Timer State
  const [restSecondsLeft, setRestSecondsLeft] = useState<number | null>(null);
  const [restTargetDuration, setRestTargetDuration] = useState(60);
  const [isRestActive, setIsRestActive] = useState(false);

  // Elapsed timer ticker
  useEffect(() => {
    if (!activeWorkout) return;
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeWorkout]);

  // Rest countdown ticker
  useEffect(() => {
    if (!isRestActive || restSecondsLeft === null) return;
    if (restSecondsLeft <= 0) {
      setIsRestActive(false);
      playRestCompleteAlert(activeWorkout?.name);
      return;
    }
    const timer = setInterval(() => {
      setRestSecondsLeft(prev => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [isRestActive, restSecondsLeft, activeWorkout]);

  if (!activeWorkout) return null;

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddExercise = (exercise: Exercise) => {
    const prev = getPreviousPerformance(exercise.id);
    const defaultWeight = prev?.weightKg || (exercise.trackingType === 'reps_weight' ? 20 : 0);
    const defaultReps = prev?.reps || 10;

    const newExItem: WorkoutSessionExercise = {
      id: `session-ex-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      category: exercise.category,
      trackingType: exercise.trackingType,
      sets: [
        {
          id: `set-1-${Date.now()}`,
          setNumber: 1,
          weightKg: defaultWeight,
          reps: defaultReps,
          completed: false,
        }
      ]
    };

    updateActiveWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, newExItem],
    });
    setIsBrowserOpen(false);
  };

  const handleRemoveExercise = (exId: string) => {
    updateActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter(e => e.id !== exId),
    });
  };

  const handleAddSet = (exerciseSessionId: string) => {
    const ex = activeWorkout.exercises.find(e => e.id === exerciseSessionId);
    if (!ex) return;

    const lastSet = ex.sets[ex.sets.length - 1];
    const newSet: WorkoutSet = {
      id: `set-${ex.sets.length + 1}-${Date.now()}`,
      setNumber: ex.sets.length + 1,
      weightKg: lastSet?.weightKg || 20,
      reps: lastSet?.reps || 10,
      completed: false,
    };

    updateActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map(e => 
        e.id === exerciseSessionId ? { ...e, sets: [...e.sets, newSet] } : e
      ),
    });
  };

  const handleRemoveSet = (exerciseSessionId: string, setId: string) => {
    updateActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map(e => {
        if (e.id !== exerciseSessionId) return e;
        const filtered = e.sets.filter(s => s.id !== setId);
        const renumbered = filtered.map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...e, sets: renumbered };
      }),
    });
  };

  const handleUpdateSet = (exerciseSessionId: string, setId: string, updates: Partial<WorkoutSet>) => {
    updateActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map(e => {
        if (e.id !== exerciseSessionId) return e;
        return {
          ...e,
          sets: e.sets.map(s => {
            if (s.id !== setId) return s;
            const updated = { ...s, ...updates };
            if (updates.completed === true && !s.completed) {
              setRestSecondsLeft(restTargetDuration);
              setIsRestActive(true);
              if (updated.weightKg && updated.reps) {
                checkAndLogPR(e.exerciseId, e.exerciseName, updated.weightKg, updated.reps);
              }
            }
            return updated;
          })
        };
      })
    });
  };

  // Quick increment helpers
  const adjustWeight = (exerciseSessionId: string, setId: string, delta: number) => {
    const ex = activeWorkout.exercises.find(e => e.id === exerciseSessionId);
    const set = ex?.sets.find(s => s.id === setId);
    if (!set) return;
    const newWeight = Math.max(0, Number(((set.weightKg || 0) + delta).toFixed(1)));
    handleUpdateSet(exerciseSessionId, setId, { weightKg: newWeight });
  };

  const adjustReps = (exerciseSessionId: string, setId: string, delta: number) => {
    const ex = activeWorkout.exercises.find(e => e.id === exerciseSessionId);
    const set = ex?.sets.find(s => s.id === setId);
    if (!set) return;
    const newReps = Math.max(1, (set.reps || 0) + delta);
    handleUpdateSet(exerciseSessionId, setId, { reps: newReps });
  };

  const handleFinish = () => {
    finishActiveWorkout(elapsedSeconds);
  };

  // Current focus exercise and set
  const currentFocusEx = activeWorkout.exercises[focusExIndex] || activeWorkout.exercises[0];
  const currentFocusSet = currentFocusEx?.sets[focusSetIndex] || currentFocusEx?.sets[0];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0A0606] text-slate-100 overflow-hidden animate-fade-in font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Top Header */}
      <div className="p-3 sm:p-4 border-b border-white/[0.08] bg-[#140B0B] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
            <Dumbbell className="w-4 h-4" />
          </div>
          <div>
            <input
              type="text"
              value={activeWorkout.name}
              onChange={(e) => updateActiveWorkout({ ...activeWorkout, name: e.target.value })}
              className="bg-transparent text-xs sm:text-sm font-extrabold text-white focus:outline-none border-b border-transparent focus:border-orange-500/50 max-w-[150px] sm:max-w-xs truncate"
            />
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
              <span className="flex items-center gap-1 text-orange-400 font-bold">
                <Clock className="w-3 h-3" />
                {formatTime(elapsedSeconds)}
              </span>
              <span>•</span>
              <span>{activeWorkout.exercises.length} activities</span>
            </div>
          </div>
        </div>

        {/* View Mode Toggle & Finish */}
        <div className="flex items-center gap-1.5">
          <div className="flex p-0.5 rounded-xl bg-black/50 border border-white/10 text-[10px] font-bold">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2 py-1 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('focus')}
              className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 ${
                viewMode === 'focus' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Target className="w-3 h-3" />
              <span>Focus</span>
            </button>
          </div>

          <button
            onClick={() => {
              if (confirm('Discard this active workout session?')) {
                cancelActiveWorkout();
              }
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-red-400"
            title="Discard"
          >
            <X className="w-4 h-4" />
          </button>

          <button
            onClick={handleFinish}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-extrabold text-xs uppercase shadow tap-bounce"
          >
            Finish
          </button>
        </div>
      </div>

      {/* Rest Timer Banner */}
      {isRestActive && restSecondsLeft !== null && (
        <div className="bg-[#1C0D0D] border-b border-orange-500/30 p-2.5 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-ping" />
            <div>
              <span className="text-[10px] uppercase font-bold text-orange-300">Rest Timer</span>
              <p className="text-base font-mono font-extrabold text-white leading-tight">
                {formatTime(restSecondsLeft)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {[30, 60, 90, 120].map((sec) => (
              <button
                key={sec}
                onClick={() => {
                  setRestTargetDuration(sec);
                  setRestSecondsLeft(sec);
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  restTargetDuration === sec 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                +{sec}s
              </button>
            ))}
            <button
              onClick={() => setIsRestActive(false)}
              className="ml-1 p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* VIEW MODE 1: STANDARD TABLE VIEW WITH QUICK STEPPERS */}
      {viewMode === 'table' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-lg mx-auto w-full pb-24">
          {activeWorkout.exercises.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-[#140B0B] rounded-2xl border border-white/[0.08]">
              <Dumbbell className="w-8 h-8 text-orange-400 mb-2" />
              <h3 className="text-sm font-bold text-white">Your workout is empty</h3>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                Add exercises from your library to start logging sets and weights.
              </p>
              <button
                onClick={() => setIsBrowserOpen(true)}
                className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 text-white font-bold text-xs tap-bounce shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Add Exercise</span>
              </button>
            </div>
          ) : (
            activeWorkout.exercises.map((exItem, exIdx) => {
              const prev = getPreviousPerformance(exItem.exerciseId);

              return (
                <div 
                  key={exItem.id}
                  className="rounded-2xl bg-[#140B0B] border border-white/[0.08] p-4 shadow-md space-y-3"
                >
                  {/* Exercise Title Row */}
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-orange-500/20 text-orange-300 flex items-center justify-center text-[10px] font-mono font-bold">
                        {exIdx + 1}
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-extrabold text-white">
                          {exItem.exerciseName}
                        </h4>
                        <p className="text-[10px] text-slate-400">{exItem.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {exItem.trackingType === 'reps_weight' && (
                        <>
                          <button
                            onClick={() => {
                              const firstSetWeight = exItem.sets[0]?.weightKg || 60;
                              setPlateTargetWeight(firstSetWeight);
                              setIsPlateCalcOpen(true);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-white/5 text-orange-300 text-[10px] font-semibold border border-white/5"
                          >
                            Plates
                          </button>
                          <button
                            onClick={() => {
                              const firstSet = exItem.sets[0] || { weightKg: 80, reps: 5 };
                              setOneRmWeight(firstSet.weightKg || 80);
                              setOneRmReps(firstSet.reps || 5);
                              setOneRmName(exItem.exerciseName);
                              setIs1RmOpen(true);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-white/5 text-orange-300 text-[10px] font-semibold border border-white/5"
                          >
                            1RM
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => handleRemoveExercise(exItem.id)}
                        className="p-1 rounded-lg text-slate-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Previous Performance Banner */}
                  {prev && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/5 text-[10px] text-slate-300">
                      <History className="w-3 h-3 text-amber-400" />
                      <span>Previous:</span>
                      <span className="font-mono font-bold text-white">
                        {prev.sets} sets • {prev.weightKg}{weightUnit} × {prev.reps} reps
                      </span>
                      <span className="text-slate-500 text-[9px] ml-auto">{prev.date}</span>
                    </div>
                  )}

                  {/* Sets Table */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
                      <div className="col-span-2 text-center">Set</div>
                      <div className="col-span-4 text-center">{weightUnit}</div>
                      <div className="col-span-4 text-center">Reps</div>
                      <div className="col-span-2 text-center">Done</div>
                    </div>

                    {/* Set Rows with Stepper */}
                    {exItem.sets.map((set) => (
                      <div key={set.id} className="space-y-1">
                        <div
                          className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-xl transition-all ${
                            set.completed 
                              ? 'bg-orange-500/15 border border-orange-500/35' 
                              : 'bg-black/40 border border-white/5'
                          }`}
                        >
                          <div className="col-span-2 text-center text-xs font-mono font-bold text-slate-300">
                            {set.setNumber}
                          </div>

                          <div className="col-span-4">
                            <input
                              type="number"
                              step="0.5"
                              value={set.weightKg ?? ''}
                              onChange={(e) => handleUpdateSet(exItem.id, set.id, { weightKg: Number(e.target.value) })}
                              placeholder="20"
                              className="w-full text-center py-1 rounded-lg bg-black/60 border border-white/10 text-xs font-mono font-bold text-white focus:border-orange-500 focus:outline-none"
                            />
                          </div>

                          <div className="col-span-4">
                            <input
                              type="number"
                              value={set.reps ?? ''}
                              onChange={(e) => handleUpdateSet(exItem.id, set.id, { reps: Number(e.target.value) })}
                              placeholder="10"
                              className="w-full text-center py-1 rounded-lg bg-black/60 border border-white/10 text-xs font-mono font-bold text-white focus:border-orange-500 focus:outline-none"
                            />
                          </div>

                          {/* Large Checkmark Button */}
                          <div className="col-span-2 flex justify-center">
                            <button
                              onClick={() => handleUpdateSet(exItem.id, set.id, { completed: !set.completed })}
                              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all tap-bounce ${
                                set.completed
                                  ? 'bg-gradient-to-tr from-red-600 to-orange-500 text-white shadow-md shadow-orange-500/30'
                                  : 'bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white'
                              }`}
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                            </button>
                          </div>
                        </div>

                        {/* Quick Stepper Row for gym convenience */}
                        {!set.completed && (
                          <div className="flex items-center justify-center gap-1 py-0.5 text-[9px] font-mono text-slate-400">
                            <button
                              onClick={() => adjustWeight(exItem.id, set.id, -2.5)}
                              className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                            >
                              -2.5{weightUnit}
                            </button>
                            <button
                              onClick={() => adjustWeight(exItem.id, set.id, 2.5)}
                              className="px-1.5 py-0.5 rounded bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/20 font-bold"
                            >
                              +2.5{weightUnit}
                            </button>
                            <button
                              onClick={() => adjustWeight(exItem.id, set.id, 5)}
                              className="px-1.5 py-0.5 rounded bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/20 font-bold"
                            >
                              +5{weightUnit}
                            </button>
                            <span className="text-slate-600 px-0.5">|</span>
                            <button
                              onClick={() => adjustReps(exItem.id, set.id, -1)}
                              className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                            >
                              -1 rep
                            </button>
                            <button
                              onClick={() => adjustReps(exItem.id, set.id, 1)}
                              className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-200 border border-white/5 font-bold"
                            >
                              +1 rep
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Add Set Button */}
                  <div className="flex justify-between items-center pt-1 text-xs">
                    <button
                      onClick={() => handleAddSet(exItem.id)}
                      className="flex items-center gap-1 text-[11px] font-bold text-orange-400 hover:text-orange-300 tap-bounce"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Set</span>
                    </button>

                    {exItem.sets.length > 1 && (
                      <button
                        onClick={() => handleRemoveSet(exItem.id, exItem.sets[exItem.sets.length - 1].id)}
                        className="text-[10px] text-slate-500 hover:text-red-400"
                      >
                        Remove Set
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Add Exercise Floating Row */}
          <button
            onClick={() => setIsBrowserOpen(true)}
            className="w-full py-3 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-orange-500/40 text-slate-300 hover:text-orange-300 font-bold text-xs flex items-center justify-center gap-1.5 tap-bounce"
          >
            <Plus className="w-4 h-4 text-orange-400" />
            <span>Add Another Exercise</span>
          </button>
        </div>
      )}

      {/* VIEW MODE 2: GYM SINGLE-SET FOCUS MODE */}
      {viewMode === 'focus' && currentFocusEx && currentFocusSet && (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between max-w-md mx-auto w-full pb-20 animate-fade-in">
          
          {/* Focus Top Bar / Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="uppercase tracking-wider font-bold text-orange-400">
                Exercise {focusExIndex + 1} of {activeWorkout.exercises.length}
              </span>
              <span>
                Set {currentFocusSet.setNumber} of {currentFocusEx.sets.length}
              </span>
            </div>

            <div className="rounded-2xl bg-[#140B0B] p-4 border border-white/[0.08] shadow-lg text-center space-y-1">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 font-semibold border border-orange-500/25">
                {currentFocusEx.category}
              </span>
              <h2 className="text-xl font-black text-white tracking-tight mt-1">
                {currentFocusEx.exerciseName}
              </h2>
            </div>
          </div>

          {/* Huge Controls Zone for Shaky Gym Hands */}
          <div className="py-4 space-y-6">
            
            {/* WEIGHT CONTROL */}
            <div className="p-4 rounded-3xl bg-[#140B0B] border border-white/[0.08] text-center space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Target Weight ({weightUnit})
              </span>
              
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-5xl font-black font-mono text-white">
                  {currentFocusSet.weightKg || 0}
                </span>
                <span className="text-base text-orange-400 font-bold">{weightUnit}</span>
              </div>

              {/* Steppers */}
              <div className="flex justify-center gap-1.5 pt-2">
                <button
                  onClick={() => adjustWeight(currentFocusEx.id, currentFocusSet.id, -5)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/5 tap-bounce"
                >
                  -5
                </button>
                <button
                  onClick={() => adjustWeight(currentFocusEx.id, currentFocusSet.id, -2.5)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/5 tap-bounce"
                >
                  -2.5
                </button>
                <button
                  onClick={() => adjustWeight(currentFocusEx.id, currentFocusSet.id, 2.5)}
                  className="px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-xs font-bold text-orange-300 border border-orange-500/40 tap-bounce"
                >
                  +2.5
                </button>
                <button
                  onClick={() => adjustWeight(currentFocusEx.id, currentFocusSet.id, 5)}
                  className="px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-xs font-bold text-orange-300 border border-orange-500/40 tap-bounce"
                >
                  +5
                </button>
              </div>
            </div>

            {/* REPS CONTROL */}
            <div className="p-4 rounded-3xl bg-[#140B0B] border border-white/[0.08] text-center space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Repetitions
              </span>

              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-black font-mono text-white">
                  {currentFocusSet.reps || 0}
                </span>
                <span className="text-base text-slate-400 font-bold">reps</span>
              </div>

              {/* Steppers */}
              <div className="flex justify-center gap-3 pt-1">
                <button
                  onClick={() => adjustReps(currentFocusEx.id, currentFocusSet.id, -1)}
                  className="w-12 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-base font-bold text-slate-300 border border-white/5 tap-bounce flex items-center justify-center"
                >
                  -1
                </button>
                <button
                  onClick={() => adjustReps(currentFocusEx.id, currentFocusSet.id, 1)}
                  className="w-12 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-base font-bold text-slate-300 border border-white/5 tap-bounce flex items-center justify-center"
                >
                  +1
                </button>
              </div>
            </div>

            {/* GIANT COMPLETE SET BUTTON */}
            <button
              onClick={() => {
                const nextCompleted = !currentFocusSet.completed;
                handleUpdateSet(currentFocusEx.id, currentFocusSet.id, { completed: nextCompleted });
                // If completing, auto-advance to next set
                if (nextCompleted && focusSetIndex < currentFocusEx.sets.length - 1) {
                  setFocusSetIndex(focusSetIndex + 1);
                }
              }}
              className={`w-full py-5 rounded-3xl text-sm font-black uppercase tracking-wider shadow-2xl tap-bounce flex items-center justify-center gap-2 transition-all ${
                currentFocusSet.completed
                  ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                  : 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 text-slate-950 shadow-orange-500/40'
              }`}
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>
                {currentFocusSet.completed ? 'SET COMPLETED ✓' : `TAP TO COMPLETE SET (${currentFocusSet.weightKg}${weightUnit} × ${currentFocusSet.reps})`}
              </span>
            </button>
          </div>

          {/* Bottom Focus Navigation Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
            <button
              onClick={() => {
                if (focusSetIndex > 0) {
                  setFocusSetIndex(focusSetIndex - 1);
                } else if (focusExIndex > 0) {
                  setFocusExIndex(focusExIndex - 1);
                  setFocusSetIndex(activeWorkout.exercises[focusExIndex - 1].sets.length - 1);
                }
              }}
              disabled={focusExIndex === 0 && focusSetIndex === 0}
              className="px-3 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-bold flex items-center gap-1 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Set</span>
            </button>

            <button
              onClick={() => {
                if (focusSetIndex < currentFocusEx.sets.length - 1) {
                  setFocusSetIndex(focusSetIndex + 1);
                } else if (focusExIndex < activeWorkout.exercises.length - 1) {
                  setFocusExIndex(focusExIndex + 1);
                  setFocusSetIndex(0);
                }
              }}
              disabled={focusExIndex === activeWorkout.exercises.length - 1 && focusSetIndex === currentFocusEx.sets.length - 1}
              className="px-3 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-bold flex items-center gap-1 disabled:opacity-30"
            >
              <span>Next Set</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

      {/* Lazy Modals */}
      {isBrowserOpen && (
        <ExerciseBrowserModal
          isOpen={isBrowserOpen}
          onClose={() => setIsBrowserOpen(false)}
          onSelectExercise={handleAddExercise}
        />
      )}

      {isPlateCalcOpen && (
        <PlateCalculatorModal
          isOpen={isPlateCalcOpen}
          initialWeight={plateTargetWeight}
          onClose={() => setIsPlateCalcOpen(false)}
        />
      )}

      {is1RmOpen && (
        <OneRepMaxModal
          isOpen={is1RmOpen}
          initialWeight={oneRmWeight}
          initialReps={oneRmReps}
          initialExerciseName={oneRmName}
          onClose={() => setIs1RmOpen(false)}
        />
      )}

    </div>
  );
};
