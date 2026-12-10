/**
 * Number utility functions
 */

/**
 * Format a number as currency (INR)
 */
export function formatCurrency(amount: number, currency = 'INR'): string {
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a number as percentage
 */
export function formatPercentage(value: number, decimals = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Round a number to specified decimal places
 */
export function roundTo(num: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

/**
 * Clamp a number between min and max
 */
export function clamp(num: number, min: number, max: number): number {
  return Math.min(Math.max(num, min), max);
}

/**
 * Calculate percentage
 */
export function percentage(part: number, total: number): number {
  if (total === 0) return 0;
  return (part / total) * 100;
}

/**
 * Calculate GST (18%) on an amount
 */
export function calculateGST(amount: number, gstRate = 18): { cgst: number; sgst: number; total: number } {
  const totalGST = roundTo((amount * gstRate) / 100, 2);
  const cgst = roundTo(totalGST / 2, 2);
  const sgst = roundTo(totalGST / 2, 2);
  return { cgst, sgst, total: roundTo(amount + totalGST, 2) };
}

/**
 * Generate a random number between min and max
 */
export function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Convert words to number (simple Indian format)
 */
export function wordsToNumber(words: string): number {
  const wordMap: Record<string, number> = {
    'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4,
    'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9,
    'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13,
    'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
    'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30,
    'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70,
    'eighty': 80, 'ninety': 90, 'hundred': 100, 'thousand': 1000,
    'lakh': 100000, 'lakhs': 100000, 'crore': 10000000, 'crores': 10000000,
  };
  const lowerWords = words.toLowerCase().split(/[\s-]+/);
  let result = 0;
  let current = 0;

  for (const word of lowerWords) {
    if (word === 'and') continue;
    const value = wordMap[word];
    if (value === undefined) continue;

    if (value === 100) {
      current *= 100;
    } else if (value >= 1000) {
      current *= value;
      result += current;
      current = 0;
    } else {
      current += value;
    }
  }
  return result + current;
}
