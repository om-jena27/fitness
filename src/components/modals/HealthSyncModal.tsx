import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, RefreshCw, Check, Smartphone, Activity, 
  Watch, Heart, ShieldCheck, Upload, AlertCircle, ArrowRight
} from 'lucide-react';
import { 
  INITIAL_HEALTH_PROVIDERS, 
  HealthAppProvider, 
  syncFromHealthApps, 
  parseHealthExportFile 
} from '../../services/healthSyncService';
import { useFitness } from '../../context/FitnessContext';

interface HealthSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HealthSyncModal: React.FC<HealthSyncModalProps> = ({ isOpen, onClose }) => {
  const { selectedDate, setSteps, addBodyMetric } = useFitness();

  const [providers, setProviders] = useState<HealthAppProvider[]>(() => {
    const saved = localStorage.getItem('peakform_health_providers');
    return saved ? JSON.parse(saved) : INITIAL_HEALTH_PROVIDERS;
  });

  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const saveProviders = (updated: HealthAppProvider[]) => {
    setProviders(updated);
    localStorage.setItem('peakform_health_providers', JSON.stringify(updated));
  };

  const toggleConnection = (id: string) => {
    const updated = providers.map((p) => {
      if (p.id !== id) return p;
      const nextStatus = !p.connected;
      return {
        ...p,
        connected: nextStatus,
        lastSyncedAt: nextStatus ? `Today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : undefined,
      };
    });
    saveProviders(updated);
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    setSyncResult(null);

    try {
      const data = await syncFromHealthApps();

      // Apply synced data into PeakForm State
      setSteps(selectedDate, data.steps);
      if (data.weightKg) {
        addBodyMetric({
          date: selectedDate,
          weightKg: data.weightKg,
          notes: `Synced from ${data.source}`,
        });
      }

      // Update provider last synced time
      const updated = providers.map((p) => 
        p.connected ? { ...p, lastSyncedAt: data.syncedAt } : p
      );
      saveProviders(updated);

      setSyncResult(
        `Synced ${data.steps.toLocaleString()} steps and ${data.activeCalories} active kcal from ${data.source}!`
      );
    } catch (e) {
      setSyncResult('Failed to sync. Please ensure permissions are enabled.');
    } finally {
      setSyncing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const data = parseHealthExportFile(text);
        if (data.steps) setSteps(selectedDate, data.steps);
        if (data.weightKg) {
          addBodyMetric({
            date: selectedDate,
            weightKg: data.weightKg,
            notes: 'Imported from health export file',
          });
        }
        setSyncResult(`Imported ${data.steps?.toLocaleString()} steps from file!`);
      }
    };
    reader.readAsText(file);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl glass-panel-elevated border border-orange-500/35 shadow-2xl overflow-hidden">
        
        {/* Glow Spheres */}
        <div className="absolute -top-24 -left-24 w-52 h-52 bg-red-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-orange-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-5 pb-3 border-b border-white/10 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">Health Apps & Wearable Sync</h2>
              <p className="text-xs text-slate-400">Sync steps, calories, weight, and workouts</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          
          {/* Quick Action: Sync Now Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/20 via-orange-500/20 to-amber-500/20 border border-orange-500/40 flex items-center justify-between gap-3 shadow-lg">
            <div>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-orange-400" />
                Live Health Sync
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Pulls real-time steps and calories from connected health services.
              </p>
            </div>

            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md shadow-orange-500/30 hover:opacity-95 active:scale-95 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>

          {/* Sync Result Banner */}
          {syncResult && (
            <div className="p-3 rounded-xl bg-orange-500/15 border border-orange-500/35 text-orange-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{syncResult}</span>
            </div>
          )}

          {/* Connected Apps List */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Supported Health Platforms
            </h3>

            {providers.map((p) => (
              <div
                key={p.id}
                className={`p-3.5 rounded-2xl glass-panel border transition-all flex items-center justify-between gap-3 ${
                  p.connected 
                    ? 'border-orange-500/50 bg-orange-500/10' 
                    : 'border-white/10 bg-white/[0.03] opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">{p.name}</span>
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-slate-300 text-[10px] font-mono">
                      {p.platform}
                    </span>
                    {p.connected && (
                      <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 text-[10px] font-bold border border-orange-500/30">
                        Connected
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {p.supportedMetrics.map((metric) => (
                      <span key={metric} className="text-[10px] text-orange-300 bg-white/5 px-2 py-0.5 rounded-md">
                        ✓ {metric}
                      </span>
                    ))}
                    {p.lastSyncedAt && (
                      <span className="text-[10px] text-slate-500 italic ml-auto">
                        Synced: {p.lastSyncedAt}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => toggleConnection(p.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
                    p.connected
                      ? 'bg-white/10 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 border border-white/10'
                      : 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow-md shadow-orange-500/20'
                  }`}
                >
                  {p.connected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            ))}
          </div>

          {/* Import Health Export File (Apple Health / Google Takeout) */}
          <div className="p-4 rounded-2xl glass-panel border border-white/10 space-y-2">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-orange-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Import Health Export File
              </h4>
            </div>
            <p className="text-[11px] text-slate-400">
              Export data from Apple Health, Google Fit (Takeout), or Samsung Health and upload here to import your steps and weights automatically.
            </p>

            <label className="mt-2 w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-orange-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5" />
              Select Health File (.json / .csv / .xml)
              <input
                type="file"
                accept=".json,.csv,.xml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/10 glass-panel flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 text-orange-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            100% On-Device Private Sync
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
