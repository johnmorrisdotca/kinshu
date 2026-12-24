import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

export function Money() {
  const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
  const { exponent } = currency("JPY")!;
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
  const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
  const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
  return <p style={{ maxWidth: 480 }}>{text}</p>;
}
