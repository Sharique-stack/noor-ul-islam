import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

// One of the masjid's programmes, as listed by the backend (or the built-in defaults).
export const OfferingCard = ({ title, subtitle, desc, icon }: { title: string, subtitle: string, desc: string, icon: string }) => (
  <View style={styles.offeringCard}>
    <View style={styles.offeringCardTop}>
      <View style={styles.programIconWrapper}>
        <FontAwesome5 name={icon as any} size={22} color="#004B39" />
      </View>
      <Text style={styles.academySubtitleText}>{subtitle}</Text>
    </View>
    <Text style={styles.academyTitleText}>{title}</Text>
    <Text style={styles.academyDescText}>{desc}</Text>
  </View>
);

const styles = StyleSheet.create({
  offeringCard: { width: Platform.OS === 'web' ? '48.5%' : '100%', backgroundColor: '#FFFFFF', padding: 35, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#E2E8F0', borderTopWidth: 4, borderTopColor: '#003B2F', ...Platform.select({ web: { boxShadow: '0 8px 20px rgba(0,0,0,0.04)' } }) },
  offeringCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  programIconWrapper: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0, 75, 57, 0.08)', justifyContent: 'center', alignItems: 'center' },
  academySubtitleText: { color: '#D4AF37', fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  academyTitleText: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
  academyDescText: { fontSize: 16, color: '#475569', lineHeight: 26 },
});
