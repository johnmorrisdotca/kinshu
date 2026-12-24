import { describe, expect, it } from "vitest";
import {
  bankOfCanadaCadPer,
  bankOfCanadaUrl,
  completeDays,
  europeanCentralBankUrl,
  fetchBankOfCanada,
  fetchEuropeanCentralBank,
  fetchRates,
  parseBankOfCanada,
  parseEuropeanCentralBank,
  rateScale,
  rateSources,
  reconcileRates,
  type RateDays,
  type RateResponse,
} from "./rates";

const usd = { base: "USD", quotes: ["CAD", "JPY", "GBP", "HKD"] };
const row = (d: unknown, series: Record<string, unknown>) => ({ d, ...series });
const valet = {
  observations: [
    row("2026-12-10", { FXUSDCAD: { v: "1.4000" }, FXJPYCAD: { v: "0.0100" }, FXGBPCAD: { v: "1.8000" }, FXHKDCAD: { v: "0.1800" } }),
    row("2026-12-11", { FXUSDCAD: { v: "1.4371" }, FXJPYCAD: { v: "0.00891" }, FXGBPCAD: { v: "" } }),
    row("2026-12-12", { FXJPYCAD: { v: "0.009" } }),
    row("2026-12-13", { FXUSDCAD: "1.4", FXJPYCAD: null }),
    row(20261214, { FXUSDCAD: { v: "1.4" } }),
  ],
};
const csv = [
  "KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
  "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-12-10,1.1",
  "EXR.D.CAD.EUR.SP00.A,D,CAD,EUR,SP00,A,2026-12-10,1.54",
  "EXR.D.JPY.EUR.SP00.A,D,JPY,EUR,SP00,A,2026-12-10,176",
  "EXR.D.JPY.EUR.SP00.A,D,JPY,EUR,SP00,A,2026-12-11,0",
  "EXR.D.CAD.EUR.SP00.A,D,CAD,EUR,SP00,A,2026-12-11,1.55",
  "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-12-12,1.1",
  "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,not-a-date,1.1",
  "OTHER.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-12-09,1.1",
  "",
].join("\r\n");

const reply = (body: string, status = 200): RateResponse => ({ ok: status === 200, status, text: async () => body });
const transport = (answers: Record<string, string | number>, calls: string[] = []) => ({
  fetcher: async (url: string, init: { redirect: "error" }) => {
    calls.push(`${url} ${init.redirect}`);
    const found = Object.entries(answers).find(([host]) => url.includes(host));
    if (!found) throw new Error("offline");
    return typeof found[1] === "number" ? reply("", found[1]) : reply(found[1]);
  },
});

describe("Bank of Canada", () => {
  it("reads Canadian dollars per unit, keeping the codes printed that day", () => {
    const days = bankOfCanadaCadPer(valet, ["USD", "JPY", "GBP", "CAD"]);
    expect([...days.keys()]).toEqual(["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"]);
    expect(days.get("2026-12-10")).toEqual(new Map([["USD", 1.4], ["JPY", 0.01], ["GBP", 1.8], ["CAD", 1]]));
    expect(days.get("2026-12-11")?.has("GBP")).toBe(false);
    expect(days.get("2026-12-13")).toEqual(new Map([["CAD", 1]]));
  });

  it("works out units per US dollar, scaled, and skips days without the base", () => {
    const days = parseBankOfCanada(valet, usd);
    expect([...days.keys()]).toEqual(["2026-12-10", "2026-12-11"]);
    expect(days.get("2026-12-11")?.get("CAD")).toBe(143_710_000);
    expect(days.get("2026-12-11")?.get("JPY")).toBe(Math.round((1.4371 / 0.00891) * rateScale));
    expect([...(days.get("2026-12-11")?.keys() ?? [])]).toEqual(["CAD", "JPY"]);
    expect([...(days.get("2026-12-10")?.keys() ?? [])]).toEqual(["CAD", "JPY", "GBP", "HKD"]);
  });

  it("can use Canadian dollars as the base and its own scale", () => {
    const days = parseBankOfCanada(valet, { base: "CAD", quotes: ["USD", "JPY"], scale: 1_000 });
    expect(days.get("2026-12-10")).toEqual(new Map([["USD", 714], ["JPY", 100_000]]));
    expect(parseBankOfCanada(valet, { base: "USD", quotes: ["USD"] }).get("2026-12-10")).toEqual(new Map([["USD", rateScale]]));
    expect(parseBankOfCanada(valet, { base: "USD", quotes: ["EUR"] }).size).toBe(0);
  });

  it("builds the address from the series, once each, CAD having none", () => {
    expect(bankOfCanadaUrl(["USD", "CAD", "JPY", "USD"], { from: "2026-12-01", to: "2026-12-13" })).toBe(
      "https://www.bankofcanada.ca/valet/observations/FXUSDCAD,FXJPYCAD/json?start_date=2026-12-01&end_date=2026-12-13",
    );
    expect(bankOfCanadaUrl(["EUR"], { from: "2026-12-01" })).toBe("https://www.bankofcanada.ca/valet/observations/FXEURCAD/json?start_date=2026-12-01");
  });

  it("fetches without following redirects and reads through the caller's reader", async () => {
    const calls: string[] = [];
    const days = await fetchBankOfCanada({ from: "2026-12-10", to: "2026-12-11" }, usd, { ...transport({ bankofcanada: JSON.stringify(valet) }, calls), read: async (response) => response.text() });
    expect(days.size).toBe(2);
    expect(calls).toEqual(["https://www.bankofcanada.ca/valet/observations/FXUSDCAD,FXJPYCAD,FXGBPCAD,FXHKDCAD/json?start_date=2026-12-10&end_date=2026-12-11 error"]);
    await expect(fetchBankOfCanada({ from: "2026-12-10" }, usd, transport({ bankofcanada: 503 }))).rejects.toThrow("HTTP 503");
  });
});

describe("European Central Bank", () => {
  it("reads units per US dollar, scaled", () => {
    const days = parseEuropeanCentralBank(csv, usd);
    expect([...days.keys()]).toEqual(["2026-12-10"]);
    expect(days.get("2026-12-10")?.get("CAD")).toBe(Math.round((1.54 / 1.1) * rateScale));
    expect(days.get("2026-12-10")?.get("JPY")).toBe(Math.round((176 / 1.1) * rateScale));
    expect(days.get("2026-12-10")?.has("GBP")).toBe(false);
  });

  it("can use the euro as the base or a quote", () => {
    const days = parseEuropeanCentralBank(csv, { base: "EUR", quotes: ["USD", "EUR", "CAD"] });
    expect(days.get("2026-12-10")).toEqual(new Map([["USD", 110_000_000], ["EUR", rateScale], ["CAD", 154_000_000]]));
    expect(days.get("2026-12-11")).toEqual(new Map([["CAD", 155_000_000], ["EUR", rateScale]]));
    expect(parseEuropeanCentralBank(csv, { base: "USD", quotes: ["GBP"] }).size).toBe(0);
  });

  it("builds the address from the currencies, once each, the euro having none", () => {
    expect(europeanCentralBankUrl(["USD", "EUR", "CAD", "USD"], { from: "2026-12-01", to: "2026-12-13" })).toBe(
      "https://data-api.ecb.europa.eu/service/data/EXR/D.USD+CAD.EUR.SP00.A?startPeriod=2026-12-01&endPeriod=2026-12-13&format=csvdata",
    );
    expect(europeanCentralBankUrl(["USD"], { from: "2026-12-01" })).toContain("?startPeriod=2026-12-01&format=csvdata");
  });

  it("fetches and reads with response.text by default", async () => {
    const days = await fetchEuropeanCentralBank({ from: "2026-12-10" }, usd, transport({ "ecb.europa.eu": csv }));
    expect(days.size).toBe(1);
    await expect(fetchEuropeanCentralBank({ from: "2026-12-10" }, usd, transport({ "ecb.europa.eu": 404 }))).rejects.toThrow("HTTP 404");
  });
});

describe("both sources", () => {
  const range = { from: "2026-12-01", to: "2026-12-13" };

  it("returns each source that answered", async () => {
    const both = await fetchRates(range, usd, transport({ bankofcanada: JSON.stringify(valet), "ecb.europa.eu": csv }));
    expect(both.primary?.size).toBe(2);
    expect(both.backup?.size).toBe(1);
  });

  it("makes a source that fails, answers badly or answers empty null", async () => {
    expect(await fetchRates(range, usd, transport({ bankofcanada: 500, "ecb.europa.eu": csv }))).toMatchObject({ primary: null, backup: expect.any(Map) });
    expect(await fetchRates(range, usd, transport({ bankofcanada: "not json", "ecb.europa.eu": "KEY\r\n" }))).toEqual({ primary: null, backup: null });
    expect(await fetchRates(range, usd, transport({}))).toEqual({ primary: null, backup: null });
  });
});

describe("completeDays", () => {
  it("keeps only the days that have every code", () => {
    const days = parseBankOfCanada(valet, usd);
    expect([...completeDays(days, ["CAD", "JPY"]).keys()]).toEqual(["2026-12-10", "2026-12-11"]);
    expect([...completeDays(days, usd.quotes).keys()]).toEqual(["2026-12-10"]);
  });
});

describe("reconcileRates", () => {
  const now = Date.parse("2026-12-13T10:00:00Z");
  const days = (entries: [string, [string, number][]][]): RateDays => new Map(entries.map(([date, rates]) => [date, new Map(rates)]));

  it("stores the Bank's rate at its release time when the sources agree, and flags a large gap without storing it", () => {
    const primary = days([["2026-12-10", [["CAD", 143_000_000], ["JPY", 16_000_000_000]]]]);
    const backup = days([["2026-12-10", [["CAD", 143_500_000], ["JPY", 16_500_000_000]]]]);
    const result = reconcileRates({ primary, backup }, now);
    expect(result.checks.map((check) => [check.quoteCurrency, check.status])).toEqual([["CAD", "agree"], ["JPY", "differ"]]);
    expect(result.snapshots).toEqual([{ source: rateSources.primary, quoteCurrency: "CAD", observedDate: "2026-12-10", observedAt: Date.parse("2026-12-10T22:00:00Z"), rateScaled: 143_000_000 }]);
  });

  it("lets the backup stand in for a currency the Bank left out of a day it printed, and keeps the Bank's other currencies", () => {
    const primary = days([["2026-12-10", [["CAD", 143_000_000]]]]);
    const backup = days([["2026-12-10", [["CAD", 143_000_000], ["JPY", 16_000_000_000]]]]);
    const result = reconcileRates({ primary, backup }, now);
    expect(result.snapshots.map((row) => [row.source, row.quoteCurrency])).toEqual([[rateSources.primary, "CAD"], [rateSources.backup, "JPY"]]);
    expect(result.checks.at(-1)).toEqual({ quoteCurrency: "JPY", observedDate: "2026-12-10", primaryRateScaled: null, backupRateScaled: 16_000_000_000, status: "primary_missing" });
  });

  it("measures the Bank's last day for each currency on its own", () => {
    const primary = days([["2026-12-09", [["CAD", 143_000_000], ["JPY", 16_000_000_000]]], ["2026-12-10", [["CAD", 143_000_000]]]]);
    const backup = days([["2026-12-11", [["CAD", 143_000_000], ["JPY", 16_000_000_000]]]]);
    const result = reconcileRates({ primary, backup }, now);
    expect(result.snapshots.filter((row) => row.source === rateSources.backup).map((row) => [row.quoteCurrency, row.observedDate])).toEqual([["CAD", "2026-12-11"], ["JPY", "2026-12-11"]]);
  });

  it("keeps the Bank's rate when there is no backup for that day", () => {
    const result = reconcileRates({ primary: days([["2026-12-10", [["CAD", 143_000_000]]]]), backup: days([["2026-12-09", [["CAD", 143_000_000]]]]) }, now);
    expect(result.checks).toEqual([]);
    expect(result.snapshots).toHaveLength(1);
  });

  it("uses the backup's weekdays after the Bank's last day, and never reads a day in the future of now as released", () => {
    const backup = days([["2026-12-11", [["CAD", 143_000_000]]], ["2026-12-12", [["CAD", 143_000_000]]], ["2026-12-13", [["CAD", 143_000_000]]], ["2026-12-14", [["CAD", 144_000_000]]]]);
    const result = reconcileRates({ primary: days([["2026-12-10", [["CAD", 143_000_000]]]]), backup }, now);
    expect(result.snapshots.map((row) => [row.source, row.observedDate])).toEqual([[rateSources.primary, "2026-12-10"], [rateSources.backup, "2026-12-11"], [rateSources.backup, "2026-12-14"]]);
    expect(result.snapshots.at(-1)?.observedAt).toBe(now);
    expect(result.checks.at(-1)).toEqual({ quoteCurrency: "CAD", observedDate: "2026-12-14", primaryRateScaled: null, backupRateScaled: 144_000_000, status: "primary_missing" });
  });

  it("uses the whole backup when the Bank is down, and nothing when both are", () => {
    expect(reconcileRates({ primary: null, backup: days([["2026-12-11", [["CAD", 1]]]]) }, now).snapshots).toHaveLength(1);
    expect(reconcileRates({ primary: null, backup: null }, now)).toEqual({ snapshots: [], checks: [] });
    expect(reconcileRates({ primary: days([["2026-12-10", [["CAD", 143_000_000]]]]), backup: null }).snapshots).toHaveLength(1);
  });
});

describe("a rate that is not a number to keep", () => {
  it("leaves out an infinite rate from either source", () => {
    const body = { observations: [{ d: "2026-12-10", FXUSDCAD: { v: "Infinity" }, FXJPYCAD: { v: "0.01" } }] };
    expect(parseBankOfCanada(body, { base: "CAD", quotes: ["USD", "JPY"] }).get("2026-12-10")?.has("USD")).toBe(false);
    const line = "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-12-10,Infinity";
    expect(parseEuropeanCentralBank(`KEY\n${line}`, { base: "EUR", quotes: ["USD"] }).size).toBe(0);
  });
});
