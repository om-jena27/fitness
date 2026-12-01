import { FoodItem } from '../types/fitness';

export interface ScannedFoodResult {
  barcode: string;
  name: string;
  brand: string;
  servingSize: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g?: number;
  imageUrl?: string;
}

// Built-in offline quick barcodes for instant testing and offline access
export const DEMO_BARCODES: Record<string, ScannedFoodResult> = {
  '888849007421': {
    barcode: '888849007421',
    name: 'Quest Chocolate Chip Cookie Dough Protein Bar',
    brand: 'Quest Nutrition',
    servingSize: '60g (1 bar)',
    caloriesPer100g: 333,
    proteinPer100g: 35.0,
    carbsPer100g: 35.0,
    fatPer100g: 15.0,
    fiberPer100g: 23.3,
  },
  '0048151421040': {
    barcode: '0048151421040',
    name: 'Oats & Honey Crunchy Granola Protein Bar',
    brand: 'Nature Valley',
    servingSize: '42g',
    caloriesPer100g: 452,
    proteinPer100g: 11.9,
    carbsPer100g: 64.3,
    fatPer100g: 16.7,
  },
  '3017620422003': {
    barcode: '3017620422003',
    name: 'Nutella Hazelnut Spread with Cocoa',
    brand: 'Ferrero',
    servingSize: '15g (1 tbsp)',
    caloriesPer100g: 539,
    proteinPer100g: 6.3,
    carbsPer100g: 57.5,
    fatPer100g: 30.9,
  },
  '737628064502': {
    barcode: '737628064502',
    name: 'Organic Rolled Rolled Oats Whole Grain',
    brand: "Bob's Red Mill",
    servingSize: '48g (1/2 cup)',
    caloriesPer100g: 395,
    proteinPer100g: 14.6,
    carbsPer100g: 68.8,
    fatPer100g: 6.2,
    fiberPer100g: 10.4,
  },
  '5449000000996': {
    barcode: '5449000000996',
    name: 'Coca-Cola Zero Sugar',
    brand: 'Coca-Cola',
    servingSize: '330ml (1 can)',
    caloriesPer100g: 1,
    proteinPer100g: 0,
    carbsPer100g: 0,
    fatPer100g: 0,
  }
};

/**
 * Look up a barcode against Open Food Facts API (with fallback)
 */
export async function lookupBarcodeFood(barcode: string): Promise<ScannedFoodResult | null> {
  const cleanCode = barcode.trim();

  // 1. Check local demo catalog first
  if (DEMO_BARCODES[cleanCode]) {
    return DEMO_BARCODES[cleanCode];
  }

  // 2. Query Open Food Facts global API
  try {
    const url = `https://world.openfoodfacts.org/api/v2/product/${cleanCode}.json?fields=product_name,product_name_en,brands,nutriments,serving_size,image_front_small_url`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);

    const data = await res.json();
    if (data.status !== 1 || !data.product) {
      return null;
    }

    const p = data.product;
    const n = p.nutriments || {};

    const name = p.product_name || p.product_name_en || 'Scanned Packaged Food';
    const brand = p.brands || 'Commercial Brand';
    const servingSize = p.serving_size || '100g';

    const caloriesPer100g = Math.round(
      n['energy-kcal_100g'] ?? 
      n['energy-kcal_value'] ?? 
      (n['energy_100g'] ? n['energy_100g'] / 4.184 : 0)
    );

    const proteinPer100g = Number((n['proteins_100g'] ?? n['proteins'] ?? 0).toFixed(1));
    const carbsPer100g = Number((n['carbohydrates_100g'] ?? n['carbohydrates'] ?? 0).toFixed(1));
    const fatPer100g = Number((n['fat_100g'] ?? n['fat'] ?? 0).toFixed(1));
    const fiberPer100g = n['fiber_100g'] ? Number(n['fiber_100g'].toFixed(1)) : undefined;

    return {
      barcode: cleanCode,
      name,
      brand,
      servingSize,
      caloriesPer100g: caloriesPer100g || 150,
      proteinPer100g,
      carbsPer100g,
      fatPer100g,
      fiberPer100g,
      imageUrl: p.image_front_small_url,
    };
  } catch (error) {
    console.warn('Open Food Facts API error, checking fallback', error);
    // If network fails or CORS blocks, return demo bar if matched or structured fallback
    return null;
  }
}
