import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/core/theme/tokens';

import type { HourlyActivity } from '../../domain/entities/FishingForecast';
import type { ActivityWindow } from '../../domain/services/dayActivity';

const CHART_HEIGHT = 120;
/** Heures écrites sous le graphique (les autres barres restent sans étiquette). */
const LABELLED_HOURS = [5, 8, 11, 14, 17, 20, 22];

interface Props {
  hourly: readonly HourlyActivity[];
  windows: readonly ActivityWindow[];
  accessibilityLabel: string;
}

/** Une barre par heure (hauteur = activité 0–100) ; les heures des meilleurs créneaux en orange. */
export function HourlyActivityBars({ hourly, windows, accessibilityLabel }: Props) {
  const isBest = (localTime: string) => windows.some((w) => localTime >= w.start && localTime < w.end);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.bars}>
        {hourly.map((h) => (
          <View key={h.localTime} style={styles.slot}>
            <View
              style={[
                styles.bar,
                { height: Math.max(4, (h.score / 100) * CHART_HEIGHT), backgroundColor: isBest(h.localTime) ? colors.accent : colors.primary },
                !isBest(h.localTime) && styles.dim,
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {hourly.map((h) => {
          const hour = Number(h.localTime.slice(11, 13));
          return (
            <View key={h.localTime} style={styles.labelSlot}>
              {LABELLED_HOURS.includes(hour) && (
                <Text style={styles.label} numberOfLines={1}>
                  {hour}h
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_HEIGHT, gap: 3 },
  slot: { flex: 1, justifyContent: 'flex-end', height: '100%' },
  bar: { borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  dim: { opacity: 0.55 },
  labels: { flexDirection: 'row', gap: 3, marginTop: 4 },
  // L'étiquette déborde de sa colonne étroite (centrée dessus) au lieu de passer à la ligne.
  labelSlot: { flex: 1, alignItems: 'center', overflow: 'visible' },
  label: { width: 32, textAlign: 'center', fontFamily: fonts.body, fontSize: 11, color: colors.muted },
});
