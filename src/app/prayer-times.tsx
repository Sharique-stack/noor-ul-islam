import React from 'react';
import { View } from 'react-native';
import { InfoCard } from '../components/InfoCard';
import { Page, PageHeading } from '../components/Page';
import { PrayerSchedule } from '../components/PrayerSchedule';
import { sectionStyles } from '../components/sectionStyles';
import { pageTitle } from '../lib/navigation';

export default function PrayerTimesPage() {
  return (
    <Page title={pageTitle('Prayer Timings')}>
      <PageHeading title="Prayer Timings" subtitle="Daily and monthly salah times" />
      <View style={sectionStyles.sectionWhite}>
        <PrayerSchedule />
      </View>
      <View style={sectionStyles.sectionGray}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1100 }]}>
          <InfoCard icon="pray" title="5 Times Daily Salah" style={{ marginBottom: 0 }}>
            All five daily prayers are held in congregation in a large, accessible prayer hall, with a spacious wudu
            (ablution) area to prepare in.
          </InfoCard>
        </View>
      </View>
    </Page>
  );
}
