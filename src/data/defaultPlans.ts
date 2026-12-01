import { WorkoutPlan } from '../types/fitness';

export const DEFAULT_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: 'plan-push-hypertrophy',
    name: 'Push Hypertrophy (Chest, Shoulders, Triceps)',
    description: 'Targeted compound presses followed by shoulder and arm volume for upper body density.',
    category: 'Push',
    createdAt: '2026-11-20',
    exercises: [
      { id: 'pe-1', exerciseId: 'barbell-bench-press', exerciseName: 'Barbell Bench Press', targetSets: 4, targetReps: 8, targetWeightKg: 80 },
      { id: 'pe-2', exerciseId: 'incline-dumbbell-press', exerciseName: 'Incline Dumbbell Press', targetSets: 3, targetReps: 10, targetWeightKg: 28 },
      { id: 'pe-3', exerciseId: 'cable-chest-fly', exerciseName: 'Cable Chest Fly', targetSets: 3, targetReps: 12, targetWeightKg: 15 },
      { id: 'pe-4', exerciseId: 'dumbbell-lateral-raise', exerciseName: 'Dumbbell Lateral Raise', targetSets: 4, targetReps: 15, targetWeightKg: 12 },
      { id: 'pe-5', exerciseId: 'tricep-rope-pushdown', exerciseName: 'Tricep Rope Pushdown', targetSets: 3, targetReps: 12, targetWeightKg: 25 },
    ]
  },
  {
    id: 'plan-pull-power',
    name: 'Pull Power & Lats (Back & Biceps)',
    description: 'Heavy back thickness builders, lat sweeps, and progressive bicep loading.',
    category: 'Pull',
    createdAt: '2026-11-21',
    exercises: [
      { id: 'pe-6', exerciseId: 'deadlift-conventional', exerciseName: 'Conventional Deadlift', targetSets: 3, targetReps: 6, targetWeightKg: 120 },
      { id: 'pe-7', exerciseId: 'barbell-bent-over-row', exerciseName: 'Barbell Bent-Over Row', targetSets: 4, targetReps: 8, targetWeightKg: 70 },
      { id: 'pe-8', exerciseId: 'lat-pulldown-wide', exerciseName: 'Wide-Grip Lat Pulldown', targetSets: 3, targetReps: 10, targetWeightKg: 65 },
      { id: 'pe-9', exerciseId: 'seated-cable-row', exerciseName: 'Seated Cable Row', targetSets: 3, targetReps: 12, targetWeightKg: 60 },
      { id: 'pe-10', exerciseId: 'barbell-bicep-curl', exerciseName: 'Barbell Bicep Curl', targetSets: 3, targetReps: 10, targetWeightKg: 35 },
    ]
  },
  {
    id: 'plan-legs-destroyer',
    name: 'Legs & Core Destroyer (Quads, Hams, Abs)',
    description: 'High-tension lower body squat progression and hamstring hinges.',
    category: 'Legs',
    createdAt: '2026-11-22',
    exercises: [
      { id: 'pe-11', exerciseId: 'barbell-back-squat', exerciseName: 'Barbell Back Squat', targetSets: 4, targetReps: 8, targetWeightKg: 100 },
      { id: 'pe-12', exerciseId: 'romanian-deadlift', exerciseName: 'Romanian Deadlift (RDL)', targetSets: 3, targetReps: 10, targetWeightKg: 80 },
      { id: 'pe-13', exerciseId: 'leg-press-45', exerciseName: '45-Degree Leg Press', targetSets: 3, targetReps: 12, targetWeightKg: 180 },
      { id: 'pe-14', exerciseId: 'standing-calf-raise', exerciseName: 'Standing Calf Raise', targetSets: 4, targetReps: 15, targetWeightKg: 50 },
      { id: 'pe-15', exerciseId: 'hanging-leg-raise', exerciseName: 'Hanging Leg Raise', targetSets: 3, targetReps: 15, targetWeightKg: 0 },
    ]
  },
  {
    id: 'plan-upper-body-ignite',
    name: 'Upper Body Ignite (Chest, Back, Arms)',
    description: 'Time-efficient antagonist superset routine for full upper body conditioning.',
    category: 'Upper Body',
    createdAt: '2026-11-23',
    exercises: [
      { id: 'pe-16', exerciseId: 'flat-dumbbell-press', exerciseName: 'Flat Dumbbell Press', targetSets: 4, targetReps: 10, targetWeightKg: 30 },
      { id: 'pe-17', exerciseId: 'lat-pulldown-wide', exerciseName: 'Wide-Grip Lat Pulldown', targetSets: 4, targetReps: 10, targetWeightKg: 60 },
      { id: 'pe-18', exerciseId: 'overhead-press-barbell', exerciseName: 'Overhead Barbell Press', targetSets: 3, targetReps: 8, targetWeightKg: 50 },
      { id: 'pe-19', exerciseId: 'hammer-curls-dumbbell', exerciseName: 'Dumbbell Hammer Curls', targetSets: 3, targetReps: 12, targetWeightKg: 16 },
    ]
  }
];
