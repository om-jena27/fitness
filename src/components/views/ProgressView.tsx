import React, { useState, useMemo, lazy, Suspense } from 'react';
import { 
  TrendingUp, Scale, Dumbbell, Award, Plus, Trash2, 
  Calendar, Camera, Trophy, Sparkles, Target, Zap, ArrowUpRight
} from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { BodyMetricModal } from '../modals/BodyMetricModal';

const ProgressPhotoVaultModal = lazy(() =>
  import('../progress/ProgressPhotoVaultModal').then((m) => ({
    default: m.ProgressPhotoVaultModal,
  }))
);

type TimeRange = '7D' | '30D' | '3M' | 'All';
type ChartMetric = 'volume' | 'weight';

export const ProgressView: React.FC = () => {
  const { 
    bodyMetrics, 
    deleteBodyMetric, 
    workouts, 
    habitLogs, 
    personalRecords, 
    progressPhotos, 
    weightUnit 
  } = useFitness();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPhotoVaultOpen, setIsPhotoVaultOpen] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [activeMetric, setActiveMetric] = useState<ChartMetric>('volume');

  // Sort metrics chronologically (descending for history)
  const sortedMetrics = useMemo(() => {
    return [...bodyMetrics].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [bodyMetrics]);

  const latestWeight = sortedMetrics[0]?.weightKg;

  // Total lifted volume in tonnes
  const totalVolumeKg = workouts.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);
  const totalVolumeTonnes = (totalVolumeKg / 1000).toFixed(1);

  // Time range filter days
  const filterDays = timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : timeRange === '3M' ? 90 : 365;

  // Filtered workouts for volume chart
  const chartWorkoutData = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - filterDays);

    const filtered = workouts
      .filter(w => new Date(w.date) >= cutoff && w.completed)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return filtered.map(w => ({
      date: w.date,
      value: w.totalVolumeKg,
      label: new Date(w.date).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })
    }));
  }, [workouts, filterDays]);

  // Filtered weight data for weight chart
  const chartWeightData = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - filterDays);

    const filtered = bodyMetrics
      .filter(m => new Date(m.date) >= cutoff)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return filtered.map(m => ({
      date: m.date,
      value: m.weightKg,
      label: new Date(m.date).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })
    }));
  }, [bodyMetrics, filterDays]);

  const activeChartData = activeMetric === 'volume' ? chartWorkoutData : chartWeightData;

  // Generate SVG path points
  const svgDimensions = { width: 340, height: 120, padding: 15 };
  const chartPoints = useMemo(() => {
    if (activeChartData.length < 2) return null;

    const values = activeChartData.map(d => d.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1;

    const points = activeChartData.map((d, index) => {
      const x = svgDimensions.padding + (index / (activeChartData.length - 1)) * (svgDimensions.width - 2 * svgDimensions.padding);
      const y = svgDimensions.height - svgDimensions.padding - ((d.value - minVal) / range) * (svgDimensions.height - 2 * svgDimensions.padding);
      return { x, y, ...d };
    });

    const pathD = points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
    const fillD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${svgDimensions.height} L ${points[0].x.toFixed(1)} ${svgDimensions.height} Z`;

    return { points, pathD, fillD, minVal, maxVal };
  }, [activeChartData]);

  // Muscle group training frequency (sets completed per muscle zone in past 7 days)
  const muscleFrequency = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const counts: Record<string, number> = {
      Chest: 0,
      Back: 0,
      Legs: 0,
      Shoulders: 0,
      Arms: 0,
      'Core & Abs': 0
    };

    workouts
      .filter(w => new Date(w.date) >= cutoff && w.completed)
      .forEach(w => {
        w.exercises.forEach(ex => {
          const cat = ex.category;
          if (counts[cat] !== undefined) {
            counts[cat] += ex.sets.filter(s => s.completed).length;
          } else if (cat.includes('Chest')) counts.Chest += ex.sets.filter(s => s.completed).length;
          else if (cat.includes('Back')) counts.Back += ex.sets.filter(s => s.completed).length;
          else if (cat.includes('Legs')) counts.Legs += ex.sets.filter(s => s.completed).length;
          else if (cat.includes('Arms')) counts.Arms += ex.sets.filter(s => s.completed).length;
          else counts['Core & Abs'] += ex.sets.filter(s => s.completed).length;
        });
      });

    return Object.entries(counts).map(([name, sets]) => ({ name, sets }));
  }, [workouts]);

  // Progressive Overload Target Recommendation
  const bestPr = personalRecords[0] || {
    exerciseName: 'Barbell Bench Press',
    maxWeightKg: 85,
    repsAtMaxWeight: 5
  };

  return (
    <div className="space-y-4 pb-24">
      
      {/* Header Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-400">Weight</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-mono font-extrabold text-white">
              {latestWeight ?? '--'}
            </span>
            <span className="text-[10px] text-slate-400">{weightUnit}</span>
          </div>
          <span className="text-[9px] text-slate-500 block truncate">Latest Log</span>
        </div>

        <div className="p-3 rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-orange-400">Total Volume</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-mono font-extrabold text-white">
              {totalVolumeTonnes}
            </span>
            <span className="text-[10px] text-slate-400">t</span>
          </div>
          <span className="text-[9px] text-slate-500 block truncate">{workouts.length} Sessions</span>
        </div>

        <div className="p-3 rounded-2xl bg-[#140B0B]/90 border border-white/[0.08] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-amber-400">PRs Hit</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-mono font-extrabold text-white">
              {personalRecords.length}
            </span>
            <span className="text-[10px] text-amber-400">🏆</span>
          </div>
          <span className="text-[9px] text-slate-500 block truncate">Milestones</span>
        </div>
      </div>

      {/* Progressive Overload Next-Session Target Advisor */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1C0D0D] to-[#140B0B] p-4 border border-orange-500/30 shadow-md space-y-2">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-orange-500/20 text-orange-400">
            <Target className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Progressive Overload Target
          </span>
        </div>
        <p className="text-xs text-slate-300">
          Previous baseline on <strong className="text-white">{bestPr.exerciseName}</strong>: {bestPr.maxWeightKg}{weightUnit} × {bestPr.repsAtMaxWeight} reps.
        </p>
        <div className="flex items-center gap-2 pt-1">
          <span className="px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 font-mono font-bold text-xs flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-orange-400" />
            Option A: +2.5 {weightUnit} ({bestPr.maxWeightKg + 2.5}{weightUnit} × {bestPr.repsAtMaxWeight})
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-mono text-xs">
            Option B: +1 rep ({bestPr.maxWeightKg}{weightUnit} × {bestPr.repsAtMaxWeight + 1})
          </span>
        </div>
      </div>

      {/* Interactive Progress Chart Card */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-3">
        {/* Metric & Time Range Switchers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
          <div className="flex gap-1 p-0.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-bold">
            <button
              onClick={() => setActiveMetric('volume')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeMetric === 'volume' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Volume (Overload)
            </button>
            <button
              onClick={() => setActiveMetric('weight')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeMetric === 'weight' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Body Weight
            </button>
          </div>

          <div className="flex gap-1 text-[10px] font-mono">
            {(['7D', '30D', '3M', 'All'] as TimeRange[]).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                  timeRange === r 
                    ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Real Data SVG Line Chart */}
        <div className="relative pt-2">
          {chartPoints ? (
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400 font-mono px-1">
                <span>Peak: {chartPoints.maxVal.toLocaleString()} {activeMetric === 'volume' ? weightUnit : weightUnit}</span>
                <span>Low: {chartPoints.minVal.toLocaleString()} {activeMetric === 'volume' ? weightUnit : weightUnit}</span>
              </div>

              <div className="w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
                  className="w-full h-32 overflow-visible"
                >
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F97316" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Gradient Fill */}
                  <path d={chartPoints.fillD} fill="url(#chartGradient)" />

                  {/* Stroke Line */}
                  <path
                    d={chartPoints.pathD}
                    fill="none"
                    stroke="#F97316"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Data Points */}
                  {chartPoints.points.map((p, i) => (
                    <circle
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r="3.5"
                      className="fill-orange-400 stroke-[#0A0606] stroke-2"
                    />
                  ))}
                </svg>
              </div>

              <div className="flex justify-between text-[9px] text-slate-500 font-mono px-1">
                <span>{chartPoints.points[0]?.label}</span>
                <span>{chartPoints.points[chartPoints.points.length - 1]?.label}</span>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 text-xs">
              Need at least 2 logged data points to plot progression line.
            </div>
          )}
        </div>
      </div>

      {/* Muscle Group Training Frequency (Weekly Sets) */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Muscle Volume Distribution (This Week)
          </span>
          <span className="text-[10px] text-slate-400 font-mono">Sets completed</span>
        </div>

        <div className="space-y-2">
          {muscleFrequency.map((m) => {
            const maxSets = 16;
            const pct = Math.min(100, Math.round((m.sets / maxSets) * 100));
            return (
              <div key={m.name} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-300 font-medium">{m.name}</span>
                  <span className="font-mono text-slate-400 font-bold">{m.sets} sets</span>
                </div>
                <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Physique Photo Vault Launcher Card */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-bold text-white">Physique Photo Vault</h3>
              <span className="px-1.5 py-0.2 rounded bg-orange-500/20 text-orange-300 text-[9px] font-bold">
                {progressPhotos.length} Photos
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              Interactive split slider comparison
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsPhotoVaultOpen(true)}
          className="px-3 py-1.5 rounded-xl bg-orange-500 text-white font-bold text-xs tap-bounce shadow"
        >
          View Slider
        </button>
      </div>

      {/* Personal Records (PRs) Hall of Fame */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Personal Records (PRs)
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            {personalRecords.length} records
          </span>
        </div>

        <div className="space-y-2">
          {personalRecords.map((pr) => (
            <div
              key={pr.id}
              className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-white">{pr.exerciseName}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {pr.repsAtMaxWeight} reps • {pr.date}
                </p>
              </div>

              <div className="text-right">
                <span className="text-sm font-black font-mono text-orange-400">
                  {pr.maxWeightKg} {weightUnit}
                </span>
                <span className="text-[10px] text-amber-300 block font-mono">
                  ~{pr.estimated1RM} {weightUnit} 1RM
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Body Weight Logging Section */}
      <div className="rounded-2xl bg-[#140B0B]/90 p-4 border border-white/[0.08] shadow-md space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-orange-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Weight & Body Metrics Log
            </h3>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[10px] font-bold tap-bounce"
          >
            <Plus className="w-3 h-3" />
            <span>Log Weight</span>
          </button>
        </div>

        {/* History List */}
        <div className="space-y-1.5">
          {sortedMetrics.map((item) => (
            <div
              key={item.id}
              className="p-2 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-white">{item.weightKg} {weightUnit}</span>
                {item.bodyFatPct && (
                  <span className="text-[9px] px-1 rounded bg-orange-500/10 text-orange-300 font-mono">
                    {item.bodyFatPct}% BF
                  </span>
                )}
                <span className="text-[10px] text-slate-500 font-mono">{item.date}</span>
              </div>

              <button
                onClick={() => deleteBodyMetric(item.id)}
                className="text-slate-500 hover:text-red-400 p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <BodyMetricModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {isPhotoVaultOpen && (
        <Suspense fallback={null}>
          <ProgressPhotoVaultModal
            isOpen={isPhotoVaultOpen}
            onClose={() => setIsPhotoVaultOpen(false)}
          />
        </Suspense>
      )}

    </div>
  );
};
