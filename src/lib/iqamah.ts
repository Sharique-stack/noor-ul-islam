/**
 * Upcoming iqamah changes for the site's UPDATE banner, read from Masjidal's /timings data:
 * the same day-by-day times its prayer widget shows.
 */

/** One day from Masjidal's /timings: iqamah times by prayer, e.g. { fajr: '7:00 AM', zuhr: '1:00 PM' }. */
export interface MasjidalDay {
  iqamah?: Record<string, unknown>;
}

export interface IqamahChangeDay {
  /** Days from today: 0 = today, 1 = tomorrow. */
  dayOffset: number;
  changes: { prayer: string; time: string }[];
}

// Like Masjidal's own change alert, this leaves out Maghrib: it follows sunset and moves almost daily.
const ANNOUNCED_PRAYERS = [
  { api: 'fajr', name: 'Fajr' },
  { api: 'zuhr', name: 'Zuhr' },
  { api: 'asr', name: 'Asr' },
  { api: 'isha', name: 'Isha' },
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const isoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** The dates to ask Masjidal for: yesterday (to spot a change that starts today) to six days ahead. */
export function timingsWindow(now: Date): { start: string; end: string } {
  return { start: isoDate(addDays(now, -1)), end: isoDate(addDays(now, 6)) };
}

/**
 * The days of a /timings response body, { message, data: { from_date, timings: [...] } },
 * or [] when the body has another shape.
 */
export function daysFromResponse(body: unknown): MasjidalDay[] {
  const timings = (body as { data?: { timings?: unknown } } | null | undefined)?.data?.timings;
  if (!Array.isArray(timings)) return [];
  // A malformed day stays as an empty slot: each day's position in the list gives its date.
  return timings.map((day) => (day !== null && typeof day === 'object' ? (day as MasjidalDay) : {}));
}

/** "7:30  pm" -> "7:30 PM"; null for "N/A", blanks and anything that isn't text. */
function cleanTime(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const time = value.replace(/\s+/g, ' ').trim().toUpperCase();
  return time !== '' && time !== 'N/A' ? time : null;
}

/** The days, from today on, whose iqamah times differ from the day before. `days` starts with yesterday. */
export function findIqamahChanges(days: MasjidalDay[]): IqamahChangeDay[] {
  const lastKnown: Record<string, string> = {};
  const result: IqamahChangeDay[] = [];
  days.forEach((day, index) => {
    const changes: IqamahChangeDay['changes'] = [];
    for (const { api, name } of ANNOUNCED_PRAYERS) {
      const time = cleanTime(day.iqamah?.[api]);
      if (time === null) continue; // unknown that day: keep comparing with the last known time
      if (lastKnown[api] !== undefined && time !== lastKnown[api]) changes.push({ prayer: name, time });
      lastKnown[api] = time;
    }
    if (changes.length > 0) result.push({ dayOffset: index - 1, changes });
  });
  return result;
}

function dayLabel(now: Date, dayOffset: number): string {
  if (dayOffset === 0) return 'today';
  const date = addDays(now, dayOffset);
  const label = `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
  return dayOffset === 1 ? `tomorrow (${label})` : label;
}

/** The banner text for upcoming iqamah changes, or null when nothing changes. */
export function iqamahNotice(changeDays: IqamahChangeDay[], now: Date): string | null {
  if (changeDays.length === 0) return null;
  const parts = changeDays.map(({ dayOffset, changes }) => {
    const times = changes.map(({ prayer, time }) => `${prayer} ${time}`).join(', ');
    return `from ${dayLabel(now, dayOffset)}: ${times}`;
  });
  return `🕌 New iqamah times ${parts.join('; ')}`;
}
