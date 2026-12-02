import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { useDependencies } from '@/core/di/DependenciesProvider';
import { useI18n } from '@/core/i18n/useI18n';
import { useSessionStore } from '@/features/auth/presentation/state/sessionStore';

import { ContactSellerError, type MarketListingView } from '../domain/usecases/MarketUseCases';

export type MarketUiState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: MarketListingView[] };

export interface ContactState {
  listing: MarketListingView;
  draft: string;
  error: string | null;
  sent: boolean;
  busy: boolean;
}

/** VIEWMODEL de l'écran Market : liste des annonces, contact du vendeur, annonces gardées, « vendu ». */
export function useMarketViewModel() {
  const router = useRouter();
  const { t } = useI18n();
  const { getMarketListings, contactSeller, toggleSavedListing, markListingSold } = useDependencies();
  const user = useSessionStore((s) => s.user);
  const userId = user?.id ?? '';
  const [uiState, setUiState] = useState<MarketUiState>({ status: 'loading' });
  const [contact, setContact] = useState<ContactState | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const items = await getMarketListings.execute(userId);
      if (id === requestId.current) setUiState({ status: 'ready', items });
    } catch {
      if (id === requestId.current) setUiState({ status: 'error' });
    }
  }, [getMarketListings, userId]);

  // Rechargé à chaque retour sur l'écran : une annonce publiée ou un vendeur bloqué entre-temps est pris en compte.
  useFocusEffect(
    useCallback(() => {
      load();
      const ids = requestId;
      return () => {
        ids.current++;
      };
    }, [load]),
  );

  const replaceItem = useCallback((listingId: string, change: (item: MarketListingView) => MarketListingView) => {
    setUiState((state) =>
      state.status === 'ready'
        ? { status: 'ready', items: state.items.map((item) => (item.listing.id === listingId ? change(item) : item)) }
        : state,
    );
  }, []);

  const toggleSave = useCallback(
    async (item: MarketListingView) => {
      const saved = !item.isSaved;
      replaceItem(item.listing.id, (it) => ({ ...it, isSaved: saved }));
      try {
        await toggleSavedListing.execute(userId, item.listing.id, saved);
      } catch {
        replaceItem(item.listing.id, (it) => ({ ...it, isSaved: !saved }));
      }
    },
    [replaceItem, toggleSavedListing, userId],
  );

  const markSold = useCallback(
    (item: MarketListingView) => {
      Alert.alert(t('market.soldConfirm.title'), t('market.soldConfirm.text'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('market.soldConfirm.ok'),
          onPress: async () => {
            try {
              await markListingSold.execute(item.listing.id, userId);
              replaceItem(item.listing.id, (it) => ({ ...it, listing: { ...it.listing, soldAt: Date.now() } }));
            } catch {
              Alert.alert(t('market.soldError'));
            }
          },
        },
      ]);
    },
    [markListingSold, replaceItem, t, userId],
  );

  const openContact = useCallback(
    (item: MarketListingView) => {
      if (item.isMine || item.listing.soldAt !== null) return;
      setContact({ listing: item, draft: t('market.contact.prefill'), error: null, sent: false, busy: false });
    },
    [t],
  );

  const sendContact = useCallback(async () => {
    if (!contact || contact.busy || contact.sent || !user) return;
    setContact({ ...contact, busy: true, error: null });
    try {
      await contactSeller.execute(contact.listing.listing.id, contact.draft, { id: user.id, name: user.displayName });
      setContact((c) => (c ? { ...c, busy: false, sent: true } : c));
    } catch (e) {
      const reason = e instanceof ContactSellerError ? e.reason : null;
      const error =
        reason === 'empty'
          ? t('market.contact.error.empty')
          : reason === 'tooLong'
            ? t('market.contact.error.tooLong')
            : reason === 'sold'
              ? t('market.contact.error.sold')
              : t('market.contact.error.save');
      setContact((c) => (c ? { ...c, busy: false, error } : c));
    }
  }, [contact, contactSeller, t, user]);

  return {
    uiState,
    contact,
    retry: () => {
      setUiState({ status: 'loading' });
      load();
    },
    refresh: load,
    back: () => router.back(),
    sell: () => router.push('/market/vendre'),
    openOptions: (item: MarketListingView) => router.push({ pathname: '/market/signaler/[id]', params: { id: item.listing.id } }),
    toggleSave,
    markSold,
    openContact,
    setDraft: (draft: string) => setContact((c) => (c ? { ...c, draft, error: null } : c)),
    sendContact,
    closeContact: () => setContact(null),
  };
}
