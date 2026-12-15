import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Page, PageHeading } from '../components/Page';
import { sectionStyles } from '../components/sectionStyles';
import { pageTitle } from '../lib/navigation';

export default function NotFoundPage() {
  return (
    <Page title={pageTitle('Page not found')}>
      <PageHeading title="Page not found" />
      <View style={sectionStyles.sectionWhite}>
        <View style={[sectionStyles.sectionInner, styles.inner]}>
          <Text style={styles.message}>This page isn&apos;t on the site. It may have moved, or the address may have a typo.</Text>
          <Link href="/" style={styles.homeButton}>Go to the home page</Link>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  inner: { width: '100%', maxWidth: 700, alignItems: 'center' },
  message: { fontSize: 18, color: '#334155', lineHeight: 28, textAlign: 'center', marginBottom: 28 },
  homeButton: { backgroundColor: '#D4AF37', color: '#00261E', fontSize: 16, fontWeight: 'bold', paddingHorizontal: 30, paddingVertical: 14, borderRadius: 8, overflow: 'hidden' },
});
