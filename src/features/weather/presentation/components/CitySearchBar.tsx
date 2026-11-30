import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useI18n } from '@/core/i18n/useI18n';
import { colors, fonts, radius, spacing } from '@/core/theme/tokens';

import type { City } from '../../domain/entities/City';
import type { CitySearchState } from '../useWeatherViewModel';

interface Props {
  query: string;
  onChangeQuery: (text: string) => void;
  search: CitySearchState;
  recentCities: readonly City[];
  onSelect: (city: City) => void;
  onMyPosition: () => void;
}

/**
 * Recherche de ville (haut de l'écran Météo, maquette « Meteo ») :
 * champ, puis suggestions (nom + région) ; champ vide et actif → « Ma position » et recherches récentes.
 */
export function CitySearchBar({ query, onChangeQuery, search, recentCities, onSelect, onMyPosition }: Props) {
  const { t, isRTL } = useI18n();
  const [focused, setFocused] = useState(false);
  const showRecent = focused && query.trim().length === 0;
  const showResults = search.status !== 'idle';

  const choose = (city: City) => {
    Keyboard.dismiss();
    setFocused(false);
    onSelect(city);
  };

  return (
    <View>
      <View style={[styles.field, focused && styles.fieldFocused]}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          onFocus={() => setFocused(true)}
          // Petit délai : un appui sur une suggestion passe avant la fermeture de la liste.
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder={t('weather.search.placeholder')}
          placeholderTextColor={colors.muted}
          accessibilityLabel={t('weather.search.placeholder')}
          returnKeyType="search"
          autoCorrect={false}
          style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
        />
        {search.status === 'searching' && <ActivityIndicator size="small" color={colors.primary} />}
        {query.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('weather.search.clear')} hitSlop={10} onPress={() => onChangeQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>

      {(showRecent || showResults) && (
        <View style={styles.list}>
          {showRecent && (
            <>
              <Row
                icon="navigate"
                iconColor={colors.primary}
                title={t('weather.search.myPosition')}
                onPress={() => {
                  Keyboard.dismiss();
                  setFocused(false);
                  onMyPosition();
                }}
              />
              {recentCities.length > 0 && <Text style={styles.section}>{t('weather.search.recent')}</Text>}
              {recentCities.map((city) => (
                <Row key={city.id} icon="time-outline" title={city.name} subtitle={city.region} onPress={() => choose(city)} />
              ))}
            </>
          )}
          {!showRecent && search.status === 'searching' && <Text style={styles.message}>{t('weather.search.searching')}</Text>}
          {!showRecent && search.status === 'error' && <Text style={styles.message}>{t('weather.search.error')}</Text>}
          {!showRecent && search.status === 'results' && search.cities.length === 0 && (
            <Text style={styles.message}>{t('weather.search.noResult')}</Text>
          )}
          {!showRecent &&
            search.status === 'results' &&
            search.cities.map((city) => (
              <Row key={city.id} icon="location-outline" title={city.name} subtitle={city.region} onPress={() => choose(city)} />
            ))}
        </View>
      )}
    </View>
  );
}

function Row({
  icon,
  iconColor = colors.muted,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={18} color={iconColor} />
      <View style={styles.rowTexts}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {!!subtitle && (
          <Text style={styles.rowSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fieldFocused: { borderColor: colors.primary },
  input: { flex: 1, paddingVertical: 8, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  list: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: 2,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.muted,
  },
  message: { padding: spacing.md, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, paddingHorizontal: spacing.md },
  pressed: { backgroundColor: colors.ground },
  rowTexts: { flex: 1 },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  rowSubtitle: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
});
