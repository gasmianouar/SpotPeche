import type { DailyForecast, HourlyForecast } from '@/features/weather/domain/entities/Weather';
import type { DayByDayForecastRepository } from '@/features/weather/domain/repositories/WeatherRepository';
import { moonPhase } from '@/features/weather/domain/services/moonPhase';
import type { Coordinates } from '@/shared/domain/Coordinates';

import type { FishingForecast } from '../entities/FishingForecast';
import type { ForecastContext } from '../entities/ForecastContext';
import {
  bestWindowsOf,
  factorsFor,
  FIRST_HOUR,
  LAST_HOUR,
  type ActivityFactor,
  type ActivityWindow,
} from '../services/dayActivity';
import { computeLocalForecast } from '../services/localFishActivityModel';

/** Nombre de jours affichés : aujourd'hui, demain, après-demain. */
export const ACTIVITY_DAYS = 3;

/** L'activité des poissons pour UNE journée, de 5h à 22h. */
export interface DayActivity {
  /** "2026-11-23" */
  readonly localDate: string;
  readonly day: DailyForecast;
  /** Indice, heures (score 0–100) et raisons, par l'algorithme local. */
  readonly forecast: FishingForecast;
  readonly windows: readonly ActivityWindow[];
  readonly factors: readonly ActivityFactor[];
}

/**
 * CAS D'USAGE : « l'activité des poissons heure par heure » (écran ouvert depuis l'indice de pêche).
 *
 * 1. prévisions de 3 journées entières aux coordonnées affichées sur l'écran Météo ;
 * 2. pour chaque jour, les heures de 5h à 22h passent dans l'algorithme local
 *    (lumière, pression, vent, ciel, lune) — instantané, sans quota d'IA ;
 * 3. on en tire les meilleurs créneaux et les facteurs du jour.
 */
export class GetHourlyFishActivity {
  constructor(private readonly forecastRepository: DayByDayForecastRepository) {}

  async execute(coordinates: Coordinates): Promise<DayActivity[]> {
    const weather = await this.forecastRepository.getDayByDayForecast(coordinates, ACTIVITY_DAYS);
    return weather.daily.slice(0, ACTIVITY_DAYS).flatMap((day) => {
      const hours = weather.hourly.filter((h) => h.localTime.startsWith(day.localDate) && isShown(h));
      if (hours.length === 0) return [];
      const moon = moonPhase(noonOf(day.localDate));
      const context: ForecastContext = {
        spotId: '',
        coordinates,
        // Le vent « actuel » des raisons devient le vent moyen de CE jour.
        weather: { current: { ...weather.current, windSpeed: meanWind(hours) }, hourly: hours, daily: [day] },
        moon: { name: moon.name, ageInDays: moon.ageInDays },
        species: [],
        community: {
          activityVotes: { good: 0, medium: 0, none: 0 },
          reliability: { reliable: 0, soSo: 0, wrong: 0 },
        },
      };
      const forecast = computeLocalForecast(context);
      return [
        {
          localDate: day.localDate,
          day,
          forecast,
          windows: bestWindowsOf(forecast.hourly, day),
          factors: factorsFor(hours, day, moon),
        },
      ];
    });
  }
}

function meanWind(hours: readonly HourlyForecast[]): number {
  return Math.round(hours.reduce((sum, h) => sum + h.windSpeed, 0) / hours.length);
}

function isShown(hour: HourlyForecast): boolean {
  const h = Number(hour.localTime.slice(11, 13));
  return h >= FIRST_HOUR && h <= LAST_HOUR;
}

/** Midi du jour (pour la phase de lune de CE jour). */
function noonOf(localDate: string): Date {
  const [y, m, d] = localDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
