import { useState } from 'react';
import { usePathname } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { HEADER_PAGES, SITE_PAGES } from '../lib/navigation';
import { LinkTarget } from './LinkTarget';
import { SiteLink } from './SiteLink';

export function Header() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const pathname = usePathname();
  // The phone menu stays open only on the page it was opened on, so choosing a page closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = !isDesktop && menuOpenOn === pathname;
  const closeMenu = () => setMenuOpenOn(null);

  return (
    <View style={styles.navBar}>
      <View style={styles.navInnerFull}>
        <SiteLink path="/" asChild onPress={closeMenu}>
          <LinkTarget style={styles.logoGroup} activeOpacity={0.7}>
            <View style={styles.logoBadgeWhite}>
              <MaterialCommunityIcons name="mosque" size={30} color="#166534" />
            </View>
            <View>
              <Text style={styles.navTitleDark}>Noor Ul Islam</Text>
              <Text style={styles.navSubtitleDark}>Windsor</Text>
            </View>
          </LinkTarget>
        </SiteLink>

        {isDesktop && (
          <View style={styles.centerMenu}>
            {HEADER_PAGES.map((page) => (
              <SiteLink key={page.path} path={page.path} style={[styles.menuItemDark, styles.menuLink]} currentStyle={styles.menuItemCurrent}>
                {page.label}
              </SiteLink>
            ))}
          </View>
        )}

        {/* An empty right-hand column keeps the menu centred where it was before Donate came off. */}
        {isDesktop && <View style={styles.actionButtonGroup} />}

        {!isDesktop && (
          <Pressable
            onPress={() => setMenuOpenOn(menuOpen ? null : pathname)}
            accessibilityRole="button"
            accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            hitSlop={8}
            style={styles.menuButton}
          >
            <Ionicons name={menuOpen ? 'close' : 'menu'} size={32} color="#0F172A" />
          </Pressable>
        )}
      </View>

      {menuOpen && (
        <View style={styles.menuPanel}>
          {SITE_PAGES.map((page) => (
            <SiteLink
              key={page.path}
              path={page.path}
              style={styles.menuPanelItem}
              currentStyle={styles.menuPanelItemCurrent}
              onPress={closeMenu}
            >
              {page.label}
            </SiteLink>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: { backgroundColor: '#FFFFFF', width: '100%', zIndex: 100, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', ...Platform.select({ web: { position: 'sticky' as any, top: 0 } }) },
  navInnerFull: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 30 },

  logoGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', cursor: 'pointer' as any },
  logoBadgeWhite: { justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  navTitleDark: { color: '#0F172A', fontSize: 16, fontWeight: '800' },
  navSubtitleDark: { color: '#166534', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },

  centerMenu: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  menuItemDark: { color: '#0F172A', fontSize: 15, fontWeight: '600', marginHorizontal: 14, cursor: 'pointer' as any },
  menuLink: { borderBottomWidth: 2, borderBottomColor: 'transparent' },
  menuItemCurrent: { color: '#004B39', borderBottomColor: '#D4AF37' },

  actionButtonGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },

  menuButton: { cursor: 'pointer' as any },
  menuPanel: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 8,
    zIndex: 200,
    ...Platform.select({
      web: { boxShadow: '0 14px 28px rgba(0,0,0,0.14)' },
      default: { elevation: 8 },
    }),
  },
  menuPanelItem: { color: '#0F172A', fontSize: 17, fontWeight: '600', paddingVertical: 14, paddingHorizontal: 26, borderLeftWidth: 4, borderLeftColor: 'transparent' },
  menuPanelItemCurrent: { color: '#004B39', fontWeight: '800', borderLeftColor: '#D4AF37', backgroundColor: '#F8FAFC' },
});
