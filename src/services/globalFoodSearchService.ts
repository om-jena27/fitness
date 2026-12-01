import { FoodItem } from '../types/fitness';

export interface OnlineFoodSearchResult extends FoodItem {
  isOnlineResult?: boolean;
}

const cache = new Map<string, FoodItem[]>();

export async function searchGlobalFoodsOnline(query: string): Promise<FoodItem[]> {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery || cleanQuery.length < 2) return [];

  if (cache.has(cleanQuery)) {
    return cache.get(cleanQuery)!;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  const endpoints = [
    `https://world.openfoodfacts.net/api/v2/search?search_terms=${encodeURIComponent(cleanQuery)}&page_size=24`,
    `https://world.openfoodfacts.org/api/v2/search?search_terms=${encodeURIComponent(cleanQuery)}&page_size=24`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'PeakFormFitnessTracker/2.0 (Android; Web)',
        },
      });

      if (!res.ok) continue;

      const data = await res.json();
      if (!data.products || !Array.isArray(data.products) || data.products.length === 0) {
        continue;
      }

      const formatted: FoodItem[] = [];

      for (const p of data.products) {
        const name = p.product_name || p.product_name_en || p.generic_name;
        if (!name || name.trim().length < 2) continue;

        const brand = p.brands ? p.brands.split(',')[0].trim() : undefined;
        const nutriments = p.nutriments || {};

        let kcal = nutriments['energy-kcal_100g'] ?? nutriments['energy-kcal_serving'] ?? nutriments['energy-kcal'] ?? 0;
        if (typeof kcal === 'string') kcal = parseFloat(kcal) || 0;

        if (kcal === 0 && nutriments['energy_100g']) {
          kcal = Math.round(Number(nutriments['energy_100g']) / 4.184);
        }

        let protein = Number(nutriments['proteins_100g'] ?? nutriments['proteins_serving'] ?? nutriments['proteins'] ?? 0);
        let carbs = Number(nutriments['carbohydrates_100g'] ?? nutriments['carbohydrates_serving'] ?? nutriments['carbohydrates'] ?? 0);
        let fat = Number(nutriments['fat_100g'] ?? nutriments['fat_serving'] ?? nutriments['fat'] ?? 0);
        let fiber = nutriments['fiber_100g'] !== undefined ? Number(nutriments['fiber_100g']) : undefined;
        let sugar = nutriments['sugars_100g'] !== undefined ? Number(nutriments['sugars_100g']) : undefined;

        // Skip items with zero nutritional data if any
        if (kcal === 0 && protein === 0 && carbs === 0 && fat === 0) continue;

        const servingStr = p.serving_size || (p.quantity ? p.quantity : '100g');
        const id = `online-${p.code || p._id || Math.random().toString(36).substr(2, 8)}`;

        formatted.push({
          id,
          name: brand ? `${name} (${brand})` : name,
          brand,
          category: p.categories ? p.categories.split(',')[0].trim() : 'Global Food',
          servingSize: servingStr,
          calories: Math.round(kcal),
          protein: Math.round(protein * 10) / 10,
          carbs: Math.round(carbs * 10) / 10,
          fat: Math.round(fat * 10) / 10,
          fiber: fiber !== undefined && !isNaN(fiber) ? Math.round(fiber * 10) / 10 : undefined,
          sugar: sugar !== undefined && !isNaN(sugar) ? Math.round(sugar * 10) / 10 : undefined,
        });
      }

      if (formatted.length > 0) {
        clearTimeout(timeoutId);
        const unique = formatted.filter((item, idx, self) => 
          idx === self.findIndex((t) => t.name.toLowerCase() === item.name.toLowerCase())
        );
        cache.set(cleanQuery, unique);
        return unique;
      }
    } catch (e) {
      // Try next endpoint
    }
  }

  clearTimeout(timeoutId);
  return [];
}
