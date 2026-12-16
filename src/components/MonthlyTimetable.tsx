import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MASJIDAL_HEADERS, MONTHLY_CALENDAR_URL, timingsUrl } from '../lib/masjidal';
import { buildMonthlyRows, jummahTime, monthRequestRange, PRAYERS, type MonthlyRow, type PrayerTimes } from '../lib/monthlyTimetable';
import { externalLinkProps } from '../lib/webLink';

type LoadState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; rows: MonthlyRow[]; jummah: string | null };

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const COLUMNS = ['Date', 'Hijri', 'Fajr', 'Sunrise', 'Zuhr', 'Asr', 'Maghrib', 'Isha'] as const;
const WIDTHS: Record<(typeof COLUMNS)[number], number> = {
  Date: 72, Hijri: 150, Fajr: 76, Sunrise: 76, Zuhr: 76, Asr: 76, Maghrib: 76, Isha: 76,
};
const EMPTY = '—';

// This month's athan and iqamah times, one row per day, from Masjidal.
export function MonthlyTimetable() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const today = new Date();
  const monthLabel = `${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()}`;

  useEffect(() => {
    let unmounted = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    const { start, end } = monthRequestRange(new Date());

    fetch(timingsUrl(start, end), { headers: MASJIDAL_HEADERS, signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Masjidal answered ${response.status}`);
        return response.json();
      })
      .then((body: unknown) => {
        if (unmounted) return;
        const rows = buildMonthlyRows(body, start, new Date());
        setState(rows.length ? { status: 'loaded', rows, jummah: jummahTime(body) } : { status: 'failed' });
      })
      .catch(() => {
        if (!unmounted) setState({ status: 'failed' }); // includes the 10 s timeout
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      unmounted = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  if (state.status === 'loading') {
    return (
      <View style={styles.message}>
        <ActivityIndicator color="#004B39" />
        <Text style={styles.messageText}>Loading this month’s timetable…</Text>
      </View>
    );
  }

  if (state.status === 'failed') {
    return (
      <View style={styles.message}>
        <Text style={styles.messageText}>{"This month's timetable couldn't be loaded here."}</Text>
        <Text style={styles.messageLink} {...externalLinkProps(MONTHLY_CALENDAR_URL, true)}>
          Open the monthly calendar on noorulislam.ca
        </Text>
      </View>
    );
  }

  return (
    <View>
      <View style={styles.caption}>
        <Text style={styles.monthLabel}>{monthLabel}</Text>
        <Text style={styles.legend}>
          Athan above, iqamah in bold · <Text style={styles.changedLegend}>changed iqamah in amber</Text>
          {state.jummah ? ` · Jumu’ah ${state.jummah}` : ''}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.scrollContent}>
        <View style={styles.table} role="table" aria-label={`Prayer times for ${monthLabel}`}>
          <View style={[styles.row, styles.headerRow]} role="row">
            {COLUMNS.map((column) => (
              <View key={column} style={[styles.cell, { width: WIDTHS[column] }]} role="columnheader">
                <Text style={styles.headerText}>{column}</Text>
              </View>
            ))}
          </View>
          {state.rows.map((row) => (
            <View key={row.date} style={[styles.row, row.isToday && styles.todayRow]} role="row">
              <View style={[styles.cell, { width: WIDTHS.Date }]} role="rowheader">
                <Text style={styles.dateText}>{row.weekday} {row.day}</Text>
              </View>
              <View style={[styles.cell, { width: WIDTHS.Hijri }]} role="cell">
                <Text style={styles.hijriText}>{row.hijri || EMPTY}</Text>
              </View>
              {PRAYERS.map((prayer) => (
                <React.Fragment key={prayer}>
                  <PrayerCell times={row.prayers[prayer]} width={WIDTHS[capitalized(prayer)]} />
                  {prayer === 'fajr' && (
                    <View style={[styles.cell, { width: WIDTHS.Sunrise }]} role="cell">
                      <Text style={styles.athanText}>{row.sunrise ?? EMPTY}</Text>
                    </View>
                  )}
                </React.Fragment>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const capitalized = (prayer: string) => (prayer[0].toUpperCase() + prayer.slice(1)) as (typeof COLUMNS)[number];

function PrayerCell({ times, width }: { times: PrayerTimes; width: number }) {
  return (
    <View style={[styles.cell, { width }]} role="cell">
      <Text style={styles.athanText}>{times.athan ?? EMPTY}</Text>
      <Text style={[styles.iqamahText, times.iqamahChanged && styles.iqamahChanged]}>{times.iqamah ?? EMPTY}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { padding: 40, alignItems: 'center' },
  messageText: { fontSize: 16, color: '#334155', marginTop: 10, textAlign: 'center' },
  messageLink: { fontSize: 16, fontWeight: '700', color: '#004B39', textDecorationLine: 'underline', marginTop: 12, textAlign: 'center' },

  caption: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12 },
  monthLabel: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  legend: { fontSize: 13, color: '#64748B', marginTop: 4 },
  changedLegend: { color: '#B45309', fontWeight: '700' },

  scrollContent: { flexGrow: 1 },
  table: { flexGrow: 1 },
  row: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  headerRow: { backgroundColor: '#004B39', borderTopWidth: 0 },
  todayRow: { backgroundColor: '#FEF3C7' },
  cell: { flexGrow: 1, paddingVertical: 8, paddingHorizontal: 10, justifyContent: 'center' },
  headerText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  dateText: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  hijriText: { fontSize: 13, color: '#475569' },
  athanText: { fontSize: 13, color: '#475569' },
  iqamahText: { fontSize: 14, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  iqamahChanged: { color: '#B45309' },
});
