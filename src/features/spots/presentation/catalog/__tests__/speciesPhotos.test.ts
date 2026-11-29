import { SPECIES_CATALOG } from '../../../domain/entities/Catalog';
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

  it('pas de photo pour les appâts (on garde les dessins)', () => {
    expect(catalogPhoto('bait', 'worm')).toBeUndefined();
    expect(catalogPhoto('species', 'daurade')).toBeDefined();
  });
});
