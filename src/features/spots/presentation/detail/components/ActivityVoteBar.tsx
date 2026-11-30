import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/core/i18n/useI18n';
import { colors, fonts, radius, spacing } from '@/core/theme/tokens';

import type { FishActivity } from '../../../domain/entities/Spot';
import type { ActivityCount } from '../../../domain/usecases/GetSpotDetail';
import { activityOption } from '../../activityLabels';

interface Props {
  votes: readonly ActivityCount[];
  myVote: FishActivity | null;
  onVote: (activity: FishActivity) => void;
}

/** « Ça mord ? » : trois petits boutons à icône + nombre d'avis. Un seul avis par personne. */
export function ActivityVoteBar({ votes, myVote, onVote }: Props) {
  const { t } = useI18n();
  return (
    <View style={styles.row} accessibilityLabel={t('detail.voteA11y')}>
      <Text style={styles.label}>{t('detail.biting')}</Text>
      {votes.map(({ activity, count }) => {
        const option = activityOption(activity);
        if (!option) return null;
        const selected = activity === myVote;
        return (
          <Pressable
            key={activity}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${t('common.opinions', { label: t(option.label), count })}${selected ? `, ${t('common.yourOpinion')}` : ''}`}
            onPress={() => onVote(activity)}
            style={[styles.pill, selected && styles.pillSelected]}
          >
            <Ionicons name={option.icon} size={18} color={selected ? colors.primary : option.color} />
            <Text style={[styles.count, selected && styles.countSelected]}>{count}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: spacing.md - 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  label: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.muted },
  pill: {
    minHeight: 36,
    minWidth: 56,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.ground,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pillSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  count: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  countSelected: { color: colors.primary },
});
