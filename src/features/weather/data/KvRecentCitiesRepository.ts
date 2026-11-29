import Storage from 'expo-sqlite/kv-store';

import type { City } from '../domain/entities/City';
import type { RecentCitiesRepository } from '../domain/repositories/CitySearchRepository';

const KEY = 'spot.weather.recentCities';

/** Villes récentes, gardées en JSON dans le stockage clé-valeur d'expo-sqlite (comme la langue). */
export class KvRecentCitiesRepository implements RecentCitiesRepository {
  async list(): Promise<City[]> {
    const value = await Storage.getItemAsync(KEY);
    if (!value) return [];
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter(isCity) : [];
    } catch {
      return [];
    }
  }

  async save(cities: readonly City[]): Promise<void> {
    await Storage.setItemAsync(KEY, JSON.stringify(cities));
  }
}

function isCity(value: unknown): value is City {
  const c = value as City;
  return (
    typeof c?.id === 'string' &&
    typeof c.name === 'string' &&
    typeof c.coordinates?.latitude === 'number' &&
    typeof c.coordinates?.longitude === 'number'
  );
}
