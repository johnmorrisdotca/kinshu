import { type CashBreakdown, cashBreakdown, type Currency, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const item: Currency | null = currency("CAD");
const broken: CashBreakdown | null = cashBreakdown(185.07, "CAD");
if (item === null || broken === null) throw new Error("no cash file");
console.log(broken.exactMinor, broken.cashMinor);
console.log(fromMinor(broken.cashMinor, item.exponent), item.name.ja);
