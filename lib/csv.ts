// Quote cells, and neutralise spreadsheet formulas (a name starting with "=" could run in Excel).
export function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = String(v);
  const looksLikeNumber = /^[+-]?\d[\d\s().-]*$/.test(s);
  if (/^[=+\-@\t\r]/.test(s) && !looksLikeNumber) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers, ...rows].map((r) => r.map(csvCell).join(","));
  // BOM so Excel opens UTF-8 (Tamil names) correctly
  return "\uFEFF" + lines.join("\r\n");
}