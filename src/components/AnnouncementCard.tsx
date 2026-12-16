import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MOON_ANNOUNCEMENT } from '../lib/moonAnnouncement';
import { externalLinkProps } from '../lib/webLink';

const HILAL_URL = 'https://hilalcommittee.com/';

// The moon-sighting announcement shown on the home and Announcements pages.
// Its wording lives in src/lib/moonAnnouncement.ts.
export function AnnouncementCard() {
  const m = MOON_ANNOUNCEMENT;
  return (
    <View style={styles.announcementMainCard}>
      <Text style={styles.announcementTopBanner}>ANNOUNCEMENTS</Text>
      <Text style={styles.announcementHijriTitle}>{m.monthTitle}</Text>
      <Text style={styles.announcementItalicSub}>Moonsighting update</Text>

      <Text style={styles.announcementGreeting}>Assalamu-Alaikum</Text>

      <View style={styles.moonSightedBadge}>
        <Text style={styles.moonSightedBadgeText}>
          {m.moonSighted ? 'MOON WAS SIGHTED' : 'MOON WAS NOT SIGHTED'}
        </Text>
      </View>

      <Text style={styles.announcementParagraph}>{m.lookedFor}</Text>

      <Text style={styles.announcementCommitteeTitle}>
        THE HILAL COMMITTEE OF TORONTO & VICINITY
      </Text>

      <Text style={styles.announcementParagraph}>{m.decision}</Text>

      {m.extra ? <Text style={styles.announcementParagraph}>{m.extra}</Text> : null}

      <TouchableOpacity style={styles.hilalLinkRow} {...externalLinkProps(HILAL_URL, true)}>
        <Text style={styles.hilalLinkText}>
          for more information please visit <Text style={styles.hilalLinkUnderline}>https://hilalcommittee.com/</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  announcementMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: Platform.OS === 'web' ? 45 : 25,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopWidth: 6,
    borderTopColor: '#D4AF37',
    alignItems: 'center',
    ...Platform.select({ web: { boxShadow: '0 12px 35px rgba(0,0,0,0.06)' } })
  },
  announcementTopBanner: {
    color: '#004B39',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: 'center',
  },
  announcementHijriTitle: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
    textAlign: 'center',
  },
  announcementItalicSub: {
    color: '#475569',
    fontSize: 18,
    fontStyle: 'italic',
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  announcementGreeting: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
    textAlign: 'center',
  },
  moonSightedBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 22,
  },
  moonSightedBadgeText: {
    color: '#B45309',
    fontSize: 18,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 1.2,
  },
  announcementParagraph: {
    color: '#334155',
    fontSize: 16,
    lineHeight: 27,
    textAlign: 'center',
    maxWidth: 780,
    marginBottom: 18,
  },
  announcementCommitteeTitle: {
    color: '#003B2F',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.8,
    textAlign: 'center',
    marginBottom: 10,
  },
  hilalLinkRow: {
    marginTop: 6,
    marginBottom: 28,
    cursor: 'pointer' as any,
  },
  hilalLinkText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  hilalLinkUnderline: {
    color: '#166534',
    textDecorationLine: 'underline',
    fontWeight: '800',
  },
});
