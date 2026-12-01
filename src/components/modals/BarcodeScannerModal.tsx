import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Camera, Barcode, Check, AlertCircle, Loader2, 
  Sparkles, Plus, Flame, RefreshCw, Edit3, Image, Upload, ChevronRight
} from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { lookupBarcodeFood, ScannedFoodResult, DEMO_BARCODES } from '../../services/barcodeFoodService';
import { useFitness } from '../../context/FitnessContext';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  defaultMealType = 'breakfast',
}) => {
  const { addMealLog, addCustomFood, selectedDate } = useFitness();

  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [scannedResult, setScannedResult] = useState<ScannedFoodResult | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [mealType, setMealType] = useState(defaultMealType);
  const [servingGrams, setServingGrams] = useState<number>(100);

  // Editable Macro Fields (so users can add or tweak Protein, Carbs, Fat, Calories, Name)
  const [editName, setEditName] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editCalories, setEditCalories] = useState<number>(0);
  const [editProtein, setEditProtein] = useState<number>(0);
  const [editCarbs, setEditCarbs] = useState<number>(0);
  const [editFat, setEditFat] = useState<number>(0);
  const [isEditingMacros, setIsEditingMacros] = useState(false);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scannerContainerId = 'barcode-scanner-view';

  // Sound beep on successful scan
  const playScanBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {}
  };

  const handleBarcodeDetected = async (barcodeText: string) => {
    playScanBeep();
    stopCamera();
    setLoadingProduct(true);
    setCameraError(null);

    const product = await lookupBarcodeFood(barcodeText);
    setLoadingProduct(false);

    if (product) {
      setScannedResult(product);
      setEditName(product.name);
      setEditBrand(product.brand || 'Brand');
      setEditCalories(product.caloriesPer100g);
      setEditProtein(product.proteinPer100g);
      setEditCarbs(product.carbsPer100g);
      setEditFat(product.fatPer100g);

      // Try parsing default serving size grams if present
      const match = product.servingSize.match(/(\d+)\s*g/i);
      setServingGrams(match && match[1] ? Number(match[1]) : 100);
      setIsEditingMacros(false);
    } else {
      // Product not found in database: provide immediate editable card with detected barcode!
      const fallbackResult: ScannedFoodResult = {
        barcode: barcodeText,
        name: 'Packaged Food',
        brand: 'Custom',
        servingSize: '100g',
        caloriesPer100g: 220,
        proteinPer100g: 20,
        carbsPer100g: 15,
        fatPer100g: 5,
      };
      setScannedResult(fallbackResult);
      setEditName('Packaged Food');
      setEditBrand('Custom');
      setEditCalories(220);
      setEditProtein(20);
      setEditCarbs(15);
      setEditFat(5);
      setServingGrams(100);
      setIsEditingMacros(true);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setScannedResult(null);

    try {
      // Prompt for camera access via browser/webview if available
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const testStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
          testStream.getTracks().forEach(t => t.stop());
        } catch (e) {
          console.warn('getUserMedia test warning:', e);
        }
      }

      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(scannerContainerId, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.QR_CODE,
          ],
          verbose: false,
        });
      }

      // Try environment (rear) camera, fallback to first available camera
      try {
        await html5QrCodeRef.current.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 260, height: 180 },
            aspectRatio: 1.33,
          },
          (decodedText) => {
            handleBarcodeDetected(decodedText);
          },
          () => {}
        );
        setScanning(true);
      } catch (camErr) {
        const cameras = await Html5Qrcode.getCameras().catch(() => []);
        if (cameras && cameras.length > 0) {
          const backCam = cameras.find(c => 
            c.label.toLowerCase().includes('back') || 
            c.label.toLowerCase().includes('rear') || 
            c.label.toLowerCase().includes('environment')
          ) || cameras[0];

          await html5QrCodeRef.current.start(
            backCam.id,
            {
              fps: 10,
              qrbox: { width: 260, height: 180 },
              aspectRatio: 1.33,
            },
            (decodedText) => {
              handleBarcodeDetected(decodedText);
            },
            () => {}
          );
          setScanning(true);
        } else {
          throw camErr;
        }
      }
    } catch (err: any) {
      console.warn('Camera start error:', err);
      setScanning(false);
      setCameraError(
        'Live camera stream not active. You can tap "Take Photo with Phone Camera" below, upload an image of the barcode, or enter the numbers manually.'
      );
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (err) {
        console.warn('Camera stop error:', err);
      }
    }
    setScanning(false);
  };

  // Scan from photo taken via phone camera or picked from gallery
  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoadingProduct(true);
      setCameraError(null);
      stopCamera();

      let scanner = html5QrCodeRef.current;
      if (!scanner) {
        scanner = new Html5Qrcode(scannerContainerId, { verbose: false });
        html5QrCodeRef.current = scanner;
      }

      const decodedText = await scanner.scanFile(file, true);
      await handleBarcodeDetected(decodedText);
    } catch (err: any) {
      console.warn('Scan photo error:', err);
      setCameraError(
        'Could not detect barcode from that photo. Make sure the barcode lines are sharp and clear, or enter the numbers manually.'
      );
    } finally {
      setLoadingProduct(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        startCamera();
      }, 300);
      return () => {
        clearTimeout(timer);
        stopCamera();
      };
    } else {
      stopCamera();
      setScannedResult(null);
      setCameraError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Portion multiplier based on serving grams
  const multiplier = (servingGrams || 100) / 100;
  const computedCalories = Math.round(editCalories * multiplier);
  const computedProtein = Number((editProtein * multiplier).toFixed(1));
  const computedCarbs = Number((editCarbs * multiplier).toFixed(1));
  const computedFat = Number((editFat * multiplier).toFixed(1));

  const handleConfirmLog = () => {
    if (!scannedResult) return;

    const finalName = editName.trim() || scannedResult.name || 'Packaged Food';
    const finalBrand = editBrand.trim() || scannedResult.brand || 'Custom';
    const displayName = `${finalName} (${finalBrand})`;

    // 1. Add to Meal Log
    addMealLog({
      date: selectedDate,
      mealType,
      foodId: `scanned-${scannedResult.barcode}`,
      foodName: displayName,
      servings: 1,
      calories: computedCalories,
      protein: computedProtein,
      carbs: computedCarbs,
      fat: computedFat,
    });

    // 2. Also register into offline food library for future search
    addCustomFood({
      name: displayName,
      servingSize: `${servingGrams}g`,
      calories: computedCalories,
      protein: computedProtein,
      carbs: computedCarbs,
      fat: computedFat,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl animate-fadeIn text-slate-100">
      <div className="relative w-full max-w-lg max-h-[92vh] flex flex-col rounded-3xl glass-panel-elevated border border-orange-500/35 shadow-2xl overflow-hidden">
        
        {/* Glow Spheres */}
        <div className="absolute -top-24 -left-24 w-52 h-52 bg-red-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-orange-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 pb-3 border-b border-white/10 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight">Barcode & Food Scanner</h2>
              <p className="text-[11px] text-slate-400">Scan packaged food packets or enter macros</p>
            </div>
          </div>
          <button 
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          
          {/* Target Meal Type Selector */}
          <div className="flex items-center justify-between bg-white/5 p-1 rounded-2xl border border-white/5 text-xs font-semibold">
            {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMealType(m)}
                className={`py-1.5 px-3 rounded-xl capitalize transition-all ${
                  mealType === m 
                    ? 'bg-orange-500 text-white font-bold shadow-md shadow-orange-500/25' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Camera Viewfinder & Scanner Frame */}
          {!scannedResult && (
            <div className="relative rounded-3xl overflow-hidden glass-panel border border-orange-500/40 bg-black min-h-[240px] flex flex-col items-center justify-center">
              {/* HTML5 QR Code Mount Element */}
              <div id={scannerContainerId} className="w-full h-full overflow-hidden" />

              {/* Aiming Laser Reticle Overlay when scanning */}
              {scanning && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <div className="w-64 h-36 border-2 border-orange-400/80 rounded-2xl relative shadow-[0_0_20px_rgba(249,115,22,0.4)]">
                    <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent absolute top-1/2 -translate-y-1/2 animate-pulse" />
                    <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-orange-300" />
                    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-orange-300" />
                    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-orange-300" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-orange-300" />
                  </div>
                  <span className="text-[10px] font-bold text-orange-300 bg-slate-950/80 px-3 py-0.5 rounded-full mt-2 border border-orange-500/30">
                    Align Barcode within box
                  </span>
                </div>
              )}

              {/* Loading Indicator */}
              {loadingProduct && (
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center gap-2.5 z-20">
                  <Loader2 className="w-8 h-8 text-orange-400 animate-spin" />
                  <p className="text-sm font-bold text-white">Looking up nutrition data...</p>
                  <p className="text-xs text-slate-400">Fetching verified calories, protein & macros</p>
                </div>
              )}

              {/* Camera Error / Permission Fallback with Action Buttons */}
              {cameraError && !loadingProduct && (
                <div className="p-4 text-center max-w-sm z-10">
                  <AlertCircle className="w-7 h-7 text-amber-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-300 mb-3 leading-relaxed">{cameraError}</p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={startCamera}
                      className="px-3 py-1.5 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-bold hover:bg-orange-500/30"
                    >
                      Try Camera Again
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/10 flex items-center gap-1"
                    >
                      <Camera className="w-3.5 h-3.5 text-orange-400" />
                      Take Photo
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Dual Actions: Native Phone Camera + Photo Picker */}
          {!scannedResult && (
            <div className="grid grid-cols-2 gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoCapture}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="tap-bounce py-2.5 px-3 rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5"
              >
                <Camera className="w-4 h-4 stroke-[2.5]" />
                <span>Take Photo to Scan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  const fallbackResult: ScannedFoodResult = {
                    barcode: 'CUSTOM-' + Date.now().toString().slice(-6),
                    name: '',
                    brand: '',
                    servingSize: '100g',
                    caloriesPer100g: 200,
                    proteinPer100g: 25,
                    carbsPer100g: 10,
                    fatPer100g: 5,
                  };
                  setScannedResult(fallbackResult);
                  setEditName('');
                  setEditBrand('');
                  setEditCalories(200);
                  setEditProtein(25);
                  setEditCarbs(10);
                  setEditFat(5);
                  setServingGrams(100);
                  setIsEditingMacros(true);
                }}
                className="tap-bounce py-2.5 px-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Edit3 className="w-4 h-4 text-orange-400" />
                <span>Manual Details & Macros</span>
              </button>
            </div>
          )}

          {/* SCANNED PRODUCT PREVIEW & NUTRITION CONFIRMATION CARD */}
          {scannedResult && (
            <div className="p-4 sm:p-5 rounded-3xl glass-panel-elevated border border-orange-500/50 shadow-2xl space-y-4 animate-fadeIn">
              <div className="flex items-start justify-between pb-3 border-b border-white/10">
                <div className="flex-1 mr-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-mono text-[10px] font-bold border border-orange-500/30">
                      BARCODE: {scannedResult.barcode}
                    </span>
                    <button
                      onClick={() => setIsEditingMacros(!isEditingMacros)}
                      className="text-[10px] font-bold text-orange-400 hover:text-orange-300 flex items-center gap-0.5 underline"
                    >
                      <Edit3 className="w-3 h-3" />
                      {isEditingMacros ? 'Hide Edit' : 'Edit Details'}
                    </button>
                  </div>

                  {!isEditingMacros ? (
                    <>
                      <h3 className="text-base sm:text-lg font-black text-white mt-1">
                        {editName || 'Packaged Food'}
                      </h3>
                      <p className="text-xs text-slate-400 font-medium">
                        Brand: <span className="text-slate-200">{editBrand || 'Custom'}</span> • Base: 100g
                      </p>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Food Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Whey Protein"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-2.5 py-1 rounded-xl glass-input text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Brand</label>
                        <input
                          type="text"
                          placeholder="e.g. Optimum"
                          value={editBrand}
                          onChange={(e) => setEditBrand(e.target.value)}
                          className="w-full px-2.5 py-1 rounded-xl glass-input text-xs font-bold"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    setScannedResult(null);
                    startCamera();
                  }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  title="Scan Another"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Portion / Grams Adjuster */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Serving Portion</p>
                  <p className="text-[10px] text-slate-400">Total grams consumed</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setServingGrams(Math.max(10, servingGrams - 25))}
                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 font-bold text-slate-300 text-sm flex items-center justify-center"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="2000"
                    value={servingGrams}
                    onChange={(e) => setServingGrams(Math.max(1, Number(e.target.value)))}
                    className="w-16 py-1 text-center rounded-xl glass-input text-xs font-mono font-bold"
                  />
                  <span className="text-xs font-bold text-slate-400">g</span>
                  <button
                    onClick={() => setServingGrams(servingGrams + 25)}
                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 font-bold text-slate-300 text-sm flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Editable Base Macros per 100g if editing mode is open */}
              {isEditingMacros && (
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-orange-500/30 space-y-2">
                  <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">
                    Edit Base Nutrition (per 100g):
                  </p>
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400">Calories</label>
                      <input
                        type="number"
                        value={editCalories}
                        onChange={(e) => setEditCalories(Math.max(0, Number(e.target.value)))}
                        className="w-full py-1 text-center rounded-lg glass-input text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-red-400">Protein (g)</label>
                      <input
                        type="number"
                        value={editProtein}
                        onChange={(e) => setEditProtein(Math.max(0, Number(e.target.value)))}
                        className="w-full py-1 text-center rounded-lg glass-input text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-orange-400">Carbs (g)</label>
                      <input
                        type="number"
                        value={editCarbs}
                        onChange={(e) => setEditCarbs(Math.max(0, Number(e.target.value)))}
                        className="w-full py-1 text-center rounded-lg glass-input text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-amber-400">Fat (g)</label>
                      <input
                        type="number"
                        value={editFat}
                        onChange={(e) => setEditFat(Math.max(0, Number(e.target.value)))}
                        className="w-full py-1 text-center rounded-lg glass-input text-xs font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Real-time Computed Macros for this Portion */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-red-500/10 via-orange-500/10 to-transparent border border-orange-500/30 text-center">
                <span className="text-[10px] uppercase font-bold text-amber-400 flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  Total Calories ({servingGrams}g)
                </span>
                <div className="my-1 flex items-baseline justify-center gap-1">
                  <span className="text-3xl sm:text-4xl font-mono font-black text-white">
                    {computedCalories}
                  </span>
                  <span className="text-xs text-slate-400 font-bold">kcal</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10 text-center">
                  <div className="p-2 rounded-xl bg-white/5">
                    <p className="text-[10px] uppercase font-bold text-red-400">Protein</p>
                    <p className="text-base font-extrabold font-mono text-white mt-0.5">{computedProtein}g</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5">
                    <p className="text-[10px] uppercase font-bold text-orange-400">Carbs</p>
                    <p className="text-base font-extrabold font-mono text-white mt-0.5">{computedCarbs}g</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5">
                    <p className="text-[10px] uppercase font-bold text-amber-400">Fats</p>
                    <p className="text-base font-extrabold font-mono text-white mt-0.5">{computedFat}g</p>
                  </div>
                </div>
              </div>

              {/* Confirm Button */}
              <button
                onClick={handleConfirmLog}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 active:scale-98 transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                Log to {mealType.toUpperCase()} ({computedCalories} kcal • {computedProtein}g Protein)
              </button>
            </div>
          )}

          {/* Manual Barcode Input & Instant Sample Barcodes */}
          {!scannedResult && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter barcode number (e.g. 888849007421)..."
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => manualCode && handleBarcodeDetected(manualCode)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-all"
                >
                  Lookup
                </button>
              </div>

              {/* Sample Packaged Foods for Instant 1-Tap Testing */}
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-orange-400" />
                  Quick Test Packaged Barcodes:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(DEMO_BARCODES).map((item) => (
                    <button
                      key={item.barcode}
                      onClick={() => handleBarcodeDetected(item.barcode)}
                      className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-orange-500/20 hover:border-orange-500/40 border border-white/10 text-slate-300 text-[11px] font-medium transition-all"
                    >
                      {item.brand}: {item.name.split(' ')[0]} {item.name.split(' ')[1]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
