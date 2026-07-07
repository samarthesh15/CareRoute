import { StockReport } from './types';

/**
 * Real Time-Series Exponential Smoothing Model for Stock-Out Forecasting
 * Computes daily consumption rates from stock reports and projects days-to-stockout.
 */
export function calculateForecast(reports: StockReport[]): { daysToStockout: number; confidence: number; confidenceLevel: 'Low' | 'Medium' | 'High' } {
  if (reports.length < 2) {
    return { daysToStockout: 30, confidence: 50, confidenceLevel: 'Medium' }; // Default baseline
  }

  // 1. Sort reports chronologically
  const sorted = [...reports].sort((a, b) => new Date(a.reported_at).getTime() - new Date(b.reported_at).getTime());

  // 2. Compute daily consumption rate
  // We look at consecutive reports. If quantity decreased, that is consumption.
  const consumptions: number[] = [];
  const daysBetween: number[] = [];

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];

    const timeDiff = new Date(curr.reported_at).getTime() - new Date(prev.reported_at).getTime();
    const days = Math.max(1, Math.round(timeDiff / (1000 * 60 * 60 * 24)));

    const diff = prev.quantity - curr.quantity;
    if (diff > 0) {
      // Consumption occurred
      consumptions.push(diff / days);
      daysBetween.push(days);
    } else {
      // Stock was replenished or stayed constant
      consumptions.push(0);
      daysBetween.push(days);
    }
  }

  if (consumptions.length === 0) {
    return { daysToStockout: 999, confidence: 90, confidenceLevel: 'High' }; // No stockout detected
  }

  // 3. Simple Exponential Smoothing (SES) on daily consumption rate
  // S_t = alpha * Y_t + (1 - alpha) * S_{t-1}
  const alpha = 0.25; // Smoothing factor
  let smoothedConsumption = consumptions[0];

  for (let i = 1; i < consumptions.length; i++) {
    smoothedConsumption = alpha * consumptions[i] + (1 - alpha) * smoothedConsumption;
  }

  // Cap smoothed consumption at a minimal positive value if there's any history of consumption
  const averageConsumption = consumptions.reduce((sum, val) => sum + val, 0) / consumptions.length;
  if (smoothedConsumption <= 0.01 && averageConsumption > 0) {
    smoothedConsumption = averageConsumption;
  }

  const latestQuantity = sorted[sorted.length - 1].quantity;

  // 4. Calculate Days to Stockout
  let daysToStockout = 999;
  if (smoothedConsumption > 0.05) {
    daysToStockout = Math.max(0, parseFloat((latestQuantity / smoothedConsumption).toFixed(1)));
  }

  // 5. Calculate Confidence (higher with more data points and less volatility)
  const dataWeight = Math.min(100, (sorted.length / 30) * 100); // 30+ reports gives 100% data weight
  
  // Calculate variance of consumptions to assess volatility
  let variance = 0;
  if (consumptions.length > 1) {
    const mean = consumptions.reduce((a, b) => a + b, 0) / consumptions.length;
    const sqDiffs = consumptions.map(v => Math.pow(v - mean, 2));
    variance = sqDiffs.reduce((a, b) => a + b, 0) / sqDiffs.length;
  }
  const volatilityPenalty = Math.min(40, Math.sqrt(variance) * 5); // penalty capped at 40%
  const confidence = Math.max(20, Math.round(dataWeight * 0.7 + (40 - volatilityPenalty)));

  const finalConfidence = Math.min(100, confidence);
  let confidenceLevel: 'Low' | 'Medium' | 'High' = 'Medium';
  if (finalConfidence < 50) {
    confidenceLevel = 'Low';
  } else if (finalConfidence >= 80) {
    confidenceLevel = 'High';
  }

  return {
    daysToStockout: daysToStockout > 365 ? 999 : daysToStockout,
    confidence: finalConfidence,
    confidenceLevel
  };
}
