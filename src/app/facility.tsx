import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { FacilityBackdrop, FacilitySlider } from '../components/FacilitySlider';
import { InfoCard, infoGridStyles } from '../components/InfoCard';
import { Page, PageHeading } from '../components/Page';
import { sectionStyles } from '../components/sectionStyles';
import { pageTitle } from '../lib/navigation';

export default function FacilityPage() {
  const { width } = useWindowDimensions();
  const wide = width >= 1024;
  const cardStyle = wide ? { width: '31.5%' as const } : undefined;

  return (
    <Page title={pageTitle('Our Facility')}>
      <PageHeading title="Our Facility" subtitle="Masjid Noor Ul Islam & Cultural Center" />
      <FacilityBackdrop>
        <FacilitySlider />
      </FacilityBackdrop>
      <View style={sectionStyles.sectionGray}>
        <View style={[sectionStyles.sectionInner, { width: '100%', maxWidth: 1100 }]}>
          <View style={[infoGridStyles.grid, wide && infoGridStyles.gridWide]}>
            <InfoCard icon="mosque" title="Prayer Hall" style={cardStyle}>
              A large, accessible hall where the five daily prayers are held in congregation.
            </InfoCard>
            <InfoCard icon="hand-holding-water" title="Wudu Area" style={cardStyle}>
              A spacious ablution area, so everyone can prepare for salah in comfort.
            </InfoCard>
            <InfoCard icon="church" title="From Church to Masjid" style={cardStyle}>
              The building at 659 Lincoln Road was once a church. It has been transformed into Noor-ul-Islam Masjid, a
              place of worship and learning for Windsor.
            </InfoCard>
          </View>
        </View>
      </View>
    </Page>
  );
}
