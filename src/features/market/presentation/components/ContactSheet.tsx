import { ActivityIndicator, KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/core/i18n/useI18n';
import { colors, fonts, radius, spacing, buttonHeight } from '@/core/theme/tokens';

import { MARKET_MESSAGE_MAX_LENGTH } from '../../domain/entities/MarketListing';
import { formatPrice } from '../marketFormat';
import type { ContactState } from '../useMarketViewModel';

interface Props {
  contact: ContactState | null;
  onChangeDraft: (text: string) => void;
  onSend: () => void;
  onClose: () => void;
}

/** Panneau « Contacter le vendeur » : un message privé, prérempli, envoyé sans partager le numéro. */
export function ContactSheet({ contact, onChangeDraft, onSend, onClose }: Props) {
  const { t, language } = useI18n();
  const insets = useSafeAreaInsets();
  const listing = contact?.listing.listing;
  const sellerName = listing?.seller.name || t('common.fisher');

  return (
    <Modal visible={contact !== null} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.root} behavior="padding">
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} style={styles.scrim} onPress={onClose} />
        {contact && listing && (
          <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: spacing.xl + insets.bottom }]}>
            <View style={styles.handle} />
            <View style={styles.titles}>
              <Text accessibilityRole="header" style={styles.title}>
                {t('market.contact.title', { name: sellerName })}
              </Text>
              <Text style={styles.hint}>{t('market.contact.hint')}</Text>
            </View>
            <View style={styles.summary}>
              <Text style={styles.summaryText} numberOfLines={1}>
                {listing.description}
              </Text>
              <Text style={styles.summaryPrice}>{formatPrice(listing.priceCents, language)}</Text>
            </View>

            {contact.sent ? (
              <Text accessibilityRole="alert" style={styles.success}>
                {t('market.contact.sent')}
              </Text>
            ) : (
              <View style={styles.field}>
                <Text style={styles.label} nativeID="contact-label">
                  {t('market.contact.label')}
                </Text>
                <TextInput
                  accessibilityLabel={t('market.contact.label')}
                  value={contact.draft}
                  onChangeText={onChangeDraft}
                  maxLength={MARKET_MESSAGE_MAX_LENGTH}
                  multiline
                  textAlignVertical="top"
                  style={styles.input}
                />
                {contact.error && (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {contact.error}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.buttons}>
              <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}>
                <Text style={[styles.buttonLabel, { color: colors.ink }]}>{contact.sent ? t('common.close') : t('common.cancel')}</Text>
              </Pressable>
              {!contact.sent && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ busy: contact.busy, disabled: contact.busy }}
                  disabled={contact.busy}
                  onPress={onSend}
                  style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}
                >
                  {contact.busy ? (
                    <ActivityIndicator color={colors.surface} />
                  ) : (
                    <Text style={[styles.buttonLabel, { color: colors.surface }]}>{t('market.contact.send')}</Text>
                  )}
                </Pressable>
              )}
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(16,40,44,0.45)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: 14,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },
  titles: { gap: 2 },
  title: { fontFamily: fonts.displayBold, fontSize: 19, color: colors.ink },
  hint: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  summary: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.ground, gap: 2 },
  summaryText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  summaryPrice: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
  field: { gap: 6 },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.ink },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: '#F7F9F8',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.danger },
  success: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: '#E3F3E8',
    color: colors.mine,
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
  },
  buttons: { flexDirection: 'row', gap: 10 },
  button: { flex: 1, height: buttonHeight, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.primary },
  secondary: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.ground },
  buttonLabel: { fontFamily: fonts.bodyBold, fontSize: 15 },
  pressed: { opacity: 0.75 },
});
