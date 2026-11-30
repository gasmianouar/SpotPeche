import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Language, LanguageOption } from '@/core/i18n/languages';
import { colors, fonts, radius } from '@/core/theme/tokens';

interface Props {
  label: string;
  languages: readonly LanguageOption[];
  selected: Language;
  onSelect: (language: Language) => void;
}

/** Choix de la langue : libellé puis contrôle segmenté discret (Français · English · العربية). */
export function LanguagePicker({ label, languages, selected, onSelect }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.caption}>
        <Ionicons name="globe-outline" size={16} color={colors.muted} />
        <Text style={styles.captionText}>{label}</Text>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
        {languages.map((language) => {
          const active = language.code === selected;
          return (
            <Pressable
              key={language.code}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLanguage={language.code}
              onPress={() => onSelect(language.code)}
              style={[styles.option, active && styles.optionActive]}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]} numberOfLines={1}>
                {language.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  caption: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  captionText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.muted },
  row: {
    flex: 1,
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.md,
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.border,
  },
  option: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  optionActive: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  optionText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.muted },
  optionTextActive: { color: colors.primary },
});
