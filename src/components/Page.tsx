import { useContext, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { usePageTitle } from '../lib/usePageTitle';
import { Footer } from './Footer';
import { PageScrollContext, useScrollPageToTop } from './pageScroll';
import { sectionStyles } from './sectionStyles';

export { PageScrollContext, useScrollPageToTop };

// Every page scrolls under the shared header and banner, and ends with the footer.
export function Page({ title, children }: { title: string; children: ReactNode }) {
  const scrollRef = useContext(PageScrollContext);
  usePageTitle(title);

  return (
    <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {children}
      <Footer />
    </ScrollView>
  );
}

// The dark green band at the top of every page but the home page.
export function PageHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.headingBand}>
      <View style={[sectionStyles.sectionInner, styles.headingInner]}>
        <Text accessibilityRole="header" style={[sectionStyles.sectionTitleWhite, styles.headingTitle]}>{title}</Text>
        {subtitle ? <Text style={[sectionStyles.sectionSubtitleWhite, styles.headingSubtitle]}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  headingBand: { width: '100%', backgroundColor: '#003B2F', alignItems: 'center', paddingVertical: 50 },
  headingInner: { width: '100%', maxWidth: 1100, alignItems: 'center' },
  headingTitle: { textAlign: 'center' },
  headingSubtitle: { marginTop: 6, marginBottom: 0 },
});
