/** Index helpers for the paged photo slider. */

/** Wraps an index into 0..count-1, so "next" on the last photo shows the first one. */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

/** The page closest to a horizontal scroll offset, clamped to the existing pages. */
export function pageFromOffset(offset: number, pageWidth: number, count: number): number {
  if (pageWidth <= 0 || count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(offset / pageWidth)));
}
