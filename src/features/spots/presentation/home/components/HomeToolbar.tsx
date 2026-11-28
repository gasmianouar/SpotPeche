import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/core/i18n/useI18n';
import { colors, fonts, spacing } from '@/core/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';

interface Props {
  onMenuPress: () => void;
  onRecognizePress: () => void;
  onCreatePress: () => void;
}

/** Barre du haut : menu à gauche, titre au centre, à droite caméra (reconnaître un poisson) et « + » (créer un spot). */
export function HomeToolbar({ onMenuPress, onRecognizePress, onCreatePress }: Props) {
  const { t } = useI18n();
  return (
    <View style={styles.bar}>
      <IconButton icon="menu" accessibilityLabel={t('home.menu')} onPress={onMenuPress} />
      {/* Titre centré sur toute la largeur, quel que soit le nombre de boutons de chaque côté. */}
      <View style={styles.titleBox} pointerEvents="none">
        <Text accessibilityRole="header" style={styles.title}>
          Spot
        </Text>
      </View>
      <View style={styles.actions}>
        <IconButton icon="camera-outline" accessibilityLabel={t('home.recognize')} onPress={onRecognizePress} />
        {/* « + » plus discret : pastille de 36 px (la zone de toucher reste de 44 px grâce au hitSlop). */}
        <IconButton
          icon="add"
          accessibilityLabel={t('home.create')}
          onPress={onCreatePress}
          color={colors.ink}
          size={22}
          style={styles.addButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  titleBox: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.ink },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  addButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent },
});
