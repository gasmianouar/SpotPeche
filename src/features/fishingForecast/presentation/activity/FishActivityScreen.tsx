import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TranslationKey } from '@/core/i18n/translations';
import { useI18n } from '@/core/i18n/useI18n';
import { cardBorder, colors, fonts, radius, spacing } from '@/core/theme/tokens';
import {
  conditionKey,
  formatClock,
  formatDay,
  moonPhaseKey,
  translateReason,
} from '@/features/weather/presentation/weatherFormat';
import type { Coordinates } from '@/shared/domain/Coordinates';
import { IconButton } from '@/shared/ui/IconButton';

import type { ActivityFactor, ActivityWindow, FactorEffect } from '../../domain/services/dayActivity';
import type { DayActivity } from '../../domain/usecases/GetHourlyFishActivity';
import { HourlyActivityBars } from './HourlyActivityBars';
import { useFishActivityViewModel } from './useFishActivityViewModel';

interface Props {
  coordinates: Coordinates | null;
  placeName: string;
}

/** VUE « Activité des poissons heure par heure » (maquette « MeteoActivity »), ouverte depuis l'indice de pêche. */
export function FishActivityScreen({ coordinates, placeName }: Props) {
  const { uiState, dayIndex, selectDay, selectedDay, retry, back, openWeather } = useFishActivityViewModel(coordinates);
  const { t, language } = useI18n();

  const dayLabel = (day: DayActivity, i: number) =>
    i === 0 ? t('common.today') : i === 1 ? t('forecast.byHour.tomorrow') : (formatDay(day.localDate, i, language) ?? '');

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <IconButton icon="chevron-back" accessibilityLabel={t('forecast.byHour.back')} onPress={back} />
        <View style={styles.headerTexts}>
          <Text accessibilityRole="header" style={styles.title}>
            {t('forecast.byHour.title')}
          </Text>
          {!!placeName && (
            <View style={styles.placeRow}>
              <Ionicons name="location" size={13} color={colors.muted} />
              <Text style={styles.place} numberOfLines={1}>
                {placeName}
              </Text>
            </View>
          )}
        </View>
      </View>

      {uiState.status === 'loading' && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.message}>{t('forecast.byHour.loading')}</Text>
        </View>
      )}

      {uiState.status === 'error' && (
        <View style={styles.centered}>
          <Ionicons name="cloud-offline-outline" size={48} color={colors.muted} />
          <Text accessibilityRole="alert" style={styles.message}>
            {t('forecast.byHour.error')}
          </Text>
          <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </Pressable>
        </View>
      )}

      {uiState.status === 'noPlace' && (
        <View style={styles.centered}>
          <Ionicons name="location-outline" size={48} color={colors.muted} />
          <Text accessibilityRole="alert" style={styles.message}>
            {t('forecast.byHour.noPlace')}
          </Text>
          <Pressable accessibilityRole="button" onPress={openWeather} style={styles.retry}>
            <Text style={styles.retryText}>{t('forecast.byHour.openWeather')}</Text>
          </Pressable>
        </View>
      )}

      {uiState.status === 'success' && selectedDay && (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.tabs} accessibilityRole="tablist">
            {uiState.days.map((day, i) => {
              const on = i === dayIndex;
              return (
                <Pressable
                  key={day.localDate}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => selectDay(i)}
                  style={[styles.tab, on && styles.tabOn]}
                >
                  <Text style={[styles.tabText, on && styles.tabTextOn]}>{dayLabel(day, i)}</Text>
                </Pressable>
              );
            })}
          </View>

          <DaySummary day={selectedDay} />

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('forecast.byHour.chart.title')}</Text>
            <HourlyActivityBars
              hourly={selectedDay.forecast.hourly}
              windows={selectedDay.windows}
              accessibilityLabel={t('forecast.byHour.chart.a11y', {
                windows: selectedDay.windows.map(windowLabel).join(', ') || '—',
              })}
            />
            <View style={styles.legend}>
              <View style={[styles.dot, { backgroundColor: colors.accent }]} />
              <Text style={styles.legendText}>{t('forecast.byHour.legend.best')}</Text>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <Text style={styles.legendText}>{t('forecast.byHour.legend.estimated')}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('forecast.byHour.windows.title')}</Text>
            {selectedDay.windows.length === 0 && <Text style={styles.muted}>{t('forecast.byHour.windows.none')}</Text>}
            {selectedDay.windows.map((w) => (
              <WindowRow key={w.start} window={w} day={selectedDay} />
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('forecast.byHour.factors.title')}</Text>
            {selectedDay.factors.map((f) => (
              <FactorRow key={f.kind} factor={f} />
            ))}
          </View>

          <Text style={styles.note}>{t('forecast.byHour.note')}</Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

/** "17h00 – 19h00" */
function windowLabel(w: ActivityWindow): string {
  return `${w.start.slice(11, 13)}h00 – ${w.end.slice(11, 13)}h00`;
}

function DaySummary({ day }: { day: DayActivity }) {
  const { t } = useI18n();
  const { index } = day.forecast;
  return (
    <View style={[styles.card, styles.summary]}>
      <View style={styles.badge} accessibilityLabel={t('forecast.byHour.score.a11y', { score: index.score })}>
        <Text style={styles.badgeText}>{index.score}/5</Text>
      </View>
      <View style={styles.summaryTexts}>
        <Text style={styles.verdict}>{t(`forecast.byHour.verdict.${index.label}` as TranslationKey)}</Text>
        {index.reasons.length > 0 && (
          <Text style={styles.muted}>{index.reasons.map((r) => translateReason(r, t)).join(' · ')}</Text>
        )}
      </View>
    </View>
  );
}

const STRENGTH: Record<ActivityWindow['strength'], TranslationKey> = {
  veryGood: 'forecast.byHour.strength.veryGood',
  good: 'forecast.byHour.strength.good',
  medium: 'forecast.byHour.strength.medium',
};

function WindowRow({ window: w, day }: { window: ActivityWindow; day: DayActivity }) {
  const { t } = useI18n();
  const why =
    w.moment === 'dawn'
      ? t('forecast.byHour.window.dawn', { time: formatClock(day.day.sunrise) })
      : w.moment === 'dusk'
        ? t('forecast.byHour.window.dusk', { time: formatClock(day.day.sunset) })
        : t('forecast.byHour.window.day');
  return (
    <View style={styles.row}>
      <Ionicons name="time-outline" size={18} color={colors.accent} />
      <View style={styles.rowTexts}>
        <Text style={styles.rowTitle}>{windowLabel(w)}</Text>
        <Text style={styles.muted}>{why}</Text>
      </View>
      <Text style={[styles.pill, w.strength === 'medium' ? styles.pillMedium : styles.pillGood]}>{t(STRENGTH[w.strength])}</Text>
    </View>
  );
}

const EFFECT_STYLE: Record<FactorEffect, { color: string; icon: keyof typeof Ionicons.glyphMap }> = {
  good: { color: colors.mine, icon: 'checkmark-circle' },
  neutral: { color: colors.muted, icon: 'remove-circle-outline' },
  bad: { color: '#B3261E', icon: 'alert-circle' },
};

const FACTOR_ICON: Record<ActivityFactor['kind'], keyof typeof Ionicons.glyphMap> = {
  pressure: 'speedometer-outline',
  sky: 'cloud-outline',
  wind: 'flag-outline',
  moon: 'moon-outline',
};

function FactorRow({ factor }: { factor: ActivityFactor }) {
  const { t } = useI18n();
  const detail =
    factor.kind === 'pressure'
      ? t(`forecast.byHour.pressure.${factor.trend}` as TranslationKey, { hPa: factor.hPa })
      : factor.kind === 'sky'
        ? t(conditionKey(factor.condition))
        : factor.kind === 'wind'
          ? t('forecast.byHour.wind.detail', { speed: factor.maxKmh })
          : t(moonPhaseKey(factor.name));
  const effect = EFFECT_STYLE[factor.effect];
  return (
    <View style={styles.row}>
      <Ionicons name={FACTOR_ICON[factor.kind]} size={18} color={colors.primary} />
      <View style={styles.rowTexts}>
        <Text style={styles.rowTitle}>{t(`forecast.byHour.factor.${factor.kind}` as TranslationKey)}</Text>
        <Text style={styles.muted}>{detail}</Text>
      </View>
      <View style={styles.effect}>
        <Ionicons name={effect.icon} size={16} color={effect.color} />
        <Text style={[styles.effectText, { color: effect.color }]}>{t(`forecast.byHour.effect.${factor.effect}` as TranslationKey)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerTexts: { flex: 1 },
  title: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  place: { flexShrink: 1, fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  message: { fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center' },
  retry: { minHeight: 44, paddingHorizontal: spacing.xl, borderRadius: radius.md, backgroundColor: colors.primary, justifyContent: 'center' },
  retryText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.surface },
  content: { padding: spacing.lg, gap: 14 },
  tabs: { flexDirection: 'row', gap: spacing.sm },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  tabTextOn: { color: colors.surface },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, ...cardBorder, padding: spacing.lg, gap: spacing.md },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  summary: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: '#FBEBD3', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: fonts.displayBold, fontSize: 20, color: '#8A4B06' },
  summaryTexts: { flex: 1, gap: 2 },
  verdict: { fontFamily: fonts.displayBold, fontSize: 17, color: colors.ink },
  muted: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginEnd: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowTexts: { flex: 1 },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  pill: { overflow: 'hidden', borderRadius: radius.xs, paddingHorizontal: 10, paddingVertical: 4, fontFamily: fonts.bodyBold, fontSize: 12 },
  pillGood: { backgroundColor: '#E3F2E8', color: colors.mine },
  pillMedium: { backgroundColor: '#FBEBD3', color: '#8A4B06' },
  effect: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  effectText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted, textAlign: 'center' },
});
