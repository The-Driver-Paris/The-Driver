// CSV that Excel opens correctly and safely.

/** Visitors choose this text: a cell starting with = + - @ would run as a formula. */
export function csvCell(v: unknown): string {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?[\d\s().]+$/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(columns: readonly string[], rows: Record<string, unknown>[]): string {
  const lines = rows.map((row) => columns.map((c) => csvCell(row[c])).join(','));
  // The BOM tells Excel the file is UTF-8 (é, ñ, ü in names).
  return `\uFEFF${[columns.join(','), ...lines].join('\r\n')}`;
}
