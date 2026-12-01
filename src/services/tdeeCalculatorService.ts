export type Gender = 'Male' | 'Female';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'heavy' | 'athlete';

export type CalorieGoal = 
  | 'maintenance'
  | 'mild_cut'
  | 'standard_cut'
  | 'aggressive_cut'
  | 'lean_bulk'
  | 'hypertrophy_bulk';

export interface TDEEInput {
  gender: Gender;
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: CalorieGoal;
}

export interface MacroDistribution {
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  proteinCalories: number;
  carbsCalories: number;
  fatCalories: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
}

export interface TDEEResult {
  bmr: number;
  tdee: number; // Maintenance calories
  targetCalories: number;
  calorieDifference: number;
  projectedWeightChangeKgPerWeek: number;
  macros: MacroDistribution;
  goalBreakdown: {
    aggressiveCut: number;
    standardCut: number;
    mildCut: number;
    maintenance: number;
    leanBulk: number;
    hypertrophyBulk: number;
  };
}

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { multiplier: number; label: string; desc: string }> = {
  sedentary: {
    multiplier: 1.2,
    label: 'Sedentary',
    desc: 'Desk job, minimal daily movement, no formal workouts',
  },
  light: {
    multiplier: 1.375,
    label: 'Lightly Active',
    desc: 'Light exercise or sports 1–3 days / week, 5k–7k daily steps',
  },
  moderate: {
    multiplier: 1.55,
    label: 'Moderately Active',
    desc: 'Moderate gym sessions 3–5 days / week, active lifestyle',
  },
  heavy: {
    multiplier: 1.725,
    label: 'Very Active',
    desc: 'Heavy strength training or hard sports 6–7 days / week',
  },
  athlete: {
    multiplier: 1.9,
    label: 'Extra Active / Athlete',
    desc: 'Twice daily training or physically demanding labor + gym',
  },
};

export const GOAL_CONFIG: Record<CalorieGoal, { label: string; multiplier: number; offset: number; changeKg: number; desc: string }> = {
  aggressive_cut: {
    label: 'Aggressive Fat Loss',
    multiplier: 0.75,
    offset: -650,
    changeKg: -0.7,
    desc: 'Rapid fat reduction with strict dietary focus (-25%)',
  },
  standard_cut: {
    label: 'Optimal Fat Loss',
    multiplier: 0.8,
    offset: -500,
    changeKg: -0.5,
    desc: 'Preserves maximum lean muscle while burning body fat (-20%)',
  },
  mild_cut: {
    label: 'Mild Fat Loss',
    multiplier: 0.88,
    offset: -300,
    changeKg: -0.3,
    desc: 'Gentle, sustainable deficit with high energy levels (-12%)',
  },
  maintenance: {
    label: 'Maintenance / Recomp',
    multiplier: 1.0,
    offset: 0,
    changeKg: 0.0,
    desc: 'Stay at current weight while building density and recovering (0%)',
  },
  lean_bulk: {
    label: 'Lean Muscle Gain',
    multiplier: 1.1,
    offset: 250,
    changeKg: 0.25,
    desc: 'Controlled surplus maximizing hypertrophy with minimal fat (+10%)',
  },
  hypertrophy_bulk: {
    label: 'Maximum Hypertrophy',
    multiplier: 1.18,
    offset: 450,
    changeKg: 0.45,
    desc: 'Higher surplus for hardgainers and intense training blocks (+18%)',
  },
};

/**
 * Calculates BMR using the Mifflin-St Jeor formula
 */
export function calculateBMR(gender: Gender, weightKg: number, heightCm: number, age: number): number {
  if (gender === 'Male') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
  } else {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  }
}

/**
 * Calculates TDEE (Maintenance) and Target Macros
 */
export function calculateTDEE(input: TDEEInput): TDEEResult {
  const { gender, age, weightKg, heightCm, activityLevel, goal } = input;

  const bmr = calculateBMR(gender, weightKg, heightCm, age);
  const activityData = ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.moderate;
  const tdee = Math.round(bmr * activityData.multiplier);

  const goalData = GOAL_CONFIG[goal] || GOAL_CONFIG.maintenance;
  const targetCalories = Math.max(1200, Math.round(tdee * goalData.multiplier));
  const calorieDifference = targetCalories - tdee;

  // Macro Calculation:
  // 1. Protein: 2.0g per kg of body weight (higher for cuts, standard for bulk)
  const proteinPerKg = goal.includes('cut') ? 2.2 : 2.0;
  let proteinGrams = Math.round(weightKg * proteinPerKg);
  let proteinCalories = proteinGrams * 4;

  // 2. Fat: ~25% of target calories for healthy hormonal production
  let fatCalories = Math.round(targetCalories * 0.25);
  let fatGrams = Math.round(fatCalories / 9);

  // 3. Carbs: Remainder of calories to fuel gym training
  let carbsCalories = Math.max(0, targetCalories - proteinCalories - fatCalories);
  let carbsGrams = Math.round(carbsCalories / 4);

  // Recalibrate exact percentages
  const proteinPct = Math.round((proteinCalories / targetCalories) * 100);
  const carbsPct = Math.round((carbsCalories / targetCalories) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

  return {
    bmr,
    tdee,
    targetCalories,
    calorieDifference,
    projectedWeightChangeKgPerWeek: goalData.changeKg,
    macros: {
      proteinGrams,
      carbsGrams,
      fatGrams,
      proteinCalories,
      carbsCalories,
      fatCalories,
      proteinPct,
      carbsPct,
      fatPct,
    },
    goalBreakdown: {
      aggressiveCut: Math.round(tdee * 0.75),
      standardCut: Math.round(tdee * 0.8),
      mildCut: Math.round(tdee * 0.88),
      maintenance: tdee,
      leanBulk: Math.round(tdee * 1.1),
      hypertrophyBulk: Math.round(tdee * 1.18),
    },
  };
}
