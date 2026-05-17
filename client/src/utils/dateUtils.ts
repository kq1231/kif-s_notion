/** Format a SQLite datetime string (UTC) into a readable local date. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  // SQLite stores as "YYYY-MM-DD HH:MM:SS" without Z — append Z to treat as UTC
  const normalized = iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z';
  const date = new Date(normalized);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
