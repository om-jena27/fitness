import { Exercise, WorkoutSessionExercise } from '../types/fitness';
import { ReadinessReport } from './recoveryService';

export interface GeneratedRoutine {
  name: string;
  targetDurationMinutes: number;
  estBurnKcal: number;
  equipmentUsed: string;
  focus: string;
  warmupNote: string;
  whyThisWorks: string;
  exercises: {
    exercise: Exercise;
    setsCount: number;
    targetReps: string;
    restSec: number;
  }[];
}

export interface GeneratorParams {
  timeMinutes: number; // 15, 30, 45, 60
  equipment: 'All Gym' | 'Dumbbell Only' | 'Bodyweight' | 'Resistance Bands' | 'Kettlebell';
  focus: 'Smart Recovery' | 'Push (Chest, Shoulders, Arms)' | 'Pull (Back, Biceps)' | 'Legs & Core' | 'Full Body Flow' | 'Cardio & Shred';
  fitnessGoal?: string;
  readinessReport?: ReadinessReport;
}

export function generateSmartWorkout(
  allExercises: Exercise[],
  params: GeneratorParams
): GeneratedRoutine {
  const { timeMinutes, equipment, focus, readinessReport } = params;

  // 1. Filter exercises by equipment
  let eligible = allExercises.filter((ex) => {
    if (equipment === 'All Gym') return true;
    if (equipment === 'Dumbbell Only') {
      return ex.equipment === 'Dumbbell' || ex.equipment === 'Bodyweight';
    }
    if (equipment === 'Bodyweight') {
      return ex.equipment === 'Bodyweight' || ex.equipment === 'None';
    }
    if (equipment === 'Resistance Bands') {
      return ex.equipment === 'Bands' || ex.equipment === 'Bodyweight';
    }
    if (equipment === 'Kettlebell') {
      return ex.equipment === 'Kettlebell' || ex.equipment === 'Bodyweight';
    }
    return true;
  });

  // 2. Filter by Focus or Recovery
  let chosenFocus = focus;
  if (focus === 'Smart Recovery' && readinessReport) {
    const readyCategories = readinessReport.muscles
      .filter((m) => m.recoveryPct >= 70)
      .map((m) => m.category);

    if (readyCategories.includes('Chest') || readyCategories.includes('Shoulders')) {
      chosenFocus = 'Push (Chest, Shoulders, Arms)';
    } else if (readyCategories.includes('Back')) {
      chosenFocus = 'Pull (Back, Biceps)';
    } else if (readyCategories.includes('Legs')) {
      chosenFocus = 'Legs & Core';
    } else {
      chosenFocus = 'Full Body Flow';
    }
  }

  // Filter exercises based on selected focus
  let focusExercises = eligible.filter((ex) => {
    const cat = ex.category.toLowerCase();
    const muscle = ex.muscleGroup.toLowerCase();

    if (chosenFocus.includes('Push')) {
      return cat.includes('chest') || cat.includes('shoulder') || cat.includes('arm') || muscle.includes('tricep');
    }
    if (chosenFocus.includes('Pull')) {
      return cat.includes('back') || cat.includes('arm') || muscle.includes('bicep') || muscle.includes('lat');
    }
    if (chosenFocus.includes('Legs')) {
      return cat.includes('leg') || cat.includes('core') || muscle.includes('quad') || muscle.includes('glute');
    }
    if (chosenFocus.includes('Cardio')) {
      return cat.includes('cardio') || cat.includes('calisthenics') || cat.includes('core');
    }
    // Full body
    return true;
  });

  if (focusExercises.length === 0) {
    focusExercises = eligible;
  }

  // 3. Determine exercise count based on duration
  // 15 mins: 3 exercises
  // 30 mins: 4 exercises
  // 45 mins: 5-6 exercises
  // 60 mins: 7-8 exercises
  let targetExCount = 4;
  let setsPerExercise = 3;
  let restSec = 60;
  let targetReps = '8 - 12 reps';

  if (timeMinutes <= 15) {
    targetExCount = 3;
    setsPerExercise = 3;
    restSec = 45;
    targetReps = '12 - 15 reps (Fast Pace)';
  } else if (timeMinutes <= 30) {
    targetExCount = 4;
    setsPerExercise = 3;
    restSec = 60;
    targetReps = '10 - 12 reps';
  } else if (timeMinutes <= 45) {
    targetExCount = 5;
    setsPerExercise = 3;
    restSec = 75;
    targetReps = '8 - 12 reps';
  } else {
    targetExCount = 6;
    setsPerExercise = 4;
    restSec = 90;
    targetReps = '6 - 10 reps (Heavy Volume)';
  }

  // Shuffle and pick distinct muscle movements (compound first, isolation second)
  const shuffled = [...focusExercises].sort(() => 0.5 - Math.random());
  const selectedList: Exercise[] = [];
  const seenMuscles = new Set<string>();

  for (const ex of shuffled) {
    if (selectedList.length >= targetExCount) break;
    const primaryMuscle = ex.muscleGroup.split(',')[0].trim();
    if (!seenMuscles.has(primaryMuscle) || selectedList.length < targetExCount / 2) {
      seenMuscles.add(primaryMuscle);
      selectedList.push(ex);
    }
  }

  // If not enough unique, fill up
  for (const ex of shuffled) {
    if (selectedList.length >= targetExCount) break;
    if (!selectedList.some((s) => s.id === ex.id)) {
      selectedList.push(ex);
    }
  }

  // Estimated burn: ~8.5 kcal per minute of intense resistance training
  const estBurnKcal = Math.round(timeMinutes * 8.8);

  const routineExercises = selectedList.map((ex) => ({
    exercise: ex,
    setsCount: setsPerExercise,
    targetReps,
    restSec,
  }));

  const name = `${timeMinutes}m ${equipment === 'All Gym' ? 'Power' : equipment} ${chosenFocus.split('(')[0].trim()}`;

  const warmupNote =
    chosenFocus.includes('Push') || chosenFocus.includes('Chest')
      ? '3 min dynamic arm circles, scapular retractions, and light pushup walkouts.'
      : chosenFocus.includes('Legs')
      ? '3 min bodyweight air squats, hip openers, and world-greatest stretch.'
      : '3 min jumping jacks, torso twists, and banded shoulder dislocates.';

  const whyThisWorks = `Optimized for ${timeMinutes} minutes using ${equipment}. Balances compound strength movements with time-efficient rest intervals to maximize hypertrophy and burn ~${estBurnKcal} kcal.`;

  return {
    name,
    targetDurationMinutes: timeMinutes,
    estBurnKcal,
    equipmentUsed: equipment,
    focus: chosenFocus,
    warmupNote,
    whyThisWorks,
    exercises: routineExercises,
  };
}
