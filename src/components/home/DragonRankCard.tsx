import React, { useState } from 'react';
import { Flame, ChevronRight, X, Sparkles, Trophy, Shield, Award } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { 
  calculateDragonStats, 
  DRAGON_TIERS, 
  DRAGON_APPEARANCES, 
  evaluateAchievements, 
  getActiveChallenges 
} from '../../services/dragonGamificationService';
import { DragonLogo } from '../common/DragonLogo';

export const DragonRankCard: React.FC = React.memo(() => {
  const { workouts, dailySteps, personalRecords, bonusXp, claimChallengeXp, claimedChallengeIds } = useFitness();
  const [showRanksModal, setShowRanksModal] = useState(false);
  const [modalTab, setModalTab] = useState<'tiers' | 'appearances' | 'challenges' | 'achievements'>('tiers');

  const stats = calculateDragonStats(workouts, dailySteps, bonusXp);
  const { totalXp, currentTier, nextTier, levelProgressPct, xpRequiredForNext, streakDays } = stats;

  const achievements = evaluateAchievements(workouts, personalRecords, streakDays, totalXp);
  const challenges = getActiveChallenges(workouts, dailySteps);

  return (
    <>
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-lg relative overflow-hidden">
        {/* Subtle Dragon Glow directly behind logo */}
        <div className="absolute top-2 left-2 w-20 h-20 bg-orange-500/10 rounded-full blur-xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-red-600 to-orange-500 p-[1px] shadow-sm flex items-center justify-center">
                <div className="w-full h-full rounded-xl bg-[#0A0606] flex items-center justify-center p-2">
                  <DragonLogo className="w-full h-full text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.4)]" />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded bg-orange-500 text-black font-extrabold text-[8px]">
                LVL {currentTier.level}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  Dragon Evolution
                </span>
                <span className="text-xs">{currentTier.badge}</span>
              </div>
              <h3 className="text-sm font-extrabold text-white tracking-tight">
                {currentTier.title}
              </h3>
            </div>
          </div>

          {/* Elegant, Compact Streak Indicator */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-300">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-xs font-bold text-white">{streakDays}</span>
            <span className="text-[10px] text-orange-400/90 font-medium">d streak</span>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="mt-3 space-y-1 relative z-10">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-300 font-semibold">
              {totalXp.toLocaleString()} <span className="text-orange-400">XP</span>
            </span>
            <span className="text-slate-400 text-[9px]">
              {nextTier ? `${xpRequiredForNext} XP to ${nextTier.title}` : 'Max Sovereign'}
            </span>
          </div>

          <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full transition-all duration-500"
              style={{ width: `${levelProgressPct}%` }}
            />
          </div>
        </div>

        {/* Footer Link */}
        <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-slate-400 relative z-10">
          <span className="truncate pr-2">Consistent workouts & habit checks evolve your dragon</span>
          <button
            onClick={() => setShowRanksModal(true)}
            className="text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-0.5 tap-bounce shrink-0"
          >
            <span>Evolution Hub</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dragon Evolution Hub Modal */}
      {showRanksModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md max-h-[85vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-lg">🐉</span>
                <div>
                  <h3 className="font-extrabold text-white text-base">Dragon Evolution & Perks</h3>
                  <p className="text-[10px] text-slate-400">Progression tiers, challenges & achievements</p>
                </div>
              </div>
              <button 
                onClick={() => setShowRanksModal(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex gap-1 p-1 rounded-xl bg-black/40 border border-white/5 text-[11px] font-bold">
              {(['tiers', 'appearances', 'challenges', 'achievements'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setModalTab(tab)}
                  className={`flex-1 py-1.5 rounded-lg capitalize transition-all ${
                    modalTab === tab 
                      ? 'bg-orange-500 text-white' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tiers Tab */}
            {modalTab === 'tiers' && (
              <div className="space-y-2.5">
                {DRAGON_TIERS.map((tier) => {
                  const isCurrent = tier.level === currentTier.level;
                  const isUnlocked = currentTier.level >= tier.level;

                  return (
                    <div
                      key={tier.level}
                      className={`p-3 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-orange-500/10 border-orange-500/40'
                          : isUnlocked
                          ? 'bg-black/40 border-white/10'
                          : 'bg-black/20 border-white/5 opacity-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{tier.badge}</span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-white">{tier.title}</span>
                              <span className="text-[9px] px-1 rounded bg-white/10 text-slate-300 font-mono">
                                LVL {tier.level}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {tier.minXp.toLocaleString()} - {tier.maxXp.toLocaleString()} XP
                            </span>
                          </div>
                        </div>

                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-500 text-black font-extrabold text-[9px]">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-300 mt-1.5">{tier.description}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Appearances Tab */}
            {modalTab === 'appearances' && (
              <div className="space-y-2.5">
                {DRAGON_APPEARANCES.map((app) => {
                  const unlocked = currentTier.level >= app.minTier;
                  return (
                    <div key={app.id} className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{app.badge}</span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-white">{app.name}</h4>
                            <span className="text-[9px] text-slate-400">Req. Tier {app.minTier}</span>
                          </div>
                          <p className="text-[10px] text-slate-400">{app.description}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        unlocked ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-slate-500'
                      }`}>
                        {unlocked ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Challenges Tab */}
            {modalTab === 'challenges' && (
              <div className="space-y-2.5">
                {challenges.map((ch) => {
                  const isClaimed = claimedChallengeIds.includes(ch.id);
                  return (
                    <div key={ch.id} className="p-3 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[9px] uppercase font-bold text-orange-400 tracking-wider">
                            {ch.type} Challenge
                          </span>
                          <h4 className="text-xs font-bold text-white">{ch.title}</h4>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-400">+{ch.xpReward} XP</span>
                      </div>
                      <p className="text-[10px] text-slate-400">{ch.description}</p>
                      
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] font-mono text-slate-300">
                          {ch.progress} / {ch.target} {ch.unit}
                        </span>
                        {ch.completed ? (
                          isClaimed ? (
                            <span className="text-[10px] font-bold text-slate-400">Claimed ✓</span>
                          ) : (
                            <button
                              onClick={() => claimChallengeXp(ch.id, ch.xpReward)}
                              className="px-2.5 py-1 rounded-lg bg-orange-500 text-white font-extrabold text-[10px] tap-bounce shadow"
                            >
                              Claim XP
                            </button>
                          )
                        ) : (
                          <span className="text-[10px] text-slate-500 font-semibold">In Progress</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Achievements Tab */}
            {modalTab === 'achievements' && (
              <div className="space-y-2">
                {achievements.map((ach) => (
                  <div key={ach.id} className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{ach.icon}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-white">{ach.title}</h4>
                          {ach.unlockedAt && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                              Unlocked
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">{ach.description}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-orange-400">+{ach.xpReward} XP</span>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
});
