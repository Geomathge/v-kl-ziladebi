/**
 * Math utilities for Fraction Calculations (Georgian Localization)
 */

export function getGCD(a: number, b: number): number {
  let tempA = Math.abs(a);
  let tempB = Math.abs(b);
  while (tempB !== 0) {
    const temp = tempB;
    tempB = tempA % tempB;
    tempA = temp;
  }
  return tempA;
}

export interface SimplifiedFraction {
  numerator: number;
  denominator: number;
  isSimplified: boolean;
}

export function simplifyFraction(num: number, den: number): SimplifiedFraction {
  if (den === 0) return { numerator: 0, denominator: 1, isSimplified: false };
  const d = getGCD(num, den);
  const simplifiedNum = num / d;
  const simplifiedDen = den / d;
  return {
    numerator: simplifiedNum,
    denominator: simplifiedDen,
    isSimplified: d > 1,
  };
}

export interface MixedFraction {
  whole: number;
  numerator: number;
  denominator: number;
  isMixed: boolean;
}

export function toMixedFraction(num: number, den: number): MixedFraction {
  if (den === 0) return { whole: 0, numerator: 0, denominator: 1, isMixed: false };
  const whole = Math.floor(num / den);
  const remainder = num % den;

  return {
    whole,
    numerator: remainder,
    denominator: den,
    isMixed: whole > 0 && remainder > 0,
  };
}

/**
 * Format fraction as elegant Georgian announcement text
 */
export function formatFractionText(num: number, den: number): string {
  if (num === 0) return "ცარიელი";
  if (num === den) return "1 მთელი";
  
  // Mixed fractions check
  const mixed = toMixedFraction(num, den);
  if (mixed.isMixed) {
    return `${mixed.whole} მთელი და ${mixed.numerator}/${mixed.denominator}`;
  }
  
  return `${num}/${den}`;
}
