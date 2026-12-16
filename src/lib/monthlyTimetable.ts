// Turns Masjidal's /timings answer into rows for the monthly prayer table.
// The request starts the day before the month, so the first day of the month
// can say whether its iqamah times changed; that extra day is not shown.

export const PRAYERS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const;
export type Prayer = (typeof PRAYERS)[number];

export interface PrayerTimes {
  athan: string | null;
  iqamah: string | null;
  iqamahChanged: boolean;
}

export interface MonthlyRow {
  date: string;
  day: number;
  weekday: string;
  hijri: string;
  sunrise: string | null;
  prayers: Record<Prayer, PrayerTimes>;
  isToday: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME = /^\s*(\d{1,2}:\d{2})\s*(am|pm)?\s*$/i;

const pad = (n: number): string => String(n).padStart(2, '0');
const isoDate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The day before this month through this month's last day, as YYYY-MM-DD. */
export function monthRequestRange(today: Date): { start: string; end: string } {
  return {
    start: isoDate(new Date(today.getFullYear(), today.getMonth(), 0)),
    end: isoDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
  };
}

/** '6:50 AM' → '6:50'; 'N/A', blanks and anything else → null. */
function shortTime(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = TIME.exec(value);
  return match ? match[1] : null;
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

function timingsOf(body: unknown): unknown[] {
  const timings = asRecord(asRecord(body).data).timings;
  return Array.isArray(timings) ? timings : [];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** 'Tuesday, Dec 1, 2026' → '2026-12-01'; anything else → null. */
function entryDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = /([A-Za-z]{3})[A-Za-z]*\.?\s+(\d{1,2}),\s*(\d{4})/.exec(value);
  const month = match ? MONTHS.indexOf(match[1].toLowerCase()) : -1;
  return match && month >= 0 ? `${match[3]}-${pad(month + 1)}-${pad(Number(match[2]))}` : null;
}

const EMPTY_DAY: Record<string, unknown> = {};

/**
 * One row per day of the month after `start` (the day before the month), up to the last day
 * Masjidal sent. Each day is matched by the date Masjidal gives it, so a day it leaves out
 * becomes an empty row instead of shifting the rest. Answers without readable dates are
 * taken in order, one day after another.
 */
export function buildMonthlyRows(body: unknown, start: string, today: Date): MonthlyRow[] {
  const timings = timingsOf(body).map(asRecord);
  const [year, month, date] = start.split('-').map(Number);
  if (!year || !month || !date || timings.length === 0) return [];

  const dayOf = (offset: number) => new Date(year, month - 1, date + offset);
  const byDate = new Map<string, Record<string, unknown>>();
  const dated = timings.every((entry) => entryDate(entry.date) !== null);
  timings.forEach((entry, index) => byDate.set(dated ? (entryDate(entry.date) as string) : isoDate(dayOf(index)), entry));

  const first = dayOf(1);
  const monthDays = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  // The last day of this month Masjidal sent; the table stops there.
  let lastSent = '';
  for (let day = 1; day <= monthDays; day++) {
    const iso = isoDate(new Date(first.getFullYear(), first.getMonth(), day));
    if (byDate.has(iso)) lastSent = iso;
  }
  if (!lastSent) return [];

  const todayIso = isoDate(today);
  const lastIqamah: Partial<Record<Prayer, string>> = {};
  let previousHijriMonth: string | null = null;
  const rows: MonthlyRow[] = [];

  for (let offset = 0; isoDate(dayOf(offset)) <= lastSent; offset++) {
    const when = dayOf(offset);
    const day = byDate.get(isoDate(when)) ?? EMPTY_DAY;
    const iqamah = asRecord(day.iqamah);
    const salah = asRecord(day.salah);

    const prayers = {} as Record<Prayer, PrayerTimes>;
    for (const prayer of PRAYERS) {
      const time = shortTime(iqamah[prayer]);
      const before = lastIqamah[prayer];
      prayers[prayer] = {
        athan: shortTime(salah[prayer]),
        iqamah: time,
        iqamahChanged: time !== null && before !== undefined && time !== before,
      };
      if (time !== null) lastIqamah[prayer] = time;
    }

    if (offset === 0) continue; // the day before the month: only for comparison

    const hijriDay = typeof day.hijri_date === 'string' ? day.hijri_date.split(',')[0].trim() : '';
    const hijriMonth = typeof day.hijri_month === 'string' ? day.hijri_month.trim() : '';
    const hijri = hijriMonth && hijriMonth !== previousHijriMonth ? `${hijriDay} ${hijriMonth}`.trim() : hijriDay;
    if (hijriMonth) previousHijriMonth = hijriMonth;

    rows.push({
      date: isoDate(when),
      day: when.getDate(),
      weekday: WEEKDAYS[when.getDay()],
      hijri,
      sunrise: shortTime(salah.sunrise),
      prayers,
      isToday: isoDate(when) === todayIso,
    });
  }

  return rows;
}

/** The first Jumu'ah iqamah time Masjidal lists, as it wrote it ('1:30 PM'). */
export function jummahTime(body: unknown): string | null {
  for (const entry of timingsOf(body)) {
    const iqamah = asRecord(asRecord(entry).iqamah);
    for (const key of ['jummah1', 'jummah2', 'jummah3']) {
      const value = iqamah[key];
      if (typeof value === 'string' && TIME.test(value)) return value.trim();
    }
  }
  return null;
}
