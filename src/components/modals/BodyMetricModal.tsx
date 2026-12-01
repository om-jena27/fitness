import React, { useState } from 'react';
import { X, Scale, Calendar, Check } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';

interface BodyMetricModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BodyMetricModal: React.FC<BodyMetricModalProps> = ({ isOpen, onClose }) => {
  const { addBodyMetric, selectedDate } = useFitness();
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [waist, setWaist] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    addBodyMetric({
      date: selectedDate,
      weightKg: Number(weight),
      bodyFatPct: bodyFat ? Number(bodyFat) : undefined,
      waistCm: waist ? Number(waist) : undefined,
      notes: notes.trim() || undefined,
    });

    setWeight('');
    setBodyFat('');
    setWaist('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl glass-panel-elevated border border-white/10 shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Log Body Weight</h2>
              <p className="text-xs text-slate-400">Track morning weigh-in & measurements</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Scale Weight (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              required
              placeholder="e.g. 78.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-4 py-3 rounded-xl glass-input text-base font-mono font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Body Fat % (Optional)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 15.0"
                value={bodyFat}
                onChange={(e) => setBodyFat(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Waist (cm) (Optional)
              </label>
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 82.0"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Notes
            </label>
            <input
              type="text"
              placeholder="e.g. Fasted, post-workout, good sleep"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/30 hover:opacity-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
