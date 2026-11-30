import { mapGeocodingResponse, OpenMeteoGeocodingRepository } from '../OpenMeteoGeocodingRepository';

describe('OpenMeteoGeocodingRepository', () => {
  it('appelle le géocodage avec le nom et la langue', async () => {
    const fetchFn = jest.fn(async () => ({ ok: true, json: async () => ({}) }) as Response);
    const result = await new OpenMeteoGeocodingRepository(fetchFn as unknown as typeof fetch).search('Créteil', 'fr');
    expect(result).toEqual([]);
    const url = String((fetchFn.mock.calls[0] as unknown[])[0]);
    expect(url).toContain('geocoding-api.open-meteo.com/v1/search');
    expect(url).toContain('name=Cr%C3%A9teil');
    expect(url).toContain('language=fr');
  });

  it("signale une erreur du serveur", async () => {
    const fetchFn = async () => ({ ok: false, status: 500 }) as Response;
    await expect(new OpenMeteoGeocodingRepository(fetchFn).search('Lyon', 'fr')).rejects.toThrow('500');
  });

  it('transforme le JSON en villes (région et pays)', () => {
    expect(
      mapGeocodingResponse({
        results: [{ id: 3022530, name: 'Créteil', latitude: 48.79, longitude: 2.46, admin1: 'Île-de-France', country: 'France' }],
      }),
    ).toEqual([{ id: '3022530', name: 'Créteil', region: 'Île-de-France, France', coordinates: { latitude: 48.79, longitude: 2.46 } }]);
  });
});
