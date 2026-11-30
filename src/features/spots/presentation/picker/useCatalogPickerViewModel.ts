import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { useI18n } from '@/core/i18n/useI18n';

import { catalogFor, type CatalogKind } from '../../domain/entities/Catalog';
import { catalogName } from '../catalog/catalogName';
import { selectIds, useSpotDraftStore } from '../create/spotDraftStore';
import type { CatalogPickerVm, HabitatFilter } from './CatalogPickerVm';

/** Retire accents et majuscules : « perche » trouve « Perche », « mais » trouve « Maïs ». */
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/**
 * Filtre du catalogue : par milieu (espèces seulement) et par la recherche (nom français, autres noms
 * courants, latin, ou nom latin d'un membre d'un groupe). Une recherche tapée cherche dans TOUS les milieux :
 * taper « brochet » avec le filtre « Mer » doit quand même le trouver.
 *
 * Les résultats d'une recherche sont CLASSÉS : un nom identique d'abord (« dorade » → Daurade royale),
 * puis un nom qui commence par la recherche, puis un mot qui commence par elle, puis le reste.
 */
export function filterCatalog(kind: CatalogKind, query: string, habitat: HabitatFilter = 'all') {
  const q = normalize(query.trim());
  // Sans milieu (`habitat` absent) : un appât qui sert en mer comme en eau douce, montré dans les deux.
  if (!q) return catalogFor(kind).filter((item) => habitat === 'all' || !item.habitat || item.habitat === habitat);

  // On cherche dans les trois langues : « bar », « seabass » ou « القاروص » trouvent la même espèce.
  const names = (item: ReturnType<typeof catalogFor>[number]) => [
    item.name,
    ...(item.aliases ?? []),
    catalogName(item, 'en'),
    catalogName(item, 'ar'),
    item.latinName ?? '',
    ...(item.members ?? []),
  ];
  return catalogFor(kind)
    .map((item, order) => ({ item, order, rank: Math.min(...names(item).map((n) => matchRank(normalize(n), q))) }))
    .filter((r) => r.rank < NO_MATCH)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map((r) => r.item);
}

const NO_MATCH = 4;

/** 0 : identique · 1 : commence par · 2 : un mot commence par · 3 : contient · 4 : rien. */
function matchRank(name: string, q: string): number {
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (name.split(/[\s()'’-]+/).some((word) => word.startsWith(q))) return 2;
  if (name.includes(q)) return 3;
  return NO_MATCH;
}

/**
 * VIEWMODEL de l'écran de choix pendant la CRÉATION d'un spot
 * (espèces OU appâts : même code, paramétré par `kind`).
 * La sélection est écrite directement dans le brouillon du spot.
 */
export function useCatalogPickerViewModel(kind: CatalogKind): CatalogPickerVm {
  const router = useRouter();
  const selectedIds = useSpotDraftStore(selectIds(kind));
  const toggleItem = useSpotDraftStore((s) => s.toggleItem);
  const [query, setQuery] = useState('');
  const [habitat, setHabitat] = useState<HabitatFilter>('sea');
  const { t, language } = useI18n();

  const items = useMemo(
    () => filterCatalog(kind, query, habitat).map((item) => ({
        ...item,
        name: catalogName(item, language),
        selected: selectedIds.includes(item.id),
        locked: false,
      })),
    [kind, query, habitat, selectedIds, language],
  );

  return {
    items,
    query,
    setQuery,
    // Filtre Mer · Eau douce · Tout (Mer par défaut), pour les espèces comme pour les appâts.
    habitat,
    setHabitat,
    countLabel: t('picker.selectedCount', { count: selectedIds.length }),
    confirmLabel: t('common.ok'),
    isSaving: false,
    error: null,
    toggle: (id: string) => toggleItem(kind, id),
    // Reconnaissance par photo : espèces seulement.
    recognize: kind === 'species' ? () => router.push('/nouveau-spot/reconnaissance') : undefined,
    confirm: () => router.back(),
    cancel: () => router.back(),
  };
}
