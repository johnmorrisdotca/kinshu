import { countries } from "@johnmorrisdotca/kuni";
import { describe, expect, it } from "vitest";
import { accepted, bitcoinLaws, breakdown, CASH, cashBreakdown, fromMinor, isCurrencyCode, quote } from "./index";
import { parts } from "./parts";
import { bitcoinLaw } from "./bitcoin";
import { currencies, currency } from "./currency";
import { currenciesOf, tender } from "./places";

describe("currencies", () => {
  it("covers every tender currency Kuni records, not only the first eight", () => {
    expect(currencies().length).toBeGreaterThan(100);
    expect(currency("JPY")?.name.en).toBe("Japanese Yen");
    expect(currency("JPY")?.name.fr).toBe("yen japonais");
    expect(currency("USD")?.name.fr).toBe("dollar américain");
    expect(currency("CAD")?.name.fr).toBe("dollar canadien");
    expect(currency("JPY")?.exponent).toBe(0);
    expect(currency("BHD")?.exponent).toBe(3);
    expect(currency("nope")).toBeNull();
  });

  it("puts the yen in Japan only and the dollar in many places", () => {
    expect(tender("JPY")).toEqual(["JP"]);
    expect(tender("USD")).toContain("US");
    expect(tender("USD")).toContain("EC");
    expect(tender("USD").length).toBeGreaterThan(10);
    expect(tender("EUR").length).toBeGreaterThan(20);
    expect(tender("USD")).not.toContain("KH");
  });

  it("reads a place back to the currencies that are legal tender there", () => {
    expect(currenciesOf("JP")).toEqual(["JPY"]);
    expect(currenciesOf("EC")).toEqual(["USD"]);
    expect(currenciesOf("PA")).toEqual(["PAB", "USD"]);
    expect(currenciesOf("HT")).toEqual(["HTG", "USD"]);
    expect(currenciesOf("ZW")).toEqual(["USD", "ZWG"]);
    expect(currenciesOf("AQ")).toEqual([]);
    expect(currenciesOf("nope")).toEqual([]);
  });

  it("preserves the current tender list from Kuni in both directions", () => {
    for (const { alpha2, currency: codes } of countries()) {
      expect(currenciesOf(alpha2.toLowerCase()), alpha2).toEqual([...(codes ?? [])].sort());
    }
    for (const item of currencies()) {
      expect(isCurrencyCode(item.code.toLowerCase())).toBe(true);
      expect(item.name.en).not.toBe("");
      expect(item.name.ja).not.toBe("");
      expect(item.name.fr).not.toBe("");
      for (const place of item.tender) {
        expect(currenciesOf(place), `${place} / ${item.code}`).toContain(item.code);
      }
    }
  });

  it("uses case-insensitive codes and keeps unknown codes out of lookups", () => {
    expect(isCurrencyCode("jp")).toBe(false);
    expect(quote("cad")?.cash?.code).toBe("CAD");
    expect(quote("zzz")).toBeNull();
    expect(tender("zzz")).toEqual([]);
    expect(accepted("usd")).toEqual([]);
    expect(cashBreakdown(1, "zzz")).toBeNull();
  });
});

describe("cash", () => {
  it("rounds 185.07 Canadian dollars to a nickel and names the notes", () => {
    const result = cashBreakdown(185.07, "CAD");
    expect(result?.exactMinor).toBe(18507);
    expect(result?.cashMinor).toBe(18505);
    expect(result?.parts).toEqual({ sign: "$", whole: "185", fraction: "07" });
    expect(result?.pieces.map((piece) => [piece.kind, piece.minor, piece.count])).toEqual([
      ["note", 10000, 1],
      ["note", 5000, 1],
      ["note", 2000, 1],
      ["note", 1000, 1],
      ["note", 500, 1],
      ["coin", 5, 1],
    ]);
  });

  it("gives yen no fraction and a 10000 note", () => {
    expect(parts(10000, { symbol: "¥", exponent: 0 })).toEqual({ sign: "¥", whole: "10000", fraction: null });
    const result = cashBreakdown(18500, "JPY");
    expect(result?.pieces.map((piece) => piece.minor)).toEqual([10000, 5000, 1000, 500]);
  });

  it("has no pieces yet for a currency past the first eight", () => {
    expect(quote("BHD")?.cash).toBeNull();
    expect(cashBreakdown(1, "BHD")).toBeNull();
    expect(quote("CHF")?.tender).toEqual(["CH", "LI"]);
  });

  it("preserves the refund sign and counts positive notes and coins", () => {
    expect(cashBreakdown(-5.08, "cad")).toEqual({
      exactMinor: -508,
      cashMinor: -510,
      parts: { sign: "$", whole: "-5", fraction: "08" },
      pieces: [{ kind: "note", minor: 500, count: 1 }, { kind: "coin", minor: 10, count: 1 }],
    });
  });

  it("uses a caller's drawer without changing its order and omits the remainder", () => {
    const drawer = [{ minor: 5, kind: "coin" }, { minor: 20, kind: "note" }] as const;
    expect(breakdown(-47, drawer)).toEqual([
      { minor: 20, kind: "note", count: 2 },
      { minor: 5, kind: "coin", count: 1 },
    ]);
    expect(drawer.map((piece) => piece.minor)).toEqual([5, 20]);
    expect(breakdown(0, drawer)).toEqual([]);
    expect(breakdown(47, [])).toEqual([]);
  });

  it("rejects fractional minor units and invalid drawer denominations", () => {
    expect(() => breakdown(0.5, [])).toThrow(RangeError);
    for (const minor of [0, -5, 2.5]) {
      expect(() => breakdown(10, [{ kind: "coin", minor }])).toThrow(RangeError);
    }
  });
});

describe("bitcoin", () => {
  it("records El Salvador from the 2025 decree and does not invent the rest", () => {
    expect(bitcoinLaw("SV")?.status).toBe("permitted");
    expect(bitcoinLaw("CN")).toBeNull();
    expect(bitcoinLaw("SV")?.source).toMatch(/^https:\/\/www\.jurisprudencia\.gob\.sv\//);
    expect(bitcoinLaws()).toContainEqual(bitcoinLaw("sv"));
  });
});

describe("every cash file", () => {
  it.each(Object.values(CASH))("pays any cash amount of $code with its own pieces", (cash) => {
    const smallest = Math.min(...cash.notes, ...cash.coins);
    expect(cash.increment % smallest).toBe(0);
    for (const minor of [1, 7, 99, 12_345]) {
      const result = cashBreakdown(fromMinor(minor, currency(cash.code)?.exponent ?? 0), cash.code);
      expect(result?.pieces.reduce((sum, piece) => sum + piece.minor * piece.count, 0)).toBe(result?.cashMinor);
    }
  });

  it("refuses a drawer amount that cannot be counted", () => {
    expect(() => breakdown(2 ** 60, [{ kind: "coin", minor: 1 }])).toThrow(RangeError);
  });
});
