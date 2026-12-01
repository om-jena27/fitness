export type ExerciseCategory = 
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core & Abs'
  | 'Cardio'
  | 'Calisthenics'
  | 'Mobility & Yoga'
  | 'Sports & Martial Arts'
  | 'Custom';

export type TrackingType = 'reps_weight' | 'duration_distance' | 'reps_only' | 'duration_only';

export type EquipmentType = 
  | 'Barbell'
  | 'Dumbbell'
  | 'Machine'
  | 'Cable'
  | 'Bodyweight'
  | 'Kettlebell'
  | 'Bands'
  | 'Cardio Equipment'
  | 'None'
  | 'Other';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscleGroup: string;
  equipment: EquipmentType;
  trackingType: TrackingType;
  isCustom?: boolean;
  caloriesBurnEstimatePerHour?: number;
  metValue?: number;
  description?: string;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weightKg?: number;
  reps?: number;
  durationSec?: number;
  distanceKm?: number;
  completed: boolean;
  rpe?: number;
}

export interface WorkoutSessionExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  category: ExerciseCategory;
  trackingType: TrackingType;
  sets: WorkoutSet[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  startTime: string;
  endTime?: string;
  durationMinutes: number;
  exercises: WorkoutSessionExercise[];
  completed: boolean;
  totalVolumeKg: number;
  caloriesBurned?: number;
  totalSets?: number;
  totalReps?: number;
  musclesTargeted?: string[];
  intensityRating?: string;
  peakFormScore?: number;
  planId?: string;
  xpAwarded?: number;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  category?: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  isCustom?: boolean;
}

export interface MealLogItem {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodId: string;
  foodName: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar?: number;
  fiber?: number;
}

export interface BodyMetricEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct?: number;
  waistCm?: number;
  chestCm?: number;
  armsCm?: number;
  notes?: string;
}

export interface DailyHabit {
  id: string;
  name: string;
  icon: string;
  target: string;
}

export interface DayHabitStatus {
  date: string;
  completedHabitIds: string[];
}

export interface UserGoals {
  dailyCalories: number;
  dailyProteinGrams: number;
  dailyCarbsGrams: number;
  dailyFatGrams: number;
  dailyWaterMl: number;
  targetWeightKg?: number;
  dailyStepsTarget: number;
}

export type BodyConditionType = 
  | 'Athletic & Defined'
  | 'Muscular & Bulking'
  | 'Lean & Toned'
  | 'Strength / Power'
  | 'Cutting / Fat Loss'
  | 'General Fitness';

export interface UserProfile {
  name: string;
  weightKg: number;
  heightCm: number;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bodyCondition: BodyConditionType;
  goal: string;
  targetWeightKg: number;
  weightUnit?: WeightUnit;
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  maxWeightKg: number;
  repsAtMaxWeight: number;
  estimated1RM: number;
  date: string;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  dataUrl: string;
  pose: 'front' | 'side' | 'back';
  weightKg?: number;
  notes?: string;
}

export interface DragonRankInfo {
  level: number;
  title: string;
  badge: string;
  currentXp: number;
  nextLevelXp: number;
  levelXpFloor: number;
  streakDays: number;
}

export type WeightUnit = 'kg' | 'lbs';

export interface WorkoutPlanExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  targetSets: number;
  targetReps: number;
  targetWeightKg?: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  category: string;
  exercises: WorkoutPlanExercise[];
  isCustom?: boolean;
  createdAt: string;
}

export interface RecoveryCheckIn {
  id: string;
  date: string;
  sleepHours: number;
  sorenessLevel: number; // 1-5
  fatigueLevel: number; // 1-5
  soreMuscles: string[];
  userReadinessRating: number; // 1-5
  notes?: string;
}

export interface DragonAppearance {
  id: string;
  name: string;
  badge: string;
  minTier: number;
  description: string;
  unlocked: boolean;
  colorGradient: string;
}

export interface FitnessChallenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly';
  target: number;
  progress: number;
  unit: string;
  xpReward: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'strength' | 'consistency' | 'volume' | 'dragon';
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
  xpReward: number;
}

