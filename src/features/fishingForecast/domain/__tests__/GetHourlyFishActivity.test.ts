import type { Forecast } from '@/features/weather/domain/entities/Weather';
import type { DayByDayForecastRepository } from '@/features/weather/domain/repositories/WeatherRepository';
import type { Coordinates } from '@/shared/domain/Coordinates';

import { anHour, aWeather } from '../../testing/forecastTestData';
import { ACTIVITY_DAYS, GetHourlyFishActivity } from '../usecases/GetHourlyFishActivity';

/** 3 journées entières (0h → 23h). */
function threeDays(): Forecast {
  const base = aWeather();
  const dates = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26'];
  return {
    ...base,
    hourly: dates.slice(0, 3).flatMap((d) => Array.from({ length: 24 }, (_, h) => anHour(`${d}T${String(h).padStart(2, '0')}:00`))),
    daily: dates.map((d) => ({ ...base.daily[0], localDate: d, sunrise: `${d}T08:10`, sunset: `${d}T17:00` })),
  };
}

class FakeRepo implements DayByDayForecastRepository {
  request: { coordinates: Coordinates; days: number } | null = null;
  constructor(private readonly forecast: Forecast) {}
  async getDayByDayForecast(coordinates: Coordinates, days: number) {
    this.request = { coordinates, days };
    return this.forecast;
  }
}

describe('GetHourlyFishActivity', () => {
  it('calcule 3 jours, de 5h à 22h, avec créneaux et facteurs', async () => {
    const repo = new FakeRepo(threeDays());
    const here = { latitude: 48.78, longitude: 2.45 };

    const days = await new GetHourlyFishActivity(repo).execute(here);

    expect(repo.request).toEqual({ coordinates: here, days: ACTIVITY_DAYS });
    expect(days.map((d) => d.localDate)).toEqual(['2026-11-23', '2026-11-24', '2026-11-25']);
    const hours = days[0].forecast.hourly.map((h) => h.localTime.slice(11, 13));
    expect(hours[0]).toBe('05');
    expect(hours[hours.length - 1]).toBe('22');
    expect(hours).toHaveLength(18);
    expect(days[0].forecast.index.score).toBeGreaterThanOrEqual(1);
    expect(days[0].factors.map((f) => f.kind)).toEqual(['pressure', 'sky', 'wind', 'moon']);
    // Aube et crépuscule ressortent comme meilleurs moments.
    expect(days[0].windows.map((w) => w.moment)).toEqual(['dawn', 'dusk']);
  });

  it('ignore un jour sans heures', async () => {
    const forecast = threeDays();
    const days = await new GetHourlyFishActivity(
      new FakeRepo({ ...forecast, hourly: forecast.hourly.filter((h) => !h.localTime.startsWith('2026-11-25')) }),
    ).execute({ latitude: 0, longitude: 0 });
    expect(days).toHaveLength(2);
  });
});
