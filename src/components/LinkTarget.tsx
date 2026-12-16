import { Platform, TouchableOpacity, View } from 'react-native';

// The child to put inside <Link asChild>.
// On the web it is a plain View: react-native-web's touchables replace the link's
// onClick with their own press handler, so the router never sees the click and the
// browser follows the link with a full page reload. A View keeps the link's onClick
// (and still renders as a real <a>, so opening in a new tab works).
// Elsewhere it is a TouchableOpacity, which calls the link's onPress.
export const LinkTarget = (Platform.OS === 'web' ? View : TouchableOpacity) as typeof TouchableOpacity;
