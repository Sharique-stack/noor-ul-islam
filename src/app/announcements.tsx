import React from 'react';
import { View } from 'react-native';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { Page, PageHeading } from '../components/Page';
import { sectionStyles } from '../components/sectionStyles';
import { pageTitle } from '../lib/navigation';

export default function AnnouncementsPage() {
  return (
    <Page title={pageTitle('Announcements')}>
      <PageHeading title="Announcements" subtitle="Moon sighting and masjid news" />
      <View style={sectionStyles.sectionWhite}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1000 }]}>
          <AnnouncementCard />
        </View>
      </View>
    </Page>
  );
}
