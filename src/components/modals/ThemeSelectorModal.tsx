import React from 'react';
import { X, Check, Palette, Sparkles } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { APP_THEMES, ThemeId } from '../../types/theme';

interface ThemeSelectorModalProps {
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({ onClose }) => {
  const { theme, setTheme } = useFitness();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="w-full max-w-sm glass-panel-elevated rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-500/15 text-orange-400 border border-orange-500/25">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">App Aura & Theme</h3>
              <p className="text-[10px] text-slate-400">Choose your visual accent identity</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Cards List */}
        <div className="space-y-2">
          {APP_THEMES.map((t) => {
            const isSelected = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTheme(t.id);
                }}
                className={`w-full p-3 rounded-2xl border text-left transition-all tap-bounce flex items-center justify-between ${
                  isSelected
                    ? 'bg-white/[0.08] border-orange-500 shadow-md shadow-orange-500/20'
                    : 'bg-black/40 border-white/5 hover:border-white/15'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{t.icon}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white">{t.name}</h4>
                      {isSelected && (
                        <span className="px-1.5 py-0.2 rounded-full bg-orange-500 text-black text-[9px] font-black">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400">{t.description}</p>
                  </div>
                </div>

                <div 
                  className={`w-6 h-6 rounded-full bg-gradient-to-tr ${t.accentGradient} border border-white/20 shadow-sm shrink-0`}
                />
              </button>
            );
          })}
        </div>

        {/* Done Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xs tap-bounce shadow"
        >
          Apply & Done
        </button>

      </div>
    </div>
  );
};
