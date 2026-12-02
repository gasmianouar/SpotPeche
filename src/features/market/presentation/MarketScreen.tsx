import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

import { useI18n } from '@/core/i18n/useI18n';
import { buttonHeight, colors, fonts, radius, spacing } from '@/core/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';

import { ContactSheet } from './components/ContactSheet';
import { ListingCard } from './components/ListingCard';
import { useMarketViewModel } from './useMarketViewModel';

/** VUE « Market » (écran 2e de la maquette) : les annonces de matériel, une sous l'autre. */
export function MarketScreen() {
  const vm = useMarketViewModel();
  const { t } = useI18n();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await vm.refresh();
    setRefreshing(false);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={vm.back} />
        <View style={styles.headerTexts}>
          <Text accessibilityRole="header" style={styles.title}>
            {t('market.title')}
          </Text>
          <Text style={styles.subtitle}>{t('market.subtitle')}</Text>
        </View>
      </View>

      {vm.uiState.status === 'loading' && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}

      {vm.uiState.status === 'error' && (
        <View style={styles.centered}>
          <Text accessibilityRole="alert" style={styles.message}>
            {t('market.error')}
          </Text>
          <Pressable accessibilityRole="button" onPress={vm.retry} style={styles.retry}>
            <Text style={styles.retryLabel}>{t('common.retry')}</Text>
          </Pressable>
        </View>
      )}

      {vm.uiState.status === 'ready' && (
        <FlatList
          data={vm.uiState.items}
          keyExtractor={(item) => item.listing.id}
          contentContainerStyle={styles.list}
          initialNumToRender={3}
          windowSize={5}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="pricetag-outline" size={44} color={colors.primary} />
              <Text style={styles.emptyTitle}>{t('market.empty.title')}</Text>
              <Text style={styles.message}>{t('market.empty.hint')}</Text>
            </View>
          }
          renderItem={({ item }) => (
            <ListingCard
              item={item}
              onContact={vm.openContact}
              onToggleSave={vm.toggleSave}
              onMarkSold={vm.markSold}
              onOptions={vm.openOptions}
            />
          )}
        />
      )}

      <View style={styles.footer}>
        <Pressable accessibilityRole="button" onPress={vm.sell} style={({ pressed }) => [styles.sell, pressed && styles.pressed]}>
          <Text style={styles.sellLabel}>{t('market.sell')}</Text>
        </Pressable>
      </View>

      <ContactSheet contact={vm.contact} onChangeDraft={vm.setDraft} onSend={vm.sendContact} onClose={vm.closeContact} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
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
  headerTexts: { flex: 1, gap: 1 },
  title: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  subtitle: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  message: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },
  retry: { minHeight: 44, paddingHorizontal: spacing.xl, borderRadius: radius.md, backgroundColor: colors.primary, justifyContent: 'center' },
  retryLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.surface },
  list: { padding: spacing.lg, paddingTop: spacing.md, gap: spacing.md, flexGrow: 1 },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxl, paddingHorizontal: spacing.lg },
  emptyTitle: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.ink, textAlign: 'center' },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  sell: { height: buttonHeight, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sellLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.surface },
  pressed: { opacity: 0.8 },
});
