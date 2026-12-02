import Ionicons from '@expo/vector-icons/Ionicons';
import { memo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { useI18n } from '@/core/i18n/useI18n';
import { cardBorder, colors, fonts, radius, spacing, touchTarget } from '@/core/theme/tokens';
import { Avatar } from '@/shared/ui/Avatar';
import { IconButton } from '@/shared/ui/IconButton';

import type { MarketListingView } from '../../domain/usecases/MarketUseCases';
import { formatListingDate, formatPrice } from '../marketFormat';

const PHOTO_HEIGHT = 200;

interface Props {
  item: MarketListingView;
  onContact: (item: MarketListingView) => void;
  onToggleSave: (item: MarketListingView) => void;
  onMarkSold: (item: MarketListingView) => void;
  onOptions: (item: MarketListingView) => void;
}

/** Une annonce du Market (maquette 2e) : vendeur, photos, prix, description, actions. */
export const ListingCard = memo(function ListingCard({ item, onContact, onToggleSave, onMarkSold, onOptions }: Props) {
  const { t, language } = useI18n();
  const { listing, isMine, isSaved } = item;
  const sold = listing.soldAt !== null;
  const price = formatPrice(listing.priceCents, language);
  const sellerName = listing.seller.name || t('common.fisher');
  const count = listing.photoUris.length;
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar name={sellerName} photoUrl={listing.seller.photoUrl} size={40} />
        <View style={styles.headerTexts}>
          <Text style={styles.seller} numberOfLines={1}>
            {isMine ? t('market.mine') : sellerName}
          </Text>
          <Text style={styles.meta}>{formatListingDate(listing.createdAt, language)}</Text>
        </View>
        {!isMine && (
          <IconButton icon="ellipsis-vertical" size={20} color={colors.muted} accessibilityLabel={t('market.options')} onPress={() => onOptions(item)} />
        )}
      </View>

      <View style={styles.photoBox} onLayout={onLayout}>
        {width > 0 && count > 0 && (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEnabled={count > 1}
            onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          >
            {listing.photoUris.map((uri, i) => (
              <Image
                key={uri}
                source={{ uri }}
                style={{ width, height: PHOTO_HEIGHT }}
                resizeMode="cover"
                accessibilityLabel={t('market.photoA11y', { index: i + 1, count })}
                accessibilityIgnoresInvertColors
              />
            ))}
          </ScrollView>
        )}
        {count > 0 && (
          <View style={styles.photoCount} pointerEvents="none">
            <Ionicons name="images-outline" size={14} color={colors.surface} />
            <Text style={styles.photoCountText}>{count > 1 ? `${index + 1}/${count}` : t('market.photo1')}</Text>
          </View>
        )}
        {sold && (
          <View style={styles.soldBadge} pointerEvents="none">
            <Text style={styles.soldText}>{t('market.sold')}</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={[styles.price, sold && styles.priceSold]}>{price}</Text>
        <Text style={styles.description} numberOfLines={4}>
          {listing.description}
        </Text>
      </View>

      <View style={styles.actions}>
        {isMine ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: sold }}
            disabled={sold}
            onPress={() => onMarkSold(item)}
            style={({ pressed }) => [styles.button, styles.secondary, sold && styles.disabled, pressed && styles.pressed]}
          >
            <Ionicons name="checkmark-circle-outline" size={18} color={sold ? colors.muted : colors.primary} />
            <Text style={[styles.buttonLabel, { color: sold ? colors.muted : colors.primary }]}>
              {sold ? t('market.alreadySold') : t('market.markSold')}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: sold }}
            disabled={sold}
            onPress={() => onContact(item)}
            style={({ pressed }) => [styles.button, sold ? styles.disabled : styles.primary, pressed && styles.pressed]}
          >
            <Ionicons name="chatbubble-outline" size={18} color={sold ? colors.muted : colors.surface} />
            <Text style={[styles.buttonLabel, { color: sold ? colors.muted : colors.surface }]}>
              {sold ? t('market.alreadySold') : t('market.contact')}
            </Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isSaved ? t('market.unsave') : t('market.save')}
          accessibilityState={{ selected: isSaved }}
          onPress={() => onToggleSave(item)}
          style={({ pressed }) => [styles.save, isSaved && styles.saveOn, pressed && styles.pressed]}
        >
          <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={20} color={isSaved ? colors.primary : colors.muted} />
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...cardBorder,
    padding: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerTexts: { flex: 1, gap: 2 },
  seller: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  photoBox: { height: PHOTO_HEIGHT, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.primarySoft },
  photoCount: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    minHeight: 24,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(16,40,44,0.72)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  photoCountText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.surface },
  soldBadge: {
    position: 'absolute',
    left: spacing.sm,
    top: spacing.sm,
    minHeight: 26,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.ink,
    justifyContent: 'center',
  },
  soldText: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 0.3, color: colors.surface },
  body: { gap: spacing.xs },
  price: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.primary },
  priceSold: { color: colors.muted },
  description: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  actions: { flexDirection: 'row', gap: spacing.sm },
  button: {
    flex: 1,
    minHeight: touchTarget,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface },
  disabled: { backgroundColor: colors.border, borderColor: colors.border },
  buttonLabel: { fontFamily: fonts.bodyBold, fontSize: 15 },
  save: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.75 },
});
