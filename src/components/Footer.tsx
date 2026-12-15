import { StyleSheet, Text, View } from 'react-native';
import { DIRECTIONS_URL, MASJID_ADDRESS, MASJID_PHONE, PHONE_URL } from '../lib/contact';
import { SITE_PAGES } from '../lib/navigation';
import { externalLinkProps } from '../lib/webLink';
import { SiteLink } from './SiteLink';

export function Footer() {
  return (
    <View style={styles.footer}>
      <View style={[styles.footerInner, { width: '100%' }]}>
        <Text style={styles.footerBrand}>NOOR UL ISLAM</Text>
        <Text style={styles.footerAddress} {...externalLinkProps(DIRECTIONS_URL, true)}>{MASJID_ADDRESS}</Text>
        <Text style={styles.footerPhone} {...externalLinkProps(PHONE_URL, false)}>{MASJID_PHONE}</Text>
        <View style={styles.footerLine} />
        <View style={styles.footerLinks}>
          {SITE_PAGES.map((page) => (
            <SiteLink key={page.path} path={page.path} style={styles.footerLink}>
              {page.label}
            </SiteLink>
          ))}
        </View>
        <Text style={styles.footerCopy}>© 2026 Islamic Center of Windsor. Built for the Community.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { width: '100%', backgroundColor: '#00261E', alignItems: 'center', paddingVertical: 50 },
  footerInner: { alignItems: 'center' },
  footerBrand: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', letterSpacing: 2, marginBottom: 10 },
  footerAddress: { color: '#94A3B8', fontSize: 15, marginBottom: 5, textAlign: 'center' },
  footerPhone: { color: '#D4AF37', fontSize: 15, fontWeight: 'bold' },
  footerLine: { width: 100, height: 1, backgroundColor: '#004B39', marginVertical: 20 },
  footerLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 20, marginBottom: 20 },
  footerLink: { color: '#E2E8F0', fontSize: 14, fontWeight: '600', marginHorizontal: 12, marginVertical: 6 },
  footerCopy: { color: '#475569', fontSize: 13 },
});
