import { describe, expect, it } from "vitest";
import { cashRound, fromMinor, toMinor } from "./minor";

describe("minor", () => {
  it("turns dollars into cents and yen into yen", () => {
    expect(toMinor(1.85, 2)).toBe(185);
    expect(toMinor(19.99, 2)).toBe(1999);
    expect(toMinor(185, 0)).toBe(185);
    expect(fromMinor(185, 2)).toBe(1.85);
  });

  it("rounds Canadian cash to the nearest nickel", () => {
    expect(cashRound(1, 5)).toBe(0);
    expect(cashRound(2, 5)).toBe(0);
    expect(cashRound(3, 5)).toBe(5);
    expect(cashRound(7, 5)).toBe(5);
    expect(cashRound(8, 5)).toBe(10);
    expect(cashRound(18507, 5)).toBe(18505);
  });

  it("leaves a one-unit step alone", () => {
    expect(cashRound(18507, 1)).toBe(18507);
  });

  it("rounds cash refunds symmetrically, including ties", () => {
    expect(cashRound(-18507, 5)).toBe(-18505);
    expect(cashRound(-18508, 5)).toBe(-18510);
    expect(cashRound(-15, 10)).toBe(-20);
    expect(cashRound(15, 10)).toBe(20);
  });

  it.each([NaN, Infinity, -Infinity])("rejects the non-finite amount %s", (amount) => {
    expect(() => toMinor(amount, 2)).toThrow(RangeError);
    expect(() => fromMinor(amount, 2)).toThrow(RangeError);
  });

  it.each([-1, 1.5, 7])("rejects the invalid exponent %s", (exponent) => {
    expect(() => toMinor(1, exponent)).toThrow(RangeError);
    expect(() => fromMinor(1, exponent)).toThrow(RangeError);
  });

  it("requires integer minor units and a positive integer cash step", () => {
    expect(() => cashRound(3.5, 5)).toThrow(RangeError);
    for (const step of [0, -1, 2.5]) {
      expect(() => cashRound(3, step)).toThrow(RangeError);
    }
  });
});
