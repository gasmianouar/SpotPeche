import type { Language } from '@/core/i18n/languages';

import type { City } from '../entities/City';

/** Contrat de la recherche de ville par son nom (aujourd'hui le géocodage Open-Meteo). */
export interface CitySearchRepository {
  search(query: string, language: Language): Promise<City[]>;
}

/** Les dernières villes choisies, gardées sur le téléphone. */
export interface RecentCitiesRepository {
  list(): Promise<City[]>;
  save(cities: readonly City[]): Promise<void>;
}
