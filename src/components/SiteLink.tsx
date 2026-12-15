import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import type { GestureResponderEvent, StyleProp, TextStyle } from 'react-native';
import { isCurrentPage, type SitePath } from '../lib/navigation';
import { webCurrentPage } from '../lib/webLink';
import { useScrollPageToTop } from './pageScroll';

interface SiteLinkProps {
  path: SitePath;
  style?: StyleProp<TextStyle>;
  currentStyle?: StyleProp<TextStyle>;
  asChild?: boolean;
  onPress?: () => void;
  children: ReactNode;
}

// A link to one of the site's pages. On the page it points to, it scrolls back to the top instead.
export function SiteLink({ path, style, currentStyle, asChild, onPress, children }: SiteLinkProps) {
  const current = isCurrentPage(usePathname(), path);
  const scrollToTop = useScrollPageToTop();

  const handlePress = (event: { preventDefault?: () => void } | GestureResponderEvent) => {
    onPress?.();
    if (current) {
      event.preventDefault?.();
      scrollToTop();
    }
  };

  return (
    <Link
      href={path}
      asChild={asChild}
      style={asChild ? undefined : [style, current && currentStyle]}
      onPress={handlePress}
      {...webCurrentPage(current)}
    >
      {children}
    </Link>
  );
}
