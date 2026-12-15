export type SitePath =
  | '/'
  | '/prayer-times'
  | '/programs-services'
  | '/facility'
  | '/announcements'
  | '/about-us'
  | '/contact';

export interface SitePage {
  label: string;
  path: SitePath;
  inHeader: boolean;
}

// The five desktop header links come first, in header order; the phone menu and the footer list every page.
export const SITE_PAGES: readonly SitePage[] = [
  { label: 'Home', path: '/', inHeader: true },
  { label: 'Prayer Timings', path: '/prayer-times', inHeader: true },
  { label: 'Our Facility', path: '/facility', inHeader: true },
  { label: 'Announcements', path: '/announcements', inHeader: true },
  { label: 'Ta’leem & Maktab', path: '/programs-services', inHeader: true },
  { label: 'About Us', path: '/about-us', inHeader: false },
  { label: 'Contact Us', path: '/contact', inHeader: false },
];

export const HEADER_PAGES: readonly SitePage[] = SITE_PAGES.filter((page) => page.inHeader);

const withoutTrailingSlash = (pathname: string): string => pathname.replace(/\/+$/, '') || '/';

export function isCurrentPage(pathname: string, path: SitePath): boolean {
  return withoutTrailingSlash(pathname) === path;
}

export function pageTitle(label: string | null): string {
  return label ? `${label} – Noor Ul Islam Windsor` : 'Noor Ul Islam – Islamic Center of Windsor';
}
