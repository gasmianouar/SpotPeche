import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useDependencies } from '@/core/di/DependenciesProvider';
import { useI18n } from '@/core/i18n/useI18n';

import type { City } from '../domain/entities/City';
import type { FishingIndex } from '../domain/services/fishingIndex';
import type { LocalWeather } from '../domain/usecases/GetLocalWeather';
import { MIN_QUERY_LENGTH } from '../domain/usecases/SearchCities';

/**
 * L'état de l'écran est une « union discriminée » : un seul champ `status`
 * dit dans quel cas on est, et TypeScript sait quelles données existent
 * dans chaque cas (impossible d'afficher `weather` pendant le chargement).
 */
export type WeatherUiState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; weather: LocalWeather; isRefreshing: boolean };

/** État de la recherche de ville (en haut de l'écran). */
export type CitySearchState =
  | { status: 'idle' }
  | { status: 'searching' }
  | { status: 'results'; cities: readonly City[] }
  | { status: 'error' };

/** Attente après la dernière lettre tapée avant d'interroger le serveur. */
export const SEARCH_DELAY_MS = 350;

/** VIEWMODEL de l'écran Météo. */
export function useWeatherViewModel() {
  const { getLocalWeather, searchCities, getHourlyFishActivity } = useDependencies();
  const { language } = useI18n();
  const router = useRouter();
  const [uiState, setUiState] = useState<WeatherUiState>({ status: 'loading' });
  /** Ville choisie avec la recherche ; null = position GPS. */
  const [city, setCity] = useState<City | null>(null);
  const [query, setQuery] = useState('');
  /** Dernière réponse reçue, avec la recherche à laquelle elle répond. */
  const [answer, setAnswer] = useState<{ query: string; cities: readonly City[] | 'error' } | null>(null);
  const [recentCities, setRecentCities] = useState<readonly City[]>([]);
  const searchId = useRef(0);
  /**
   * Indice du jour calculé par le MÊME modèle que l'écran « Activité des poissons »
   * (lumière, pression, vent, ciel, lune), pour que les deux écrans affichent la même note.
   * Tant qu'il n'est pas arrivé (ou s'il échoue), la carte garde l'indice simple de la météo.
   */
  const [dayIndex, setDayIndex] = useState<{ key: string; index: FishingIndex } | null>(null);
  const isSearchable = query.trim().length >= MIN_QUERY_LENGTH;

  // L'état de la recherche se DÉDUIT de la saisie et de la dernière réponse (pas d'état en double).
  const search: CitySearchState = !isSearchable
    ? { status: 'idle' }
    : answer?.query !== query
      ? { status: 'searching' }
      : answer.cities === 'error'
        ? { status: 'error' }
        : { status: 'results', cities: answer.cities };

  /** Météo de la ville choisie, ou de la position GPS ; l'état n'est changé qu'à la réponse. */
  const load = useCallback(() => {
    (city ? getLocalWeather.executeFor(city) : getLocalWeather.execute())
      .then((weather) => setUiState({ status: 'success', weather, isRefreshing: false }))
      .catch(() =>
        setUiState({
          status: 'error',
          message: 'Impossible de récupérer la météo. Vérifiez votre connexion internet.',
        }),
      );
  }, [getLocalWeather, city]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    searchCities.recent().then(setRecentCities);
  }, [searchCities]);

  const place = uiState.status === 'success' ? uiState.weather.place.coordinates : null;
  const placeKey = place ? `${place.latitude},${place.longitude}` : null;
  useEffect(() => {
    if (!place || !placeKey) return;
    let cancelled = false;
    getHourlyFishActivity
      .execute(place)
      .then((days) => {
        const today = days[0]?.forecast.index;
        if (!cancelled && today) {
          setDayIndex({ key: placeKey, index: { score: today.score, label: today.label, reasons: [...today.reasons] } });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // `place` change d'objet à chaque chargement : la clé suffit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeKey, getHourlyFishActivity]);

  /** L'indice à afficher : celui du modèle complet pour CE lieu, sinon l'indice simple. */
  const fishingIndex =
    uiState.status === 'success'
      ? dayIndex && dayIndex.key === placeKey
        ? dayIndex.index
        : uiState.weather.fishingIndex
      : null;

  /** Recherche « à la frappe », avec un petit délai ; seule la dernière réponse compte. */
  useEffect(() => {
    if (!isSearchable) return;
    const id = ++searchId.current;
    const timer = setTimeout(() => {
      searchCities
        .search(query, language)
        .then((cities) => id === searchId.current && setAnswer({ query, cities }))
        .catch(() => id === searchId.current && setAnswer({ query, cities: 'error' }));
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, isSearchable, language, searchCities]);

  /** « Tirer pour rafraîchir » : on garde l'ancienne météo affichée pendant le chargement. */
  const refresh = useCallback(() => {
    setUiState((s) => (s.status === 'success' ? { ...s, isRefreshing: true } : { status: 'loading' }));
    load();
  }, [load]);

  const selectCity = useCallback(
    (chosen: City) => {
      setQuery('');
      setUiState({ status: 'loading' });
      setCity(chosen);
      searchCities.remember(chosen).then(setRecentCities);
    },
    [searchCities],
  );

  const showMyPosition = useCallback(() => {
    setQuery('');
    setUiState({ status: 'loading' });
    setCity(null);
  }, []);

  /** Indice de pêche → activité des poissons heure par heure, au lieu affiché. */
  const openFishActivity = useCallback(() => {
    if (uiState.status !== 'success') return;
    const { place } = uiState.weather;
    router.push({
      pathname: '/activite-poissons',
      params: {
        lat: String(place.coordinates.latitude),
        lon: String(place.coordinates.longitude),
        name: place.name,
      },
    });
  }, [router, uiState]);

  return {
    uiState,
    fishingIndex,
    refresh,
    city,
    query,
    setQuery,
    search,
    recentCities,
    selectCity,
    showMyPosition,
    openFishActivity,
  };
}
