import { createContext, useCallback, useContext, type RefObject } from 'react';
import type { ScrollView } from 'react-native';

// The scroll view of the page being shown, so the header and footer can scroll it back to the top.
export const PageScrollContext = createContext<RefObject<ScrollView | null>>({ current: null });

export function useScrollPageToTop(): () => void {
  const scrollRef = useContext(PageScrollContext);
  return useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [scrollRef]);
}
