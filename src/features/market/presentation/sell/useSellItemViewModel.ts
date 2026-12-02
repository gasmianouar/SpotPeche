import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { useDependencies } from '@/core/di/DependenciesProvider';
import type { TranslationKey } from '@/core/i18n/translations';
import { useI18n } from '@/core/i18n/useI18n';
import { useSessionStore } from '@/features/auth/presentation/state/sessionStore';

import { LISTING_DESCRIPTION_MAX_LENGTH, MAX_LISTING_PHOTOS } from '../../domain/entities/MarketListing';
import { ListingValidationError, type ListingField } from '../../domain/usecases/MarketUseCases';

const ERROR_TEXTS: Record<ListingField, TranslationKey> = {
  photos: 'sell.error.photos',
  price: 'sell.error.price',
  description: 'sell.error.description',
  limit: 'sell.error.limit',
  seller: 'sell.error.save',
};

/** Qualité JPEG demandée à l'appareil photo et à la galerie, avant la réduction à 1280 px. */
const PICK_QUALITY = 0.7;

/** VIEWMODEL de l'écran « Détail du matériel » : 3 photos au plus, prix, description, publication. */
export function useSellItemViewModel() {
  const router = useRouter();
  const { t } = useI18n();
  const { publishListing, photoService, photoCompressor } = useDependencies();
  const user = useSessionStore((s) => s.user);
  const [photos, setPhotos] = useState<string[]>([]);
  const [price, setPriceText] = useState('');
  const [description, setDescriptionText] = useState('');
  const [error, setError] = useState<{ field: ListingField | 'save'; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);

  const addUris = useCallback(
    async (uris: string[]) => {
      if (uris.length === 0) return;
      setAdding(true);
      try {
        // Chaque photo est réduite tout de suite : l'aperçu et l'envoi utilisent la petite version.
        const small = await Promise.all(uris.map((uri) => photoCompressor.compress(uri)));
        setPhotos((current) => [...current, ...small].slice(0, MAX_LISTING_PHOTOS));
        setError((e) => (e?.field === 'photos' ? null : e));
      } finally {
        setAdding(false);
      }
    },
    [photoCompressor],
  );

  const addPhoto = useCallback(() => {
    const remaining = MAX_LISTING_PHOTOS - photos.length;
    if (remaining <= 0 || adding) return;
    Alert.alert(t('sell.addPhotoA11y'), undefined, [
      {
        text: t('sell.takePhoto'),
        onPress: async () => {
          const uri = await photoService.takePhoto({ quality: PICK_QUALITY });
          await addUris(uri ? [uri] : []);
        },
      },
      {
        text: t('sell.pickPhoto'),
        onPress: async () => addUris(await photoService.pickFromLibrary(remaining, { quality: PICK_QUALITY })),
      },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  }, [addUris, adding, photoService, photos.length, t]);

  const publish = useCallback(async () => {
    if (busy || !user) return;
    setBusy(true);
    setError(null);
    try {
      await publishListing.execute(
        { priceText: price, description, photoUris: photos },
        { id: user.id, name: user.displayName, photoUrl: user.photoUrl },
      );
      router.back();
    } catch (e) {
      if (e instanceof ListingValidationError) setError({ field: e.field, message: t(ERROR_TEXTS[e.field]) });
      else setError({ field: 'save', message: t('sell.error.save') });
      setBusy(false);
    }
  }, [busy, description, photos, price, publishListing, router, t, user]);

  return {
    photos,
    canAdd: photos.length < MAX_LISTING_PHOTOS,
    maxPhotos: MAX_LISTING_PHOTOS,
    adding,
    addPhoto,
    removePhoto: (index: number) => setPhotos((current) => current.filter((_, i) => i !== index)),
    price,
    // Chiffres, virgule ou point seulement : le clavier numérique laisse parfois passer d'autres signes.
    setPrice: (text: string) => {
      setPriceText(text.replace(/[^0-9.,]/g, '').slice(0, 9));
      setError((e) => (e?.field === 'price' ? null : e));
    },
    description,
    descriptionMax: LISTING_DESCRIPTION_MAX_LENGTH,
    setDescription: (text: string) => {
      setDescriptionText(text.slice(0, LISTING_DESCRIPTION_MAX_LENGTH));
      setError((e) => (e?.field === 'description' ? null : e));
    },
    error,
    busy,
    publish,
    back: () => router.back(),
  };
}
