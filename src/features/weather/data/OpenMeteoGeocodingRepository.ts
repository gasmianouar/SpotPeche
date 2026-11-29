import type { Language } from '@/core/i18n/languages';

import type { City } from '../domain/entities/City';
import type { CitySearchRepository } from '../domain/repositories/CitySearchRepository';

/** Géocodage Open-Meteo : gratuit, sans clé (https://open-meteo.com/en/docs/geocoding-api). */
const BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const MAX_RESULTS = 8;

/** DTO : la forme du JSON renvoyé (on ne garde que ce qui sert). */
export interface GeocodingResponse {
  results?: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }[];
}

export class OpenMeteoGeocodingRepository implements CitySearchRepository {
  constructor(private readonly fetchFn: typeof fetch = fetch) {}

  async search(query: string, language: Language): Promise<City[]> {
    const params = new URLSearchParams({ name: query, count: String(MAX_RESULTS), language, format: 'json' });
    const response = await this.fetchFn(`${BASE_URL}?${params.toString()}`);
    if (!response.ok) throw new Error(`Géocodage Open-Meteo : ${response.status}`);
    return mapGeocodingResponse((await response.json()) as GeocodingResponse);
  }
}

/** MAPPER : JSON → villes du domaine. Fonction pure, testée. */
export function mapGeocodingResponse(dto: GeocodingResponse): City[] {
  return (dto.results ?? []).map((r) => ({
    id: String(r.id),
    name: r.name,
    region: [r.admin1, r.country].filter((part) => part && part !== r.name).join(', '),
    coordinates: { latitude: r.latitude, longitude: r.longitude },
  }));
}
