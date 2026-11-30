import { ContentError } from "./document";

/** "12.50" → 1250. Empty → undefined. Throws on anything else. */
export function parseDollars(value: string, label: string): number | undefined {
  const match = /^\$?\s*(\d{1,5})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!value.trim()) return undefined;
  if (!match) throw new ContentError(`${label}: enter a price like 18 or 2.50.`);
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

const formatter = (cents: number) => cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100);
/** 1250 → "12.50", 1800 → "18" (editor field values). */
export const formatDollars = (cents: number | undefined) => cents === undefined ? "" : formatter(cents);
