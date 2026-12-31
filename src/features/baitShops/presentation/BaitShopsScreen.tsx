import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDependencies } from '@/core/di/DependenciesProvider';
import { useI18n } from '@/core/i18n/useI18n';
import { colors, fonts, radius, spacing } from '@/core/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';

/**
 * Écran « Appâts » (route /appats) : renvoie vers Google Maps, comme l'entrée « Appâts » du menu,
 * qui cherche les magasins d'appâts autour de la position du téléphone.
 */
export function BaitShopsScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { findNearbyBaitShops } = useDependencies();

  const openMaps = useCallback(() => {
    findNearbyBaitShops.execute().catch(() => Alert.alert(t('menu.baitShops'), t('menu.mapsError')));
  }, [findNearbyBaitShops, t]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={() => router.back()} />
        <Text accessibilityRole="header" style={styles.title}>
          {t('menu.baitShops')}
        </Text>
      </View>
      <View style={styles.content}>
        <Ionicons name="storefront-outline" size={48} color={colors.primary} />
        <Text style={styles.subtitle}>{t('menu.baitShopsSubtitle')}</Text>
        <Text style={styles.text}>{t('baitShops.intro')}</Text>
        <Pressable accessibilityRole="button" onPress={openMaps} style={styles.button}>
          <Ionicons name="map-outline" size={18} color={colors.surface} />
          <Text style={styles.buttonText}>{t('baitShops.open')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  subtitle: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.ink, textAlign: 'center' },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: 'center' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.surface },
});
