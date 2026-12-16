import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MasjidalWidget, prayerCardStyles } from './MasjidalWidget';
import { MonthlyTimetable } from './MonthlyTimetable';
import { sectionStyles } from './sectionStyles';

type Tab = 'daily' | 'monthly';

// The "Prayer Schedule" section: today's times from Masjidal's widget, or the month as a table.
export function PrayerSchedule({ title = 'Prayer Schedule' }: { title?: string }) {
  const [activeTab, setActiveTab] = useState<Tab>('daily');
  // Monthly is fetched the first time it's opened; after that both views stay mounted,
  // so switching back and forth doesn't reload the widget or refetch the month.
  const [monthlyOpened, setMonthlyOpened] = useState(false);

  const choose = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'monthly') setMonthlyOpened(true);
  };

  return (
    <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1100 }]}>
      <View style={sectionStyles.sectionHeader}>
        <Text style={sectionStyles.sectionTitle} accessibilityRole="header">{title}</Text>
        <View style={styles.tabSwitcher} role="tablist">
          {(['daily', 'monthly'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => choose(tab)}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              role="tab"
              aria-selected={activeTab === tab}
            >
              <Text style={[styles.tabTxt, activeTab === tab && styles.tabTxtActive]}>
                {tab === 'daily' ? 'Daily' : 'Monthly'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={activeTab === 'daily' ? undefined : styles.hidden}>
        <MasjidalWidget />
      </View>
      {monthlyOpened && (
        <View style={[prayerCardStyles.card, styles.monthlyCard, activeTab === 'monthly' ? undefined : styles.hidden]}>
          <MonthlyTimetable />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabSwitcher: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 8, padding: 4 },
  tabBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
  tabBtnActive: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  tabTxt: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  tabTxtActive: { color: '#004B39' },
  monthlyCard: { minHeight: 0 },
  hidden: { display: 'none' },
});
