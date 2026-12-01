import React, { useState, lazy, Suspense } from 'react';
import { X, Search, Plus, Utensils, Flame, Sparkles, Barcode, Camera, Globe, Loader2 } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';
import { FoodItem } from '../../types/fitness';
import { searchGlobalFoodsOnline } from '../../services/globalFoodSearchService';

const BarcodeScannerModal = lazy(() => import('./BarcodeScannerModal').then(m => ({ default: m.BarcodeScannerModal })));

interface FoodLoggerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export const FoodLoggerModal: React.FC<FoodLoggerModalProps> = ({
  isOpen,
  onClose,
  initialMealType = 'breakfast',
}) => {
  const { foods, addMealLog, addCustomFood, selectedDate } = useFitness();
  const [mealType, setMealType] = useState(initialMealType);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'search' | 'quick' | 'custom'>('search');
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);

  // Online Food Search State
  const [onlineResults, setOnlineResults] = useState<FoodItem[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [hasSearchedOnline, setHasSearchedOnline] = useState(false);

  // Quick Add State
  const [quickCalories, setQuickCalories] = useState('');
  const [quickProtein, setQuickProtein] = useState('');
  const [quickCarbs, setQuickCarbs] = useState('');
  const [quickFat, setQuickFat] = useState('');
  const [quickSugar, setQuickSugar] = useState('');
  const [quickFiber, setQuickFiber] = useState('');
  const [quickName, setQuickName] = useState('');

  // Custom Food State
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Indian Home Cooking');
  const [customServing, setCustomServing] = useState('100g');
  const [customCal, setCustomCal] = useState('');
  const [customP, setCustomP] = useState('');
  const [customC, setCustomC] = useState('');
  const [customF, setCustomF] = useState('');
  const [customSugar, setCustomSugar] = useState('');
  const [customFiber, setCustomFiber] = useState('');

  if (!isOpen) return null;

  const CATEGORIES = [
    'All',
    '🍗 Chicken & Poultry',
    '🐟 Fish & Seafood',
    '🥩 Beef & Steak',
    '🐑 Mutton & Lamb',
    '🥓 Pork & Bacon',
    '🥚 Eggs & Omelettes',
    '🇮🇳 Indian Favorites',
    'Roti & Breads',
    'Dals & Legumes',
    'Rice & Biryani',
    'Paneer & Veg Proteins',
    'Fitness Supplements',
    'Whole Grains & Carbs',
    'Healthy Fats & Nuts',
    'Dairy & Milks',
    'Fruits & Berries',
    'Fast Food & Dining',
    'Beverages',
  ];

  const handleSearchOnline = async () => {
    if (!search.trim()) return;
    setIsSearchingOnline(true);
    setHasSearchedOnline(true);
    try {
      const results = await searchGlobalFoodsOnline(search);
      setOnlineResults(results);
    } catch (err) {
      console.error('Online search failed', err);
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const filteredFoods = foods.filter(f => {
    // Search match
    const q = search.toLowerCase().trim();
    const matchesSearch = !q || 
      f.name.toLowerCase().includes(q) ||
      (f.category && f.category.toLowerCase().includes(q)) ||
      (f.brand && f.brand.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    // Category match
    if (selectedCategory === 'All') return true;
    if (selectedCategory === '🍗 Chicken & Poultry') {
      return f.category === 'Chicken & Poultry' || f.name.toLowerCase().includes('chicken') || f.name.toLowerCase().includes('turkey') || f.name.toLowerCase().includes('duck');
    }
    if (selectedCategory === '🐟 Fish & Seafood') {
      return f.category === 'Fish & Seafood' || f.name.toLowerCase().includes('fish') || f.name.toLowerCase().includes('salmon') || f.name.toLowerCase().includes('tuna') || f.name.toLowerCase().includes('prawn') || f.name.toLowerCase().includes('shrimp') || f.name.toLowerCase().includes('pomfret') || f.name.toLowerCase().includes('crab') || f.name.toLowerCase().includes('lobster') || f.name.toLowerCase().includes('calamari');
    }
    if (selectedCategory === '🥩 Beef & Steak') {
      return f.category === 'Beef & Steak' || f.name.toLowerCase().includes('beef') || f.name.toLowerCase().includes('steak') || f.name.toLowerCase().includes('sirloin') || f.name.toLowerCase().includes('ribeye') || f.name.toLowerCase().includes('brisket');
    }
    if (selectedCategory === '🐑 Mutton & Lamb') {
      return f.category === 'Mutton & Lamb' || f.name.toLowerCase().includes('mutton') || f.name.toLowerCase().includes('lamb') || f.name.toLowerCase().includes('goat') || f.name.toLowerCase().includes('keema');
    }
    if (selectedCategory === '🥓 Pork & Bacon') {
      return f.category === 'Pork & Bacon' || f.name.toLowerCase().includes('pork') || f.name.toLowerCase().includes('bacon') || f.name.toLowerCase().includes('sausage');
    }
    if (selectedCategory === '🥚 Eggs & Omelettes') {
      return f.category === 'Eggs & Omelettes' || f.name.toLowerCase().includes('egg') || f.name.toLowerCase().includes('omelette');
    }
    if (selectedCategory === '🇮🇳 Indian Favorites') {
      return Boolean(f.category?.includes('Indian') || (f as any).isIndian || ['Roti & Breads', 'Dals & Legumes', 'Rice & Biryani', 'South Indian Staples', 'Sabzi & Vegetables', 'Healthy Snacks & Chaat', 'Sweets & Desserts'].includes(f.category || ''));
    }
    return f.category === selectedCategory || f.name.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  const handleSelectFood = (food: FoodItem) => {
    addMealLog({
      date: selectedDate,
      mealType,
      foodId: food.id,
      foodName: food.name,
      servings: 1,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      sugar: food.sugar,
      fiber: food.fiber,
    });
    onClose();
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCalories) return;

    addMealLog({
      date: selectedDate,
      mealType,
      foodId: `quick-${Date.now()}`,
      foodName: quickName.trim() || `${mealType.toUpperCase()} Quick Log`,
      servings: 1,
      calories: Number(quickCalories) || 0,
      protein: Number(quickProtein) || 0,
      carbs: Number(quickCarbs) || 0,
      fat: Number(quickFat) || 0,
      sugar: quickSugar ? Number(quickSugar) : undefined,
      fiber: quickFiber ? Number(quickFiber) : undefined,
    });

    setQuickCalories('');
    setQuickProtein('');
    setQuickCarbs('');
    setQuickFat('');
    setQuickSugar('');
    setQuickFiber('');
    setQuickName('');
    onClose();
  };

  const handleCreateCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customCal) return;

    const created = addCustomFood({
      name: customName.trim(),
      category: customCategory.trim(),
      servingSize: customServing.trim() || '1 serving',
      calories: Number(customCal) || 0,
      protein: Number(customP) || 0,
      carbs: Number(customC) || 0,
      fat: Number(customF) || 0,
      sugar: customSugar ? Number(customSugar) : undefined,
      fiber: customFiber ? Number(customFiber) : undefined,
    });

    handleSelectFood(created);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fadeIn text-slate-100">
        <div className="relative w-full max-w-lg h-[84vh] flex flex-col rounded-3xl glass-panel-elevated border border-white/10 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-5 pb-3 border-b border-white/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Log Nutrition</h2>
                  <p className="text-xs text-slate-400">Barcode scanner & food database</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* User Requested: Barcode Scanner Header Button */}
                <button
                  type="button"
                  onClick={() => setIsBarcodeOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 text-slate-950 font-black text-xs shadow-md shadow-orange-500/20 hover:opacity-95 active:scale-95 transition-all"
                >
                  <Barcode className="w-4 h-4" />
                  <span>Scan Packet</span>
                </button>

                <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Meal Type Selector */}
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/5 text-xs font-semibold">
              {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setMealType(type)}
                  className={`py-1.5 rounded-xl capitalize transition-all ${
                    mealType === type
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Sub Navigation Tabs */}
            <div className="flex items-center gap-1.5 mt-3 text-[11px] overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => setActiveTab('search')}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                  activeTab === 'search' ? 'bg-white/15 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Food Database
              </button>
              <button
                onClick={() => setIsBarcodeOpen(true)}
                className="px-2.5 py-1.5 rounded-xl font-bold whitespace-nowrap bg-orange-500/20 text-orange-300 border border-orange-500/30 flex items-center gap-1 hover:bg-orange-500/30 transition-all"
              >
                <Barcode className="w-3.5 h-3.5" />
                <span>Scan Barcode</span>
              </button>
              <button
                onClick={() => setActiveTab('quick')}
                className={`px-2.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                  activeTab === 'quick' ? 'bg-white/15 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                + Quick Add
              </button>
              <button
                onClick={() => setActiveTab('custom')}
                className={`px-2.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                  activeTab === 'custom' ? 'bg-white/15 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                + Custom Recipe
              </button>
            </div>
          </div>

          {/* Content Tabs */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'search' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search chicken, salmon, steak, roti, eggs, whey, or any food..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleSearchOnline();
                        }
                      }}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs sm:text-sm placeholder-slate-500 font-medium"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSearchOnline}
                    disabled={isSearchingOnline || !search.trim()}
                    className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs shadow-md shadow-cyan-500/20 hover:opacity-95 active:scale-95 transition-all disabled:opacity-40 whitespace-nowrap"
                    title="Search global foods on the internet"
                  >
                    {isSearchingOnline ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    ) : (
                      <Globe className="w-4 h-4 text-slate-950" />
                    )}
                    <span className="hidden sm:inline">Search Web</span>
                  </button>
                </div>

                {/* Indian, Non-Veg & General Category Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                        selectedCategory === cat
                          ? 'bg-gradient-to-r from-red-500 to-orange-500 text-slate-950 shadow-md shadow-orange-500/20'
                          : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Barcode Scan Callout Banner */}
                <div 
                  onClick={() => setIsBarcodeOpen(true)}
                  className="p-3.5 rounded-2xl glass-panel border border-orange-500/40 bg-gradient-to-r from-red-500/15 via-orange-500/15 to-amber-500/15 cursor-pointer hover:border-orange-500/60 transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-orange-500/20 text-orange-300">
                      <Barcode className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Have a food packet or box?</p>
                      <p className="text-[11px] text-slate-300">Scan its barcode to auto-detect protein, carbs, and calories</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-red-500 to-orange-500 text-slate-950 font-black text-xs">
                    Scan
                  </span>
                </div>

                {/* Live Online Internet Results Section */}
                {isSearchingOnline && (
                  <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 text-center flex items-center justify-center gap-2 text-cyan-300 text-xs">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>Searching 3M+ global foods on Open Food Facts internet database...</span>
                  </div>
                )}

                {hasSearchedOnline && onlineResults.length === 0 && !isSearchingOnline && (
                  <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-xs text-slate-400">
                    <p>No extra online results found for "{search}". You can select from the PeakForm catalog below or tap <strong>+ Quick Add</strong>.</p>
                  </div>
                )}

                {onlineResults.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-cyan-500/20">
                    <div className="flex items-center justify-between text-xs font-bold text-cyan-300 px-1">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Online Global Database ({onlineResults.length} foods found)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOnlineResults([])}
                        className="text-[10px] text-slate-400 hover:text-white"
                      >
                        Hide Online
                      </button>
                    </div>

                    <div className="space-y-2">
                      {onlineResults.map((food) => (
                        <div
                          key={food.id}
                          onClick={() => handleSelectFood(food)}
                          className="p-3 rounded-2xl glass-panel border border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-500/[0.08] cursor-pointer flex items-center justify-between transition-all group"
                        >
                          <div className="flex-1 pr-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-bold text-white group-hover:text-cyan-300">
                                {food.name}
                              </p>
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold flex items-center gap-1">
                                <Globe className="w-2.5 h-2.5" />
                                <span>{food.brand || 'Internet Food'}</span>
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Serving: {food.servingSize} • <span className="text-cyan-400 font-mono font-bold">{food.calories} kcal</span>
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-mono flex-wrap">
                              <span className="text-red-400 font-bold">P: {food.protein}g</span>
                              <span>•</span>
                              <span className="text-orange-400 font-bold">C: {food.carbs}g</span>
                              <span>•</span>
                              <span className="text-amber-400 font-bold">F: {food.fat}g</span>
                              {food.fiber !== undefined && (
                                <>
                                  <span>•</span>
                                  <span className="text-emerald-400 font-bold">Fib: {food.fiber}g</span>
                                </>
                              )}
                              {food.sugar !== undefined && (
                                <>
                                  <span>•</span>
                                  <span className="text-pink-400 font-bold">Sug: {food.sugar}g</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 font-bold transition-all">
                            <Plus className="w-4 h-4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Local Food Database List */}
                <div className="space-y-2 mt-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-semibold">
                    <span>PeakForm Pre-Loaded Database ({filteredFoods.length} items)</span>
                    {search.trim().length >= 2 && !isSearchingOnline && (
                      <button
                        type="button"
                        onClick={handleSearchOnline}
                        className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Search Web for "{search}"</span>
                      </button>
                    )}
                  </div>

                  {filteredFoods.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-xs space-y-3">
                      <p>No offline foods found matching "{search}".</p>
                      <button
                        type="button"
                        onClick={handleSearchOnline}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs shadow-md inline-flex items-center gap-1.5"
                      >
                        <Globe className="w-4 h-4" />
                        <span>Search 3M+ Online Global Foods</span>
                      </button>
                    </div>
                  ) : (
                    filteredFoods.map((food) => (
                      <div
                        key={food.id}
                        onClick={() => handleSelectFood(food)}
                        className="p-3 rounded-2xl glass-panel border border-white/5 hover:border-amber-500/30 hover:bg-white/[0.08] cursor-pointer flex items-center justify-between transition-all group"
                      >
                        <div className="flex-1 pr-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-white group-hover:text-amber-300">
                              {food.name}
                            </p>
                            {(food as any).isNonVeg && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 font-bold">
                                🍗 Non-Veg
                              </span>
                            )}
                            {food.category && (
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 text-orange-300 border border-white/5 font-semibold">
                                {food.category}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Serving: {food.servingSize} • <span className="text-amber-400 font-mono font-bold">{food.calories} kcal</span>
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-mono flex-wrap">
                            <span className="text-red-400 font-bold">P: {food.protein}g</span>
                            <span>•</span>
                            <span className="text-orange-400 font-bold">C: {food.carbs}g</span>
                            <span>•</span>
                            <span className="text-amber-400 font-bold">F: {food.fat}g</span>
                            {food.fiber !== undefined && (
                              <>
                                <span>•</span>
                                <span className="text-emerald-400 font-bold">Fib: {food.fiber}g</span>
                              </>
                            )}
                            {food.sugar !== undefined && (
                              <>
                                <span>•</span>
                                <span className="text-pink-400 font-bold">Sug: {food.sugar}g</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-white/5 text-slate-400 group-hover:bg-amber-500 group-hover:text-slate-950 font-bold transition-all">
                          <Plus className="w-4 h-4" />
                        </div>
                      </div>
                    ))
                  )}

                  {/* Online Search Trigger Banner at bottom of results */}
                  {search.trim().length >= 2 && !isSearchingOnline && (
                    <div 
                      onClick={handleSearchOnline}
                      className="p-3.5 rounded-2xl glass-panel border border-cyan-500/30 bg-gradient-to-r from-blue-950/40 via-cyan-950/30 to-slate-900 cursor-pointer hover:border-cyan-400/60 transition-all flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Can't find your specific brand?</p>
                          <p className="text-[11px] text-slate-300">Search 3M+ packaged & restaurant foods online</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs whitespace-nowrap">
                        Search Web
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'quick' && (
              <form onSubmit={handleQuickAdd} className="space-y-3 p-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Food / Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2 Rotis + Dal Tadka, Chicken Biryani"
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Calories (kcal) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 450"
                    value={quickCalories}
                    onChange={(e) => setQuickCalories(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-mono"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-red-400 uppercase mb-1">Protein (g)</label>
                    <input
                      type="number"
                      placeholder="30"
                      value={quickProtein}
                      onChange={(e) => setQuickProtein(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-orange-400 uppercase mb-1">Carbs (g)</label>
                    <input
                      type="number"
                      placeholder="45"
                      value={quickCarbs}
                      onChange={(e) => setQuickCarbs(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-amber-400 uppercase mb-1">Fats (g)</label>
                    <input
                      type="number"
                      placeholder="12"
                      value={quickFat}
                      onChange={(e) => setQuickFat(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-400 uppercase mb-1">Fiber (g) (Opt.)</label>
                    <input
                      type="number"
                      placeholder="e.g. 5"
                      value={quickFiber}
                      onChange={(e) => setQuickFiber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-pink-400 uppercase mb-1">Sugar (g) (Opt.)</label>
                    <input
                      type="number"
                      placeholder="e.g. 2"
                      value={quickSugar}
                      onChange={(e) => setQuickSugar(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 py-3 rounded-2xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/30 hover:opacity-95 active:scale-98 transition-all"
                >
                  Log to {mealType.toUpperCase()}
                </button>
              </form>
            )}

            {activeTab === 'custom' && (
              <form onSubmit={handleCreateCustomFood} className="space-y-3 p-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Food Item / Recipe Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mom's Rajma Chawal with Ghee"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category</label>
                    <input
                      type="text"
                      placeholder="e.g. Roti, Dal, Paneer..."
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Serving Size</label>
                    <input
                      type="text"
                      placeholder="e.g. 1 plate (350g)"
                      value={customServing}
                      onChange={(e) => setCustomServing(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-amber-400 uppercase mb-1">Calories *</label>
                    <input
                      type="number"
                      required
                      placeholder="380"
                      value={customCal}
                      onChange={(e) => setCustomCal(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-red-400 uppercase mb-1">Protein (g)</label>
                    <input
                      type="number"
                      placeholder="28"
                      value={customP}
                      onChange={(e) => setCustomP(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-orange-400 uppercase mb-1">Carbs (g)</label>
                    <input
                      type="number"
                      placeholder="42"
                      value={customC}
                      onChange={(e) => setCustomC(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-amber-400 uppercase mb-1">Fats (g)</label>
                    <input
                      type="number"
                      placeholder="8"
                      value={customF}
                      onChange={(e) => setCustomF(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-400 uppercase mb-1">Fiber (g)</label>
                    <input
                      type="number"
                      placeholder="6"
                      value={customFiber}
                      onChange={(e) => setCustomFiber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-pink-400 uppercase mb-1">Sugar (g)</label>
                    <input
                      type="number"
                      placeholder="3"
                      value={customSugar}
                      onChange={(e) => setCustomSugar(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 py-3 rounded-2xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/30 hover:opacity-95 active:scale-98 transition-all"
                >
                  Save Food & Log
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Barcode Scanner Modal */}
      {isBarcodeOpen && (
        <Suspense fallback={null}>
          <BarcodeScannerModal
            isOpen={isBarcodeOpen}
            onClose={() => {
              setIsBarcodeOpen(false);
              onClose();
            }}
            defaultMealType={mealType}
          />
        </Suspense>
      )}
    </>
  );
};
