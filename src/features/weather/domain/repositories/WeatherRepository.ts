import type { Coordinates } from '@/shared/domain/Coordinates';

import type { Forecast } from '../entities/Weather';

/** Contrat de la source météo (aujourd'hui Open-Meteo, demain une autre). */
export interface WeatherRepository {
  getForecast(coordinates: Coordinates): Promise<Forecast>;
}

/**
 * Prévisions de journées ENTIÈRES (de minuit à minuit), pour l'activité des poissons
 * heure par heure sur plusieurs jours. Séparé de WeatherRepository (I de SOLID) :
 * les écrans qui n'en ont pas besoin n'en dépendent pas.
 */
export interface DayByDayForecastRepository {
  /** `hourly` commence à 00:00 aujourd'hui et couvre `days` jours. */
  getDayByDayForecast(coordinates: Coordinates, days: number): Promise<Forecast>;
}
