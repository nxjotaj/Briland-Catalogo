// Só as famílias usadas no app (evita baixar 19 fontes do CDN no Expo Go).
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useFonts } from 'expo-font';

const ICON_VECTOR_VERSION = '15.0.3';

const USED_ICON_FAMILIES = [
  'MaterialIcons',
  'Ionicons',
  'FontAwesome5_Brands',
  'FontAwesome5_Solid',
] as const;

type UsedIconFamily = (typeof USED_ICON_FAMILIES)[number];

const iconFontMap = (): Record<UsedIconFamily, string> =>
  Object.fromEntries(
    USED_ICON_FAMILIES.map((family) => [
      family,
      `https://cdn.jsdelivr.net/npm/@expo/vector-icons@${ICON_VECTOR_VERSION}/build/vendor/react-native-vector-icons/Fonts/${family}.ttf`,
    ]),
  ) as Record<UsedIconFamily, string>;

export const useIconFonts = (): readonly [boolean, Error | null] => {
  const isExpoGo =
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

  return useFonts(isExpoGo ? iconFontMap() : {});
};
