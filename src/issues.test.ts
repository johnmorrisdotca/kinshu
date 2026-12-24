import { assert, describe, expect, it } from "vitest";
import { cashBreakdown } from "./index";
import { issues, issuesAt, issueStanding } from "./issues";

describe("issues at a year", () => {
  it("shows Canada's 1 and 2 dollar notes in 1980 and not the coins that replaced them", () => {
    const notes = issuesAt("CAD", "1980").filter((issue) => issue.kind === "note");
    expect(notes.map((issue) => issue.minor)).toEqual([100, 200, 500, 1000, 2000, 2500, 5000, 10000, 50000, 100000]);
    expect(notes.filter((issue) => [100, 2500, 100000].includes(issue.minor)).map((issue) => issueStanding(issue, "1980")))
      .toEqual(["issued", "tender", "issued"]);
    const coins = issuesAt("CAD", "1980").filter((issue) => issue.kind === "coin").map((issue) => issue.name);
    expect(coins).toEqual(["1 cent coin"]);
    const laterCoins = issues("CAD").filter((issue) => issue.name === "1 dollar coin" || issue.name === "2 dollar coin");
    expect(laterCoins.map((issue) => [issue.name, issueStanding(issue, "1980")])).toEqual([
      ["1 dollar coin", "before"],
      ["2 dollar coin", "before"],
    ]);
  });

  it("keeps the 1 dollar note and the loonie together in 1988", () => {
    const names = issuesAt("CAD", "1988").map((issue) => issue.name);
    expect(names).toContain("1 dollar note");
    expect(names).toContain("1 dollar coin");
    expect(names).not.toContain("2 dollar coin");
  });

  it("drops the old notes from legal tender in 2026 and still describes them", () => {
    const live = issuesAt("CAD", "2026").map((issue) => issue.name);
    expect(live).not.toContain("1 dollar note");
    expect(live).not.toContain("2 dollar note");
    expect(live).toContain("5 dollar note");
    expect(live).toContain("1 dollar coin");
    expect(live).toContain("2 dollar coin");
    expect(live).not.toContain("1,000 dollar note");
    const old = issues("CAD").find((issue) => issue.name === "1 dollar note");
    assert.isDefined(old);
    expect(issueStanding(old, "2026")).toBe("honoured");
    expect(old.note).toMatch(/1989/);
    const penny = issues("CAD").find((issue) => issue.name === "1 cent coin");
    assert.isDefined(penny);
    expect(issueStanding(penny, "2026")).toBe("unknown");
  });

  it("does not put the old notes into today's change", () => {
    const pieces = cashBreakdown(10000, "CAD")?.pieces.map((piece) => piece.minor) ?? [];
    expect(pieces).not.toContain(100);
    expect(pieces).not.toContain(200);
  });

  it("uses the same year lookup for the US dollar", () => {
    const then = issuesAt("USD", "1960").filter((issue) => issue.kind === "note").map((issue) => issue.minor);
    expect(then).toEqual([500, 1000, 2000, 5000, 10000, 50000, 100000, 500000, 1000000]);
    const now = issuesAt("USD", "2026").map((issue) => issue.name);
    expect(now).toContain("1 dollar note");
    expect(now).toContain("2 dollar note");
    expect(now).toContain("500 dollar note");
    const old = issues("USD").find((issue) => issue.name === "500 dollar note");
    assert.isDefined(old);
    expect(issueStanding(old, "1944")).toBe("issued");
    expect(issueStanding(old, "1960")).toBe("tender");
    expect(issueStanding(old, "2026")).toBe("tender");
    expect(cashBreakdown(10000, "USD")?.pieces.some((piece) => piece.minor === 200)).toBe(false);
  });

  it("does not invent a past year for a currency whose page gives no start", () => {
    expect(issuesAt("JPY", "1980")).toEqual([]);
    expect(issuesAt("JPY", "2026").some((issue) => issue.minor === 10000)).toBe(true);
    expect(issuesAt("BHD", "2026")).toEqual([]);
    expect(issues("EUR").length).toBeGreaterThan(0);
  });

  it("includes a coin through the last day of the month its issuer stopped making it", () => {
    const penny = issues("cad").find((issue) => issue.name === "1 cent coin");
    assert.isDefined(penny);
    expect(issueStanding(penny, "2012-05")).toBe("issued");
    expect(issueStanding(penny, "2012-05-31")).toBe("issued");
    expect(issueStanding(penny, "2012-06-01")).toBe("unknown");
  });

  it("counts the Canadian 1 dollar note through its last legal tender day", () => {
    const namesOn = (on: string) => issuesAt("cad", on).map((issue) => issue.name);
    expect(namesOn("2020-12-31")).toContain("1 dollar note");
    expect(namesOn("2021-01-01")).not.toContain("1 dollar note");
    expect(namesOn("2021-01-01")).toContain("1 dollar coin");
  });

  it("distinguishes an ended tender period from an honoured denomination", () => {
    const note = issues("CAD").find((issue) => issue.name === "1 dollar note");
    assert.isDefined(note);
    const unredeemable = { ...note, honoured: false };
    expect(issueStanding(unredeemable, "2020-12")).toBe("tender");
    expect(issueStanding(unredeemable, "2021-01")).toBe("ended");
  });

  it("accepts partial issue dates without assuming a day the source does not give", () => {
    const coin = issues("CAD").find((issue) => issue.name === "2 dollar coin");
    assert.isDefined(coin);
    const monthOnly = { ...coin, from: "1996-02", issuedTo: "1996-02" };
    expect(issueStanding(monthOnly, "1996-01")).toBe("before");
    expect(issueStanding(monthOnly, "1996-02-01")).toBe("issued");
    expect(issueStanding(monthOnly, "1996-02-29")).toBe("issued");
    expect(issueStanding(monthOnly, "1996-03")).toBe("tender");
  });

  it("does not infer an issue period when its dates and status are unknown", () => {
    const coin = issues("CAD").find((issue) => issue.name === "1 cent coin");
    assert.isDefined(coin);
    const undated = { ...coin, from: null, issuedTo: null };
    expect(issueStanding(undated, "2012")).toBe("unknown");
    expect(issueStanding({ ...undated, stillTender: true }, "2012")).toBe("tender");
  });
});

describe("the date asked about", () => {
  it.each(["", "abc", "80", "01/07/1980", "1980-13", "1980-07-32"])("refuses %j", (on) => {
    expect(() => issuesAt("CAD", on)).toThrow(RangeError);
    const [note] = issues("CAD");
    assert.isDefined(note);
    expect(() => issueStanding(note, on)).toThrow(RangeError);
  });

  it("reads a month and a day written without the zero, and the day of a timestamp", () => {
    expect(issuesAt("CAD", "2021-1-1")).toEqual(issuesAt("CAD", "2021-01-01"));
    expect(issuesAt("CAD", "2020-12-31T23:00:00Z")).toEqual(issuesAt("CAD", "2020-12-31"));
    expect(issuesAt("CAD", "2012-5")).toEqual(issuesAt("CAD", "2012-05"));
    for (const on of ["2020-12-31 23:00", "2020-12-31Z", "2020-12-31+09:00", "2020-12-31\n"]) {
      expect(issuesAt("CAD", on), on).toEqual(issuesAt("CAD", "2020-12-31"));
    }
  });
});
