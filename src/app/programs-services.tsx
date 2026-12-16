import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { InfoCard, infoCardText, infoGridStyles } from '../components/InfoCard';
import { OfferingCard } from '../components/OfferingCard';
import { Page, PageHeading } from '../components/Page';
import { sectionStyles } from '../components/sectionStyles';
import { MASJID_PHONE, PHONE_URL } from '../lib/contact';
import { pageTitle } from '../lib/navigation';
import { useSiteData } from '../lib/siteData';
import { externalLinkProps } from '../lib/webLink';

const MAKTAB_FEATURES = [
  ['Quranic Education', 'reading with proper tajweed and memorizing key surahs.'],
  ['Character Development', 'good manners, respect, kindness and honesty.'],
  ['Community Engagement', 'masjid events, Quran competitions and praying together.'],
];

const TALEEM_BENEFITS = [
  'A stronger connection with the Sunnah',
  'Growth in knowledge',
  'Guidance for everyday life',
  'Steady spiritual growth',
];

export default function ProgramsServicesPage() {
  const { width } = useWindowDimensions();
  const wide = width >= 1024;
  const { offerings } = useSiteData();
  const halfWidth = wide ? { width: '48.5%' as const } : undefined;

  return (
    <Page title={pageTitle('Ta’leem & Maktab')}>
      <PageHeading title="Ta’leem & Maktab" subtitle="Programs & Services" />

      <View style={sectionStyles.sectionGray}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1100 }]}>
          <View style={[infoGridStyles.grid, wide && infoGridStyles.gridWide]}>
            {offerings.map((item) => (
              <OfferingCard key={item.id} title={item.title} subtitle={item.subtitle} desc={item.description} icon={item.icon_name} />
            ))}
          </View>
        </View>
      </View>

      <View style={sectionStyles.sectionWhite}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1100 }]}>
          <InfoCard icon="quran" title="Maktab Program">
            <Text style={infoCardText.body}>
              Children learn to read the Quran with proper tajweed, along with the basics of Islamic knowledge.
            </Text>
            <Text style={styles.listHeading}>Key features</Text>
            {MAKTAB_FEATURES.map(([name, detail]) => (
              <Text key={name} style={[infoCardText.body, styles.bullet]}>
                {'•  '}<Text style={styles.strong}>{name}:</Text> {detail}
              </Text>
            ))}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Still accepting new students</Text>
            </View>
            <Text style={styles.phoneLink} {...externalLinkProps(PHONE_URL, false)}>
              Call {MASJID_PHONE} to ask about the Maktab
            </Text>
          </InfoCard>

          <View style={[infoGridStyles.grid, wide && infoGridStyles.gridWide]}>
            <InfoCard icon="book-open" title="Ta’leem Program" style={halfWidth}>
              <Text style={infoCardText.body}>Ahadeeth are read after salah. Taking part brings:</Text>
              {TALEEM_BENEFITS.map((benefit) => (
                <Text key={benefit} style={[infoCardText.body, styles.bullet]}>{'•  '}{benefit}</Text>
              ))}
            </InfoCard>
            <InfoCard icon="pray" title="5 Times Daily Salah" style={halfWidth}>
              All five daily prayers are held in congregation in a large, accessible prayer hall, with a spacious wudu
              (ablution) area to prepare in.
            </InfoCard>
          </View>

          <InfoCard icon="book-reader" title="Hifz Program" style={{ marginBottom: 0 }}>
            Coming soon.
          </InfoCard>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  listHeading: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginTop: 18, marginBottom: 6 },
  bullet: { marginTop: 4 },
  strong: { fontWeight: '700', color: '#0F172A' },
  badge: { alignSelf: 'flex-start', backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#D4AF37', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6, marginTop: 20 },
  badgeText: { color: '#92400E', fontSize: 14, fontWeight: '800' },
  phoneLink: { color: '#004B39', fontSize: 16, fontWeight: '700', textDecorationLine: 'underline', marginTop: 16 },
});
