import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Image,
  ImageBackground,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { pageFromOffset, wrapIndex } from '../lib/carousel';

// react-native-web drops accessibilityState, so the web gets aria-current instead
// (React Native's prop types don't declare it, hence this helper).
const webAriaCurrent = (current: boolean): { 'aria-current'?: boolean } =>
  Platform.OS === 'web' ? { 'aria-current': current } : {};

// The masjid's own photos; each label is read out by screen readers.
const FACILITY_PHOTOS = [
  { source: require('../../assets/front.jpg'), label: 'Front of Masjid Noor Ul Islam' },
  { source: require('../../assets/interior.jpg'), label: 'Prayer hall ceiling and balcony' },
  { source: require('../../assets/prayer-hall.jpg'), label: 'Prayer hall with the balcony and stained-glass window' },
  { source: require('../../assets/prayer-hall-2.jpg'), label: 'Congregation in the prayer hall, seen from the balcony' },
];

// The dark green band over the prayer-hall photo that the slider sits on.
export function FacilityBackdrop({ children }: { children: ReactNode }) {
  return (
    <ImageBackground source={require('../../assets/prayer-hall.jpg')} style={styles.sectionFacilityBg}>
      <View style={styles.facilityOverlay}>{children}</View>
    </ImageBackground>
  );
}

export const FacilitySlider = () => {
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

const styles = StyleSheet.create({
  sectionFacilityBg: { width: '100%' },
  facilityOverlay: { width: '100%', backgroundColor: 'rgba(0, 59, 47, 0.85)', paddingVertical: 60, alignItems: 'center' },

  sliderContainer: { position: 'relative', borderRadius: 12, overflow: 'hidden', ...Platform.select({ web: { boxShadow: '0 15px 35px rgba(0,0,0,0.3)' } }) },
  sliderScrollView: { borderRadius: 12 },
  // box-none: only the arrows take touches, so swipes over the middle of the photo still scroll it.
  sliderControls: { position: 'absolute', top: '50%', width: '100%', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, transform: [{ translateY: -25 }], pointerEvents: 'box-none' },
  sliderDots: { position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', pointerEvents: 'box-none' },
  sliderDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255, 255, 255, 0.6)', marginHorizontal: 5, ...Platform.select({ web: { cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' } }) },
  sliderDotActive: { width: 24, backgroundColor: '#D4AF37' },
  arrowButton: { width: 50, height: 50, backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 25, justifyContent: 'center', alignItems: 'center', ...Platform.select({ web: { cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' } }) },
  arrowText: { fontSize: 24, fontWeight: '900', color: '#003B2F' },
});
