import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/core/theme/tokens';

interface Props {
  label: string;
  /** Icône Ionicons (Apple, Facebook)… */
  icon?: keyof typeof Ionicons.glyphMap;
  /** …ou un logo déjà dessiné (le « G » multicolore de Google). */
  logo?: ReactNode;
  backgroundColor: string;
  /** Couleur du texte et de l'icône (blanc par défaut). */
  foregroundColor?: string;
  /** Bordure fine, pour un bouton clair sur fond blanc (Google). */
  borderColor?: string;
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
}

/**
 * Bouton réutilisable « Continuer avec … » : 52 px de haut, coins de 8 px,
 * logo à gauche et texte centré (les trois boutons sont alignés pareil).
 * Composant « bête » (présentationnel) : il ne sait rien de l'authentification.
 */
export function SocialSignInButton({
  label,
  icon,
  logo,
  backgroundColor,
  foregroundColor = colors.surface,
  borderColor,
  loading,
  disabled,
  onPress,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: disabled && !loading ? 0.5 : pressed ? 0.85 : 1 },
        borderColor ? { borderWidth: 1, borderColor } : null,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foregroundColor} />
      ) : (
        <>
          <View style={styles.side}>{logo ?? (icon && <Ionicons name={icon} size={20} color={foregroundColor} />)}</View>
          <Text style={[styles.label, { color: foregroundColor }]} numberOfLines={1}>
            {label}
          </Text>
          <View style={styles.side} />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  side: { width: 24, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, textAlign: 'center', fontFamily: fonts.bodySemiBold, fontSize: 16 },
});
