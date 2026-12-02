import { formatListingDate, formatPrice } from '../marketFormat';

describe('formatPrice', () => {
  it('écrit le prix à la française, en anglais et en arabe', () => {
    expect(formatPrice(6500, 'fr')).toBe('65 €');
    expect(formatPrice(120050, 'fr')).toBe('1 200,50 €');
    expect(formatPrice(6550, 'en')).toBe('€65.50');
    expect(formatPrice(120000, 'en')).toBe('€1,200');
    expect(formatPrice(0, 'ar')).toBe('0 €');
  });
});

describe('formatListingDate', () => {
  const now = new Date(2026, 11, 2, 11, 0);

  it('à l’instant, aujourd’hui avec l’heure, puis le jour', () => {
    expect(formatListingDate(now.getTime() - 10_000, 'fr', now)).toBe('À l’instant');
    expect(formatListingDate(new Date(2026, 11, 2, 7, 40).getTime(), 'fr', now)).toBe('Aujourd’hui · 07:40');
    expect(formatListingDate(new Date(2026, 10, 23).getTime(), 'fr', now)).toBe('23 nov.');
    expect(formatListingDate(new Date(2025, 10, 23).getTime(), 'en', now)).toBe('Nov 23, 2025');
  });
});
