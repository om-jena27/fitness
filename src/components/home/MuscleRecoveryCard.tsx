import React, { useState } from 'react';
import { Zap, ChevronRight, User, List } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { calculateRecoveryReport } from '../../services/recoveryService';
import { RecoveryDetailModal } from '../modals/RecoveryDetailModal';
import { MuscleHeatmap } from './MuscleHeatmap';

export const MuscleRecoveryCard: React.FC = React.memo(() => {
  const { workouts } = useFitness();
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [displayMode, setDisplayMode] = useState<'heatmap' | 'bars'>('heatmap');

  const report = calculateRecoveryReport(workouts);

  const getStatusBadge = (pct: number) => {
    if (pct >= 85) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    if (pct >= 60) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    return 'text-red-400 bg-red-500/10 border-red-500/20';
  };

  return (
    <>
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.07] shadow-lg space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/25">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white tracking-tight">Muscle Recovery & Volume</h3>
              <p className="text-[10px] text-slate-400">Tissue recovery & training frequency</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Toggle: Heatmap vs Bars */}
            <div className="flex items-center p-0.5 rounded-lg bg-white/5 border border-white/5">
              <button
                type="button"
                onClick={() => setDisplayMode('heatmap')}
                className={`p-1 rounded-md transition-all ${
                  displayMode === 'heatmap' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400'
                }`}
                title="2D Anatomical Heatmap"
              >
                <User className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('bars')}
                className={`p-1 rounded-md transition-all ${
                  displayMode === 'bars' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400'
                }`}
                title="Progress Bars"
              >
                <List className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="text-base font-black font-mono text-white">
                {report.overallScore}%
              </span>
              <span className="text-[9px] text-orange-400 font-bold uppercase">Ready</span>
            </div>
          </div>
        </div>

        {/* Content View: Heatmap or Compact Bars */}
        {displayMode === 'heatmap' ? (
          <MuscleHeatmap muscles={report.muscles} />
        ) : (
          <div className="space-y-2">
            {report.muscles.slice(0, 5).map((m) => (
              <div key={m.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[11px] font-medium text-slate-200">{m.muscle}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] text-slate-400 font-mono">
                      {m.weeklySets} sets
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${getStatusBadge(m.recoveryPct)}`}>
                      {m.recoveryPct}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${m.recoveryPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Link to Full Modal */}
        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
          <span className="text-slate-400 text-[10px] line-clamp-1 max-w-[210px]">{report.headline}</span>
          <button
            onClick={() => setIsDetailOpen(true)}
            className="text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-0.5 tap-bounce whitespace-nowrap"
          >
            <span>Full Analysis</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {isDetailOpen && (
        <RecoveryDetailModal onClose={() => setIsDetailOpen(false)} />
      )}
    </>
  );
});
