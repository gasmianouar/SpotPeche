import type { HourlyActivity } from '../entities/FishingForecast';
import { bestWindowsOf, factorsFor } from '../services/dayActivity';
import { anHour, aWeather } from '../../testing/forecastTestData';

const hour = (h: number, score: number): HourlyActivity => ({
  localTime: `2026-11-23T${String(h).padStart(2, '0')}:00`,
  score,
  level: score >= 65 ? 'good' : 'medium',
});
const DAY = aWeather().daily[0]; // lever 08:10, coucher 17:00

describe('bestWindowsOf', () => {
  it('garde les 2 meilleures suites d’heures 🤩, dans l’ordre de la journée', () => {
    const hourly = [hour(7, 70), hour(8, 85), hour(9, 40), hour(12, 66), hour(13, 30), hour(16, 90), hour(17, 75)];
    const windows = bestWindowsOf(hourly, DAY);
    expect(windows.map((w) => [w.start.slice(11), w.end.slice(11), w.strength, w.moment])).toEqual([
      ['07:00', '09:00', 'veryGood', 'dawn'],
      ['16:00', '18:00', 'veryGood', 'dusk'],
    ]);
  });

  it('sans heure 🤩 : la meilleure heure si elle est correcte, sinon rien', () => {
    expect(bestWindowsOf([hour(12, 55), hour(13, 40)], DAY)).toEqual([
      expect.objectContaining({ start: '2026-11-23T12:00', end: '2026-11-23T13:00', strength: 'medium', moment: 'day' }),
    ]);
    expect(bestWindowsOf([hour(12, 30)], DAY)).toEqual([]);
  });
});

describe('factorsFor', () => {
  it('pression stable, ciel couvert, brise et lune ordinaire', () => {
    const hours = [anHour('2026-11-23T05:00'), anHour('2026-11-23T22:00', { windSpeed: 14 })];
    expect(factorsFor(hours, DAY, { name: 'Premier quartier', ageInDays: 7 })).toEqual([
      { kind: 'pressure', hPa: 1015, trend: 'stable', effect: 'good' },
      { kind: 'sky', condition: 'overcast', effect: 'good' },
      { kind: 'wind', maxKmh: 14, effect: 'good' },
      { kind: 'moon', name: 'Premier quartier', effect: 'neutral' },
    ]);
  });

  it('forte baisse de pression, vent fort et pleine lune', () => {
    const hours = [anHour('2026-11-23T05:00', { pressure: 1020 }), anHour('2026-11-23T22:00', { pressure: 1010, windSpeed: 40 })];
    const factors = factorsFor(hours, { ...DAY, condition: 'storm' }, { name: 'Pleine lune', ageInDays: 14.8 });
    expect(factors.map((f) => f.effect)).toEqual(['bad', 'bad', 'bad', 'good']);
  });
});
