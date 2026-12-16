import React from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { InfoCard, infoCardText, infoGridStyles } from '../components/InfoCard';
import { Page, PageHeading } from '../components/Page';
import { sectionStyles } from '../components/sectionStyles';
import { DIRECTIONS_URL, MAP_EMBED_URL, MASJID_ADDRESS, MASJID_PHONE, PHONE_URL } from '../lib/contact';
import { pageTitle } from '../lib/navigation';
import { externalLinkProps } from '../lib/webLink';

const MAP_FRAME_STYLE = { width: '100%', height: 380, border: 0, borderRadius: 12, display: 'block' } as const;

export default function ContactPage() {
  const { width } = useWindowDimensions();
  const wide = width >= 1024;
  const cardStyle = wide ? { width: '31.5%' as const } : undefined;

  return (
    <Page title={pageTitle('Contact Us')}>
      <PageHeading title="Contact Us" subtitle="Feedback, questions and directions" />
      <View style={sectionStyles.sectionGray}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1100 }]}>
          <View style={[infoGridStyles.grid, wide && infoGridStyles.gridWide]}>
            <InfoCard icon="phone-alt" title="Call Us" style={cardStyle}>
              <Text style={styles.link} {...externalLinkProps(PHONE_URL, false)}>{MASJID_PHONE}</Text>
            </InfoCard>
            <InfoCard icon="map-marker-alt" title="Visit Us" style={cardStyle}>
              <Text style={infoCardText.body}>{MASJID_ADDRESS}</Text>
              <Text style={[styles.link, styles.directions]} {...externalLinkProps(DIRECTIONS_URL, true)}>
                Get directions
              </Text>
            </InfoCard>
            <InfoCard icon="comments" title="Feedback" style={cardStyle}>
              {`If you have feedback or a concern, please call us at ${MASJID_PHONE}.`}
            </InfoCard>
          </View>
          {Platform.OS === 'web' && (
            <iframe
              src={MAP_EMBED_URL}
              title="Map to Masjid Noor Ul Islam"
              style={MAP_FRAME_STYLE}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          )}
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  link: { color: '#004B39', fontSize: 18, fontWeight: '700', textDecorationLine: 'underline' },
  directions: { fontSize: 16, marginTop: 12 },
});
