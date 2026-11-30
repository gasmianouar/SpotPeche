import type { Language } from '@/core/i18n/languages';

import type { City } from '../entities/City';
import type { CitySearchRepository, RecentCitiesRepository } from '../repositories/CitySearchRepository';

/** Nombre de villes récentes gardées. */
export const MAX_RECENT_CITIES = 5;
/** En dessous, on ne lance pas de recherche (trop de résultats). */
export const MIN_QUERY_LENGTH = 2;

/** « Créteil » → « creteil » : comparaison sans accents ni majuscules. */
export function normalizeCityName(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * CAS D'USAGE : chercher une ville et retenir les dernières choisies.
 *
 * - Les villes récentes qui correspondent passent en premier (sans accents : « creteil » trouve « Créteil »).
 * - Puis les résultats de la source, sans doublons.
 */
export class SearchCities {
  constructor(
    private readonly searchRepository: CitySearchRepository,
    private readonly recentRepository: RecentCitiesRepository,
  ) {}

  async search(query: string, language: Language): Promise<City[]> {
    const wanted = normalizeCityName(query);
    if (wanted.length < MIN_QUERY_LENGTH) return [];
    const [recent, found] = await Promise.all([
      this.recent(),
      this.searchRepository.search(query.trim(), language),
    ]);
    const matchingRecent = recent.filter((c) => normalizeCityName(c.name).startsWith(wanted));
    const seen = new Set(matchingRecent.map((c) => c.id));
    return [...matchingRecent, ...found.filter((c) => !seen.has(c.id))];
  }

  /** Les villes récentes, la plus récente en premier. Un stockage illisible donne une liste vide. */
  async recent(): Promise<City[]> {
    return this.recentRepository.list().catch(() => []);
  }

  /** Mémorise la ville choisie (en tête, sans doublon, 5 au maximum). */
  async remember(city: City): Promise<City[]> {
    const recent = await this.recent();
    const next = [city, ...recent.filter((c) => c.id !== city.id)].slice(0, MAX_RECENT_CITIES);
    await this.recentRepository.save(next).catch(() => undefined);
    return next;
  }
}
