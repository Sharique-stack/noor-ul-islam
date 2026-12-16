import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import { Link } from 'expo-router';
import { MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { FacilityBackdrop, FacilitySlider } from '../components/FacilitySlider';
import { Page } from '../components/Page';
import { PrayerSchedule } from '../components/PrayerSchedule';
import { sectionStyles } from '../components/sectionStyles';
import { pageTitle } from '../lib/navigation';
import { useSiteData } from '../lib/siteData';

export default function HomePage() {
  const { width } = useWindowDimensions();
  const { ayatItem, hadithItem, offerings } = useSiteData();

  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  // Ayat and Hadith sit side by side from tablet width up; on phones they stack.
  const spiritualSideBySide = isDesktop || isTablet;
  const contentWidth = '100%';

  return (
    <Page title={pageTitle(null)}>

        {/* 3. HERO SECTION */}
        <ImageBackground 
          source={require('../../assets/masjid-front.jpeg')} 
          style={styles.heroContainer}
        >
          <View style={styles.heroOverlay}>
            <View style={[styles.heroContent, { width: contentWidth }]}>
              <Text style={styles.heroWelcome}>Bismillah ir-Rahman ir-Rahim</Text>
              <Text style={styles.heroHeading}>Welcome to Noor ul Islam.</Text>
              <Text style={styles.heroSubHeading}>
                Masjid Noor Ul Islam — Madressa & Cultural Center of Windsor. A place of worship, learning, and building a strong community.
              </Text>
              <View style={styles.heroActionGroup}>
                <Link href="/prayer-times" asChild>
                  <TouchableOpacity style={styles.primaryHeroBtn}>
                    <Text style={styles.primaryHeroBtnTxt}>View Prayer Times</Text>
                  </TouchableOpacity>
                </Link>
                <Link href="/programs-services" asChild>
                  <TouchableOpacity style={styles.secondaryHeroBtn}>
                    <Text style={styles.secondaryHeroBtnTxt}>Explore Programs</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* 4. PRAYER SCHEDULE SECTION */}
        <View style={sectionStyles.sectionWhite}>
          <PrayerSchedule />
        </View>

        {/* 5. SPIRITUAL SECTION (AYAT & HADITH OF THE DAY) */}
        <View style={sectionStyles.sectionDark}>
          <View style={[sectionStyles.sectionInner, { width: contentWidth }]}>
            <View style={[styles.spiritualGrid, spiritualSideBySide && styles.spiritualGridSideBySide]}>

              {/* AYAT */}
              <View style={[styles.spiritualCard, spiritualSideBySide && styles.spiritualCardSideBySide]}>
                <View style={styles.spiritualHeader}>
                  <FontAwesome5 name="book-open" size={18} color="#D4AF37" />
                  <Text style={styles.spiritualLabel}>Ayat of the Day</Text>
                </View>
                <Text style={styles.arabicLarge}>
                  {ayatItem?.arabic_text || 'ذَٰلِكَ الْكِتَابُ لَا رَيْبَ ۛ فِيهِ'}
                </Text>
                <Text style={styles.translationLight}>
                  {ayatItem?.translation || '"This is the Book! There is no doubt about it—a guide for those mindful of Allah."'}
                </Text>
                <Text style={styles.referenceGold}>
                  {ayatItem?.reference ? `— ${ayatItem.reference}` : '— Surah Al-Baqarah 2:2'}
                </Text>
              </View>

              <View style={spiritualSideBySide ? styles.verticalDivider : styles.horizontalDivider} />

              {/* HADITH */}
              <View style={[styles.spiritualCard, spiritualSideBySide && styles.spiritualCardSideBySide]}>
                <View style={styles.spiritualHeader}>
                  <MaterialCommunityIcons name="book-check" size={20} color="#D4AF37" />
                  <Text style={styles.spiritualLabel}>Hadith of the Day</Text>
                </View>
                {hadithItem?.arabic_text && (
                  <Text style={[styles.arabicLarge, { fontSize: 26, lineHeight: 42 }]}>
                    {hadithItem.arabic_text}
                  </Text>
                )}
                <Text style={styles.translationLight}>
                  {hadithItem?.translation || '"The most beloved of places to Allah are the masajid, and the most hated places are the markets."'}
                </Text>
                <Text style={styles.referenceGold}>
                  {hadithItem?.reference ? `— ${hadithItem.reference}` : '— Sahih Muslim'}
                </Text>
              </View>

            </View>
          </View>
        </View>

        {/* 6. OUR FACILITY SLIDER */}
        <FacilityBackdrop>
          <View style={[sectionStyles.sectionInner, { width: contentWidth, alignItems: 'center' }]}>
            <View style={sectionStyles.sectionHeaderCenter}>
              <Text style={sectionStyles.sectionTitleWhite}>Our Facility</Text>
              <Text style={sectionStyles.sectionSubtitleWhite}>Masjid Noor Ul Islam & Cultural Center</Text>
            </View>
            <FacilitySlider />
          </View>
        </FacilityBackdrop>

        {/* 7. ANNOUNCEMENTS SECTION (Right after Our Facility) */}
        <View style={sectionStyles.sectionWhite}>
          <View style={[sectionStyles.sectionInner, { width: contentWidth, maxWidth: 1000 }]}>
            <AnnouncementCard />
          </View>
        </View>

        {/* 8. TA'LEEM & MAKTAB PROGRAMS SECTION */}
        <View style={sectionStyles.sectionGray}>
          <View style={[sectionStyles.sectionInner, { width: contentWidth, maxWidth: 1100 }]}>
            <View style={[styles.programsGrid, isDesktop && styles.programsGridDesktop]}>
              {offerings.map((item) => (
                <OfferingCard 
                  key={item.id}
                  title={item.title}
                  subtitle={item.subtitle}
                  desc={item.description}
                  icon={item.icon_name}
                />
              ))}
            </View>
          </View>
        </View>

    </Page>
  );
}

/* --- REUSABLE COMPONENTS --- */

const OfferingCard = ({ title, subtitle, desc, icon }: { title: string, subtitle: string, desc: string, icon: string }) => (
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

/* --- FULL STYLES --- */

const styles = StyleSheet.create({
  heroContainer: { width: '100%', height: Platform.OS === 'web' ? 550 : 400, justifyContent: 'center' },
  heroOverlay: { flex: 1, backgroundColor: 'rgba(0, 38, 30, 0.75)', alignItems: 'center', justifyContent: 'center', width: '100%' },
  heroContent: { paddingHorizontal: 40, alignItems: Platform.OS === 'web' ? 'flex-start' : 'center' },
  heroWelcome: { color: '#D4AF37', fontSize: 16, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 15 },
  heroHeading: { color: '#FFFFFF', fontSize: Platform.OS === 'web' ? 56 : 38, fontWeight: '800', marginBottom: 20, textAlign: Platform.OS === 'web' ? 'left' : 'center' },
  heroSubHeading: { color: '#E2E8F0', fontSize: Platform.OS === 'web' ? 20 : 16, lineHeight: 28, maxWidth: 650, textAlign: Platform.OS === 'web' ? 'left' : 'center', marginBottom: 35 },
  heroActionGroup: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: Platform.OS === 'web' ? 'flex-start' : 'center' },
  primaryHeroBtn: { backgroundColor: '#D4AF37', paddingHorizontal: 30, paddingVertical: 14, borderRadius: 8, marginRight: 15, marginBottom: 10, cursor: 'pointer' as any },
  primaryHeroBtnTxt: { color: '#00261E', fontSize: 16, fontWeight: 'bold' },
  secondaryHeroBtn: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#FFFFFF', paddingHorizontal: 30, paddingVertical: 14, borderRadius: 8, marginBottom: 10, cursor: 'pointer' as any },
  secondaryHeroBtnTxt: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },


  spiritualGrid: { flexDirection: 'column', alignItems: 'center' },
  spiritualGridSideBySide: { flexDirection: 'row', justifyContent: 'space-between' },
  spiritualCard: { alignSelf: 'stretch', padding: 20, alignItems: 'center' },
  spiritualCardSideBySide: { flex: 1, alignSelf: 'center' },
  spiritualHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  spiritualLabel: { color: '#D4AF37', fontSize: 16, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 2, marginLeft: 10 },
  arabicLarge: { color: '#FFFFFF', fontSize: 36, fontWeight: 'bold', textAlign: 'center', lineHeight: 55, marginBottom: 20 },
  translationLight: { color: '#F8FAFC', fontSize: 18, fontStyle: 'italic', textAlign: 'center', lineHeight: 28, maxWidth: 500 },
  referenceGold: { color: '#D4AF37', fontSize: 15, fontWeight: '600', marginTop: 15 },
  verticalDivider: { width: 1, height: '80%', backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 20 },
  horizontalDivider: { width: '80%', height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 30 },

  /* TA'LEEM & MAKTAB CARDS */
  programsGrid: { width: '100%', flexDirection: 'column' },
  programsGridDesktop: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  offeringCard: { width: Platform.OS === 'web' ? '48.5%' : '100%', backgroundColor: '#FFFFFF', padding: 35, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#E2E8F0', borderTopWidth: 4, borderTopColor: '#003B2F', ...Platform.select({ web: { boxShadow: '0 8px 20px rgba(0,0,0,0.04)' } }) },
  offeringCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  programIconWrapper: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0, 75, 57, 0.08)', justifyContent: 'center', alignItems: 'center' },
  academySubtitleText: { color: '#D4AF37', fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  academyTitleText: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
  academyDescText: { fontSize: 16, color: '#475569', lineHeight: 26 },
});