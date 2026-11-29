import { filterCatalog } from '../useCatalogPickerViewModel';

describe('filterCatalog', () => {
  it('ne montre que les espèces marines avec le filtre « Mer »', () => {
    const items = filterCatalog('species', '', 'sea');
    expect(items.length).toBeGreaterThanOrEqual(45);
    items.forEach((i) => expect(i.habitat).toBe('sea'));
  });

  it('ne montre que les 8 espèces d’eau douce avec le filtre « Eau douce »', () => {
    expect(filterCatalog('species', '', 'fresh')).toHaveLength(8);
  });

  it('« Tout » montre les 60 espèces', () => {
    expect(filterCatalog('species', '', 'all')).toHaveLength(60);
  });

  it('une recherche par nom cherche dans tous les milieux', () => {
    expect(filterCatalog('species', 'brochet', 'sea').map((i) => i.id)).toEqual(['brochet']);
  });

  it('trouve un groupe par le nom latin d’un de ses membres', () => {
    expect(filterCatalog('species', 'chelon', 'all').map((i) => i.id)).toEqual(['mulet']);
  });

  it('ignore le milieu pour les appâts', () => {
    expect(filterCatalog('bait', '', 'sea')).toHaveLength(8);
  });

  it('« dorade » trouve la daurade royale en premier, puis le griset (dorade grise)', () => {
    expect(filterCatalog('species', 'dorade', 'sea').map((i) => i.id)).toEqual(['daurade', 'griset']);
    expect(filterCatalog('species', 'Dorade', 'all').map((i) => i.id)[0]).toBe('daurade');
  });

  it('« daurade » trouve aussi les deux', () => {
    expect(filterCatalog('species', 'daurade', 'all').map((i) => i.id)).toEqual(['daurade', 'griset']);
  });

  it('trouve une espèce par un autre nom courant', () => {
    expect(filterCatalog('species', 'morue', 'all').map((i) => i.id)).toEqual(['cabillaud']);
    expect(filterCatalog('species', 'carrelet', 'all').map((i) => i.id)).toEqual(['plie']);
    expect(filterCatalog('species', 'encornet', 'all').map((i) => i.id)).toEqual(['calmar']);
  });

  it('classe les noms qui commencent par la recherche avant ceux qui la contiennent', () => {
    const ids = filterCatalog('species', 'sar', 'all').map((i) => i.id);
    expect(ids.slice(0, 4)).toEqual(['sar', 'sar-tete-noire', 'sar-tambour', 'sar-museau-pointu']);
  });
});
