import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '@/core/theme/tokens';

import { useI18n } from '@/core/i18n/useI18n';

import type { FishingIndex } from '../../domain/services/fishingIndex';
import { flipIfRtl } from '@/shared/ui/directionalIcon';

import { indexLabelKey, translateReason } from '../weatherFormat';
import { Card } from './Card';

/** Carte « Indice de pêche » : note sur 5 + raisons. Un appui ouvre l'activité des poissons heure par heure. */
export function FishingIndexCard({ index, onPress }: { index: FishingIndex; onPress: () => void }) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('weather.index.a11y', { score: index.score })}. ${t('weather.index.open')}`}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
    <Card style={styles.row}>
      <View style={styles.badge} accessibilityLabel={t('weather.index.a11y', { score: index.score })}>
        <Text style={styles.score}>{index.score}/5</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{t('weather.index.title', { label: t(indexLabelKey(index.label)) })}</Text>
        <Text style={styles.reasons}>{index.reasons.map((r) => translateReason(r, t)).join(' · ')}</Text>
        <Text style={styles.note}>{t('weather.index.note')}</Text>
        <Text style={styles.link}>{t('weather.index.open')}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} style={flipIfRtl('chevron-forward')} />
    </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badge: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: '#FBEBD3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: { fontFamily: fonts.displayBold, fontSize: 20, color: '#8A4B06' },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  reasons: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  pressed: { opacity: 0.7 },
  link: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary, marginTop: spacing.xs },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: spacing.xs },
});
