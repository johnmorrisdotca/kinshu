export const rateScale = 100_000_000;
export const rateSources = { primary: "bank-of-canada", backup: "european-central-bank" } as const;
export const rateToleranceBasisPoints = 200;

/** Date (YYYY-MM-DD) to currency code to a rate. */
export type RateDays = Map<string, Map<string, number>>;

/** Read each quote as units of the quote per one unit of the base, multiplied by the scale. */
export interface RatePair {
  base: string;
  quotes: readonly string[];
  scale?: number;
}

export interface RateBody {
  observations: Record<string, unknown>[];
}

export interface RateSnapshot {
  source: string;
  quoteCurrency: string;
  observedAt: number;
  rateScaled: number;
  observedDate: string;
}

export interface RateCheck {
  quoteCurrency: string;
  observedDate: string;
  primaryRateScaled: number | null;
  backupRateScaled: number | null;
  status: "agree" | "differ" | "primary_missing";
}

export interface RateResponse {
  ok: boolean;
  status: number;
  text(): Promise<string>;
}

/** The caller owns the transport: timeouts, size limits and caching. */
export interface RateTransport<R extends RateResponse = RateResponse> {
  fetcher: (url: string, init: { redirect: "error" }) => Promise<R>;
  read?: (response: R) => Promise<string>;
}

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

/** The Bank of Canada's daily averages as Canadian dollars per one unit of each code. CAD is always 1. Days keep whichever codes the Bank printed. */
export function bankOfCanadaCadPer(body: RateBody, codes: readonly string[]): RateDays {
  const days: RateDays = new Map();
  for (const row of body.observations) {
    if (typeof row.d !== "string") continue;
    const day = new Map<string, number>();
    for (const code of codes) {
      const value = cadValue(row, code);
      if (value > 0) day.set(code, value);
    }
    if (day.size) days.set(row.d, day);
  }
  return days;
}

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

/** The European Central Bank's euro reference rates (the csvdata format of its data API) as units of each quote per one unit of the base. */
export function parseEuropeanCentralBank(csv: string, pair: RatePair): RateDays {
  const euro = new Map<string, Map<string, number>>();
  for (const line of csv.split(/\r?\n/).slice(1)) {
    const cells = line.split(",");
    const rate = Number(cells[7]);
    if (cells[0]?.startsWith("EXR.D.") && /^\d{4}-\d{2}-\d{2}$/.test(cells[6]) && rate > 0) euro.set(cells[6], (euro.get(cells[6]) ?? new Map()).set(cells[2], rate));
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

export function bankOfCanadaUrl(codes: readonly string[], range: RateRange) {
  const series = [...new Set(codes)].filter((code) => code !== "CAD").map((code) => `FX${code}CAD`).join(",");
  return `https://www.bankofcanada.ca/valet/observations/${series}/json?start_date=${range.from}${range.to ? `&end_date=${range.to}` : ""}`;
}

export function europeanCentralBankUrl(codes: readonly string[], range: RateRange) {
  const currencies = [...new Set(codes)].filter((code) => code !== "EUR").join("+");
  return `https://data-api.ecb.europa.eu/service/data/EXR/D.${currencies}.EUR.SP00.A?startPeriod=${range.from}${range.to ? `&endPeriod=${range.to}` : ""}&format=csvdata`;
}

async function get<R extends RateResponse>(url: string, transport: RateTransport<R>) {
  const response = await transport.fetcher(url, { redirect: "error" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return transport.read ? transport.read(response) : response.text();
}

export async function fetchBankOfCanada<R extends RateResponse>(range: RateRange, pair: RatePair, transport: RateTransport<R>): Promise<RateDays> {
  return parseBankOfCanada(JSON.parse(await get(bankOfCanadaUrl([pair.base, ...pair.quotes], range), transport)), pair);
}

export async function fetchEuropeanCentralBank<R extends RateResponse>(range: RateRange, pair: RatePair, transport: RateTransport<R>): Promise<RateDays> {
  return parseEuropeanCentralBank(await get(europeanCentralBankUrl([pair.base, ...pair.quotes], range), transport), pair);
}

/** Both sources at once. A source that fails, or answers with no days, is null. */
export async function fetchRates<R extends RateResponse>(range: RateRange, pair: RatePair, transport: RateTransport<R>) {
  const some = (days: RateDays) => (days.size ? days : null);
  const [primary, backup] = await Promise.all([
    fetchBankOfCanada(range, pair, transport).then(some, () => null),
    fetchEuropeanCentralBank(range, pair, transport).then(some, () => null),
  ]);
  return { primary, backup };
}

/** Only the days that have every one of these codes. */
export function completeDays(days: RateDays, codes: readonly string[]): RateDays {
  return new Map([...days].filter(([, day]) => codes.every((code) => day.has(code))));
}

/**
 * Checks the Bank of Canada against the European Central Bank. A rate the two sources agree on within the tolerance
 * becomes a snapshot of the Bank of Canada at its assumed release time. A rate they disagree on is flagged and kept out.
 * For each currency, the European Central Bank's rate stands in on weekdays after the Bank's last day for that currency,
 * and on any day the Bank printed without that currency.
 */
export function reconcileRates(fetched: { primary: RateDays | null; backup: RateDays | null }, now = Date.now()) {
  const snapshots: RateSnapshot[] = [];
  const checks: RateCheck[] = [];
  const primaryDates = [...(fetched.primary?.keys() ?? [])].sort();
  const backupDates = [...(fetched.backup?.keys() ?? [])].filter(isWeekday).sort();
  const lastPrimary = new Map<string, string>();
  for (const date of primaryDates) for (const code of fetched.primary!.get(date)!.keys()) lastPrimary.set(code, date);
  primaryDates.forEach((date) => {
    for (const [code, rate] of fetched.primary!.get(date)!) {
      const other = fetched.backup?.get(date)?.get(code);
      const differs = other !== undefined && Math.abs(other - rate) * 10_000 > rateToleranceBasisPoints * rate;
      if (other !== undefined) checks.push({ quoteCurrency: code, observedDate: date, primaryRateScaled: rate, backupRateScaled: other, status: differs ? "differ" : "agree" });
      if (!differs) snapshots.push({ source: rateSources.primary, quoteCurrency: code, observedDate: date, observedAt: observedAtFor(rateSources.primary, date, now), rateScaled: rate });
    }
  });
  backupDates.forEach((date) => {
    const printed = fetched.primary?.get(date);
    for (const [code, rate] of fetched.backup!.get(date)!) {
      if (printed?.has(code) || (!printed && date <= (lastPrimary.get(code) ?? ""))) continue;
      checks.push({ quoteCurrency: code, observedDate: date, primaryRateScaled: null, backupRateScaled: rate, status: "primary_missing" });
      snapshots.push({ source: rateSources.backup, quoteCurrency: code, observedDate: date, observedAt: observedAtFor(rateSources.backup, date, now), rateScaled: rate });
    }
  });
  return { snapshots, checks };
}
