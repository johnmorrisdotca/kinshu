import { describe, expect, it } from "vitest";
import { TAGS as CURRENCY_TAGS } from "./currency";
import { CURRENCY_ROWS } from "./data/currencies.data";
import { TENURE_ROWS } from "./data/tenures.data";
import { currencies, currency, currencyFacets, findCurrencyRecords, issues, issuesAt, redenominations, TAGS, tenures, withdrawn } from "./index";

describe("currency tags", () => {
  it("defines unique IDs, valid parents and search terms in all catalogue languages", () => {
    const byId = new Map(TAGS.map((tag) => [tag.id, tag]));
    expect(CURRENCY_TAGS).toBe(TAGS);
    expect(byId.size).toBe(TAGS.length);
    for (const tag of TAGS) {
      expect(tag.id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(tag.reading).toMatch(/^\p{Script=Hiragana}+$/u);
      const seen = new Set([tag.id]);
      for (let parent = tag.parent; parent !== undefined; parent = byId.get(parent)?.parent) {
        expect(byId.has(parent)).toBe(true);
        expect(seen.has(parent)).toBe(false);
        seen.add(parent);
      }
      for (const locale of ["en", "ja", "fr"] as const) {
        expect(tag.search[locale].length).toBeGreaterThan(0);
        for (const term of [tag[locale], ...tag.search[locale]]) {
          expect(term.trim()).not.toBe("");
          expect(findCurrencyRecords(term, { tag: tag.id }).length, `${tag.id}: ${term}`).toBeGreaterThan(0);
        }
      }
      expect(findCurrencyRecords(tag.reading, { tag: tag.id }).length, tag.id).toBeGreaterThan(0);
      expect(findCurrencyRecords(tag.id, { tag: tag.id }).length, tag.id).toBeGreaterThan(0);
    }
  });

  it("ships all generated tags and gives every searchable record unique sorted tags and their parents", () => {
    expect(currencies().map(({ code, tags }) => [code, tags])).toEqual(
      CURRENCY_ROWS.map(([code, , , , , , , , tags]) => [code, tags]),
    );
    expect(tenures().map(({ country, code, from, to, tender, tags }) => [country, code, from, to, tender, tags]))
      .toEqual(TENURE_ROWS);
    const records = findCurrencyRecords();
    expect(records.filter(({ kind }) => kind === "currency").length).toBe(currencies().length);
    expect(records.filter(({ kind }) => kind === "tenure").length).toBe(tenures().length);
    expect(records.filter(({ kind }) => kind === "issue").map(({ record }) => record)).toEqual(issues());
    for (const { record } of records) {
      expect(record.tags.length).toBeGreaterThan(0);
      expect(record.tags).toEqual([...new Set(record.tags)].sort());
      for (const id of record.tags) {
        const tag = TAGS.find((tag) => tag.id === id);
        expect(tag).toBeDefined();
        if (tag?.parent !== undefined) expect(record.tags).toContain(tag.parent);
      }
    }
    const { tags } = currencyFacets();
    for (const { id } of TAGS) expect(tags[id], id).toBeGreaterThan(0);
  });

  it("keeps tender status with the dated rows and uses only explicit issue withdrawals", () => {
    expect(tenures("MX").find(({ code }) => code === "MXV")?.tags).toEqual(["currency"]);
    expect(tenures("FR").find(({ code }) => code === "FRF")?.tags).toEqual(["currency", "former-tender"]);
    expect(currency("EUR")?.tags).toContain("current-tender");
    expect(currency("EUR")?.tags).not.toContain("former-tender");
    expect(currency("JPY")?.tags).toContain("no-minor-unit");
    expect(issuesAt("CAD", "1980").find(({ name }) => name === "1 dollar note")?.tags)
      .toEqual(["banknote", "denomination", "withdrawn-issue"]);
    expect(issues("CAD").find(({ name }) => name === "1 cent coin")?.tags).toEqual(["coin", "denomination"]);
    expect(issues("USD").find(({ name }) => name === "500 dollar note")?.tags).toEqual(["banknote", "denomination"]);
    expect(withdrawn("MX").map(({ tags }) => tags)).toEqual([
      ["banknote", "denomination", "withdrawn-issue"], ["coin", "denomination", "withdrawn-issue"],
    ]);
    expect(redenominations("RO")[0]?.tags).toEqual(["redenomination"]);
  });
});

describe("currency catalogue finder", () => {
  it("finds shared currencies, cash rounding and former tender by their sourced tags", () => {
    expect(findCurrencyRecords("shared currencies", { code: "EUR" })).toEqual([{ kind: "currency", record: currency("EUR") }]);
    expect(findCurrencyRecords("cash rounding", { code: "CAD" })).toEqual([{ kind: "currency", record: currency("CAD") }]);
    expect(findCurrencyRecords("territorial tender", { code: "HKD" })).toEqual([{ kind: "currency", record: currency("HKD") }]);
    const former = findCurrencyRecords("旧通貨", { country: "fr" });
    expect(former).toEqual([{ kind: "tenure", record: tenures("FR").find(({ code }) => code === "FRF") }]);
    expect(findCurrencyRecords("きゅうつうか", { country: "FR" })).toEqual(former);
    expect(findCurrencyRecords("キュウツウカ", { country: "FR" })).toEqual(former);
    expect(findCurrencyRecords("arrondi en especes", { code: "CAD" })).toEqual(findCurrencyRecords("cash-rounding", { code: "CAD" }));
  });

  it("ranks exact names and codes first and puts distinct currencies first among tag matches", () => {
    expect(findCurrencyRecords(" ＵＳＤ ")[0]).toEqual({ kind: "currency", record: currency("USD") });
    expect(findCurrencyRecords("dollar americain")[0]).toEqual({ kind: "currency", record: currency("USD") });
    expect(findCurrencyRecords("日本円")[0]).toEqual({ kind: "currency", record: currency("JPY") });
    expect(findCurrencyRecords("euro")[0]).toEqual({ kind: "currency", record: currency("EUR") });
    expect(findCurrencyRecords("1000 dollar note", { code: "CAD" })[0]).toEqual({
      kind: "issue", record: issues("CAD").find(({ minor }) => minor === 100000),
    });
    const former = findCurrencyRecords("old currencies");
    const codes = former.flatMap((match) => match.kind === "tenure" ? [match.record.code] : []);
    expect(new Set(codes).size).toBeLessThan(codes.length);
    expect(codes.slice(0, new Set(codes).size)).toEqual([...new Set(codes)]);
  });

  it("combines text and tags with structured selectors and counts each inherited tag once", () => {
    const filters = { kind: "issue", code: " cad ", tag: ["coin", "banknote"] } as const;
    const matches = findCurrencyRecords("CAD withdrawn-issue", filters);
    expect(matches.length).toBe(5);
    expect(matches.every(({ record }) => record.tags.includes("withdrawn-issue"))).toBe(true);
    expect(currencyFacets(matches).tags).toMatchObject({ banknote: 5, coin: 0, denomination: 5, "withdrawn-issue": 5 });
    expect(findCurrencyRecords("", { kind: "withdrawal", country: "MX", tag: "denomination" })).toEqual(
      withdrawn("MX").map((record) => ({ kind: "withdrawal", record })),
    );
    expect(findCurrencyRecords("", { kind: "redenomination", code: "RON" })).toEqual(
      redenominations("RO").map((record) => ({ kind: "redenomination", record })),
    );
    expect(findCurrencyRecords("", { kind: "redenomination", code: "ROL" })).toEqual(
      findCurrencyRecords("", { kind: "redenomination", code: "RON" }),
    );
  });

  it("browses on blank text and returns no records for unknown words or an empty tag selection", () => {
    expect(findCurrencyRecords("  ")).toEqual(findCurrencyRecords());
    expect(findCurrencyRecords("", { tag: [] })).toEqual([]);
    expect(findCurrencyRecords("quetzalfloop")).toEqual([]);
    expect(findCurrencyRecords("---")).toEqual([]);
    expect(Object.values(currencyFacets([]).tags).every((count) => count === 0)).toBe(true);
  });
});
