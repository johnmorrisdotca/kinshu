/**
 * What a rate is multiplied by to make a whole number.
 *
 * @example
 * ```ts
 * import { rateScale } from "@johnmorrisdotca/kinshu/rates";
 *
 * console.log(Math.round(0.71428571 * rateScale));
 * ```
 */
export const rateScale = 100_000_000;
/**
 * The names of the two sources.
 *
 * @example
 * ```ts
 * import { rateSources } from "@johnmorrisdotca/kinshu/rates";
 *
 * console.log(rateSources.primary, rateSources.backup);
 * ```
 */
export const rateSources = { primary: "bank-of-canada", backup: "european-central-bank" } as const;
/**
 * How far the two sources may differ, in basis points.
 *
 * @example
 * ```ts
 * import { rateToleranceBasisPoints } from "@johnmorrisdotca/kinshu/rates";
 *
 * console.log(rateToleranceBasisPoints / 100);
 * ```
 */
export const rateToleranceBasisPoints = 200;

/**
 * Date (YYYY-MM-DD) to currency code to a rate.
 *
 * @example
 * ```ts
 * import { type RateDays } from "@johnmorrisdotca/kinshu/rates";
 *
 * const days: RateDays = new Map([["2026-11-20", new Map([["USD", 1.4]])]]);
 * console.log(days.get("2026-11-20")?.get("USD"));
 * ```
 */
export type RateDays = Map<string, Map<string, number>>;

/**
 * Read each quote as units of the quote per one unit of the base, multiplied by the scale.
 *
 * @example
 * ```ts
 * import { type RatePair } from "@johnmorrisdotca/kinshu/rates";
 *
 * const pair: RatePair = { base: "CAD", quotes: ["USD", "JPY"] };
 * console.log(pair.quotes.length);
 * ```
 */
export interface RatePair {
  base: string;
  quotes: readonly string[];
  scale?: number;
}

/**
 * The part of the Bank of Canada's answer that is read.
 *
 * @example
 * ```ts
 * import { type RateBody } from "@johnmorrisdotca/kinshu/rates";
 *
 * const body: RateBody = { observations: [{ d: "2026-11-20" }] };
 * console.log(body.observations.length);
 * ```
 */
export interface RateBody {
  observations: Record<string, unknown>[];
}

/**
 * One rate kept, with its source and day.
 *
 * @example
 * ```ts
 * import { type RateSnapshot } from "@johnmorrisdotca/kinshu/rates";
 *
 * const snapshot: RateSnapshot = { source: "bank-of-canada", quoteCurrency: "USD", observedAt: 0, rateScaled: 71_428_571, observedDate: "2026-11-20" };
 * console.log(snapshot.rateScaled);
 * ```
 */
export interface RateSnapshot {
  source: string;
  quoteCurrency: string;
  observedAt: number;
  rateScaled: number;
  observedDate: string;
}

/**
 * The two sources' rates for one currency and day, and whether they agree.
 *
 * @example
 * ```ts
 * import { type RateCheck } from "@johnmorrisdotca/kinshu/rates";
 *
 * const check: RateCheck = { quoteCurrency: "USD", observedDate: "2026-11-20", primaryRateScaled: 71_428_571, backupRateScaled: null, status: "agree" };
 * console.log(check.status);
 * ```
 */
export interface RateCheck {
  quoteCurrency: string;
  observedDate: string;
  primaryRateScaled: number | null;
  backupRateScaled: number | null;
  status: "agree" | "differ" | "primary_missing";
}

/**
 * What your fetcher must answer with.
 *
 * @example
 * ```ts
 * import { type RateResponse } from "@johnmorrisdotca/kinshu/rates";
 *
 * const response: RateResponse = { ok: true, status: 200, text: async () => "" };
 * console.log(response.ok);
 * ```
 */
export interface RateResponse {
  ok: boolean;
  status: number;
  text(): Promise<string>;
}

/**
 * The caller owns the transport: timeouts, size limits and caching.
 *
 * @example
 * ```ts
 * import { type RateTransport } from "@johnmorrisdotca/kinshu/rates";
 *
 * const transport: RateTransport = { fetcher: (url, init) => fetch(url, init) };
 * console.log(typeof transport.fetcher);
 * ```
 */
export interface RateTransport<R extends RateResponse = RateResponse> {
  fetcher: (url: string, init: { redirect: "error" }) => Promise<R>;
  read?: (response: R) => Promise<string>;
}

/**
 * The first day wanted, and the last if wanted, as YYYY-MM-DD.
 *
 * @example
 * ```ts
 * import { type RateRange } from "@johnmorrisdotca/kinshu/rates";
 *
 * const range: RateRange = { from: "2026-11-01", to: "2026-11-20" };
 * console.log(range.from);
 * ```
 */
export interface RateRange {
  from: string;
  to?: string;
}

const hour = 3_600_000;
const availableHourUtc: Record<string, number> = { [rateSources.primary]: 22, [rateSources.backup]: 16 };
const isWeekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() % 6 !== 0;
const dayStart = (date: string) => Date.parse(`${date}T00:00:00.000Z`);
const observedAtFor = (source: string, date: string, now: number) => Math.min(dayStart(date) + availableHourUtc[source] * hour, now);
const scaled = (rate: number, scale = rateScale) => Math.round(rate * scale);

function cadValue(row: Record<string, unknown>, code: string) {
  if (code === "CAD") return 1;
  const cell = row[`FX${code}CAD`];
  return typeof cell === "object" && cell !== null ? Number((cell as { v?: unknown }).v) : Number.NaN;
}

/**
 * The Bank of Canada's daily averages as Canadian dollars per one unit of each code. CAD is always 1. Days keep whichever codes the Bank printed.
 *
 * @param body - The Bank of Canada's parsed JSON.
 * @param codes - The codes wanted.
 * @returns Canadian dollars per unit, by date.
 * @example
 * ```ts
 * import { bankOfCanadaCadPer } from "@johnmorrisdotca/kinshu/rates";
 *
 * const body = { observations: [{ d: "2026-11-20", FXUSDCAD: { v: "1.40" } }] };
 * console.log(bankOfCanadaCadPer(body, ["USD", "CAD"]));
 * ```
 */
export function bankOfCanadaCadPer(body: RateBody, codes: readonly string[]): RateDays {
  const days: RateDays = new Map();
  for (const row of body.observations) {
    if (typeof row.d !== "string") continue;
    const day = new Map<string, number>();
    for (const code of codes) {
      const value = cadValue(row, code);
      if (value > 0 && Number.isFinite(value)) day.set(code, value);
    }
    if (day.size) days.set(row.d, day);
  }
  return days;
}

/**
 * Reads the Bank of Canada's daily averages as rates of each quote per one unit of the base.
 *
 * @param body - The Bank of Canada's parsed JSON.
 * @param pair - The base and the quotes wanted.
 * @returns Scaled rates by date.
 * @example
 * ```ts
 * import { parseBankOfCanada } from "@johnmorrisdotca/kinshu/rates";
 *
 * const body = { observations: [{ d: "2026-11-20", FXUSDCAD: { v: "1.40" } }] };
 * const pair = { base: "CAD", quotes: ["USD"] };
 * console.log(parseBankOfCanada(body, pair));
 * ```
 */
export function parseBankOfCanada(body: RateBody, pair: RatePair): RateDays {
  const days: RateDays = new Map();
  for (const [date, cadPer] of bankOfCanadaCadPer(body, [pair.base, ...pair.quotes])) {
    const base = cadPer.get(pair.base);
    if (!base) continue;
    const day = new Map<string, number>();
    for (const code of pair.quotes) {
      const quote = cadPer.get(code);
      if (quote) day.set(code, scaled(base / quote, pair.scale));
    }
    if (day.size) days.set(date, day);
  }
  return days;
}

/**
 * The European Central Bank's euro reference rates (the csvdata format of its data API) as units of each quote per one unit of the base.
 *
 * @param csv - The data API's csvdata text.
 * @param pair - The base and the quotes wanted.
 * @returns Scaled rates by date.
 * @example
 * ```ts
 * import { parseEuropeanCentralBank } from "@johnmorrisdotca/kinshu/rates";
 *
 * const csv = [
 *   "KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
 *   "EXR.D.CAD.EUR.SP00.A,D,CAD,EUR,SP00,A,2026-11-20,1.6",
 *   "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-11-20,1.15",
 * ].join("\n");
 * const pair = { base: "CAD", quotes: ["USD"] };
 * console.log(parseEuropeanCentralBank(csv, pair));
 * ```
 */
export function parseEuropeanCentralBank(csv: string, pair: RatePair): RateDays {
  const euro = new Map<string, Map<string, number>>();
  for (const line of csv.split(/\r?\n/).slice(1)) {
    const cells = line.split(",");
    const rate = Number(cells[7]);
    if (cells[0]?.startsWith("EXR.D.") && /^\d{4}-\d{2}-\d{2}$/.test(cells[6]) && rate > 0 && Number.isFinite(rate)) euro.set(cells[6], (euro.get(cells[6]) ?? new Map()).set(cells[2], rate));
  }
  const days: RateDays = new Map();
  for (const [date, perEuro] of euro) {
    const base = pair.base === "EUR" ? 1 : perEuro.get(pair.base);
    if (!base) continue;
    const day = new Map<string, number>();
    for (const code of pair.quotes) {
      const rate = code === "EUR" ? 1 : perEuro.get(code);
      if (rate) day.set(code, scaled(rate / base, pair.scale));
    }
    if (day.size) days.set(date, day);
  }
  return days;
}

/**
 * The Bank of Canada's address for these codes and days.
 *
 * @param codes - The currency codes.
 * @param range - The first day, and the last if wanted.
 * @returns The address to fetch.
 * @example
 * ```ts
 * import { bankOfCanadaUrl } from "@johnmorrisdotca/kinshu/rates";
 *
 * console.log(bankOfCanadaUrl(["USD", "JPY"], { from: "2026-11-01" }));
 * ```
 */
export function bankOfCanadaUrl(codes: readonly string[], range: RateRange) {
  const series = [...new Set(codes)].filter((code) => code !== "CAD").map((code) => `FX${code}CAD`).join(",");
  return `https://www.bankofcanada.ca/valet/observations/${series}/json?start_date=${range.from}${range.to ? `&end_date=${range.to}` : ""}`;
}

/**
 * The European Central Bank's address for these codes and days.
 *
 * @param codes - The currency codes.
 * @param range - The first day, and the last if wanted.
 * @returns The address to fetch.
 * @example
 * ```ts
 * import { europeanCentralBankUrl } from "@johnmorrisdotca/kinshu/rates";
 *
 * console.log(europeanCentralBankUrl(["USD", "JPY"], { from: "2026-11-01" }));
 * ```
 */
export function europeanCentralBankUrl(codes: readonly string[], range: RateRange) {
  const currencies = [...new Set(codes)].filter((code) => code !== "EUR").join("+");
  return `https://data-api.ecb.europa.eu/service/data/EXR/D.${currencies}.EUR.SP00.A?startPeriod=${range.from}${range.to ? `&endPeriod=${range.to}` : ""}&format=csvdata`;
}

async function get<R extends RateResponse>(url: string, transport: RateTransport<R>) {
  const response = await transport.fetcher(url, { redirect: "error" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return transport.read ? transport.read(response) : response.text();
}

/**
 * Fetches and reads the Bank of Canada's rates with your fetcher.
 *
 * @param range - The days wanted.
 * @param pair - The base and the quotes wanted.
 * @param transport - Your fetcher, and a reader if wanted.
 * @returns Scaled rates by date.
 * @example
 * ```ts
 * import { fetchBankOfCanada } from "@johnmorrisdotca/kinshu/rates";
 *
 * const csv = [
 *   "KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
 *   "EXR.D.CAD.EUR.SP00.A,D,CAD,EUR,SP00,A,2026-11-20,1.6",
 *   "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-11-20,1.15",
 * ].join("\n");
 * const fetcher = async (url: string) => ({
 *   ok: true,
 *   status: 200,
 *   text: async () => (url.includes("bankofcanada") ? JSON.stringify({ observations: [{ d: "2026-11-20", FXUSDCAD: { v: "1.40" } }] }) : csv),
 * });
 * const pair = { base: "CAD", quotes: ["USD"] };
 * const range = { from: "2026-11-20" };
 * console.log(await fetchBankOfCanada(range, pair, { fetcher }));
 * ```
 */
export async function fetchBankOfCanada<R extends RateResponse>(range: RateRange, pair: RatePair, transport: RateTransport<R>): Promise<RateDays> {
  return parseBankOfCanada(JSON.parse(await get(bankOfCanadaUrl([pair.base, ...pair.quotes], range), transport)), pair);
}

/**
 * Fetches and reads the European Central Bank's rates with your fetcher.
 *
 * @param range - The days wanted.
 * @param pair - The base and the quotes wanted.
 * @param transport - Your fetcher, and a reader if wanted.
 * @returns Scaled rates by date.
 * @example
 * ```ts
 * import { fetchEuropeanCentralBank } from "@johnmorrisdotca/kinshu/rates";
 *
 * const csv = [
 *   "KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
 *   "EXR.D.CAD.EUR.SP00.A,D,CAD,EUR,SP00,A,2026-11-20,1.6",
 *   "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-11-20,1.15",
 * ].join("\n");
 * const fetcher = async (url: string) => ({
 *   ok: true,
 *   status: 200,
 *   text: async () => (url.includes("bankofcanada") ? JSON.stringify({ observations: [{ d: "2026-11-20", FXUSDCAD: { v: "1.40" } }] }) : csv),
 * });
 * const pair = { base: "CAD", quotes: ["USD"] };
 * const range = { from: "2026-11-20" };
 * console.log(await fetchEuropeanCentralBank(range, pair, { fetcher }));
 * ```
 */
export async function fetchEuropeanCentralBank<R extends RateResponse>(range: RateRange, pair: RatePair, transport: RateTransport<R>): Promise<RateDays> {
  return parseEuropeanCentralBank(await get(europeanCentralBankUrl([pair.base, ...pair.quotes], range), transport), pair);
}

/**
 * Both sources at once. A source that fails, or answers with no days, is null.
 *
 * @param range - The days wanted.
 * @param pair - The base and the quotes wanted.
 * @param transport - Your fetcher, and a reader if wanted.
 * @returns Each source's rates, or null for one that failed or had no days.
 * @example
 * ```ts
 * import { fetchRates } from "@johnmorrisdotca/kinshu/rates";
 *
 * const csv = [
 *   "KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
 *   "EXR.D.CAD.EUR.SP00.A,D,CAD,EUR,SP00,A,2026-11-20,1.6",
 *   "EXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-11-20,1.15",
 * ].join("\n");
 * const fetcher = async (url: string) => ({
 *   ok: true,
 *   status: 200,
 *   text: async () => (url.includes("bankofcanada") ? JSON.stringify({ observations: [{ d: "2026-11-20", FXUSDCAD: { v: "1.40" } }] }) : csv),
 * });
 * const pair = { base: "CAD", quotes: ["USD"] };
 * const range = { from: "2026-11-20" };
 * const { primary, backup } = await fetchRates(range, pair, { fetcher });
 * console.log(primary, backup);
 * ```
 */
export async function fetchRates<R extends RateResponse>(range: RateRange, pair: RatePair, transport: RateTransport<R>) {
  const some = (days: RateDays) => (days.size ? days : null);
  const [primary, backup] = await Promise.all([
    fetchBankOfCanada(range, pair, transport).then(some, () => null),
    fetchEuropeanCentralBank(range, pair, transport).then(some, () => null),
  ]);
  return { primary, backup };
}

/**
 * Only the days that have every one of these codes.
 *
 * @param days - Rates by date.
 * @param codes - The codes every day must have.
 * @returns The complete days.
 * @example
 * ```ts
 * import { completeDays } from "@johnmorrisdotca/kinshu/rates";
 *
 * const days = new Map([["2026-11-20", new Map([["USD", 1.4]])]]);
 * console.log(completeDays(days, ["USD"]).size, completeDays(days, ["USD", "JPY"]).size);
 * ```
 */
export function completeDays(days: RateDays, codes: readonly string[]): RateDays {
  return new Map([...days].filter(([, day]) => codes.every((code) => day.has(code))));
}

/**
 * Checks the Bank of Canada against the European Central Bank. A rate the two sources agree on within the tolerance
 * becomes a snapshot of the Bank of Canada at its assumed release time. A rate they disagree on is flagged and kept out.
 * For each currency, the European Central Bank's rate stands in on weekdays after the Bank's last day for that currency,
 * and on any day the Bank printed without that currency.
 *
 * @param fetched - Both sources' rates; either may be null.
 * @param now - The latest time a rate may be said to have been observed, in milliseconds.
 * @returns The snapshots to keep and the result of each check.
 * @example
 * ```ts
 * import { reconcileRates } from "@johnmorrisdotca/kinshu/rates";
 *
 * const day = (rate: number) => new Map([["2026-11-20", new Map([["USD", rate]])]]);
 * const { snapshots, checks } = reconcileRates({ primary: day(71_428_571), backup: day(71_875_000) });
 * console.log(snapshots.length, checks[0]?.status);
 * ```
 */
export function reconcileRates(fetched: { primary: RateDays | null; backup: RateDays | null }, now = Date.now()) {
  const snapshots: RateSnapshot[] = [];
  const checks: RateCheck[] = [];
  const byDate = (days: RateDays | null) => [...(days ?? [])].sort(([a], [b]) => a.localeCompare(b));
  const primaryDays = byDate(fetched.primary);
  const lastPrimary = new Map<string, string>();
  for (const [date, day] of primaryDays) for (const code of day.keys()) lastPrimary.set(code, date);
  for (const [date, day] of primaryDays) {
    for (const [code, rate] of day) {
      const other = fetched.backup?.get(date)?.get(code);
      const differs = other !== undefined && Math.abs(other - rate) * 10_000 > rateToleranceBasisPoints * rate;
      if (other !== undefined) checks.push({ quoteCurrency: code, observedDate: date, primaryRateScaled: rate, backupRateScaled: other, status: differs ? "differ" : "agree" });
      if (!differs) snapshots.push({ source: rateSources.primary, quoteCurrency: code, observedDate: date, observedAt: observedAtFor(rateSources.primary, date, now), rateScaled: rate });
    }
  }
  for (const [date, day] of byDate(fetched.backup)) {
    if (!isWeekday(date)) continue;
    const printed = fetched.primary?.get(date);
    for (const [code, rate] of day) {
      if (printed?.has(code) || (!printed && date <= (lastPrimary.get(code) ?? ""))) continue;
      checks.push({ quoteCurrency: code, observedDate: date, primaryRateScaled: null, backupRateScaled: rate, status: "primary_missing" });
      snapshots.push({ source: rateSources.backup, quoteCurrency: code, observedDate: date, observedAt: observedAtFor(rateSources.backup, date, now), rateScaled: rate });
    }
  }
  return { snapshots, checks };
}
