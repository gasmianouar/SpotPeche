import type Ionicons from '@expo/vector-icons/Ionicons';

import type { TranslationKey } from '@/core/i18n/translations';
import { colors } from '@/core/theme/tokens';

import type { FishActivity } from '../domain/entities/Spot';

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * Les 3 niveaux d'activité, présentés avec une icône au trait et une couleur
 * (règles de design « version pro » : pas d'emoji dans l'interface).
 */
export const ACTIVITY_OPTIONS: readonly { value: FishActivity; icon: IconName; color: string; label: TranslationKey }[] = [
  { value: 'good', icon: 'trending-up', color: colors.mine, label: 'activity.good' },
  { value: 'medium', icon: 'remove', color: '#8A4B06', label: 'activity.medium' },
  { value: 'none', icon: 'trending-down', color: colors.muted, label: 'activity.none' },
];

export const activityOption = (value: FishActivity | null) => ACTIVITY_OPTIONS.find((o) => o.value === value) ?? null;
