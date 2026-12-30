type QuoteDraft = { scope: string; price: string };

export type Quote =
  | { stage: "draft"; draft: QuoteDraft }
  | { stage: "preview" | "sent"; draft: QuoteDraft; totalCents: number };

export const emptyQuote: Quote = { stage: "draft", draft: { scope: "", price: "" } };

function parseQuotePrice(price: string) {
  const match = /^\$?\s*(?:(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/.exec(price.trim());
  if (!match) return undefined;

  const [, dollars = "0", cents, fractionalOnly] = match;
  const total = Number(dollars.replaceAll(",", "") + (cents ?? fractionalOnly ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(total) && total > 0 ? total : undefined;
}

export function previewQuote(draft: QuoteDraft): { quote: Quote; errors?: never } | { errors: Partial<Record<keyof QuoteDraft, string>>; quote?: never } {
  const scope = draft.scope.trim();
  const totalCents = parseQuotePrice(draft.price);
  if (!scope || totalCents === undefined) {
    return { errors: {
      scope: scope ? undefined : "Enter the work included in this quote.",
      price: totalCents === undefined ? "Enter a price greater than $0 with up to two decimal places." : undefined,
    } };
  }
  return { quote: { stage: "preview", draft: { scope, price: draft.price.trim() }, totalCents } };
}

const wholeDollars = new Intl.NumberFormat("en-US");

export function formatQuotePrice(cents: number) {
  const fraction = String(cents % 100).padStart(2, "0");
  return `$${wholeDollars.format(Math.floor(cents / 100))}.${fraction}`;
}
