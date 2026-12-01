export interface PlateBreakdown {
  targetWeightKg: number;
  barWeightKg: number;
  weightPerSideKg: number;
  actualTotalKg: number;
  remainderKg: number;
  platesPerSide: { weightKg: number; count: number; colorHex: string }[];
}

// Standard IWF / Olympic plate color coding
const PLATE_COLORS: Record<number, string> = {
  25: '#DC2626', // Red
  20: '#2563EB', // Blue (IWF standard blue, or warm for styling)
  15: '#EAB308', // Yellow
  10: '#16A34A', // Green
  5: '#FFFFFF',  // White
  2.5: '#000000', // Black
  1.25: '#94A3B8', // Silver / Slate
};

export function calculateBarbellPlates(
  targetWeightKg: number,
  barWeightKg: number = 20
): PlateBreakdown {
  if (targetWeightKg <= barWeightKg) {
    return {
      targetWeightKg,
      barWeightKg,
      weightPerSideKg: 0,
      actualTotalKg: barWeightKg,
      remainderKg: 0,
      platesPerSide: [],
    };
  }

  let sideWeightRemaining = (targetWeightKg - barWeightKg) / 2;
  const standardPlates = [25, 20, 15, 10, 5, 2.5, 1.25];
  const platesPerSide: { weightKg: number; count: number; colorHex: string }[] = [];

  for (const plate of standardPlates) {
    if (sideWeightRemaining >= plate) {
      const count = Math.floor(sideWeightRemaining / plate);
      platesPerSide.push({
        weightKg: plate,
        count,
        colorHex: PLATE_COLORS[plate] || '#F97316',
      });
      sideWeightRemaining = Number((sideWeightRemaining - count * plate).toFixed(2));
    }
  }

  const platesWeight = platesPerSide.reduce(
    (sum, p) => sum + p.weightKg * p.count,
    0
  );
  const actualTotalKg = barWeightKg + platesWeight * 2;
  const remainderKg = Number((targetWeightKg - actualTotalKg).toFixed(2));

  return {
    targetWeightKg,
    barWeightKg,
    weightPerSideKg: platesWeight,
    actualTotalKg,
    remainderKg,
    platesPerSide,
  };
}
