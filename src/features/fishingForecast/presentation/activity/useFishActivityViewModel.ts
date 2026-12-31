import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { useDependencies } from '@/core/di/DependenciesProvider';
import type { Coordinates } from '@/shared/domain/Coordinates';

import type { DayActivity } from '../../domain/usecases/GetHourlyFishActivity';

export type FishActivityUiState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'noPlace' }
  | { status: 'success'; days: readonly DayActivity[] };

/** VIEWMODEL de l'écran « Activité des poissons heure par heure ». */
export function useFishActivityViewModel(coordinates: Coordinates | null) {
  const { getHourlyFishActivity } = useDependencies();
  const router = useRouter();
  const [loaded, setLoaded] = useState<FishActivityUiState>({ status: 'loading' });
  const [dayIndex, setDayIndex] = useState(0);
  const latitude = coordinates?.latitude;
  const longitude = coordinates?.longitude;

  const hasPlace = latitude !== undefined && longitude !== undefined;

  /** Calcule les 3 jours ; l'état n'est changé qu'à la réponse. */
  const fetchDays = useCallback(() => {
    if (latitude === undefined || longitude === undefined) return;
    getHourlyFishActivity
      .execute({ latitude, longitude })
      .then((days) => setLoaded(days.length ? { status: 'success', days } : { status: 'error' }))
      .catch(() => setLoaded({ status: 'error' }));
  }, [getHourlyFishActivity, latitude, longitude]);

  useEffect(() => {
    fetchDays();
  }, [fetchDays]);

  const retry = useCallback(() => {
    setLoaded({ status: 'loading' });
    fetchDays();
  }, [fetchDays]);

  // Sans coordonnées valides dans le lien : on invite à choisir un lieu dans Météo (ce n'est pas un problème de réseau).
  const uiState: FishActivityUiState = hasPlace ? loaded : { status: 'noPlace' };

  const selectedDay = uiState.status === 'success' ? (uiState.days[dayIndex] ?? uiState.days[0]) : null;

  return { uiState, dayIndex, selectDay: setDayIndex, selectedDay, retry, back: () => router.back(), openWeather: () => router.replace('/meteo') };
}
