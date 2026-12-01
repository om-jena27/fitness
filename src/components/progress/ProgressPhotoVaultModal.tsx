import React, { useState, useRef } from 'react';
import { X, Camera, Plus, Trash2, Sliders, Calendar, Scale, Sparkles, Image as ImageIcon } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { ProgressPhoto } from '../../types/fitness';

interface ProgressPhotoVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProgressPhotoVaultModal: React.FC<ProgressPhotoVaultModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { progressPhotos, addProgressPhoto, deleteProgressPhoto, userProfile } = useFitness();
  const [activeTab, setActiveTab] = useState<'compare' | 'gallery'>('compare');
  
  // Slider state
  const [sliderPos, setSliderPos] = useState<number>(50); // 0 to 100%
  const [beforeId, setBeforeId] = useState<string>('');
  const [afterId, setAfterId] = useState<string>('');

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadPose, setUploadPose] = useState<'front' | 'side' | 'back'>('front');
  const [uploadWeight, setUploadWeight] = useState<number>(userProfile.weightKg);
  const [uploadNotes, setUploadNotes] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Handle image upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        addProgressPhoto({
          date: new Date().toISOString().split('T')[0],
          dataUrl,
          pose: uploadPose,
          weightKg: uploadWeight,
          notes: uploadNotes || undefined,
        });
        setIsUploading(false);
        setUploadNotes('');
      }
    };
    reader.readAsDataURL(file);
  };

  // Default Before & After selections
  const sortedPhotos = [...progressPhotos].sort((a, b) => a.date.localeCompare(b.date));
  const beforePhoto = sortedPhotos.find(p => p.id === beforeId) || sortedPhotos[0];
  const afterPhoto = sortedPhotos.find(p => p.id === afterId) || sortedPhotos[sortedPhotos.length - 1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto glass-panel-elevated rounded-3xl p-5 border border-orange-500/40 shadow-2xl space-y-4 mobile-scroll">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Physique Photo Vault
              </h2>
              <p className="text-[11px] text-slate-400">Before & After Slider & Body Transformation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all tap-bounce"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-black/40 border border-white/5 text-xs font-bold">
          <button
            onClick={() => setActiveTab('compare')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'compare'
                ? 'bg-orange-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Before & After Slider
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'gallery'
                ? 'bg-orange-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Gallery ({progressPhotos.length})
          </button>
        </div>

        {/* Compare Tab with Interactive Split Slider */}
        {activeTab === 'compare' && (
          <div className="space-y-4">
            {progressPhotos.length < 2 ? (
              <div className="p-8 rounded-3xl bg-white/5 border border-white/5 text-center space-y-3">
                <ImageIcon className="w-10 h-10 text-orange-400 mx-auto opacity-70" />
                <h4 className="text-sm font-bold text-white">Compare Your Transformation</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Add at least 2 progress photos to unlock the interactive Before & After split comparison slider!
                </p>
                <button
                  onClick={() => setIsUploading(true)}
                  className="px-4 py-2 rounded-2xl bg-orange-500 text-white font-bold text-xs tap-bounce shadow-lg shadow-orange-500/30"
                >
                  + Add First Snapshot
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Photo Selectors */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">
                      BEFORE PHOTO:
                    </label>
                    <select
                      value={beforePhoto?.id}
                      onChange={(e) => setBeforeId(e.target.value)}
                      className="w-full p-2 rounded-xl glass-input text-xs font-bold"
                    >
                      {sortedPhotos.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#120B0B]">
                          {p.date} • {p.pose} ({p.weightKg ? `${p.weightKg}kg` : ''})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">
                      AFTER PHOTO:
                    </label>
                    <select
                      value={afterPhoto?.id}
                      onChange={(e) => setAfterId(e.target.value)}
                      className="w-full p-2 rounded-xl glass-input text-xs font-bold"
                    >
                      {sortedPhotos.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#120B0B]">
                          {p.date} • {p.pose} ({p.weightKg ? `${p.weightKg}kg` : ''})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Interactive Split Slider Container */}
                <div className="relative w-full h-80 rounded-3xl overflow-hidden border border-orange-500/40 select-none bg-black">
                  {/* After Image (Background) */}
                  <img
                    src={afterPhoto?.dataUrl}
                    alt="After Transformation"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-bold text-orange-400 border border-orange-500/40">
                    AFTER: {afterPhoto?.date} ({afterPhoto?.weightKg} kg)
                  </div>

                  {/* Before Image (Foreground with Clip Path) */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${sliderPos}%` }}
                  >
                    <img
                      src={beforePhoto?.dataUrl}
                      alt="Before Transformation"
                      className="absolute inset-0 w-full h-full object-cover max-w-none"
                      style={{ width: '100%', minWidth: '380px' }}
                    />
                    <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/40">
                      BEFORE: {beforePhoto?.date} ({beforePhoto?.weightKg} kg)
                    </div>
                  </div>

                  {/* Draggable Divider Line */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 via-orange-500 to-red-500 cursor-ew-resize shadow-[0_0_10px_rgba(249,115,22,0.8)]"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-xl border-2 border-white text-[10px] font-black pointer-events-none">
                      ◀ ▶
                    </div>
                  </div>

                  {/* Hidden full range input for smooth touch/drag */}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full z-20"
                  />
                </div>

                <p className="text-center text-[11px] text-slate-400">
                  Drag the slider left and right to inspect muscle definition and changes!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">Logged Snapshots</span>
              <button
                onClick={() => setIsUploading(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500/20 text-orange-300 border border-orange-500/40 text-xs font-bold tap-bounce"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload New</span>
              </button>
            </div>

            {progressPhotos.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white/5 text-center text-xs text-slate-400">
                No physique photos saved yet. Tap <strong className="text-orange-400">Upload New</strong> to take your first photo!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {progressPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-2xl overflow-hidden glass-panel border border-white/10 group relative"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.pose}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-2.5 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white capitalize">{photo.pose}</span>
                        {photo.weightKg && (
                          <span className="text-orange-400 font-mono text-[11px] font-bold">
                            {photo.weightKg} kg
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono">{photo.date}</p>
                      {photo.notes && (
                        <p className="text-[10px] text-slate-300 italic truncate">{photo.notes}</p>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        if (confirm('Delete this progress photo?')) deleteProgressPhoto(photo.id);
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-xl bg-black/70 text-rose-400 opacity-90 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Upload Form Modal */}
        {isUploading && (
          <div className="p-4 rounded-3xl bg-black/60 border border-orange-500/50 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-white">Add New Physique Snapshot</h4>
              <button
                onClick={() => setIsUploading(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Pose Angle</label>
                <select
                  value={uploadPose}
                  onChange={(e) => setUploadPose(e.target.value as any)}
                  className="w-full p-2 rounded-xl glass-input text-xs font-bold"
                >
                  <option value="front" className="bg-[#120B0B]">Front View</option>
                  <option value="side" className="bg-[#120B0B]">Side View</option>
                  <option value="back" className="bg-[#120B0B]">Back View</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Current Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={uploadWeight}
                  onChange={(e) => setUploadWeight(parseFloat(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl glass-input text-xs font-bold"
                />
              </div>
            </div>

            <input
              type="text"
              placeholder="Notes (e.g. morning fasted, after chest workout)"
              value={uploadNotes}
              onChange={(e) => setUploadNotes(e.target.value)}
              className="w-full p-2 rounded-xl glass-input text-xs"
            />

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 tap-bounce"
            >
              <Camera className="w-4 h-4" />
              <span>Choose Photo or Take Picture</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProgressPhotoVaultModal;
