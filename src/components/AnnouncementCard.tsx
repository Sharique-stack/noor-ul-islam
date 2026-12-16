import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { externalLinkProps } from '../lib/webLink';

const HILAL_URL = 'https://hilalcommittee.com/';

// The moon-sighting announcement shown on the home and Announcements pages.
export function AnnouncementCard() {
  return (
    <View style={styles.announcementMainCard}>
      <Text style={styles.announcementTopBanner}>ANNOUNCEMENTS</Text>
      <Text style={styles.announcementHijriTitle}>DHU AL-HIJJAH 1447</Text>
      <Text style={styles.announcementItalicSub}>Moonsighting update</Text>
      
      <Text style={styles.announcementGreeting}>Assalamu-Alaikum</Text>
      
      <View style={styles.moonSightedBadge}>
        <Text style={styles.moonSightedBadgeText}>MOON WAS SIGHTED</Text>
      </View>

      <Text style={styles.announcementParagraph}>
        The crescent moon to commence the month of Dhu Al-Hijjah 1447 AH was looked for after the sunset on Sunday, 17th May 2026. Reports from committees confirm that the moon was sighted.
      </Text>

      <Text style={styles.announcementCommitteeTitle}>
        THE HILAL COMMITTEE OF TORONTO & VICINITY
      </Text>

      <Text style={styles.announcementParagraph}>
        has accepted these reports and has declared that the month of Dhu Al-Qa’dah 1447 AH will complete 29 days. Therefore, the 1st day of Dhu Al-Hijjah 1447 AH will be on Monday, 18th May, 2026.
      </Text>

      <Text style={styles.announcementParagraph}>
        The 9th of Dhul Hijjah (Day of Arafah) is on May 26th, and 10th Dhul Hijjah (Eid al Adha) is on May 27th. As the celebration lasts for 3 days after the day of Eid, Eid al-Adha begins on Wednesday May 27th, it will end on Friday May 29th.
      </Text>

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
