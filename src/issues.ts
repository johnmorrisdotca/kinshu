import { CASH } from "./cash/registry";
import { currency } from "./currency";
import { fromMinor } from "./minor";
import { ISSUE_FACTS } from "./issueFacts";
import { denominationTags } from "./tags";
import type { Issue, IssueStanding, PieceKind } from "./types";

const KNOWN = new Set(ISSUE_FACTS.map((issue) => `${issue.code}:${issue.kind}:${issue.minor}`));

function listedName(code: string, minor: number, kind: PieceKind): string {
  return `${fromMinor(minor, currency(code)?.exponent ?? 0)} ${kind}`;
}

function listedFromCash(): Issue[] {
  const rows: Issue[] = [];
  for (const cash of Object.values(CASH)) {
    const add = (minor: number, kind: PieceKind) => {
      if (KNOWN.has(`${cash.code}:${kind}:${minor}`)) return;
      rows.push({
        code: cash.code,
        minor,
        kind,
        from: null,
        issuedTo: null,
        tenderTo: null,
        stillTender: true,
        honoured: false,
        asOf: cash.checked,
        name: listedName(cash.code, minor, kind),
        source: cash.source,
        checked: cash.checked,
        note: `The issuer listed this ${kind} on ${cash.checked}. That page does not give the year it began, so a past year does not assume it existed.`,
        tags: denominationTags(kind, false),
      });
    };
    for (const minor of cash.notes) add(minor, "note");
    for (const minor of cash.coins) add(minor, "coin");
  }
  return rows;
}

let catalogue: readonly Issue[] | null = null;

function everyIssue(): readonly Issue[] {
  catalogue ??= [...ISSUE_FACTS, ...listedFromCash()];
  return catalogue;
}

function startOf(value: string): string {
  if (/^\d{4}$/.test(value)) return `${value}-01-01`;
  if (/^\d{4}-\d{2}$/.test(value)) return `${value}-01`;
  return value;
}

function endOf(value: string): string {
  if (/^\d{4}$/.test(value)) return `${value}-12-31`;
  if (/^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split("-").map(Number);
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return `${value}-${String(last).padStart(2, "0")}`;
  }
  return value;
}

const PADDED = /^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/;
// Also a month or day without its zero, and a day followed by a time or a zone.
const LOOSE = /^(\d{4})(?:-(0?[1-9]|1[0-2])(?:-(0?[1-9]|[12]\d|3[01])(?:(?:[Tt ]|Z|[+-]\d).*)?)?)?$/;

interface Span {
  start: string;
  end: string;
}

function spanOf(on: string): Span {
  let written = String(on);
  if (!PADDED.test(written)) {
    const found = LOOSE.exec(written.trim());
    if (found === null) throw new RangeError("the date must be written YYYY, YYYY-MM or YYYY-MM-DD");
    written = found.slice(1).filter((part) => part !== undefined).map((part) => part.padStart(2, "0")).join("-");
  }
  if (written.length === 10) return { start: written, end: written };
  return { start: startOf(written), end: endOf(written) };
}

function standingIn(issue: Omit<Issue, "tags">, span: Span): IssueStanding {
  if (issue.asOf) {
    return span.end < `${issue.asOf.slice(0, 4)}-01-01` ? "unlisted" : "issued";
  }
  const printStart = issue.from ? startOf(issue.from) : null;
  const printEnd = issue.issuedTo ? endOf(issue.issuedTo) : null;
  if (printStart && span.end < printStart) return "before";
  const overlapsPrint = printEnd === null ? printStart !== null : span.start <= printEnd;
  if (overlapsPrint && (printStart === null || span.end >= printStart)) return "issued";
  const tenderEnd = issue.tenderTo ? endOf(issue.tenderTo) : null;
  if (tenderEnd && span.start <= tenderEnd && (printStart === null || span.end >= printStart)) return "tender";
  if (issue.stillTender && (printStart === null || span.end >= printStart)) return "tender";
  if (tenderEnd && span.start > tenderEnd) return issue.honoured ? "honoured" : "ended";
  if (printEnd && span.start > printEnd) return "unknown";
  return "unknown";
}

/**
 * Where this denomination stood on a year (`1980`) or a day (`1980-07-01`).
 *
 * @param issue - One note or coin.
 * @param on - A year, a month or a day.
 * @returns Where it stood then.
 * @throws RangeError when `on` is not a date.
 * @example
 * ```ts
 * import { issueStanding, issues } from "@johnmorrisdotca/kinshu";
 *
 * const [note] = issues("CAD");
 * if (note) console.log(note.name, issueStanding(note, "1980"));
 * ```
 */
export function issueStanding(issue: Omit<Issue, "tags">, on: string): IssueStanding {
  return standingIn(issue, spanOf(on));
}

/**
 * Every recorded note and coin, including ones a past year must not assume.
 *
 * @param code - A currency code. Leave it out for every currency.
 * @returns The rows.
 * @example
 * ```ts
 * import { issues } from "@johnmorrisdotca/kinshu";
 *
 * console.log(issues("JPY").length);
 * ```
 */
export function issues(code?: string): readonly Issue[] {
  if (code === undefined) return everyIssue();
  const key = code.toUpperCase();
  return everyIssue().filter((issue) => issue.code === key);
}

/**
 * Notes and coins that were legal tender on that year or day.
 *
 * @param code - A currency code.
 * @param on - A year, a month or a day.
 * @returns The pieces that were legal tender then.
 * @throws RangeError when `on` is not a date.
 * @example
 * ```ts
 * import { issuesAt } from "@johnmorrisdotca/kinshu";
 *
 * console.log(issuesAt("CAD", "1980").map((issue) => issue.name));
 * ```
 */
export function issuesAt(code: string, on: string): readonly Issue[] {
  const span = spanOf(on);
  return issues(code).filter((issue) => {
    const standing = standingIn(issue, span);
    return standing === "issued" || standing === "tender";
  });
}
