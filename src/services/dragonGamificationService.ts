import { WorkoutSession, PersonalRecord, AchievementBadge, FitnessChallenge, DragonAppearance } from '../types/fitness';

export interface DragonTier {
  level: number;
  title: string;
  badge: string;
  minXp: number;
  maxXp: number;
  auraColor: string;
  description: string;
}

export const DRAGON_TIERS: DragonTier[] = [
  {
    level: 1,
    title: 'Ember Hatchling',
    badge: '🥚🔥',
    minXp: 0,
    maxXp: 500,
    auraColor: 'from-amber-500 to-orange-500',
    description: 'A newly awakened flame spirit discovering the power of physical discipline.'
  },
  {
    level: 2,
    title: 'Flame Drake',
    badge: '🦎🔥',
    minXp: 500,
    maxXp: 1500,
    auraColor: 'from-orange-500 to-red-500',
    description: 'Its scales harden into molten obsidian with each completed session.'
  },
  {
    level: 3,
    title: 'Molten Wyvern',
    badge: '🐉🔥',
    minXp: 1500,
    maxXp: 3500,
    auraColor: 'from-red-500 via-orange-500 to-amber-400',
    description: 'Winged fury capable of immense power output and explosive progressive overload.'
  },
  {
    level: 4,
    title: 'Apex Fire Dragon',
    badge: '🐲⚡',
    minXp: 3500,
    maxXp: 7000,
    auraColor: 'from-red-600 via-rose-500 to-orange-400',
    description: 'An elite apex predator. Training consistency is etched into its primordial fire.'
  },
  {
    level: 5,
    title: 'Inferno Dragon Sovereign',
    badge: '👑🐉',
    minXp: 7000,
    maxXp: 15000,
    auraColor: 'from-amber-400 via-orange-500 to-red-600',
    description: 'Legendary sovereign of iron and fire. Master of ultimate human physical peak performance.'
  },
];

export const DRAGON_APPEARANCES: DragonAppearance[] = [
  {
    id: 'app-ember',
    name: 'Ember Core',
    badge: '🥚🔥',
    minTier: 1,
    description: 'Classic glowing ember dragon with soft golden-orange sparks.',
    unlocked: true,
    colorGradient: 'from-amber-500 to-orange-600'
  },
  {
    id: 'app-obsidian',
    name: 'Obsidian Blaze',
    badge: '🦎🖤',
    minTier: 2,
    description: 'Dark carbon scales with glowing volcanic fissures along the spine.',
    unlocked: false,
    colorGradient: 'from-zinc-900 via-red-950 to-orange-600'
  },
  {
    id: 'app-crimson-wyvern',
    name: 'Crimson Fury',
    badge: '🐉🩸',
    minTier: 3,
    description: 'Deep crimson hyper-aerodynamic form with searing heat vents.',
    unlocked: false,
    colorGradient: 'from-red-600 via-rose-600 to-amber-500'
  },
  {
    id: 'app-solar-apex',
    name: 'Solar Monarch',
    badge: '🐲✨',
    minTier: 4,
    description: 'Blinding white-gold coronal flames that radiate pure explosive energy.',
    unlocked: false,
    colorGradient: 'from-amber-300 via-orange-500 to-yellow-600'
  },
  {
    id: 'app-inferno-king',
    name: 'Void Sovereign',
    badge: '👑🐉',
    minTier: 5,
    description: 'Cosmic void dragon crowned in eternal molten plasma.',
    unlocked: false,
    colorGradient: 'from-purple-900 via-red-600 to-amber-400'
  }
];

export function calculateDragonStats(
  workouts: WorkoutSession[],
  dailySteps: Record<string, number> = {},
  bonusXp: number = 0
) {
  // 1. Calculate XP with strict one-time award per workout
  let totalXp = bonusXp;

  // Workouts & Sets XP
  workouts.forEach((w) => {
    if (w.completed || (w.durationMinutes && w.durationMinutes > 0)) {
      totalXp += 150; // Base workout XP
      w.exercises.forEach((ex) => {
        const completedSets = ex.sets.filter((s) => s.completed).length;
        totalXp += completedSets * 15; // Set XP
      });
    }
  });

  // Steps XP (25 XP per 1,000 steps)
  Object.values(dailySteps).forEach((steps) => {
    totalXp += Math.floor((steps || 0) / 1000) * 25;
  });

  // Base starter XP so user starts at level 1 with visible progress
  totalXp = Math.max(120, totalXp);

  // 2. Identify Current Tier
  let currentTier = DRAGON_TIERS[0];
  for (const tier of DRAGON_TIERS) {
    if (totalXp >= tier.minXp) {
      currentTier = tier;
    }
  }

  const isMaxTier = currentTier.level === DRAGON_TIERS.length;
  const levelRange = isMaxTier
    ? 5000
    : currentTier.maxXp - currentTier.minXp;
  const xpIntoLevel = totalXp - currentTier.minXp;
  const levelProgressPct = Math.min(
    100,
    Math.round((xpIntoLevel / levelRange) * 100)
  );

  // 3. Calculate Streak Days
  const uniqueDates = Array.from(
    new Set(workouts.filter((w) => w.completed || w.durationMinutes).map((w) => w.date))
  ).sort().reverse();

  let streak = 0;
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (uniqueDates.length > 0) {
    const hasToday = uniqueDates.includes(todayStr);
    const hasYesterday = uniqueDates.includes(yesterdayStr);

    if (hasToday || hasYesterday) {
      streak = 1;
      let checkDate = new Date(hasToday ? todayStr : yesterdayStr);
      for (let i = 1; i < 365; i++) {
        checkDate.setDate(checkDate.getDate() - 1);
        const checkStr = checkDate.toISOString().split('T')[0];
        if (uniqueDates.includes(checkStr)) {
          streak++;
        } else {
          break;
        }
      }
    }
  }

  // If no workouts yet, provide default initial streak of 1 day for today
  if (streak === 0 && workouts.length > 0) streak = 1;

  return {
    totalXp,
    currentTier,
    nextTier: isMaxTier ? null : DRAGON_TIERS[currentTier.level],
    levelProgressPct,
    xpIntoLevel,
    xpRequiredForNext: isMaxTier ? 0 : currentTier.maxXp - totalXp,
    streakDays: streak,
  };
}

export function evaluateAchievements(
  workouts: WorkoutSession[],
  prs: PersonalRecord[],
  streakDays: number,
  totalXp: number
): AchievementBadge[] {
  const totalVolumeKg = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
  const totalCompleted = workouts.filter(w => w.completed).length;

  const maxBench = prs.find(p => p.exerciseName.toLowerCase().includes('bench'))?.maxWeightKg || 0;
  const maxSquat = prs.find(p => p.exerciseName.toLowerCase().includes('squat'))?.maxWeightKg || 0;
  const maxDeadlift = prs.find(p => p.exerciseName.toLowerCase().includes('deadlift'))?.maxWeightKg || 0;

  return [
    {
      id: 'first-blood',
      title: 'First Ignition',
      description: 'Log and complete your first gym or home session.',
      icon: '🔥',
      category: 'consistency',
      progress: Math.min(1, totalCompleted),
      maxProgress: 1,
      unlockedAt: totalCompleted >= 1 ? 'Unlocked' : undefined,
      xpReward: 100
    },
    {
      id: 'century-lifter',
      title: 'Century Club (100kg PR)',
      description: 'Hit a 100kg+ personal record on Squat, Bench, or Deadlift.',
      icon: '🏋️‍♂️',
      category: 'strength',
      progress: Math.min(100, Math.max(maxBench, maxSquat, maxDeadlift)),
      maxProgress: 100,
      unlockedAt: (maxBench >= 100 || maxSquat >= 100 || maxDeadlift >= 100) ? 'Unlocked' : undefined,
      xpReward: 250
    },
    {
      id: 'streak-warrior',
      title: 'Iron Consistency (7-Day Streak)',
      description: 'Train or log activity consistently for 7 consecutive days.',
      icon: '⚡',
      category: 'consistency',
      progress: Math.min(7, streakDays),
      maxProgress: 7,
      unlockedAt: streakDays >= 7 ? 'Unlocked' : undefined,
      xpReward: 300
    },
    {
      id: 'volume-beast',
      title: 'Titanium Tonnage (25,000kg)',
      description: 'Accumulate 25,000kg of cumulative training volume.',
      icon: '🛡️',
      category: 'volume',
      progress: Math.min(25000, Math.round(totalVolumeKg)),
      maxProgress: 25000,
      unlockedAt: totalVolumeKg >= 25000 ? 'Unlocked' : undefined,
      xpReward: 400
    },
    {
      id: 'dragon-master',
      title: 'Apex Sovereign Awakening',
      description: 'Earn 3,500+ XP and awaken Tier 4 Apex Fire Dragon.',
      icon: '👑',
      category: 'dragon',
      progress: Math.min(3500, totalXp),
      maxProgress: 3500,
      unlockedAt: totalXp >= 3500 ? 'Unlocked' : undefined,
      xpReward: 500
    }
  ];
}

export function getActiveChallenges(
  workouts: WorkoutSession[],
  dailySteps: Record<string, number> = {}
): FitnessChallenge[] {
  const todayStr = new Date().toISOString().split('T')[0];
  const thisWeekWorkouts = workouts.filter(w => {
    const diff = (Date.now() - new Date(w.date).getTime()) / (1000 * 3600 * 24);
    return diff <= 7 && w.completed;
  });

  const todaySteps = dailySteps[todayStr] || 0;
  const weeklyVolume = thisWeekWorkouts.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);

  return [
    {
      id: 'ch-daily-steps',
      title: 'Daily Footwork Blitz',
      description: 'Reach 8,000 steps today to boost metabolic rate.',
      type: 'daily',
      target: 8000,
      progress: todaySteps,
      unit: 'steps',
      xpReward: 80,
      completed: todaySteps >= 8000,
      claimed: false,
    },
    {
      id: 'ch-weekly-sessions',
      title: 'Triple Fire Commitment',
      description: 'Complete 3 full workouts this week.',
      type: 'weekly',
      target: 3,
      progress: thisWeekWorkouts.length,
      unit: 'sessions',
      xpReward: 200,
      completed: thisWeekWorkouts.length >= 3,
      claimed: false,
    },
    {
      id: 'ch-weekly-volume',
      title: '15,000kg Volume Conquest',
      description: 'Lift a total combined volume of 15,000kg across all sets this week.',
      type: 'weekly',
      target: 15000,
      progress: Math.round(weeklyVolume),
      unit: 'kg',
      xpReward: 350,
      completed: weeklyVolume >= 15000,
      claimed: false,
    }
  ];
}
