/**
 * Announcements as served by the Django API (`/api/home-data/`).
 *
 * Items are either written in Django Admin (numeric `id`) or the live moon-sighting
 * update scraped from hilalcommittee.com (string `id`, `is_live: true`).
 */
export interface AnnouncementData {
  id: number | string;
  headline: string;
  tag: string;
  date_context: string;
  body: string;
  button_text: string;
  button_link: string | null;
  show_in_marquee: boolean;
  // Only on the live Hilal Committee update:
  is_live?: boolean;
  moon_sighted?: boolean | null;
  paragraphs?: string[];
}

/** Splits an admin-written body into paragraphs: one per non-blank line. */
export function splitParagraphs(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** The paragraphs to show for an announcement, preferring the live update's parsed ones. */
export function announcementParagraphs(item: AnnouncementData): string[] {
  const parsed = (item.paragraphs ?? []).map((p) => p.trim()).filter(Boolean);
  return parsed.length > 0 ? parsed : splitParagraphs(item.body);
}

/** One entry of the scrolling banner, e.g. "🌙 Rajab 1448 AH — Moon was not sighted: …". */
export function marqueeEntry(item: AnnouncementData): string {
  const icon = item.tag === 'Moon Sighting' ? '🌙' : '📢';
  const lead = [item.date_context, item.headline]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' — ');
  const body = splitParagraphs(item.body).join(' ');
  return `${icon} ${lead}${body ? `: ${body}` : ''}`;
}

const MARQUEE_SEPARATOR = '   •   ';

/**
 * The scrolling UPDATE banner: the notices first (such as iqamah changes), then every announcement
 * flagged for the banner, in the API's order. Null when there is nothing to show.
 */
export function buildMarqueeText(items: AnnouncementData[], notices: string[] = []): string | null {
  const entries = [...notices, ...items.filter((item) => item.show_in_marquee).map(marqueeEntry)];
  return entries.length > 0 ? entries.join(MARQUEE_SEPARATOR) : null;
}

/** Whether the announcement reports that the moon was not sighted (styled differently). */
export function isMoonNotSighted(item: AnnouncementData): boolean {
  if (typeof item.moon_sighted === 'boolean') {
    return !item.moon_sighted;
  }
  return /\bnot\s+(?:been\s+)?sighted\b/i.test(item.headline);
}
