import { useEffect } from 'react';
import { Platform } from 'react-native';

// Sets the browser tab's title while the page is shown.
export function usePageTitle(title: string): void {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = title;
    }
  }, [title]);
}
