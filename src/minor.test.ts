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

describe("minor, the digits as written", () => {
  it.each([[1.005, 101], [2.675, 268], [1.0049, 100], [-1.005, -101], [0.125, 13], [-0.125, -13], [1e-7, 0]])("counts %s in cents", (amount, minor) => {
    expect(toMinor(amount, 2)).toBe(minor);
  });

  it("rounds the largest amounts by their digits too", () => {
    expect(toMinor(Number("471682455308.30005"), 4)).toBe(4716824553083001);
    expect(toMinor(Number("-3894299772624.4004"), 3)).toBe(-3894299772624400);
    expect(toMinor(Number("45035996273704.965"), 2)).toBe(4503599627370497);
  });

  it("never answers minus zero", () => {
    expect(toMinor(-0.001, 2)).toBe(0);
    expect(toMinor(-0, 2)).toBe(0);
    expect(cashRound(-1, 5)).toBe(0);
    expect(cashRound(-0, 1)).toBe(0);
  });

  it("refuses an amount that cannot be counted to the minor unit", () => {
    expect(toMinor(Number.MAX_SAFE_INTEGER, 0)).toBe(Number.MAX_SAFE_INTEGER);
    expect(() => toMinor(Number("90071992547409.93"), 2)).toThrow(RangeError);
    expect(() => toMinor(1e308, 2)).toThrow(RangeError);
    expect(() => toMinor(-1e21, 0)).toThrow(RangeError);
    expect(() => cashRound(2 ** 60, 100)).toThrow(RangeError);
  });
});
