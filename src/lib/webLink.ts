import { Linking, Platform } from 'react-native';

// On the web, react-native-web turns a Text with href into a real <a>, so the browser handles the link
// (tap to call, open in a new tab). Elsewhere the link opens through Linking.
// React Native's types don't declare href or hrefAttrs, so these props go in with a spread.
export function externalLinkProps(url: string, newTab: boolean): object {
  if (Platform.OS === 'web') {
    return {
      href: url,
      hrefAttrs: newTab ? { target: '_blank', rel: 'noopener noreferrer' } : undefined,
      accessibilityRole: 'link',
    };
  }
  return { accessibilityRole: 'link', onPress: () => Linking.openURL(url) };
}

// Marks the link of the page being shown for screen readers (aria-current="page").
export const webCurrentPage = (current: boolean): { 'aria-current'?: 'page' } =>
  Platform.OS === 'web' && current ? { 'aria-current': 'page' } : {};
