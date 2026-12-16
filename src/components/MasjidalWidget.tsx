import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MASJIDAL_API_KEY, MASJIDAL_WIDGET_ID } from '../lib/masjidal';

// Kept as constants: React re-writes innerHTML whenever it gets a new {__html} object,
// which would throw away the loaded widget on every re-render of the page.
const WIDGET_BOX = { width: '100%', height: '100%', minHeight: 460 };
const WIDGET_HTML = {
  __html: `
    <masjidal-widget
      async
      widget-id="${MASJIDAL_WIDGET_ID}"
      type="prayer"
      api-key="${MASJIDAL_API_KEY}">
    </masjidal-widget>
  `,
};

// Today's prayer times from Masjidal's widget (its script is loaded by public/index.html).
export function MasjidalWidget() {
  return (
    <View style={prayerCardStyles.card}>
      {Platform.OS === 'web' ? (
        <div style={WIDGET_BOX} dangerouslySetInnerHTML={WIDGET_HTML} />
      ) : (
        <View style={{ padding: 40, alignItems: 'center' }}>
          <Ionicons name="calendar-outline" size={32} color="#004B39" />
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginTop: 10 }}>Live Prayer Times</Text>
        </View>
      )}
    </View>
  );
}

export const prayerCardStyles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    width: '100%',
    minHeight: 460,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...Platform.select({ web: { boxShadow: '0 4px 15px rgba(0,0,0,0.03)' } }),
  },
});
