import { WorkoutSession } from '../types/fitness';

export interface MuscleRecoveryState {
  id: string;
  muscle: string;
  category: string;
  view: 'front' | 'back' | 'both';
  recoveryPct: number; // 0 - 100
  status: 'Exhausted' | 'Repairing' | 'Near Recovery' | 'Primed & Ready';
  hoursSinceTrained: number | null;
  lastTrainedDate: string | null;
  weeklySets: number;
  weeklyVolumeKg: number;
  frequencyThisWeek: number;
  optimalVolumeZone: 'Under-trained' | 'Optimal Hypertrophy' | 'High Volume / Overreached';
}

export interface ReadinessReport {
  overallScore: number; // 0 - 100
  headline: string;
  recommendation: string;
  muscles: MuscleRecoveryState[];
}

export const DETAILED_MUSCLE_DEFINITIONS = [
  { id: 'chest', muscle: 'Chest (Pectorals)', category: 'Chest', view: 'front' as const, keywords: ['chest', 'pectoral', 'bench', 'pushup', 'fly', 'dip'] },
  { id: 'shoulders', muscle: 'Shoulders (Deltoids)', category: 'Shoulders', view: 'both' as const, keywords: ['shoulder', 'deltoid', 'overhead', 'military', 'lateral', 'press'] },
  { id: 'biceps', muscle: 'Biceps (Arms)', category: 'Arms', view: 'front' as const, keywords: ['bicep', 'curl', 'chinup', 'arm'] },
  { id: 'triceps', muscle: 'Triceps (Arms)', category: 'Arms', view: 'back' as const, keywords: ['tricep', 'extension', 'pushdown', 'skull', 'dip', 'arm'] },
  { id: 'abs', muscle: 'Abs & Core', category: 'Core & Abs', view: 'front' as const, keywords: ['core', 'abs', 'abdominis', 'oblique', 'plank', 'crunch'] },
  { id: 'lats', muscle: 'Back & Lats', category: 'Back', view: 'back' as const, keywords: ['back', 'lat', 'pullup', 'row', 'deadlift', 'pulldown'] },
  { id: 'traps', muscle: 'Upper Back & Traps', category: 'Back', view: 'back' as const, keywords: ['trap', 'shrug', 'rhomboid', 'back'] },
  { id: 'glutes', muscle: 'Glutes', category: 'Legs', view: 'back' as const, keywords: ['glute', 'thrust', 'squat', 'bridge'] },
  { id: 'quads', muscle: 'Quadriceps (Front Thighs)', category: 'Legs', view: 'front' as const, keywords: ['quad', 'squat', 'leg press', 'extension', 'lunge'] },
  { id: 'hamstrings', muscle: 'Hamstrings (Back Thighs)', category: 'Legs', view: 'back' as const, keywords: ['hamstring', 'curl', 'deadlift', 'rdl', 'good morning'] },
  { id: 'calves', muscle: 'Calves', category: 'Legs', view: 'both' as const, keywords: ['calf', 'calves', 'raise'] },
];

export function calculateRecoveryReport(workouts: WorkoutSession[]): ReadinessReport {
  const now = new Date().getTime();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  const muscleStates: MuscleRecoveryState[] = DETAILED_MUSCLE_DEFINITIONS.map((def) => {
    let mostRecentTime: number | null = null;
    let mostRecentDate: string | null = null;
    let weeklySets = 0;
    let weeklyVolumeKg = 0;
    const distinctDates = new Set<string>();

    for (const w of workouts) {
      if (!w.completed && !w.durationMinutes) continue;

      const targets = [
        ...(w.musclesTargeted || []),
        ...w.exercises.map((e) => e.category),
        ...w.exercises.map((e) => e.exerciseName),
      ].join(' ').toLowerCase();

      const matched = def.keywords.some((kw) => targets.includes(kw));
      if (!matched) continue;

      let wDate = NaN;
      if (w.date) {
        const timeParts = (w.startTime || '').match(/(\d{1,2}):(\d{2})(?:\s*([AP]M))?/i);
        if (timeParts) {
          let hours = parseInt(timeParts[1], 10);
          const minutes = parseInt(timeParts[2], 10);
          const ampm = timeParts[3]?.toUpperCase();
          if (ampm === 'PM' && hours < 12) hours += 12;
          if (ampm === 'AM' && hours === 12) hours = 0;
          const d = new Date(w.date);
          d.setHours(hours, minutes, 0, 0);
          wDate = d.getTime();
        } else {
          const d = new Date(w.date);
          d.setHours(12, 0, 0, 0);
          wDate = d.getTime();
        }
      }

      if (!isNaN(wDate)) {
        if (!mostRecentTime || wDate > mostRecentTime) {
          mostRecentTime = wDate;
          mostRecentDate = w.date;
        }

        // Count sets and volume in the last 7 days
        if (wDate >= sevenDaysAgo) {
          distinctDates.add(w.date);
          // Calculate specific exercise volume matching this muscle group
          for (const ex of w.exercises) {
            const exDesc = `${ex.category} ${ex.exerciseName}`.toLowerCase();
            if (def.keywords.some((kw) => exDesc.includes(kw))) {
              const compSets = ex.sets.filter((s) => s.completed);
              weeklySets += compSets.length;
              for (const s of compSets) {
                weeklyVolumeKg += (s.weightKg || 0) * (s.reps || 0);
              }
            }
          }
        }
      }
    }

    let optimalVolumeZone: MuscleRecoveryState['optimalVolumeZone'] = 'Under-trained';
    if (weeklySets >= 10 && weeklySets <= 20) {
      optimalVolumeZone = 'Optimal Hypertrophy';
    } else if (weeklySets > 20) {
      optimalVolumeZone = 'High Volume / Overreached';
    }

    if (!mostRecentTime) {
      return {
        id: def.id,
        muscle: def.muscle,
        category: def.category,
        view: def.view,
        recoveryPct: 100,
        status: 'Primed & Ready',
        hoursSinceTrained: null,
        lastTrainedDate: null,
        weeklySets,
        weeklyVolumeKg,
        frequencyThisWeek: distinctDates.size,
        optimalVolumeZone,
      };
    }

    const elapsedHours = Math.max(0, (now - mostRecentTime) / (1000 * 60 * 60));
    // 48-hour recovery curve with volume penalty
    const volumePenalty = Math.min(20, Math.floor(weeklySets / 4));
    let recoveryPct = Math.min(100, Math.max(10, Math.round(15 + (elapsedHours / 48) * 85 - volumePenalty)));

    let status: MuscleRecoveryState['status'] = 'Primed & Ready';
    if (recoveryPct < 40) status = 'Exhausted';
    else if (recoveryPct < 70) status = 'Repairing';
    else if (recoveryPct < 90) status = 'Near Recovery';

    return {
      id: def.id,
      muscle: def.muscle,
      category: def.category,
      view: def.view,
      recoveryPct,
      status,
      hoursSinceTrained: Math.round(elapsedHours),
      lastTrainedDate: mostRecentDate,
      weeklySets,
      weeklyVolumeKg: Math.round(weeklyVolumeKg),
      frequencyThisWeek: distinctDates.size,
      optimalVolumeZone,
    };
  });

  const avgRecovery = Math.round(
    muscleStates.reduce((acc, m) => acc + m.recoveryPct, 0) / muscleStates.length
  );

  let headline = 'Peak Readiness for High Intensity';
  let recommendation = 'Your central nervous system and muscles are fully charged. Perfect time for heavy progressive overload.';

  const readyMuscles = muscleStates.filter((m) => m.recoveryPct >= 85).map((m) => m.category);
  const recoveringMuscles = Array.from(new Set(muscleStates.filter((m) => m.recoveryPct < 60).map((m) => m.category)));

  if (avgRecovery < 55) {
    headline = 'Systemic Recovery Needed';
    recommendation = `Rest or light mobility recommended. ${recoveringMuscles.join(', ')} are currently under active repair.`;
  } else if (recoveringMuscles.length > 0) {
    headline = 'Targeted Readiness Available';
    recommendation = `${readyMuscles.slice(0, 2).join(' & ')} are primed to train. Allow ${recoveringMuscles.slice(0, 2).join(' & ')} more recovery time.`;
  }

  return {
    overallScore: avgRecovery,
    headline,
    recommendation,
    muscles: muscleStates,
  };
}
