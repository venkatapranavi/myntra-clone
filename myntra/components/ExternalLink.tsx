import { Text, Platform, Pressable } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';

type Props = {
  href: string;
  children: React.ReactNode;
};

export function ExternalLink({ href, children }: Props) {
  const handlePress = async () => {
    await openBrowserAsync(href);
  };

  return (
    <Pressable onPress={handlePress}>
      <Text style={{ color: 'blue' }}>{children}</Text>
    </Pressable>
  );
}

