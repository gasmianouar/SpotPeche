import { BAIT_CATALOG, SPECIES_CATALOG } from '../../../domain/entities/Catalog';
import { BAIT_PHOTO_CREDITS, BAIT_PHOTOS } from '../baitPhotos';
import { catalogPhoto } from '../catalogImages';
import { SPECIES_PHOTO_CREDITS, SPECIES_PHOTOS } from '../speciesPhotos';

describe('photos des espèces', () => {
  it('chaque espèce du catalogue a sa photo et son crédit', () => {
    SPECIES_CATALOG.forEach((s) => {
      expect(SPECIES_PHOTOS[s.id]).toBeDefined();
      expect(SPECIES_PHOTO_CREDITS.find((c) => c.id === s.id)).toBeDefined();
    });
  });

  it('seulement des licences libres, utilisables gratuitement même dans une appli payante', () => {
    SPECIES_PHOTO_CREDITS.forEach((c) => {
      expect(['cc0', 'cc-by', 'cc-by-sa']).toContain(c.license);
      expect(c.attribution).not.toMatch(/NC|ND/);
      expect(c.url).toMatch(/^https:\/\/www\.inaturalist\.org\/observations\/\d+$/);
    });
  });

  it('chaque appât a sa photo et son crédit, sauf la mitraillette qui garde son dessin', () => {
    BAIT_CATALOG.forEach((b) => {
      const expected = b.id !== 'mitraillette';
      expect(!!BAIT_PHOTOS[b.id]).toBe(expected);
      expect(!!BAIT_PHOTO_CREDITS.find((c) => c.id === b.id)).toBe(expected);
    });
    expect(catalogPhoto('bait', 'bibi')).toBeDefined();
    expect(catalogPhoto('bait', 'mitraillette')).toBeUndefined();
  });

  it('appâts : licences libres uniquement (domaine public, CC0, CC BY, CC BY-SA)', () => {
    BAIT_PHOTO_CREDITS.forEach((c) => {
      expect(c.license).toMatch(/^(cc0|cc-by|cc-by-sa|CC0|Public domain|CC BY(-SA)? [0-9.]+)$/);
      expect(c.license).not.toMatch(/NC|ND/);
      expect(c.url).toMatch(/^https:\/\//);
    });
  });
});
