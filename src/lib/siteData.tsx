import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { homeDataUrl } from './api';

export interface AnnouncementData {
  id: number;
  headline: string;
  tag: string;
  date_context: string;
  body: string;
  button_text: string;
  button_link: string | null;
  show_in_marquee: boolean;
}

export interface SpiritualData {
  id: number;
  content_type: 'Ayat' | 'Hadith';
  arabic_text: string | null;
  translation: string;
  reference: string;
}

export interface OfferingData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon_name: string;
}

export const DEFAULT_OFFERINGS: OfferingData[] = [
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

export const DEFAULT_MARQUEE_TEXT =
  "🌙 ANNOUNCEMENTS — DHU AL-HIJJAH 1447: MOON WAS SIGHTED! 1st day of Dhu Al-Hijjah 1447 AH is Monday, 18th May, 2026. Day of Arafah is May 26th & Eid al-Adha is Wednesday, May 27th.";

// The backend's address is written into the site when it's built: .env.development on this computer,
// .env.production for the live site. Without one the site shows its built-in content.
const HOME_DATA_URL = homeDataUrl(process.env.EXPO_PUBLIC_API_URL);

interface SiteData {
  marqueeText: string;
  ayatItem: SpiritualData | null;
  hadithItem: SpiritualData | null;
  offerings: OfferingData[];
}

const SiteDataContext = createContext<SiteData>({
  marqueeText: DEFAULT_MARQUEE_TEXT,
  ayatItem: null,
  hadithItem: null,
  offerings: DEFAULT_OFFERINGS,
});

// Fetches the backend's home data once for the whole site, so moving between pages doesn't fetch it again.
export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [marqueeText, setMarqueeText] = useState<string>(DEFAULT_MARQUEE_TEXT);
  const [ayatItem, setAyatItem] = useState<SpiritualData | null>(null);
  const [hadithItem, setHadithItem] = useState<SpiritualData | null>(null);
  const [offerings, setOfferings] = useState<OfferingData[]>(DEFAULT_OFFERINGS);

  useEffect(() => {
    const fetchBackendData = async () => {
      if (!HOME_DATA_URL) return;
      try {
        const response = await fetch(HOME_DATA_URL);
        if (!response.ok) return;
        const data = await response.json();

        if (data.announcements && data.announcements.length > 0) {
          const marqueeSource = data.announcements.find((a: AnnouncementData) => a.show_in_marquee);
          if (marqueeSource) {
            const cleanBody = marqueeSource.body.replace(/\n+/g, ' ');
            setMarqueeText(`📢 ${marqueeSource.date_context} - ${marqueeSource.headline}: ${cleanBody}`);
          }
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
      } catch (err) {
        console.warn('Django API offline, displaying default noorulislam.ca content.', err);
      }
    };

    fetchBackendData();
  }, []);

  const value = useMemo(
    () => ({ marqueeText, ayatItem, hadithItem, offerings }),
    [marqueeText, ayatItem, hadithItem, offerings],
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export const useSiteData = (): SiteData => useContext(SiteDataContext);
