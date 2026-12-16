import React, { type ComponentProps, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

interface InfoCardProps {
  icon: ComponentProps<typeof FontAwesome5>['name'];
  title: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

// A white card with an icon, a title and a short text, in the look of the programme cards.
export function InfoCard({ icon, title, children, style }: InfoCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.iconWrapper}>
        <FontAwesome5 name={icon} size={22} color="#004B39" />
      </View>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {typeof children === 'string' ? <Text style={infoCardText.body}>{children}</Text> : children}
    </View>
  );
}

// Body text for cards whose content is more than one paragraph.
export const infoCardText = StyleSheet.create({
  body: { fontSize: 16, color: '#475569', lineHeight: 26 },
});

// Cards side by side from tablet width up, stacked on phones.
export const infoGridStyles = StyleSheet.create({
  grid: { width: '100%', flexDirection: 'column' },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 35,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopWidth: 4,
    borderTopColor: '#003B2F',
    ...Platform.select({ web: { boxShadow: '0 8px 20px rgba(0,0,0,0.04)' } }),
  },
  iconWrapper: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0, 75, 57, 0.08)', justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
});
