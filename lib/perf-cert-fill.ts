/**
 * Rules for filling performance-certificate fields from the OCR agent's report.
 *
 * - Only blank fields are filled; a value someone already entered is never overwritten.
 * - Party reference numbers are matched to SupplyHistory after normalising both sides
 *   (uppercase, every non-alphanumeric character removed), so
 *   "SCM.46/2024-25/2015" matches "SCM46/2024-25/2015".
 */

/** Uppercase and strip everything except A-Z / 0-9. Empty result -> null. */
export function normalizeRef(value: string | null | undefined): string | null {
  if (!value) return null;
  const norm = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return norm.length >= 4 ? norm : null;
}

export function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  return false;
}

/** Join distinct, non-empty values in first-seen order. */
export function joinDistinct(values: (string | null | undefined)[]): string | undefined {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const t = v?.trim();
    if (!t) continue;
    const key = t.toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out.length ? out.join(", ") : undefined;
}

/**
 * Keep only the proposed fields whose current value is blank.
 * `current` is the row as stored; `proposed` is what the agent / supply match suggests.
 */
export function onlyBlank<T extends Record<string, unknown>>(
  current: Record<string, unknown>,
  proposed: T,
): Partial<T> {
  const out: Partial<T> = {};
  for (const [key, value] of Object.entries(proposed)) {
    if (value === undefined || isBlank(value)) continue;
    if (!isBlank(current[key])) continue;
    (out as Record<string, unknown>)[key] = value;
  }
  return out;
}

/** Fields the OCR fill is responsible for; a certificate missing any of them is sent for reading. */
export const FILLABLE_FIELDS = [
  "issueDate",
  "signingDate",
  "partyReferenceNo",
  "partyName",
  "utilityOrClient",
  "itemSchedule",
] as const;

export function needsFill(row: Record<string, unknown>): boolean {
  return FILLABLE_FIELDS.some((f) => isBlank(row[f]));
}
