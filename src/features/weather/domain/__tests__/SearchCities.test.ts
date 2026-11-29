import type { City } from '../entities/City';
import type { CitySearchRepository, RecentCitiesRepository } from '../repositories/CitySearchRepository';
import { MAX_RECENT_CITIES, normalizeCityName, SearchCities } from '../usecases/SearchCities';

const city = (id: string, name: string): City => ({ id, name, region: 'France', coordinates: { latitude: 48, longitude: 2 } });
const CRETEIL = city('1', 'Créteil');
const LYON = city('2', 'Lyon');

class FakeSearch implements CitySearchRepository {
  queries: string[] = [];
  constructor(private readonly results: City[]) {}
  async search(query: string) {
    this.queries.push(query);
    return this.results;
  }
}

class FakeRecent implements RecentCitiesRepository {
  constructor(public cities: City[] = []) {}
  async list() {
    return this.cities;
  }
  async save(cities: readonly City[]) {
    this.cities = [...cities];
  }
}

describe('SearchCities', () => {
  it('ignore les recherches trop courtes', async () => {
    const search = new FakeSearch([LYON]);
    expect(await new SearchCities(search, new FakeRecent()).search(' l ', 'fr')).toEqual([]);
    expect(search.queries).toEqual([]);
  });

  it('met les villes récentes correspondantes en premier, sans accents ni doublons', async () => {
    const search = new FakeSearch([city('9', 'Creil'), CRETEIL]);
    const result = await new SearchCities(search, new FakeRecent([CRETEIL, LYON])).search('cre', 'fr');
    expect(result.map((c) => c.name)).toEqual(['Créteil', 'Creil']);
  });

  it('retient la ville choisie en tête, sans doublon, 5 au maximum', async () => {
    const recent = new FakeRecent(Array.from({ length: MAX_RECENT_CITIES }, (_, i) => city(String(10 + i), `Ville ${i}`)));
    const useCase = new SearchCities(new FakeSearch([]), recent);
    await useCase.remember(LYON);
    const next = await useCase.remember(LYON);
    expect(next[0]).toBe(LYON);
    expect(next.filter((c) => c.id === LYON.id)).toHaveLength(1);
    expect(next).toHaveLength(MAX_RECENT_CITIES);
  });

  it('un stockage illisible donne une liste vide', async () => {
    const broken: RecentCitiesRepository = { list: () => Promise.reject(new Error('KO')), save: async () => undefined };
    expect(await new SearchCities(new FakeSearch([]), broken).recent()).toEqual([]);
  });

  it('normalise les noms', () => {
    expect(normalizeCityName('  Île-de-FRANCE ')).toBe('ile-de-france');
  });
});
