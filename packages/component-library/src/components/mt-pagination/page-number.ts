export function getPageNumber(value: string, totalPages: number): number | null {
  const page = Number(value);
  if (value === "" || !Number.isFinite(page)) return null;

  return Math.min(totalPages, Math.max(1, Math.trunc(page)));
}
