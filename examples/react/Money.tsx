import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

export function Money() {
  const { exponent } = currency("JPY")!;
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
  const list = pieces.map((piece) => `${piece.count} × ${fromMinor(piece.minor, exponent)}`).join(", ");
  const text = `Cash amount ${fromMinor(cashMinor, exponent)} JPY: ${list}`;
  return <p style={{ maxWidth: 480 }}>{text}</p>;
}
