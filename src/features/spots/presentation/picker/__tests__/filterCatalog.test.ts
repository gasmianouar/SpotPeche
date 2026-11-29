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

  it('appâts : la mer d’abord, et le filtre « Mer » montre aussi les appâts qui servent partout', () => {
    const sea = filterCatalog('bait', '', 'sea').map((i) => i.id);
    expect(sea[0]).toBe('bibi');
    expect(sea).toEqual(expect.arrayContaining(['americain', 'crevette', 'turlutte', 'shad', 'spoon']));
    expect(sea).not.toContain('boilie');
    const fresh = filterCatalog('bait', '', 'fresh').map((i) => i.id);
    expect(fresh).toEqual(expect.arrayContaining(['worm', 'maggot', 'corn', 'boilie', 'fly', 'shad']));
    expect(fresh).not.toContain('bibi');
    expect(filterCatalog('bait', '', 'all').length).toBeGreaterThanOrEqual(25);
  });

  it('trouve les appâts de mer par leur nom ou un autre nom courant', () => {
    expect(filterCatalog('bait', 'bibi', 'fresh').map((i) => i.id)).toEqual(['bibi']);
    expect(filterCatalog('bait', 'Bibi', 'sea').map((i) => i.id)).toEqual(['bibi']);
    expect(filterCatalog('bait', 'ver de sable', 'all').map((i) => i.id)).toEqual(['arenicole']);
    expect(filterCatalog('bait', 'sabiki', 'all').map((i) => i.id)).toEqual(['mitraillette']);
    expect(filterCatalog('bait', 'ver', 'all').map((i) => i.id)).toEqual(
      expect.arrayContaining(['americain', 'dure', 'arenicole', 'worm']),
    );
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
