import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TranslationKey } from '@/core/i18n/translations';
import { useI18n } from '@/core/i18n/useI18n';
import { colors, fonts, spacing } from '@/core/theme/tokens';
import { BAIT_CATALOG, SPECIES_CATALOG } from '@/features/spots/domain/entities/Catalog';
import { BAIT_PHOTO_CREDITS } from '@/features/spots/presentation/catalog/baitPhotos';
import { catalogName } from '@/features/spots/presentation/catalog/catalogName';
import { SPECIES_PHOTO_CREDITS } from '@/features/spots/presentation/catalog/speciesPhotos';
import { IconButton } from '@/shared/ui/IconButton';

/** Les composants open source embarqués et leurs licences, sous forme de DONNÉES (testées). */
export const CREDITS: readonly { title: TranslationKey; text: TranslationKey }[] = [
  { title: 'about.recognition.title', text: 'about.recognition.text' },
  { title: 'about.photos.title', text: 'about.photos.text' },
  { title: 'about.engine.title', text: 'about.engine.text' },
  { title: 'about.maps.title', text: 'about.maps.text' },
];

/** Écran « Composants open source », ouvert par le petit lien en bas du menu. */
export function AboutScreen() {
  const router = useRouter();
  const { t, language } = useI18n();
  const nameOf = (catalog: typeof SPECIES_CATALOG, id: string) => {
    const item = catalog.find((s) => s.id === id);
    return item ? catalogName(item, language) : id;
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={() => router.back()} />
        <Text accessibilityRole="header" style={styles.title}>
          {t('menu.credits')}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {CREDITS.map((c) => (
          <View key={c.title} style={styles.block}>
            <Text style={styles.subtitle}>{t(c.title)}</Text>
            <Text style={styles.text}>{t(c.text)}</Text>
          </View>
        ))}
        <View style={styles.block}>
          <Text style={styles.subtitle}>{t('about.speciesPhotos.title')}</Text>
          <Text style={styles.text}>{t('about.speciesPhotos.text')}</Text>
          {SPECIES_PHOTO_CREDITS.map((c) => (
            <Text key={c.id} style={styles.credit}>
              {nameOf(SPECIES_CATALOG, c.id)} : {c.attribution}
            </Text>
          ))}
        </View>
        <View style={styles.block}>
          <Text style={styles.subtitle}>{t('about.baitPhotos.title')}</Text>
          <Text style={styles.text}>{t('about.baitPhotos.text')}</Text>
          {BAIT_PHOTO_CREDITS.map((c) => (
            <Text key={c.id} style={styles.credit}>
              {nameOf(BAIT_CATALOG, c.id)} : {c.attribution}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  title: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  content: { padding: spacing.lg, gap: spacing.lg },
  block: { gap: spacing.xs },
  subtitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  credit: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted },
});
