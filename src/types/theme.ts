export type ThemeId = 'solar-flame' | 'cyber-titan' | 'sovereign-gold' | 'bio-emerald' | 'crimson-berserker';

export interface AppTheme {
  id: ThemeId;
  name: string;
  icon: string;
  description: string;
  primaryColor: string;
  accentGradient: string;
  glowColor: string;
  badgeBg: string;
  pillBorder: string;
}

export const APP_THEMES: AppTheme[] = [
  {
    id: 'solar-flame',
    name: 'Solar Flame',
    icon: '🔥',
    description: 'Molten crimson & solar flame orange',
    primaryColor: '#F97316',
    accentGradient: 'from-red-600 via-orange-500 to-amber-400',
    glowColor: 'rgba(249, 115, 22, 0.25)',
    badgeBg: 'bg-orange-500/15 text-orange-300',
    pillBorder: 'border-orange-500/30'
  },
  {
    id: 'cyber-titan',
    name: 'Cyber Titan',
    icon: '⚡',
    description: 'Hyper neon cyan & electric ice blue',
    primaryColor: '#06B6D4',
    accentGradient: 'from-blue-600 via-cyan-500 to-teal-400',
    glowColor: 'rgba(6, 182, 212, 0.25)',
    badgeBg: 'bg-cyan-500/15 text-cyan-300',
    pillBorder: 'border-cyan-500/30'
  },
  {
    id: 'sovereign-gold',
    name: 'Sovereign Gold',
    icon: '👑',
    description: 'Champagne gold & warm luxury bronze',
    primaryColor: '#F59E0B',
    accentGradient: 'from-amber-600 via-yellow-500 to-amber-300',
    glowColor: 'rgba(245, 158, 11, 0.25)',
    badgeBg: 'bg-amber-500/15 text-amber-300',
    pillBorder: 'border-amber-500/30'
  },
  {
    id: 'bio-emerald',
    name: 'Bio-Emerald',
    icon: '🧪',
    description: 'Cyber jade & electric neon lime',
    primaryColor: '#10B981',
    accentGradient: 'from-emerald-600 via-green-500 to-lime-400',
    glowColor: 'rgba(16, 185, 129, 0.25)',
    badgeBg: 'bg-emerald-500/15 text-emerald-300',
    pillBorder: 'border-emerald-500/30'
  },
  {
    id: 'crimson-berserker',
    name: 'Crimson Berserker',
    icon: '🩸',
    description: 'Pure blood ruby red & pitch obsidian',
    primaryColor: '#EF4444',
    accentGradient: 'from-rose-700 via-red-600 to-orange-600',
    glowColor: 'rgba(239, 68, 68, 0.25)',
    badgeBg: 'bg-red-500/15 text-red-300',
    pillBorder: 'border-red-500/30'
  }
];
