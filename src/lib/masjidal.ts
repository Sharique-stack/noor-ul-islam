// Masjidal runs the masjid's prayer timetable. The key is Masjidal's public
// frontend key: it only answers pages served from the masjid's own sites.
export const MASJIDAL_API_KEY = 'msj_pk_GbjoXFGJ3IlW7n-Ubwnvs53xnzmb0OGfkiwgyTrWnG0';
export const MASJIDAL_WIDGET_ID = 'X75jYowIfSoHRax6y0mjT';

// The full monthly calendar on noorulislam.ca, for when ours can't load.
export const MONTHLY_CALENDAR_URL = 'https://noorulislam.ca/?masjidal_monthly=1';

export const MASJIDAL_HEADERS = {
  'x-api-key': MASJIDAL_API_KEY,
  Accept: 'application/vnd.masjidal.com.v1+json',
};

/** Prayer and iqamah times for every day from start to end (YYYY-MM-DD). */
export function timingsUrl(start: string, end: string): string {
  return `https://api.masjidal.com/timings?start_date=${encodeURIComponent(start)}&end_date=${encodeURIComponent(end)}`;
}
