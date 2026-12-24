import type { PieceKind } from "./types";

interface TagNames {
  readonly en: string;
  readonly ja: string;
  readonly fr: string;
}

const DEFINITIONS = [
  { id: "currency", en: "Currency", ja: "通貨", fr: "Monnaie", reading: "つうか",
    search: { en: ["currencies"], ja: ["お金", "おかね", "tsuuka"], fr: ["monnaies", "devises"] } },
  { id: "current-tender", en: "Current tender", ja: "今使われている通貨", fr: "Monnaie en cours", reading: "いまつかわれているつうか",
    parent: "currency", search: { en: ["current currencies", "legal tender today"], ja: ["現行通貨", "げんこうつうか"], fr: ["monnaies actuelles", "cours légal actuel"] } },
  { id: "former-tender", en: "Former tender", ja: "昔の通貨", fr: "Ancienne monnaie", reading: "むかしのつうか",
    parent: "currency", search: { en: ["former currencies", "old currencies"], ja: ["旧通貨", "きゅうつうか", "kyuutsuuka"], fr: ["anciennes monnaies", "anciennes devises"] } },
  { id: "shared-tender", en: "Shared tender", ja: "共通の通貨", fr: "Monnaie commune", reading: "きょうつうのつうか",
    parent: "currency", search: { en: ["shared currencies", "common currency"], ja: ["共通通貨", "きょうつうつうか"], fr: ["monnaies communes", "devises partagées"] } },
  { id: "territorial-tender", en: "Territorial tender", ja: "領土や特別な地域で使う通貨", fr: "Monnaie utilisée dans un territoire", reading: "りょうどやとくべつなちいきでつかうつうか",
    parent: "currency", search: { en: ["territorial currencies", "territory currencies"], ja: ["領土の通貨", "りょうどのつうか"], fr: ["monnaies des territoires"] } },
  { id: "cash-rounding", en: "Cash rounding", ja: "現金払いの端数処理", fr: "Arrondissement des paiements en espèces", reading: "げんきんばらいのはすうしょり",
    parent: "currency", search: { en: ["cash payment rounding", "rounding cash payments"], ja: ["現金の丸め", "げんきんのまるめ"], fr: ["arrondi en espèces", "arrondissement en espèces"] } },
  { id: "no-minor-unit", en: "No minor unit", ja: "補助単位のない通貨", fr: "Monnaie sans unité fractionnaire", reading: "ほじょたんいのないつうか",
    parent: "currency", search: { en: ["zero minor digits", "no fractional unit"], ja: ["小数なし", "しょうすうなし"], fr: ["sans décimales", "sans subdivision"] } },
  { id: "denomination", en: "Denomination", ja: "お金の額面", fr: "Valeur faciale", reading: "おかねのがくめん",
    search: { en: ["denominations", "face value"], ja: ["額面", "がくめん", "gakumen"], fr: ["coupures", "valeurs faciales"] } },
  { id: "coin", en: "Coin", ja: "硬貨", fr: "Pièce de monnaie", reading: "こうか",
    parent: "denomination", search: { en: ["coins"], ja: ["小銭", "こぜに", "kouka"], fr: ["pièces de monnaie", "pièces"] } },
  { id: "banknote", en: "Banknote", ja: "紙幣", fr: "Billet de banque", reading: "しへい",
    parent: "denomination", search: { en: ["banknotes", "notes", "paper money"], ja: ["お札", "おさつ", "shihei"], fr: ["billets de banque", "billets"] } },
  { id: "withdrawn-issue", en: "Withdrawn issue", ja: "使えなくなったお金", fr: "Monnaie retirée de la circulation", reading: "つかえなくなったおかね",
    parent: "denomination", search: { en: ["withdrawn issues", "demonetized cash", "demonetised cash"], ja: ["使えないお金", "つかえないおかね"], fr: ["billets et pièces démonétisés", "monnaie démonétisée"] } },
  { id: "redenomination", en: "Redenomination", ja: "通貨単位の切り替え", fr: "Changement d’unité monétaire", reading: "つうかたんいのきりかえ",
    search: { en: ["redenominations", "currency conversion", "currency unit change"], ja: ["デノミ", "でのみ", "denomi"], fr: ["redénomination", "conversion monétaire"] } },
] as const;

/**
 * The id of a tag.
 *
 * @example
 * ```ts
 * import { findCurrencyRecords, type CurrencyTagId } from "@johnmorrisdotca/kinshu";
 *
 * const id: CurrencyTagId = "banknote";
 * console.log(findCurrencyRecords("", { tag: id }).length);
 * ```
 */
export type CurrencyTagId = (typeof DEFINITIONS)[number]["id"];

/**
 * A tag's names and search words.
 *
 * @example
 * ```ts
 * import { TAGS, type CurrencyTag } from "@johnmorrisdotca/kinshu";
 *
 * const first: CurrencyTag | undefined = TAGS[0];
 * console.log(first?.en, first?.ja);
 * ```
 */
export interface CurrencyTag extends TagNames {
  readonly id: CurrencyTagId;
  readonly reading: string;
  readonly parent?: CurrencyTagId;
  readonly search: { readonly [Locale in keyof TagNames]: readonly string[] };
}

/**
 * Every tag, with its names in three languages.
 *
 * @example
 * ```ts
 * import { TAGS } from "@johnmorrisdotca/kinshu";
 *
 * console.log(TAGS.map((tag) => tag.id));
 * ```
 */
export const TAGS: readonly CurrencyTag[] = DEFINITIONS;

const PARENTS = new Map(TAGS.map(({ id, parent }) => [id, parent]));

/** Include every ancestor once, in ID order. */
export function expandTags(ids: readonly CurrencyTagId[]): readonly CurrencyTagId[] {
  const tags = new Set<CurrencyTagId>();
  for (const id of ids) {
    for (let tag: CurrencyTagId | undefined = id; tag !== undefined && !tags.has(tag); tag = PARENTS.get(tag)) {
      tags.add(tag);
    }
  }
  return [...tags].sort();
}

export function denominationTags(kind: PieceKind, withdrawn: boolean): readonly CurrencyTagId[] {
  const ids: CurrencyTagId[] = [kind === "coin" ? "coin" : "banknote"];
  if (withdrawn) ids.push("withdrawn-issue");
  return expandTags(ids);
}
