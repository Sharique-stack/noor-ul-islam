import React, { useEffect, useRef, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Animated, 
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  ImageBackground,
  useWindowDimensions,
  Image,
  Linking,
  Modal,
  Pressable,
  ActivityIndicator,
  Easing,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import {
  type AnnouncementData,
  announcementParagraphs,
  buildMarqueeText,
  isMoonNotSighted,
  pickMarqueeAnnouncement,
} from './src/lib/announcements';
import { pageFromOffset, wrapIndex } from './src/lib/carousel';

interface SpiritualData {
  id: number | string;
  content_type: 'Ayat' | 'Hadith';
  arabic_text: string | null;
  translation: string;
  reference: string;
}

interface OfferingData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon_name: string;
}

const DEFAULT_OFFERINGS: OfferingData[] = [
  {
    id: 1,
    title: "Ta’leem Program: Reading Ahadeeth After Salah",
    subtitle: "Ta’leem Program",
    description: "The practice of reading Ahadeeth from the sayings of the Messenger of Allah (peace be upon him) takes place after each of the five daily prayers (Salah) throughout the week. This brief session, lasting approximately five minutes, is conducted every day following each prayer. The Ahadeeth are selected from renowned collections like Riyad us-Saliheen and Munthakhab Ahadeeth.",
    icon_name: "book-open"
  },
  {
    id: 2,
    title: "Maktab Program at Masjid Noor-ul-Islam",
    subtitle: "Maktab",
    description: "The Maktab program at Masjid Noor-ul-Islam is designed to provide children and young Muslims with foundational Islamic education in a nurturing and spiritual environment. Our Maktab serves as an essential platform for learning and preserving Islamic knowledge, with a focus on the Quran, basic Islamic principles, and the Sunnah of the Prophet Muhammad (peace be upon him).",
    icon_name: "graduation-cap"
  }
];

type SectionKey = 'prayer' | 'facility' | 'announcements' | 'programs';
type NavTarget = SectionKey | 'top';

const NAV_LINKS: { label: string; target: NavTarget }[] = [
  { label: 'Home', target: 'top' },
  { label: 'Prayer Timings', target: 'prayer' },
  { label: 'Our Facility', target: 'facility' },
  { label: 'Announcements', target: 'announcements' },
  { label: 'Ta’leem & Maktab', target: 'programs' },
];

const MASJID_ADDRESS = '659 Lincoln Road, Windsor, Ontario N8Y-2G8';
const MASJID_PHONE = '519-999-2561';
const PHONE_URL = 'tel:+15199992561';
const DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('659 Lincoln Road, Windsor, Ontario N8Y 2G8')}`;
const HILAL_COMMITTEE_URL = 'https://hilalcommittee.com/';
// Set EXPO_PUBLIC_DONATE_URL (e.g. in .env) to add a "Donate online" button to the Donate dialog.
const DONATE_URL = process.env.EXPO_PUBLIC_DONATE_URL?.trim() || null;
// Shown when the API is offline or no announcement is flagged for the banner.
const DEFAULT_MARQUEE_TEXT = '🕌 Welcome to Masjid Noor Ul Islam — Madressa & Cultural Center of Windsor · 659 Lincoln Road · 519-999-2561';
const NATIVE_DRIVER = Platform.OS !== 'web';

const openLink = (url: string) => {
  Linking.openURL(url).catch((err) => console.warn(`Could not open ${url}`, err));
};

// react-native-web drops accessibilityState, so the web gets aria-current instead
// (React Native's prop types don't declare it, hence this helper).
const webAriaCurrent = (current: boolean): { 'aria-current'?: boolean } =>
  Platform.OS === 'web' ? { 'aria-current': current } : {};

export default function App() {
  const { width } = useWindowDimensions();
  const [marqueeText, setMarqueeText] = useState<string>(DEFAULT_MARQUEE_TEXT);
  const [announcements, setAnnouncements] = useState<AnnouncementData[]>([]);
  const [homeDataStatus, setHomeDataStatus] = useState<'loading' | 'ready' | 'offline'>('loading');
  // One modal hosts both the mobile menu and the Donate dialog, so switching between them never stacks two modals.
  const [overlay, setOverlay] = useState<'menu' | 'donate'>('menu');
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [ayatItem, setAyatItem] = useState<SpiritualData | null>(null);
  const [hadithItem, setHadithItem] = useState<SpiritualData | null>(null);
  const [offerings, setOfferings] = useState<OfferingData[]>(DEFAULT_OFFERINGS);

  const mainScrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const prayerRef = useRef<View>(null);
  const facilityRef = useRef<View>(null);
  const announcementsRef = useRef<View>(null);
  const programsRef = useRef<View>(null);
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const contentWidth = '100%';

  const openOverlay = (which: 'menu' | 'donate') => {
    setOverlay(which);
    setOverlayVisible(true);
  };
  const closeOverlay = () => setOverlayVisible(false);

  const scrollToSection = (target: NavTarget) => {
    closeOverlay();
    if (target === 'top') {
      mainScrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    const sectionRefs = { prayer: prayerRef, facility: facilityRef, announcements: announcementsRef, programs: programsRef };
    const section = sectionRefs[target].current;
    const content = contentRef.current;
    if (!section || !content) return;
    // Measured on each tap: sections shift as the API data and the prayer widget finish loading.
    section.measureLayout(content, (_x, y) => {
      mainScrollRef.current?.scrollTo({ y, animated: true });
    });
  };

  const handleGoHome = () => scrollToSection('top');

  useEffect(() => {
    const fetchBackendData = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/home-data/');
        if (!response.ok) {
          setHomeDataStatus('offline');
          return;
        }
        const data = await response.json();

        if (Array.isArray(data.announcements)) {
          const marqueeSource = pickMarqueeAnnouncement(data.announcements);
          if (marqueeSource) setMarqueeText(buildMarqueeText(marqueeSource));
          setAnnouncements(data.announcements);
        }

        if (data.spiritual_content) {
          const ayat = data.spiritual_content.find((s: SpiritualData) => s.content_type === 'Ayat');
          const hadith = data.spiritual_content.find((s: SpiritualData) => s.content_type === 'Hadith');
          if (ayat) setAyatItem(ayat);
          if (hadith) setHadithItem(hadith);
        }

        if (data.offerings && data.offerings.length > 0) {
          setOfferings(data.offerings);
        }
        setHomeDataStatus('ready');
      } catch (err) {
        console.warn('Django API offline, displaying default noorulislam.ca content.', err);
        setHomeDataStatus('offline');
      }
    };

    fetchBackendData();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#003B2F" />
      
      {/* 1. NAVIGATION BAR */}
      <View style={styles.navBar}>
        <View style={styles.navInnerFull}>
          <TouchableOpacity style={styles.logoGroup} onPress={handleGoHome} activeOpacity={0.7}>
            <View style={styles.logoBadgeWhite}>
              <MaterialCommunityIcons name="mosque" size={30} color="#166534" />
            </View>
            <View>
              <Text style={styles.navTitleDark}>Noor Ul Islam</Text>
              <Text style={styles.navSubtitleDark}>Windsor</Text>
            </View>
          </TouchableOpacity>

          {isDesktop && (
            <View style={styles.centerMenu}>
              {NAV_LINKS.map((link) => (
                <TouchableOpacity key={link.target} onPress={() => scrollToSection(link.target)} accessibilityRole="button">
                  <Text style={styles.menuItemDark}>{link.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {isDesktop && (
            <View style={styles.actionButtonGroup}>
              <TouchableOpacity style={styles.solidGoldBtn} onPress={() => openOverlay('donate')} accessibilityRole="button">
                <MaterialCommunityIcons name="heart" size={16} color="#000000" />
                <Text style={styles.solidGoldBtnTxt}>Donate</Text>
              </TouchableOpacity>
            </View>
          )}

          {!isDesktop && (
            <View style={styles.mobileHeaderActions}>
              <TouchableOpacity
                style={styles.mobileDonateBtn}
                onPress={() => openOverlay('donate')}
                accessibilityRole="button"
                accessibilityLabel="Donate"
              >
                <MaterialCommunityIcons name="heart" size={18} color="#000000" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => openOverlay('menu')}
                accessibilityRole="button"
                accessibilityLabel="Open menu"
                hitSlop={10}
              >
                <Ionicons name="menu" size={32} color="#0F172A" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* 2. DYNAMIC MARQUEE BANNER */}
      <MarqueeBanner key={marqueeText} message={marqueeText} screenWidth={width} />

      <ScrollView ref={mainScrollRef} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Section offsets are measured relative to this wrapper. */}
        <View ref={contentRef} style={styles.scrollInner}>
        
        {/* 3. HERO SECTION */}
        <ImageBackground 
          source={require('./assets/masjid-front.jpeg')} 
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
                <TouchableOpacity style={styles.primaryHeroBtn} onPress={() => scrollToSection('prayer')} accessibilityRole="button">
                  <Text style={styles.primaryHeroBtnTxt}>View Prayer Times</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryHeroBtn} onPress={() => scrollToSection('programs')} accessibilityRole="button">
                  <Text style={styles.secondaryHeroBtnTxt}>Explore Programs</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* 4. PRAYER SCHEDULE SECTION */}
        <View ref={prayerRef} style={styles.sectionWhite}>
          <View style={[styles.sectionInner, { width: contentWidth, maxWidth: 1100 }]}>
            {/* No Daily/Monthly tabs: the Masjidal widget has its own day-by-day view and "View Monthly Calendar" link. */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Prayer Schedule</Text>
            </View>

            <View style={styles.masjidalContainer}>
              {Platform.OS === 'web' ? (
                <div 
                  style={{ width: '100%', height: '100%', minHeight: 460 }}
                  dangerouslySetInnerHTML={{ 
                    __html: `
                      <masjidal-widget 
                        async 
                        widget-id="X75jYowIfSoHRax6y0mjT" 
                        type="prayer" 
                        api-key="msj_pk_GbjoXFGJ3IlW7n-Ubwnvs53xnzmb0OGfkiwgyTrWnG0"> 
                      </masjidal-widget>
                    ` 
                  }} 
                />
              ) : (
                <View style={{ padding: 40, alignItems: 'center' }}>
                  <Ionicons name="calendar-outline" size={32} color="#004B39" />
                  <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginTop: 10 }}>Live Prayer Times</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* 5. SPIRITUAL SECTION (AYAT & HADITH OF THE DAY) */}
        <View style={styles.sectionDark}>
          <View style={[styles.sectionInner, { width: contentWidth }]}>
            <View style={styles.spiritualGrid}>
              
              {/* AYAT */}
              <View style={styles.spiritualCard}>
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

              <View style={isDesktop || isTablet ? styles.verticalDivider : styles.horizontalDivider} />

              {/* HADITH */}
              <View style={styles.spiritualCard}>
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
        <ImageBackground 
          source={require('./assets/prayer-hall.jpg')} 
          style={styles.sectionFacilityBg}
        >
          <View ref={facilityRef} style={styles.facilityOverlay}>
            <View style={[styles.sectionInner, { width: contentWidth, alignItems: 'center' }]}>
              <View style={styles.sectionHeaderCenter}>
                <Text style={styles.sectionTitleWhite}>Our Facility</Text>
                <Text style={styles.sectionSubtitleWhite}>Masjid Noor Ul Islam & Cultural Center</Text>
              </View>
              <FacilitySlider />
            </View>
          </View>
        </ImageBackground>

        {/* 7. ANNOUNCEMENTS SECTION (Right after Our Facility) */}
        <View ref={announcementsRef} style={styles.sectionWhite}>
          <View style={[styles.sectionInner, { width: contentWidth, maxWidth: 1000 }]}>
            <Text style={styles.announcementTopBanner}>ANNOUNCEMENTS</Text>
            {homeDataStatus === 'loading' ? (
              <ActivityIndicator size="large" color="#004B39" style={styles.announcementLoading} accessibilityLabel="Loading announcements" />
            ) : announcements.length > 0 ? (
              announcements.map((item) => <AnnouncementCard key={String(item.id)} item={item} />)
            ) : (
              <AnnouncementFallback />
            )}
          </View>
        </View>

        {/* 8. TA'LEEM & MAKTAB PROGRAMS SECTION */}
        <View ref={programsRef} style={styles.sectionGray}>
          <View style={[styles.sectionInner, { width: contentWidth, maxWidth: 1100 }]}>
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

        {/* 9. FOOTER */}
        <View style={styles.footer}>
          <View style={[styles.footerInner, { width: contentWidth }]}>
            <Text style={styles.footerBrand}>NOOR UL ISLAM</Text>
            <Text style={styles.footerAddress}>659 Lincoln Road, Windsor, Ontario N8Y-2G8</Text>
            <Text style={styles.footerPhone}>519-999-2561</Text>
            <View style={styles.footerLine} />
            <Text style={styles.footerCopy}>© 2026 Islamic Center of Windsor. Built for the Community.</Text>
          </View>
        </View>

        </View>
      </ScrollView>

      {/* MOBILE MENU + DONATE DIALOG */}
      <Modal
        visible={overlayVisible}
        transparent
        animationType="fade"
        onRequestClose={closeOverlay}
        statusBarTranslucent
      >
        <View style={[styles.modalRoot, overlay === 'donate' && styles.modalRootCentered]}>
          <Pressable style={styles.modalBackdrop} onPress={closeOverlay} focusable={false} aria-hidden />
          {overlay === 'menu' ? (
            <MenuDrawer
              width={Math.min(320, width * 0.85)}
              onNavigate={scrollToSection}
              onDonate={() => setOverlay('donate')}
              onClose={closeOverlay}
            />
          ) : (
            <DonatePanel onClose={closeOverlay} />
          )}
        </View>
      </Modal>
    </SafeAreaView>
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

const AnnouncementCard = ({ item }: { item: AnnouncementData }) => {
  const notSighted = isMoonNotSighted(item);
  const link = item.button_link;
  return (
    <View style={styles.announcementMainCard}>
      {!!item.date_context && <Text style={styles.announcementHijriTitle}>{item.date_context.toUpperCase()}</Text>}
      {!!item.tag && <Text style={styles.announcementItalicSub}>{item.tag}</Text>}
      {!!item.headline && (
        <View style={[styles.moonSightedBadge, notSighted && styles.moonNotSightedBadge]}>
          <Text style={[styles.moonSightedBadgeText, notSighted && styles.moonNotSightedBadgeText]}>
            {item.headline.toUpperCase()}
          </Text>
        </View>
      )}
      {announcementParagraphs(item).map((paragraph, index) => (
        <Text key={index} style={styles.announcementParagraph}>{paragraph}</Text>
      ))}
      {!!link && (
        <TouchableOpacity style={styles.hilalLinkRow} onPress={() => openLink(link)} accessibilityRole="link">
          <Text style={[styles.hilalLinkText, styles.hilalLinkUnderline]}>{item.button_text || 'Learn more →'}</Text>
        </TouchableOpacity>
      )}
      {item.is_live && (
        <Text style={styles.announcementSourceNote}>Updated automatically from hilalcommittee.com</Text>
      )}
    </View>
  );
};

// Shown when the API is offline or has no announcements.
const AnnouncementFallback = () => (
  <View style={styles.announcementMainCard}>
    <Text style={styles.announcementItalicSub}>No announcements right now.</Text>
    <Text style={styles.announcementParagraph}>
      For the latest moon-sighting updates, please visit the Hilal Committee of Toronto & Vicinity.
    </Text>
    <TouchableOpacity style={styles.hilalLinkRow} onPress={() => openLink(HILAL_COMMITTEE_URL)} accessibilityRole="link">
      <Text style={[styles.hilalLinkText, styles.hilalLinkUnderline]}>Visit HilalCommittee.com →</Text>
    </TouchableOpacity>
  </View>
);

const MenuDrawer = ({ width, onNavigate, onDonate, onClose }: {
  width: number;
  onNavigate: (target: NavTarget) => void;
  onDonate: () => void;
  onClose: () => void;
}) => {
  const slide = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE_DRIVER,
    }).start();
  }, [slide]);

  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [0, width] });

  return (
    <Animated.View style={[styles.drawerPanel, { width, transform: [{ translateX }] }]} accessibilityViewIsModal>
      <View style={styles.drawerHeader}>
        <View style={styles.drawerBrand}>
          <MaterialCommunityIcons name="mosque" size={26} color="#166534" />
          <Text style={styles.drawerTitle}>Noor Ul Islam</Text>
        </View>
        <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Close menu" hitSlop={10}>
          <Ionicons name="close" size={28} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {NAV_LINKS.map((link) => (
        <TouchableOpacity key={link.target} style={styles.drawerLink} onPress={() => onNavigate(link.target)} accessibilityRole="button">
          <Text style={styles.drawerLinkText}>{link.label}</Text>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={[styles.solidGoldBtn, styles.drawerDonateBtn]} onPress={onDonate} accessibilityRole="button">
        <MaterialCommunityIcons name="heart" size={16} color="#000000" />
        <Text style={styles.solidGoldBtnTxt}>Donate</Text>
      </TouchableOpacity>

      <View style={styles.drawerFooter}>
        <Text style={styles.drawerFooterText}>{MASJID_ADDRESS}</Text>
        <TouchableOpacity onPress={() => openLink(PHONE_URL)} accessibilityRole="link">
          <Text style={styles.drawerPhone}>{MASJID_PHONE}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const DonatePanel = ({ onClose }: { onClose: () => void }) => (
  <View style={styles.donateCard} accessibilityViewIsModal>
    <TouchableOpacity style={styles.donateClose} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
      <Ionicons name="close" size={24} color="#475569" />
    </TouchableOpacity>

    <View style={styles.donateIcon}>
      <MaterialCommunityIcons name="hand-heart" size={30} color="#B45309" />
    </View>
    <Text style={styles.donateTitle}>Support Masjid Noor Ul Islam</Text>
    <Text style={styles.donateIntro}>
      Your donations keep the masjid running and support its Maktab and Ta’leem programs for the Windsor community.
    </Text>

    {DONATE_URL && (
      <TouchableOpacity style={[styles.solidGoldBtn, styles.donatePrimaryBtn]} onPress={() => openLink(DONATE_URL)} accessibilityRole="link">
        <MaterialCommunityIcons name="heart" size={16} color="#000000" />
        <Text style={styles.solidGoldBtnTxt}>Donate online</Text>
      </TouchableOpacity>
    )}

    <View style={styles.donateOption}>
      <Ionicons name="location-outline" size={22} color="#004B39" />
      <View style={styles.donateOptionBody}>
        <Text style={styles.donateOptionTitle}>Give in person</Text>
        <Text style={styles.donateOptionText}>{MASJID_ADDRESS}</Text>
        <TouchableOpacity onPress={() => openLink(DIRECTIONS_URL)} accessibilityRole="link">
          <Text style={styles.donateOptionLink}>Get directions →</Text>
        </TouchableOpacity>
      </View>
    </View>

    <View style={styles.donateOption}>
      <Ionicons name="call-outline" size={22} color="#004B39" />
      <View style={styles.donateOptionBody}>
        <Text style={styles.donateOptionTitle}>Questions about giving?</Text>
        <TouchableOpacity onPress={() => openLink(PHONE_URL)} accessibilityRole="link">
          <Text style={styles.donateOptionLink}>Call {MASJID_PHONE}</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

const MARQUEE_SPEED = 80; // pixels per second

const MarqueeBanner = ({ message, screenWidth }: { message: string, screenWidth: number }) => {
  const progress = useRef(new Animated.Value(0)).current;
  const [textWidth, setTextWidth] = useState(0);

  useEffect(() => {
    if (textWidth === 0) return;
    progress.setValue(0);
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        // Constant speed, so a long announcement scrolls as readably as a short one.
        duration: ((screenWidth + textWidth) / MARQUEE_SPEED) * 1000,
        easing: Easing.linear,
        useNativeDriver: NATIVE_DRIVER,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [progress, screenWidth, textWidth]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [screenWidth, -textWidth],
  });

  return (
    <View style={styles.marqueeContainer}>
      <View style={styles.marqueeBadge}>
        <Text style={styles.marqueeBadgeTxt}>UPDATE</Text>
      </View>
      <View style={styles.marqueeInner}>
        {/* Wide enough to hold the whole message on one line, so it is measured and shown in full. */}
        <Animated.View style={[styles.marqueeTrack, { width: Math.max(screenWidth, message.length * 16), transform: [{ translateX }] }]}>
          <Text
            style={styles.marqueeText}
            numberOfLines={1}
            onLayout={(e) => setTextWidth(Math.ceil(e.nativeEvent.layout.width))}
          >
            {message}
          </Text>
        </Animated.View>
      </View>
    </View>
  );
};

// The masjid's own photos; each label is read out by screen readers.
const FACILITY_PHOTOS = [
  { source: require('./assets/front.jpg'), label: 'Front of Masjid Noor Ul Islam' },
  { source: require('./assets/interior.jpg'), label: 'Prayer hall ceiling and balcony' },
  { source: require('./assets/prayer-hall.jpg'), label: 'Prayer hall with the balcony and stained-glass window' },
  { source: require('./assets/prayer-hall-2.jpg'), label: 'Congregation in the prayer hall, seen from the balcony' },
];

const FacilitySlider = () => {
  const scrollViewRef = useRef<ScrollView>(null);
  const pageRef = useRef(0);
  const [page, setPage] = useState(0);
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const slideWidth = isDesktop ? 800 : width * 0.9;
  const slideHeight = isDesktop ? 450 : 250;
  const count = FACILITY_PHOTOS.length;

  const goTo = (index: number) => {
    scrollViewRef.current?.scrollTo({ x: wrapIndex(index, count) * slideWidth, animated: true });
  };

  // The scroll position decides the current photo, so arrows, dots and swipes always agree.
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const current = pageFromOffset(event.nativeEvent.contentOffset.x, slideWidth, count);
    if (current !== pageRef.current) {
      pageRef.current = current;
      setPage(current);
    }
  };

  // Keep the same photo in view when the slide width changes (window resize or rotation).
  useEffect(() => {
    scrollViewRef.current?.scrollTo({ x: pageRef.current * slideWidth, animated: false });
  }, [slideWidth]);

  return (
    <View style={[styles.sliderContainer, { width: slideWidth }]}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.sliderScrollView}
      >
        {FACILITY_PHOTOS.map((photo) => (
          <Image
            key={photo.label}
            source={photo.source}
            accessibilityLabel={photo.label}
            style={{ width: slideWidth, height: slideHeight }}
            resizeMode="cover"
          />
        ))}
      </ScrollView>
      <View style={styles.sliderControls}>
        <TouchableOpacity style={styles.arrowButton} onPress={() => goTo(page - 1)} accessibilityRole="button" accessibilityLabel="Previous photo">
          <Text style={styles.arrowText}>❮</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.arrowButton} onPress={() => goTo(page + 1)} accessibilityRole="button" accessibilityLabel="Next photo">
          <Text style={styles.arrowText}>❯</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.sliderDots}>
        {FACILITY_PHOTOS.map((photo, index) => (
          <TouchableOpacity
            key={photo.label}
            onPress={() => goTo(index)}
            accessibilityRole="button"
            accessibilityLabel={`Photo ${index + 1} of ${count}: ${photo.label}`}
            accessibilityState={{ selected: index === page }}
            {...webAriaCurrent(index === page)}
            hitSlop={{ top: 10, bottom: 10, left: 5, right: 5 }}
            style={[styles.sliderDot, index === page && styles.sliderDotActive]}
          />
        ))}
      </View>
    </View>
  );
};

/* --- FULL STYLES --- */

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#003B2F' },
  
  // Rendered outside the ScrollView, so it stays at the top without position: sticky.
  navBar: { backgroundColor: '#FFFFFF', width: '100%', zIndex: 100, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  navInnerFull: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 30 },
  
  logoGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', cursor: 'pointer' as any },
  logoBadgeWhite: { justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  navTitleDark: { color: '#0F172A', fontSize: 16, fontWeight: '800' },
  navSubtitleDark: { color: '#166534', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  
  centerMenu: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  menuItemDark: { color: '#0F172A', fontSize: 15, fontWeight: '600', marginHorizontal: 14, cursor: 'pointer' as any },
  
  actionButtonGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  solidGoldBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EAB308', paddingHorizontal: 18, paddingVertical: 9, borderRadius: 6, marginLeft: 10, cursor: 'pointer' as any },
  solidGoldBtnTxt: { color: '#000000', fontSize: 14, fontWeight: '700', marginLeft: 6 },
  mobileHeaderActions: { flexDirection: 'row', alignItems: 'center' },
  mobileDonateBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EAB308', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  
  marqueeContainer: { backgroundColor: '#00261E', width: '100%', flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#004B39', overflow: 'hidden', height: 44 },
  marqueeBadge: { backgroundColor: '#B91C1C', paddingHorizontal: 18, height: '100%', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  marqueeBadgeTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '900', letterSpacing: 1.2 },
  marqueeInner: { flex: 1, overflow: 'hidden', justifyContent: 'center' },
  marqueeText: { color: '#E2E8F0', fontSize: 15, fontWeight: '500', letterSpacing: 0.5 },
  marqueeTrack: { flexDirection: 'row', alignItems: 'center' },

  scrollContent: { flexGrow: 1, alignItems: 'center' },
  scrollInner: { width: '100%', alignItems: 'center' },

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

  sectionWhite: { width: '100%', backgroundColor: '#FFFFFF', alignItems: 'center', paddingVertical: 60 },
  sectionDark: { width: '100%', backgroundColor: '#003B2F', alignItems: 'center', paddingVertical: 60 },
  sectionGray: { width: '100%', backgroundColor: '#F8FAFC', alignItems: 'center', paddingVertical: 60 },
  sectionInner: { paddingHorizontal: 40 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, borderBottomWidth: 2, borderBottomColor: '#F1F5F9', paddingBottom: 15 },
  sectionHeaderCenter: { alignItems: 'center', marginBottom: 40 },
  sectionTitle: { fontSize: 26, fontWeight: '800', color: '#0F172A' },

  masjidalContainer: { backgroundColor: '#FFFFFF', borderRadius: 12, width: '100%', minHeight: 460, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden', ...Platform.select({ web: { boxShadow: '0 4px 15px rgba(0,0,0,0.03)' } }) },

  spiritualGrid: { flexDirection: Platform.OS === 'web' ? 'row' : 'column', alignItems: 'center', justifyContent: 'space-between' },
  spiritualCard: { flex: 1, padding: 20, alignItems: 'center' },
  spiritualHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  spiritualLabel: { color: '#D4AF37', fontSize: 16, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 2, marginLeft: 10 },
  arabicLarge: { color: '#FFFFFF', fontSize: 36, fontWeight: 'bold', textAlign: 'center', lineHeight: 55, marginBottom: 20 },
  translationLight: { color: '#F8FAFC', fontSize: 18, fontStyle: 'italic', textAlign: 'center', lineHeight: 28, maxWidth: 500 },
  referenceGold: { color: '#D4AF37', fontSize: 15, fontWeight: '600', marginTop: 15 },
  verticalDivider: { width: 1, height: '80%', backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 20 },
  horizontalDivider: { width: '80%', height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 30 },

  sectionFacilityBg: { width: '100%' },
  facilityOverlay: { width: '100%', backgroundColor: 'rgba(0, 59, 47, 0.85)', paddingVertical: 60, alignItems: 'center' },
  sectionTitleWhite: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginBottom: 5 },
  sectionSubtitleWhite: { fontSize: 16, color: '#A7F3D0', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 30, textAlign: 'center' },
  
  sliderContainer: { position: 'relative', borderRadius: 12, overflow: 'hidden', ...Platform.select({ web: { boxShadow: '0 15px 35px rgba(0,0,0,0.3)' } }) },
  sliderScrollView: { borderRadius: 12 },
  // box-none: only the arrows take touches, so swipes over the middle of the photo still scroll it.
  sliderControls: { position: 'absolute', top: '50%', width: '100%', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, transform: [{ translateY: -25 }], pointerEvents: 'box-none' },
  sliderDots: { position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', pointerEvents: 'box-none' },
  sliderDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255, 255, 255, 0.6)', marginHorizontal: 5, ...Platform.select({ web: { cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' } }) },
  sliderDotActive: { width: 24, backgroundColor: '#D4AF37' },
  arrowButton: { width: 50, height: 50, backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 25, justifyContent: 'center', alignItems: 'center', ...Platform.select({ web: { cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' } }) },
  arrowText: { fontSize: 24, fontWeight: '900', color: '#003B2F' },

  /* ANNOUNCEMENTS AFTER FACILITY */
  announcementMainCard: {
    width: '100%',
    marginBottom: 24,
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
    marginBottom: 24,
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
    textAlign: 'center',
  },
  moonNotSightedBadge: {
    backgroundColor: '#F1F5F9',
    borderColor: '#94A3B8',
  },
  moonNotSightedBadgeText: {
    color: '#334155',
  },
  announcementParagraph: {
    color: '#334155',
    fontSize: 16,
    lineHeight: 27,
    textAlign: 'center',
    maxWidth: 780,
    marginBottom: 18,
  },
  hilalLinkRow: {
    marginTop: 6,
    marginBottom: 4,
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
  announcementSourceNote: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 18,
    textAlign: 'center',
  },
  announcementLoading: { marginVertical: 40 },

  /* TA'LEEM & MAKTAB CARDS */
  programsGrid: { width: '100%', flexDirection: 'column' },
  programsGridDesktop: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  offeringCard: { width: Platform.OS === 'web' ? '48.5%' : '100%', backgroundColor: '#FFFFFF', padding: 35, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#E2E8F0', borderTopWidth: 4, borderTopColor: '#003B2F', ...Platform.select({ web: { boxShadow: '0 8px 20px rgba(0,0,0,0.04)' } }) },
  offeringCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  programIconWrapper: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0, 75, 57, 0.08)', justifyContent: 'center', alignItems: 'center' },
  academySubtitleText: { color: '#D4AF37', fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  academyTitleText: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
  academyDescText: { fontSize: 16, color: '#475569', lineHeight: 26 },

  footer: { width: '100%', backgroundColor: '#00261E', alignItems: 'center', paddingVertical: 50 },
  footerInner: { alignItems: 'center' },
  footerBrand: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', letterSpacing: 2, marginBottom: 10 },
  footerAddress: { color: '#94A3B8', fontSize: 15, marginBottom: 5 },
  footerPhone: { color: '#D4AF37', fontSize: 15, fontWeight: 'bold' },
  footerLine: { width: 100, height: 1, backgroundColor: '#004B39', marginVertical: 20 },
  footerCopy: { color: '#475569', fontSize: 13 },

  /* MOBILE MENU + DONATE DIALOG */
  modalRoot: { flex: 1 },
  modalRootCentered: { justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalBackdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0, 20, 15, 0.6)' },

  drawerPanel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: Platform.select({ ios: 54, android: (StatusBar.currentHeight ?? 0) + 16, default: 20 }),
    paddingBottom: 24,
    ...Platform.select({ web: { boxShadow: '-12px 0 35px rgba(0,0,0,0.25)' } }),
  },
  drawerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  drawerBrand: { flexDirection: 'row', alignItems: 'center' },
  drawerTitle: { color: '#0F172A', fontSize: 17, fontWeight: '800', marginLeft: 10 },
  drawerLink: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  drawerLinkText: { color: '#0F172A', fontSize: 17, fontWeight: '600' },
  drawerDonateBtn: { marginLeft: 0, marginTop: 24, justifyContent: 'center', paddingVertical: 13 },
  drawerFooter: { marginTop: 'auto', paddingTop: 24 },
  drawerFooterText: { color: '#64748B', fontSize: 14, lineHeight: 20 },
  drawerPhone: { color: '#166534', fontSize: 15, fontWeight: '700', marginTop: 6 },

  donateCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderTopWidth: 6,
    borderTopColor: '#D4AF37',
    padding: 28,
    alignItems: 'center',
    ...Platform.select({ web: { boxShadow: '0 20px 50px rgba(0,0,0,0.3)' } }),
  },
  donateClose: { position: 'absolute', top: 14, right: 14, padding: 4 },
  donateIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FEF3C7', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  donateTitle: { color: '#0F172A', fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  donateIntro: { color: '#475569', fontSize: 15, lineHeight: 23, textAlign: 'center', marginBottom: 20 },
  donatePrimaryBtn: { marginLeft: 0, marginBottom: 20, justifyContent: 'center', alignSelf: 'stretch', paddingVertical: 13 },
  donateOption: { flexDirection: 'row', alignItems: 'flex-start', alignSelf: 'stretch', paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  donateOptionBody: { flex: 1, marginLeft: 14 },
  donateOptionTitle: { color: '#0F172A', fontSize: 16, fontWeight: '700', marginBottom: 3 },
  donateOptionText: { color: '#475569', fontSize: 14, lineHeight: 20 },
  donateOptionLink: { color: '#166534', fontSize: 15, fontWeight: '700', marginTop: 4 },
});