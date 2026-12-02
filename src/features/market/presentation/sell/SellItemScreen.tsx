import Ionicons from '@expo/vector-icons/Ionicons';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useI18n } from '@/core/i18n/useI18n';
import { buttonHeight, cardBorder, colors, fonts, radius, spacing } from '@/core/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';

import { useSellItemViewModel } from './useSellItemViewModel';

const TILE_HEIGHT = 104;

/** VUE « Détail du matériel » (écran 2f de la maquette) : photos (3 au plus), prix, description. */
export function SellItemScreen() {
  const vm = useSellItemViewModel();
  const { t } = useI18n();
  const fieldError = (field: string) => (vm.error?.field === field ? vm.error.message : null);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={vm.back} />
        <Text accessibilityRole="header" style={styles.title}>
          {t('sell.title')}
        </Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>
                {t('sell.photos')} <Text style={styles.count}>· {vm.photos.length}/{vm.maxPhotos}</Text>
              </Text>
              <Text style={styles.small}>{t('sell.photosMax')}</Text>
            </View>
            <View style={styles.tiles}>
              {vm.photos.map((uri, index) => (
                <View key={uri} style={styles.tile}>
                  <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
                  {index === 0 && (
                    <View style={styles.mainBadge} pointerEvents="none">
                      <Text style={styles.mainBadgeText}>{t('sell.mainPhoto')}</Text>
                    </View>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('sell.removePhoto', { index: index + 1 })}
                    onPress={() => vm.removePhoto(index)}
                    style={styles.remove}
                  >
                    <View style={styles.removeDot}>
                      <Ionicons name="close" size={14} color={colors.surface} />
                    </View>
                  </Pressable>
                </View>
              ))}
              {vm.canAdd && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('sell.addPhotoA11y')}
                  accessibilityState={{ busy: vm.adding }}
                  onPress={vm.addPhoto}
                  style={({ pressed }) => [styles.tile, styles.add, pressed && styles.pressed]}
                >
                  {vm.adding ? (
                    <ActivityIndicator color={colors.primary} />
                  ) : (
                    <>
                      <Ionicons name="add" size={24} color={colors.primary} />
                      <Text style={styles.addLabel}>{t('sell.addPhoto')}</Text>
                    </>
                  )}
                </Pressable>
              )}
              {/* Cases vides pour garder trois colonnes de même largeur. */}
              {Array.from({ length: Math.max(0, vm.maxPhotos - vm.photos.length - (vm.canAdd ? 1 : 0)) }, (_, i) => (
                <View key={`empty-${i}`} style={[styles.tile, styles.ghost]} />
              ))}
            </View>
            <Text style={styles.small}>{t('sell.photosHint')}</Text>
            {fieldError('photos') && (
              <Text accessibilityRole="alert" style={styles.error}>
                {fieldError('photos')}
              </Text>
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.sectionTitle}>{t('sell.price')}</Text>
              <View>
                <TextInput
                  accessibilityLabel={t('sell.price')}
                  accessibilityHint={t('sell.priceHint')}
                  value={vm.price}
                  onChangeText={vm.setPrice}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, styles.priceInput, fieldError('price') && styles.inputError]}
                />
                <Text style={styles.euro} pointerEvents="none">
                  €
                </Text>
              </View>
              <Text style={styles.small}>{t('sell.priceHint')}</Text>
              {fieldError('price') && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {fieldError('price')}
                </Text>
              )}
            </View>

            <View style={styles.field}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>{t('sell.description')}</Text>
                <Text style={styles.small} accessibilityLiveRegion="polite">
                  {vm.description.length}/{vm.descriptionMax}
                </Text>
              </View>
              <TextInput
                accessibilityLabel={t('sell.description')}
                value={vm.description}
                onChangeText={vm.setDescription}
                maxLength={vm.descriptionMax}
                placeholder={t('sell.descriptionPlaceholder')}
                placeholderTextColor={colors.muted}
                multiline
                textAlignVertical="top"
                style={[styles.input, styles.textarea, fieldError('description') && styles.inputError]}
              />
              {fieldError('description') && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {fieldError('description')}
                </Text>
              )}
            </View>
          </View>

          {(fieldError('limit') || fieldError('save') || fieldError('seller')) && (
            <Text accessibilityRole="alert" style={styles.banner}>
              {vm.error?.message}
            </Text>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: vm.busy, disabled: vm.busy }}
            disabled={vm.busy}
            onPress={vm.publish}
            style={({ pressed }) => [styles.publish, pressed && styles.pressed]}
          >
            {vm.busy ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.publishLabel}>{t('sell.publish')}</Text>}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  flex: { flex: 1 },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { flex: 1, fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  content: { padding: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, ...cardBorder, padding: spacing.lg, paddingTop: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.sm },
  sectionTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  count: { fontFamily: fonts.bodySemiBold, color: colors.muted },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, height: TILE_HEIGHT, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.primarySoft },
  add: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#9FB3B5',
    backgroundColor: '#F7F9F8',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  ghost: { backgroundColor: 'transparent' },
  addLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
  mainBadge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    minHeight: 22,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(16,40,44,0.78)',
    justifyContent: 'center',
  },
  mainBadgeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.surface },
  remove: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'flex-end', padding: 6 },
  removeDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(16,40,44,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { gap: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: '#F7F9F8',
    paddingHorizontal: 14,
    color: colors.ink,
  },
  inputError: { borderColor: colors.danger },
  priceInput: { height: buttonHeight, paddingEnd: 44, fontFamily: fonts.displayBold, fontSize: 20 },
  euro: { position: 'absolute', end: 14, top: 0, lineHeight: buttonHeight, fontFamily: fonts.bodyBold, fontSize: 18, color: colors.muted },
  textarea: { minHeight: 140, paddingVertical: 10, fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.danger },
  banner: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  publish: { height: buttonHeight, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  publishLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.surface },
  pressed: { opacity: 0.8 },
});
