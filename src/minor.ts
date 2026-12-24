// Integer money. A dime is 10 and a yen is 1. Callers pass an exponent, never a currency code,
// so a till can use this with no dataset.

const MAX_EXPONENT = 6;

function assertExponent(exponent: number): void {
  if (!Number.isInteger(exponent) || exponent < 0 || exponent > MAX_EXPONENT) {
    throw new RangeError(`exponent must be an integer from 0 to ${MAX_EXPONENT}`);
  }
}

function assertFinite(amount: number): void {
  if (!Number.isFinite(amount)) throw new RangeError("amount must be finite");
}

/**
 * The minor-unit integer for an amount. 1.85 dollars is 185. A half rounds away from zero,
 * judged on the digits of the number as written: 1.005 dollars is 101.
 *
 * @param amount - A finite amount in major units.
 * @param exponent - The currency's minor-unit digits.
 * @returns The amount in minor units, a whole number.
 * @throws RangeError when the amount or the exponent is out of range, or the answer is past `Number.MAX_SAFE_INTEGER`.
 * @example
 * ```ts
 * import { toMinor } from "@johnmorrisdotca/kinshu";
 *
 * console.log(toMinor(1.85, 2));
 * ```
 */
export function toMinor(amount: number, exponent: number): number {
  assertFinite(amount);
  assertExponent(exponent);
  const scaled = Math.abs(amount) * 10 ** exponent;
  let minor = Math.round(scaled);
  // A product this near a half can round the wrong way (1.005 * 100 is 100.49999999999999), so there, and for the
  // largest amounts, the decimal point is moved in the text instead, which is slower.
  if (Math.abs(scaled - Math.floor(scaled) - 0.5) <= scaled * 4 * Number.EPSILON) {
    const [digits, power = "0"] = String(Math.abs(amount)).split("e");
    const [whole, part = ""] = digits.split(".");
    const text = whole + part;
    const point = whole.length + Number(power) + exponent;
    minor = Number(text.slice(0, Math.max(point, 0)).padEnd(point, "0")) + (text[point] >= "5" ? 1 : 0);
  }
  if (minor > Number.MAX_SAFE_INTEGER) throw new RangeError("amount is too large to count in minor units");
  return amount < 0 && minor !== 0 ? -minor : minor;
}

/**
 * The major-unit amount for a minor-unit integer.
 *
 * @param minor - A whole number of minor units.
 * @param exponent - The currency's minor-unit digits.
 * @returns The amount in major units.
 * @example
 * ```ts
 * import { fromMinor } from "@johnmorrisdotca/kinshu";
 *
 * console.log(fromMinor(185, 2));
 * ```
 */
export function fromMinor(minor: number, exponent: number): number {
  assertFinite(minor);
  assertExponent(exponent);
  return minor / 10 ** exponent;
}

/**
 * Rounds a minor-unit integer to the nearest cash step. Canada's step is 5, so 2 rounds
 * down to 0 and 3 rounds up to 5. A step of 1 leaves the amount as it is.
 *
 * @param minor - A whole number of minor units.
 * @param increment - The cash step in minor units.
 * @returns The amount rounded to the nearest step.
 * @example
 * ```ts
 * import { cashRound } from "@johnmorrisdotca/kinshu";
 *
 * console.log(cashRound(10002, 5));
 * ```
 */
export function cashRound(minor: number, increment: number): number {
  if (!Number.isSafeInteger(minor)) throw new RangeError("minor must be a safe integer");
  if (!Number.isInteger(increment) || increment < 1) throw new RangeError("increment must be a positive integer");
  if (increment === 1) return minor + 0;
  const absolute = Math.abs(minor);
  const remainder = absolute % increment;
  const towardZero = absolute - remainder;
  const rounded = remainder * 2 >= increment ? towardZero + increment : towardZero;
  return minor < 0 && rounded !== 0 ? -rounded : rounded;
}
