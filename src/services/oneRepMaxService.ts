export interface OneRepMaxResult {
  estimated1RM: number;
  epley: number;
  brzycki: number;
  percentageTable: { percentage: number; weightKg: number; repsEstimate: number }[];
  tier: 'Beginner' | 'Novice' | 'Intermediate' | 'Advanced' | 'Elite';
  ratio: number;
}

export function calculateOneRepMax(
  weightKg: number,
  reps: number,
  userWeightKg: number = 75,
  exerciseName: string = 'General'
): OneRepMaxResult {
  if (weightKg <= 0 || reps <= 0) {
    return {
      estimated1RM: 0,
      epley: 0,
      brzycki: 0,
      percentageTable: [],
      tier: 'Beginner',
      ratio: 0,
    };
  }

  if (reps === 1) {
    const r1 = Math.round(weightKg);
    return {
      estimated1RM: r1,
      epley: r1,
      brzycki: r1,
      percentageTable: buildPercentageTable(r1),
      tier: getStrengthTier(r1, userWeightKg, exerciseName),
      ratio: Number((r1 / userWeightKg).toFixed(2)),
    };
  }

  // Epley formula: w * (1 + r / 30)
  const epley = weightKg * (1 + reps / 30);
  // Brzycki formula: w / (1.0278 - 0.0278 * r)
  const brzycki = reps < 36 ? weightKg / (1.0278 - 0.0278 * reps) : epley;

  const estimated1RM = Math.round((epley + brzycki) / 2);
  const ratio = Number((estimated1RM / userWeightKg).toFixed(2));
  const tier = getStrengthTier(estimated1RM, userWeightKg, exerciseName);

  return {
    estimated1RM,
    epley: Math.round(epley),
    brzycki: Math.round(brzycki),
    percentageTable: buildPercentageTable(estimated1RM),
    tier,
    ratio,
  };
}

function buildPercentageTable(oneRepMax: number) {
  const percentages = [
    { pct: 100, reps: 1 },
    { pct: 95, reps: 2 },
    { pct: 90, reps: 4 },
    { pct: 85, reps: 6 },
    { pct: 80, reps: 8 },
    { pct: 75, reps: 10 },
    { pct: 70, reps: 12 },
    { pct: 65, reps: 15 },
  ];

  return percentages.map((p) => ({
    percentage: p.pct,
    weightKg: Math.round((oneRepMax * p.pct) / 100),
    repsEstimate: p.reps,
  }));
}

function getStrengthTier(
  oneRepMax: number,
  userWeightKg: number,
  exerciseName: string
): 'Beginner' | 'Novice' | 'Intermediate' | 'Advanced' | 'Elite' {
  const ratio = oneRepMax / userWeightKg;
  const name = exerciseName.toLowerCase();

  // Bench Press / Chest Press
  if (name.includes('bench') || name.includes('chest') || name.includes('press')) {
    if (ratio >= 1.75) return 'Elite';
    if (ratio >= 1.4) return 'Advanced';
    if (ratio >= 1.1) return 'Intermediate';
    if (ratio >= 0.8) return 'Novice';
    return 'Beginner';
  }

  // Squat / Legs
  if (name.includes('squat') || name.includes('leg press')) {
    if (ratio >= 2.4) return 'Elite';
    if (ratio >= 1.9) return 'Advanced';
    if (ratio >= 1.4) return 'Intermediate';
    if (ratio >= 1.0) return 'Novice';
    return 'Beginner';
  }

  // Deadlift
  if (name.includes('deadlift')) {
    if (ratio >= 2.7) return 'Elite';
    if (ratio >= 2.2) return 'Advanced';
    if (ratio >= 1.6) return 'Intermediate';
    if (ratio >= 1.2) return 'Novice';
    return 'Beginner';
  }

  // General default scale
  if (ratio >= 1.8) return 'Elite';
  if (ratio >= 1.3) return 'Advanced';
  if (ratio >= 0.9) return 'Intermediate';
  if (ratio >= 0.6) return 'Novice';
  return 'Beginner';
}
