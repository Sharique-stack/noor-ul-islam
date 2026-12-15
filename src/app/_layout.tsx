import { useRef } from 'react';
import { Slot } from 'expo-router';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, useWindowDimensions } from 'react-native';
import { Header } from '../components/Header';
import { MarqueeBanner } from '../components/MarqueeBanner';
import { PageScrollContext } from '../components/Page';
import { SiteDataProvider, useSiteData } from '../lib/siteData';

// The header and the UPDATE banner stay in place; each page scrolls beneath them.
function SiteShell() {
  const { width } = useWindowDimensions();
  const { marqueeText } = useSiteData();
  const pageScrollRef = useRef<ScrollView>(null);

  return (
    <PageScrollContext.Provider value={pageScrollRef}>
      <Header />
      <MarqueeBanner key={marqueeText} message={marqueeText} screenWidth={width} />
      <Slot />
    </PageScrollContext.Provider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#003B2F" />
      <SiteDataProvider>
        <SiteShell />
      </SiteDataProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#003B2F' },
});
