/**
 * Address of the Django backend's home-page data (announcements, Ayat and Hadith of the Day), built from
 * the backend's base address. No address means there is no backend to ask, so the site keeps its built-in
 * content.
 */
export function homeDataUrl(apiBase: string | undefined): string | null {
  const base = apiBase?.trim().replace(/\/+$/, '');
  return base ? `${base}/api/home-data/` : null;
}
