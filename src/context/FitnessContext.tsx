import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Exercise, 
  WorkoutSession, 
  MealLogItem, 
  FoodItem, 
  BodyMetricEntry, 
  UserGoals,
  DailyHabit,
  DayHabitStatus,
  ExerciseCategory,
  UserProfile,
  PersonalRecord,
  ProgressPhoto,
  WorkoutPlan,
  RecoveryCheckIn,
  WeightUnit
} from '../types/fitness';
import { ThemeId, APP_THEMES } from '../types/theme';
import { INITIAL_EXERCISES, INITIAL_FOODS } from '../data/exerciseCatalog';
import { DEFAULT_WORKOUT_PLANS } from '../data/defaultPlans';
import { calculateOneRepMax } from '../services/oneRepMaxService';
import { playPRCelebrationAlert } from '../services/audioCoachService';

interface FitnessContextType {
  // Theme
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;

  // Weight Unit
  weightUnit: WeightUnit;
  setWeightUnit: (unit: WeightUnit) => void;
  toggleWeightUnit: () => void;

  // User Profile
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;

  // Exercises
  exercises: Exercise[];
  addCustomExercise: (exercise: Omit<Exercise, 'id' | 'isCustom'>) => Exercise;
  deleteCustomExercise: (id: string) => void;

  // Workout Plans / Routines
  workoutPlans: WorkoutPlan[];
  createWorkoutPlan: (plan: Omit<WorkoutPlan, 'id' | 'createdAt'>) => WorkoutPlan;
  updateWorkoutPlan: (plan: WorkoutPlan) => void;
  deleteWorkoutPlan: (id: string) => void;
  startWorkoutFromPlan: (planId: string) => void;
  
  // Workouts
  workouts: WorkoutSession[];
  activeWorkout: WorkoutSession | null;
  startWorkout: (name?: string, initialExerciseIds?: string[]) => void;
  updateActiveWorkout: (workout: WorkoutSession) => void;
  finishActiveWorkout: (durationSec?: number) => WorkoutSession | null;
  cancelActiveWorkout: () => void;
  deleteWorkout: (id: string) => void;
  updateWorkout: (workout: WorkoutSession) => void;
  getPreviousPerformance: (exerciseId: string) => { weightKg: number; reps: number; sets: number; date: string } | null;

  // Post-Workout Summary
  completedWorkoutSummary: WorkoutSession | null;
  closeWorkoutSummary: () => void;

  // Food & Nutrition
  foods: FoodItem[];
  addCustomFood: (food: Omit<FoodItem, 'id' | 'isCustom'>) => FoodItem;
  mealLogs: MealLogItem[];
  addMealLog: (item: Omit<MealLogItem, 'id'>) => void;
  removeMealLog: (id: string) => void;

  // Body Metrics
  bodyMetrics: BodyMetricEntry[];
  addBodyMetric: (metric: Omit<BodyMetricEntry, 'id'>) => void;
  deleteBodyMetric: (id: string) => void;

  // Habits & Health
  habits: DailyHabit[];
  habitLogs: DayHabitStatus[];
  toggleHabit: (date: string, habitId: string) => void;
  waterIntakeMl: Record<string, number>;
  addWater: (date: string, amountMl: number) => void;
  resetWater: (date: string) => void;

  // Step Counter
  dailySteps: Record<string, number>;
  addSteps: (date: string, count: number) => void;
  setSteps: (date: string, count: number) => void;
  resetSteps: (date: string) => void;

  // Goals
  goals: UserGoals;
  updateGoals: (goals: Partial<UserGoals>) => void;

  // Selected Date for viewing
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;

  // Personal Records
  personalRecords: PersonalRecord[];
  recordNewPR: (record: Omit<PersonalRecord, 'id'>) => void;
  checkAndLogPR: (exerciseId: string, exerciseName: string, weightKg: number, reps: number) => PersonalRecord | null;
  recentPrAlert: PersonalRecord | null;
  clearPrAlert: () => void;

  // Progress Photos
  progressPhotos: ProgressPhoto[];
  addProgressPhoto: (photo: Omit<ProgressPhoto, 'id'>) => void;
  deleteProgressPhoto: (id: string) => void;

  // Recovery & Readiness Check-Ins
  recoveryCheckIns: RecoveryCheckIn[];
  addRecoveryCheckIn: (checkIn: Omit<RecoveryCheckIn, 'id'>) => void;

  // Gamification & Challenges
  bonusXp: number;
  claimChallengeXp: (challengeId: string, xp: number) => void;
  claimedChallengeIds: string[];
  awardedWorkoutIds: string[];

  // Data Export / Import
  exportBackupData: () => void;
  importBackupData: (jsonString: string) => boolean;
  resetToDefaults: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Hunter',
  weightKg: 78.5,
  heightCm: 178,
  age: 26,
  gender: 'Male',
  bodyCondition: 'Athletic & Defined',
  goal: 'Build Lean Muscle & Progressive Overload',
  targetWeightKg: 75.0,
};

const DEFAULT_HABITS: DailyHabit[] = [
  { id: 'water-goal', name: 'Drink 3L Clean Water', icon: 'droplet', target: '3000 ml' },
  { id: 'steps-goal', name: '10,000 Daily Steps', icon: 'footprints', target: '10,000 steps' },
  { id: 'sleep-goal', name: '7.5+ Hours Quality Sleep', icon: 'moon', target: '7.5 hrs' },
  { id: 'mobility-goal', name: '10 Min Mobility / Stretch', icon: 'sparkles', target: '10 mins' },
  { id: 'protein-goal', name: 'Hit Daily Protein Target', icon: 'flame', target: '165g+' },
];

const DEFAULT_PRS: PersonalRecord[] = [
  { id: 'pr-1', exerciseId: 'flat-dumbbell-press', exerciseName: 'Flat Dumbbell Press', maxWeightKg: 32, repsAtMaxWeight: 8, estimated1RM: 40, date: '2026-11-20' },
  { id: 'pr-2', exerciseId: 'barbell-bench-press', exerciseName: 'Barbell Bench Press', maxWeightKg: 85, repsAtMaxWeight: 5, estimated1RM: 96, date: '2026-11-21' },
  { id: 'pr-3', exerciseId: 'barbell-squat', exerciseName: 'Barbell Squat', maxWeightKg: 110, repsAtMaxWeight: 5, estimated1RM: 124, date: '2026-11-18' },
  { id: 'pr-4', exerciseId: 'incline-dumbbell-press', exerciseName: 'Incline Dumbbell Press', maxWeightKg: 28, repsAtMaxWeight: 8, estimated1RM: 35, date: '2026-11-22' },
];

const DEFAULT_GOALS: UserGoals = {
  dailyCalories: 2300,
  dailyProteinGrams: 165,
  dailyCarbsGrams: 230,
  dailyFatGrams: 70,
  dailyWaterMl: 3000,
  dailyStepsTarget: 10000,
  targetWeightKg: 75,
};

const FitnessContext = createContext<FitnessContextType | undefined>(undefined);

export const FitnessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('peakform_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  // State with LocalStorage loaders
  const [exercises, setExercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem('peakform_exercises') || localStorage.getItem('aura_exercises');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const customOnes = parsed.filter((e: Exercise) => e.isCustom);
        return [...INITIAL_EXERCISES, ...customOnes];
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_EXERCISES;
  });

  const [workouts, setWorkouts] = useState<WorkoutSession[]>(() => {
    const saved = localStorage.getItem('peakform_workouts') || localStorage.getItem('aura_workouts');
    if (saved) return JSON.parse(saved);

    // Initial demo workout so history has week & month data ready
    const today = new Date();
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(today.getDate() - 2);
    const tenDaysAgo = new Date(today);
    tenDaysAgo.setDate(today.getDate() - 10);

    return [
      {
        id: 'seed-workout-1',
        date: twoDaysAgo.toISOString().split('T')[0],
        name: 'Flat Dumbbell Chest & Arms',
        startTime: '08:00 AM',
        endTime: '08:45 AM',
        durationMinutes: 45,
        completed: true,
        totalVolumeKg: 2880,
        caloriesBurned: 375,
        totalSets: 12,
        totalReps: 120,
        musclesTargeted: ['Pectoralis Major', 'Anterior Deltoids', 'Triceps'],
        intensityRating: 'High-Power Hypertrophy',
        peakFormScore: 9.3,
        exercises: [
          {
            id: 'se-1',
            exerciseId: 'flat-dumbbell-press',
            exerciseName: 'Flat Dumbbell Bench Press',
            category: 'Chest',
            trackingType: 'reps_weight',
            sets: [
              { id: 's1', setNumber: 1, weightKg: 24, reps: 10, completed: true },
              { id: 's2', setNumber: 2, weightKg: 24, reps: 10, completed: true },
              { id: 's3', setNumber: 3, weightKg: 26, reps: 8, completed: true },
              { id: 's4', setNumber: 4, weightKg: 26, reps: 8, completed: true },
            ]
          }
        ]
      },
      {
        id: 'seed-workout-2',
        date: tenDaysAgo.toISOString().split('T')[0],
        name: 'Legs & Core Destroyer',
        startTime: '07:30 AM',
        endTime: '08:25 AM',
        durationMinutes: 55,
        completed: true,
        totalVolumeKg: 4600,
        caloriesBurned: 490,
        totalSets: 14,
        totalReps: 130,
        musclesTargeted: ['Quadriceps', 'Glutes', 'Hamstrings', 'Core'],
        intensityRating: 'Elite High-Volume',
        peakFormScore: 9.6,
        exercises: [
          {
            id: 'se-2',
            exerciseId: 'barbell-back-squat',
            exerciseName: 'Barbell Back Squat',
            category: 'Legs',
            trackingType: 'reps_weight',
            sets: [
              { id: 'sq1', setNumber: 1, weightKg: 70, reps: 10, completed: true },
              { id: 'sq2', setNumber: 2, weightKg: 80, reps: 8, completed: true },
              { id: 'sq3', setNumber: 3, weightKg: 85, reps: 8, completed: true },
            ]
          }
        ]
      }
    ];
  });

  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(() => {
    const saved = localStorage.getItem('peakform_active_workout') || localStorage.getItem('aura_active_workout');
    return saved ? JSON.parse(saved) : null;
  });

  const [completedWorkoutSummary, setCompletedWorkoutSummary] = useState<WorkoutSession | null>(null);

  const [foods, setFoods] = useState<FoodItem[]>(() => {
    const saved = localStorage.getItem('peakform_foods') || localStorage.getItem('aura_foods');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const custom = parsed.filter((f: FoodItem) => f.isCustom);
        return [...INITIAL_FOODS, ...custom];
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_FOODS;
  });

  const [mealLogs, setMealLogs] = useState<MealLogItem[]>(() => {
    const saved = localStorage.getItem('peakform_meal_logs') || localStorage.getItem('aura_meal_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [bodyMetrics, setBodyMetrics] = useState<BodyMetricEntry[]>(() => {
    const saved = localStorage.getItem('peakform_body_metrics') || localStorage.getItem('aura_body_metrics');
    return saved ? JSON.parse(saved) : [
      { id: 'sample-1', date: getTodayStr(), weightKg: 78.5, bodyFatPct: 15.2, notes: 'Morning weigh-in' }
    ];
  });

  const [habits] = useState<DailyHabit[]>(DEFAULT_HABITS);
  const [habitLogs, setHabitLogs] = useState<DayHabitStatus[]>(() => {
    const saved = localStorage.getItem('peakform_habit_logs') || localStorage.getItem('aura_habit_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [waterIntakeMl, setWaterIntakeMl] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('peakform_water_intake') || localStorage.getItem('aura_water_intake');
    return saved ? JSON.parse(saved) : {};
  });

  const [dailySteps, setDailySteps] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('peakform_daily_steps');
    return saved ? JSON.parse(saved) : { [getTodayStr()]: 6420 };
  });

  const [goals, setGoals] = useState<UserGoals>(() => {
    const saved = localStorage.getItem('peakform_goals') || localStorage.getItem('aura_goals');
    return saved ? JSON.parse(saved) : DEFAULT_GOALS;
  });

  const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>(() => {
    const saved = localStorage.getItem('peakform_personal_records');
    return saved ? JSON.parse(saved) : DEFAULT_PRS;
  });

  const [progressPhotos, setProgressPhotos] = useState<ProgressPhoto[]>(() => {
    const saved = localStorage.getItem('peakform_progress_photos');
    return saved ? JSON.parse(saved) : [];
  });

  const [theme, setTheme] = useState<ThemeId>(() => {
    return (localStorage.getItem('peakform_theme') as ThemeId) || 'solar-flame';
  });

  const [weightUnit, setWeightUnit] = useState<WeightUnit>(() => {
    return (localStorage.getItem('peakform_weight_unit') as WeightUnit) || 'kg';
  });

  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>(() => {
    const saved = localStorage.getItem('peakform_workout_plans');
    return saved ? JSON.parse(saved) : DEFAULT_WORKOUT_PLANS;
  });

  const [recoveryCheckIns, setRecoveryCheckIns] = useState<RecoveryCheckIn[]>(() => {
    const saved = localStorage.getItem('peakform_recovery_checkins');
    return saved ? JSON.parse(saved) : [];
  });

  const [bonusXp, setBonusXp] = useState<number>(() => {
    const saved = localStorage.getItem('peakform_bonus_xp');
    return saved ? Number(saved) : 0;
  });

  const [claimedChallengeIds, setClaimedChallengeIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('peakform_claimed_challenges');
    return saved ? JSON.parse(saved) : [];
  });

  const [awardedWorkoutIds, setAwardedWorkoutIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('peakform_awarded_workouts');
    return saved ? JSON.parse(saved) : ['seed-workout-1', 'seed-workout-2'];
  });

  const [recentPrAlert, setRecentPrAlert] = useState<PersonalRecord | null>(null);

  // LocalStorage Persist Effects
  useEffect(() => {
    localStorage.setItem('peakform_theme', theme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      document.body.setAttribute('data-theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('peakform_weight_unit', weightUnit);
  }, [weightUnit]);

  useEffect(() => {
    localStorage.setItem('peakform_workout_plans', JSON.stringify(workoutPlans));
  }, [workoutPlans]);

  useEffect(() => {
    localStorage.setItem('peakform_recovery_checkins', JSON.stringify(recoveryCheckIns));
  }, [recoveryCheckIns]);

  useEffect(() => {
    localStorage.setItem('peakform_bonus_xp', bonusXp.toString());
  }, [bonusXp]);

  useEffect(() => {
    localStorage.setItem('peakform_claimed_challenges', JSON.stringify(claimedChallengeIds));
  }, [claimedChallengeIds]);

  useEffect(() => {
    localStorage.setItem('peakform_awarded_workouts', JSON.stringify(awardedWorkoutIds));
  }, [awardedWorkoutIds]);
  useEffect(() => {
    localStorage.setItem('peakform_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('peakform_exercises', JSON.stringify(exercises));
  }, [exercises]);

  useEffect(() => {
    localStorage.setItem('peakform_workouts', JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    if (activeWorkout) {
      localStorage.setItem('peakform_active_workout', JSON.stringify(activeWorkout));
    } else {
      localStorage.removeItem('peakform_active_workout');
    }
  }, [activeWorkout]);

  useEffect(() => {
    localStorage.setItem('peakform_foods', JSON.stringify(foods));
  }, [foods]);

  useEffect(() => {
    localStorage.setItem('peakform_meal_logs', JSON.stringify(mealLogs));
  }, [mealLogs]);

  useEffect(() => {
    localStorage.setItem('peakform_body_metrics', JSON.stringify(bodyMetrics));
  }, [bodyMetrics]);

  useEffect(() => {
    localStorage.setItem('peakform_habit_logs', JSON.stringify(habitLogs));
  }, [habitLogs]);

  useEffect(() => {
    localStorage.setItem('peakform_water_intake', JSON.stringify(waterIntakeMl));
  }, [waterIntakeMl]);

  useEffect(() => {
    localStorage.setItem('peakform_daily_steps', JSON.stringify(dailySteps));
  }, [dailySteps]);

  useEffect(() => {
    localStorage.setItem('peakform_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('peakform_personal_records', JSON.stringify(personalRecords));
  }, [personalRecords]);

  useEffect(() => {
    localStorage.setItem('peakform_progress_photos', JSON.stringify(progressPhotos));
  }, [progressPhotos]);

  // Personal Record Handlers
  const recordNewPR = (record: Omit<PersonalRecord, 'id'>) => {
    const newPr: PersonalRecord = {
      ...record,
      id: `pr-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setPersonalRecords(prev => {
      const filtered = prev.filter(p => p.exerciseId !== record.exerciseId);
      return [newPr, ...filtered];
    });
    setRecentPrAlert(newPr);
    playPRCelebrationAlert(newPr.exerciseName, newPr.maxWeightKg);
  };

  const checkAndLogPR = (exerciseId: string, exerciseName: string, weightKg: number, reps: number): PersonalRecord | null => {
    if (weightKg <= 0 || reps <= 0) return null;
    const existing = personalRecords.find(p => p.exerciseId === exerciseId);
    const estimated1RM = calculateOneRepMax(weightKg, reps, userProfile.weightKg, exerciseName).estimated1RM;

    if (!existing || weightKg > existing.maxWeightKg || estimated1RM > existing.estimated1RM) {
      const newPr: PersonalRecord = {
        id: `pr-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        exerciseId,
        exerciseName,
        maxWeightKg: weightKg,
        repsAtMaxWeight: reps,
        estimated1RM,
        date: getTodayStr(),
      };
      setPersonalRecords(prev => {
        const filtered = prev.filter(p => p.exerciseId !== exerciseId);
        return [newPr, ...filtered];
      });
      setRecentPrAlert(newPr);
      playPRCelebrationAlert(exerciseName, weightKg);
      return newPr;
    }
    return null;
  };

  const clearPrAlert = () => setRecentPrAlert(null);

  // Progress Photo Handlers
  const addProgressPhoto = (photo: Omit<ProgressPhoto, 'id'>) => {
    const newPhoto: ProgressPhoto = {
      ...photo,
      id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setProgressPhotos(prev => [newPhoto, ...prev]);
  };

  const deleteProgressPhoto = (id: string) => {
    setProgressPhotos(prev => prev.filter(p => p.id !== id));
  };

  // Profile Handlers
  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile(prev => ({ ...prev, ...updates }));
  };

  // Exercise Handlers
  const addCustomExercise = (newEx: Omit<Exercise, 'id' | 'isCustom'>): Exercise => {
    const created: Exercise = {
      ...newEx,
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      isCustom: true,
      metValue: newEx.metValue || 5.5,
    };
    setExercises(prev => [created, ...prev]);
    return created;
  };

  const deleteCustomExercise = (id: string) => {
    setExercises(prev => prev.filter(e => e.id !== id));
  };

  // Workout Handlers
  const startWorkout = (name = 'Custom Session', initialExerciseIds: string[] = []) => {
    const initialExercises = initialExerciseIds.map((eid, idx) => {
      const ex = exercises.find(e => e.id === eid);
      return {
        id: `sess-ex-${idx}-${Date.now()}`,
        exerciseId: eid,
        exerciseName: ex ? ex.name : 'Exercise',
        category: ex ? ex.category : ('Custom' as ExerciseCategory),
        trackingType: ex ? ex.trackingType : 'reps_weight',
        sets: [
          { id: `set-1-${Date.now()}`, setNumber: 1, weightKg: 20, reps: 10, completed: false }
        ]
      };
    });

    const newSession: WorkoutSession = {
      id: `workout-${Date.now()}`,
      date: selectedDate,
      name,
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: 0,
      exercises: initialExercises,
      completed: false,
      totalVolumeKg: 0,
    };
    setActiveWorkout(newSession);
  };

  const updateActiveWorkout = (updated: WorkoutSession) => {
    setActiveWorkout(updated);
  };

  const finishActiveWorkout = (durationSec = 0): WorkoutSession | null => {
    if (!activeWorkout) return null;

    const durationMin = Math.max(1, Math.round(durationSec / 60) || activeWorkout.durationMinutes || 30);

    let volume = 0;
    let totalSets = 0;
    let totalReps = 0;
    const targetedMusclesSet = new Set<string>();

    activeWorkout.exercises.forEach(exItem => {
      const catalogEx = exercises.find(e => e.id === exItem.exerciseId);
      if (catalogEx?.muscleGroup) {
        catalogEx.muscleGroup.split(',').forEach(m => targetedMusclesSet.add(m.trim()));
      }

      exItem.sets.forEach(s => {
        if (s.completed) {
          totalSets += 1;
          if (s.reps) totalReps += s.reps;
          if (s.weightKg && s.reps) {
            volume += s.weightKg * s.reps;
          }
        }
      });
    });

    const baseBurnRate = 6.0;
    const estimatedCalories = Math.round((durationMin * baseBurnRate) + (volume * 0.035));

    let intensity = 'Moderate Fitness Flow';
    let peakScore = 8.2;
    if (volume > 4000 || durationMin > 50) {
      intensity = 'Elite High-Volume Hypertrophy';
      peakScore = 9.6;
    } else if (volume > 2000 || durationMin > 35) {
      intensity = 'High-Intensity Hypertrophy';
      peakScore = 9.1;
    }

    const completedSession: WorkoutSession = {
      ...activeWorkout,
      completed: true,
      durationMinutes: durationMin,
      endTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      totalVolumeKg: volume,
      totalSets,
      totalReps,
      caloriesBurned: estimatedCalories,
      musclesTargeted: Array.from(targetedMusclesSet),
      intensityRating: intensity,
      peakFormScore: peakScore,
    };

    // Strict duplicate XP check
    if (!awardedWorkoutIds.includes(completedSession.id)) {
      setAwardedWorkoutIds(prev => [...prev, completedSession.id]);
    }

    setWorkouts(prev => [completedSession, ...prev]);
    setActiveWorkout(null);
    setCompletedWorkoutSummary(completedSession);
    return completedSession;
  };

  const updateWorkout = (updated: WorkoutSession) => {
    setWorkouts(prev => prev.map(w => w.id === updated.id ? updated : w));
  };

  const getPreviousPerformance = (exerciseId: string) => {
    for (const w of workouts) {
      const foundEx = w.exercises.find(e => e.exerciseId === exerciseId);
      if (foundEx && foundEx.sets.length > 0) {
        const completedSets = foundEx.sets.filter(s => s.completed && ((s.weightKg && s.weightKg > 0) || (s.reps && s.reps > 0)));
        if (completedSets.length > 0) {
          const bestSet = completedSets.reduce((max, s) => ((s.weightKg || 0) > (max.weightKg || 0) ? s : max), completedSets[0]);
          return {
            weightKg: bestSet.weightKg || 0,
            reps: bestSet.reps || 0,
            sets: completedSets.length,
            date: w.date
          };
        }
      }
    }
    return null;
  };

  // Workout Plans Management
  const createWorkoutPlan = (planData: Omit<WorkoutPlan, 'id' | 'createdAt'>): WorkoutPlan => {
    const newPlan: WorkoutPlan = {
      ...planData,
      id: `plan-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      isCustom: true,
      createdAt: getTodayStr(),
    };
    setWorkoutPlans(prev => [newPlan, ...prev]);
    return newPlan;
  };

  const updateWorkoutPlan = (updated: WorkoutPlan) => {
    setWorkoutPlans(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const deleteWorkoutPlan = (id: string) => {
    setWorkoutPlans(prev => prev.filter(p => p.id !== id));
  };

  const startWorkoutFromPlan = (planId: string) => {
    const plan = workoutPlans.find(p => p.id === planId);
    if (!plan) return;
    const initialExercises = plan.exercises.map((pe, idx) => {
      const catalogEx = exercises.find(e => e.id === pe.exerciseId);
      return {
        id: `sess-ex-${idx}-${Date.now()}`,
        exerciseId: pe.exerciseId,
        exerciseName: pe.exerciseName,
        category: catalogEx ? catalogEx.category : ('Custom' as ExerciseCategory),
        trackingType: catalogEx ? catalogEx.trackingType : 'reps_weight',
        sets: Array.from({ length: pe.targetSets || 3 }, (_, sIdx) => ({
          id: `set-${sIdx + 1}-${Date.now()}-${Math.random().toString(36).substr(2, 3)}`,
          setNumber: sIdx + 1,
          weightKg: pe.targetWeightKg || 20,
          reps: pe.targetReps || 10,
          completed: false
        }))
      };
    });

    const newSession: WorkoutSession = {
      id: `workout-${Date.now()}`,
      date: selectedDate,
      name: plan.name,
      planId: plan.id,
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: 0,
      exercises: initialExercises,
      completed: false,
      totalVolumeKg: 0,
    };
    setActiveWorkout(newSession);
  };

  // Recovery Check-Ins
  const addRecoveryCheckIn = (checkIn: Omit<RecoveryCheckIn, 'id'>) => {
    const newCheckIn: RecoveryCheckIn = {
      ...checkIn,
      id: `recovery-${Date.now()}`,
    };
    setRecoveryCheckIns(prev => [newCheckIn, ...prev.filter(r => r.date !== checkIn.date)]);
  };

  // Gamification & Challenges
  const claimChallengeXp = (challengeId: string, xp: number) => {
    if (claimedChallengeIds.includes(challengeId)) return;
    setClaimedChallengeIds(prev => [...prev, challengeId]);
    setBonusXp(prev => prev + xp);
  };

  const toggleWeightUnit = () => {
    setWeightUnit(prev => (prev === 'kg' ? 'lbs' : 'kg'));
  };

  const closeWorkoutSummary = () => {
    setCompletedWorkoutSummary(null);
  };

  const cancelActiveWorkout = () => {
    setActiveWorkout(null);
  };

  const deleteWorkout = (id: string) => {
    setWorkouts(prev => prev.filter(w => w.id !== id));
  };

  // Food Handlers
  const addCustomFood = (newFood: Omit<FoodItem, 'id' | 'isCustom'>): FoodItem => {
    const created: FoodItem = {
      ...newFood,
      id: `food-custom-${Date.now()}`,
      isCustom: true,
    };
    setFoods(prev => [created, ...prev]);
    return created;
  };

  const addMealLog = (item: Omit<MealLogItem, 'id'>) => {
    const created: MealLogItem = {
      ...item,
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setMealLogs(prev => [created, ...prev]);
  };

  const removeMealLog = (id: string) => {
    setMealLogs(prev => prev.filter(m => m.id !== id));
  };

  // Body Metrics
  const addBodyMetric = (metric: Omit<BodyMetricEntry, 'id'>) => {
    const entry: BodyMetricEntry = {
      ...metric,
      id: `metric-${Date.now()}`,
    };
    setBodyMetrics(prev => [entry, ...prev.filter(m => m.date !== metric.date)]);
    if (metric.weightKg) {
      setUserProfile(prev => ({ ...prev, weightKg: metric.weightKg }));
    }
  };

  const deleteBodyMetric = (id: string) => {
    setBodyMetrics(prev => prev.filter(m => m.id !== id));
  };

  // Habits
  const toggleHabit = (date: string, habitId: string) => {
    setHabitLogs(prev => {
      const existing = prev.find(h => h.date === date);
      if (!existing) {
        return [...prev, { date, completedHabitIds: [habitId] }];
      }
      const isDone = existing.completedHabitIds.includes(habitId);
      const updatedIds = isDone
        ? existing.completedHabitIds.filter(id => id !== habitId)
        : [...existing.completedHabitIds, habitId];
      return prev.map(h => h.date === date ? { ...h, completedHabitIds: updatedIds } : h);
    });
  };

  const addWater = (date: string, amountMl: number) => {
    setWaterIntakeMl(prev => ({
      ...prev,
      [date]: Math.max(0, (prev[date] || 0) + amountMl)
    }));
  };

  const resetWater = (date: string) => {
    setWaterIntakeMl(prev => ({
      ...prev,
      [date]: 0
    }));
  };

  const addSteps = (date: string, count: number) => {
    setDailySteps(prev => ({
      ...prev,
      [date]: Math.max(0, (prev[date] || 0) + count)
    }));
  };

  const setSteps = (date: string, count: number) => {
    setDailySteps(prev => ({
      ...prev,
      [date]: Math.max(0, count)
    }));
  };

  const resetSteps = (date: string) => {
    setDailySteps(prev => ({
      ...prev,
      [date]: 0
    }));
  };

  const updateGoals = (newGoals: Partial<UserGoals>) => {
    setGoals(prev => ({ ...prev, ...newGoals }));
  };

  // Backup & Restore
  const exportBackupData = () => {
    const data = {
      app: 'PeakForm',
      version: 2,
      exportDate: new Date().toISOString(),
      userProfile,
      exercises: exercises.filter(e => e.isCustom),
      workouts,
      foods: foods.filter(f => f.isCustom),
      mealLogs,
      bodyMetrics,
      habitLogs,
      waterIntakeMl,
      dailySteps,
      goals,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peakform-fitness-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupData = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.userProfile) setUserProfile(parsed.userProfile);
      if (parsed.workouts) setWorkouts(parsed.workouts);
      if (parsed.mealLogs) setMealLogs(parsed.mealLogs);
      if (parsed.bodyMetrics) setBodyMetrics(parsed.bodyMetrics);
      if (parsed.habitLogs) setHabitLogs(parsed.habitLogs);
      if (parsed.waterIntakeMl) setWaterIntakeMl(parsed.waterIntakeMl);
      if (parsed.dailySteps) setDailySteps(parsed.dailySteps);
      if (parsed.goals) setGoals(parsed.goals);
      if (parsed.exercises) {
        setExercises([...INITIAL_EXERCISES, ...parsed.exercises]);
      }
      if (parsed.foods) {
        setFoods([...INITIAL_FOODS, ...parsed.foods]);
      }
      return true;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  };

  const resetToDefaults = () => {
    localStorage.clear();
    setUserProfile(DEFAULT_PROFILE);
    setExercises(INITIAL_EXERCISES);
    setWorkouts([]);
    setActiveWorkout(null);
    setCompletedWorkoutSummary(null);
    setFoods(INITIAL_FOODS);
    setMealLogs([]);
    setBodyMetrics([{ id: 'init-1', date: getTodayStr(), weightKg: 78.5, bodyFatPct: 15.2 }]);
    setHabitLogs([]);
    setWaterIntakeMl({});
    setGoals(DEFAULT_GOALS);
  };

  return (
    <FitnessContext.Provider value={{
      userProfile,
      updateUserProfile,
      exercises,
      addCustomExercise,
      deleteCustomExercise,
      workouts,
      activeWorkout,
      startWorkout,
      updateActiveWorkout,
      finishActiveWorkout,
      cancelActiveWorkout,
      deleteWorkout,
      completedWorkoutSummary,
      closeWorkoutSummary,
      foods,
      addCustomFood,
      mealLogs,
      addMealLog,
      removeMealLog,
      bodyMetrics,
      addBodyMetric,
      deleteBodyMetric,
      habits,
      habitLogs,
      toggleHabit,
      waterIntakeMl,
      addWater,
      resetWater,
      dailySteps,
      addSteps,
      setSteps,
      resetSteps,
      goals,
      updateGoals,
      selectedDate,
      setSelectedDate,
      personalRecords,
      recordNewPR,
      checkAndLogPR,
      recentPrAlert,
      clearPrAlert,
      progressPhotos,
      addProgressPhoto,
      deleteProgressPhoto,
      exportBackupData,
      importBackupData,
      resetToDefaults,
      theme,
      setTheme,
      weightUnit,
      setWeightUnit,
      toggleWeightUnit,
      workoutPlans,
      createWorkoutPlan,
      updateWorkoutPlan,
      deleteWorkoutPlan,
      startWorkoutFromPlan,
      updateWorkout,
      getPreviousPerformance,
      recoveryCheckIns,
      addRecoveryCheckIn,
      bonusXp,
      claimChallengeXp,
      claimedChallengeIds,
      awardedWorkoutIds,
    }}>
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitness = () => {
  const context = useContext(FitnessContext);
  if (!context) throw new Error('useFitness must be used within FitnessProvider');
  return context;
};
