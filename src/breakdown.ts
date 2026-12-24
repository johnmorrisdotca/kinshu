import type { CountedPiece, Piece } from "./types";

/**
 * Counts pieces that sum to a minor-unit amount, largest first. The piece list is the caller's:
 * a till passes its own drawer. Pieces that are not needed are left out. A negative amount counts
 * the same pieces as the positive one. What the pieces cannot make is left out: add up the answer
 * to see it. Largest first suits issued money; an unusual drawer (60 from 50s and 20s) can miss a
 * sum that other counts would make.
 *
 * @param minor - The amount in minor units.
 * @param pieces - The notes and coins at hand.
 * @returns How many of each piece make the amount, largest first.
 * @example
 * ```ts
 * import { breakdown } from "@johnmorrisdotca/kinshu";
 *
 * console.log(breakdown(135, [{ minor: 100, kind: "coin" }, { minor: 25, kind: "coin" }, { minor: 5, kind: "coin" }]));
 * ```
 */
export function breakdown(minor: number, pieces: readonly Piece[]): CountedPiece[] {
  if (!Number.isSafeInteger(minor)) throw new RangeError("minor must be a safe integer");
  let left = Math.abs(minor);
  const ordered = [...pieces].sort((a, b) => b.minor - a.minor);
  const counts: CountedPiece[] = [];
  for (const piece of ordered) {
    if (!Number.isInteger(piece.minor) || piece.minor < 1) throw new RangeError("a piece must be a positive integer of minor units");
    const count = Math.floor(left / piece.minor);
    if (count === 0) continue;
    counts.push({ minor: piece.minor, kind: piece.kind, count });
    left -= count * piece.minor;
  }
  return counts;
}
