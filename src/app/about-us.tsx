import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InfoCard, infoCardText } from '../components/InfoCard';
import { Page, PageHeading } from '../components/Page';
import { sectionStyles } from '../components/sectionStyles';
import { pageTitle } from '../lib/navigation';

const HISTORY = [
  { when: 'Ramadan 1983', what: 'The masjid began in a small rented space on Wyandotte Street.' },
  { when: '747 Lincoln Road', what: 'As the community grew and the new Maktab took shape, it moved to 747 Lincoln Road.' },
  { when: 'Today', what: 'An old church at 659 Lincoln Road, transformed into Masjid Noor-ul-Islam.' },
];

export default function AboutUsPage() {
  return (
    <Page title={pageTitle('About Us')}>
      <PageHeading title="About Us" subtitle="Masjid Noor-ul-Islam" />
      <View style={sectionStyles.sectionWhite}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 900 }]}>
          <InfoCard icon="mosque" title="Our Mission">
            Masjid Noor-ul-Islam is a place of worship, learning and community. We work to foster a deeper connection with
            Allah (SWT) through worship, knowledge and Islamic values, and we welcome Muslims of all ages.
          </InfoCard>

          <InfoCard icon="history" title="Our History" style={{ marginBottom: 0 }}>
            <View role="list">
              {HISTORY.map((step, index) => (
                <View key={step.when} style={styles.step} role="listitem">
                  <View style={styles.marker}>
                    <Text style={styles.markerText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stepBody}>
                    <Text style={styles.stepWhen}>{step.when}</Text>
                    <Text style={infoCardText.body}>{step.what}</Text>
                  </View>
                </View>
              ))}
            </View>
            <Text style={[infoCardText.body, styles.closing]}>
              From a small start to a thriving community: we thank Allah (SWT) for every step of the journey.
            </Text>
          </InfoCard>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', marginTop: 16 },
  marker: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#004B39', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  markerText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  stepBody: { flex: 1 },
  stepWhen: { fontSize: 17, fontWeight: '800', color: '#B45309', marginBottom: 2 },
  closing: { marginTop: 22, fontStyle: 'italic' },
});
