import type { DailyForecast, HourlyForecast, WeatherCondition } from '@/features/weather/domain/entities/Weather';
import type { MoonPhaseName } from '@/features/weather/domain/services/moonPhase';

import type { HourlyActivity } from '../entities/FishingForecast';

/** Heures affichées sur l'écran « Activité des poissons » : de 5h à 22h. */
export const FIRST_HOUR = 5;
export const LAST_HOUR = 22;

export type WindowStrength = 'veryGood' | 'good' | 'medium';
/** Ce qui explique un créneau (lever, coucher du soleil, ou rien de particulier). */
export type WindowMoment = 'dawn' | 'dusk' | 'day';

export interface ActivityWindow {
  /** Heures locales "2026-11-23T17:00" (fin exclue). */
  readonly start: string;
  readonly end: string;
  readonly peakScore: number;
  readonly strength: WindowStrength;
  readonly moment: WindowMoment;
}

export type FactorEffect = 'good' | 'neutral' | 'bad';
export type PressureTrend = 'stable' | 'slowDrop' | 'strongDrop' | 'rise' | 'strongRise';

/** Ce qui influence l'activité ce jour-là (valeurs brutes : l'écran les met en mots). */
export type ActivityFactor =
  | { readonly kind: 'pressure'; readonly hPa: number; readonly trend: PressureTrend; readonly effect: FactorEffect }
  | { readonly kind: 'sky'; readonly condition: WeatherCondition; readonly effect: FactorEffect }
  | { readonly kind: 'wind'; readonly maxKmh: number; readonly effect: FactorEffect }
  | { readonly kind: 'moon'; readonly name: MoonPhaseName; readonly effect: FactorEffect };

const GOOD_SCORE = 65;
const VERY_GOOD_SCORE = 80;
const MAX_WINDOWS = 2;

/**
 * Les MEILLEURS CRÉNEAUX : suites d'heures « 🤩 » (score ≥ 65), les 2 plus fortes,
 * dans l'ordre de la journée. Sans heure 🤩, la meilleure heure si elle est correcte (≥ 50).
 */
export function bestWindowsOf(hourly: readonly HourlyActivity[], day?: DailyForecast): ActivityWindow[] {
  const runs: HourlyActivity[][] = [];
  let run: HourlyActivity[] = [];
  for (const hour of hourly) {
    if (hour.score >= GOOD_SCORE) run.push(hour);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);

  if (runs.length === 0) {
    const best = [...hourly].sort((a, b) => b.score - a.score)[0];
    if (!best || best.score < 50) return [];
    runs.push([best]);
  }

  return runs
    .map((r) => toWindow(r, day))
    .sort((a, b) => b.peakScore - a.peakScore)
    .slice(0, MAX_WINDOWS)
    .sort((a, b) => a.start.localeCompare(b.start));
}

function toWindow(run: readonly HourlyActivity[], day?: DailyForecast): ActivityWindow {
  const peakScore = Math.max(...run.map((h) => h.score));
  const start = run[0].localTime;
  const end = addOneHour(run[run.length - 1].localTime);
  return {
    start,
    end,
    peakScore,
    strength: peakScore >= VERY_GOOD_SCORE ? 'veryGood' : peakScore >= GOOD_SCORE ? 'good' : 'medium',
    moment: momentOf(start, end, day),
  };
}

/** Le créneau touche-t-il le lever ou le coucher du soleil (à 1 h près) ? */
function momentOf(start: string, end: string, day?: DailyForecast): WindowMoment {
  if (!day) return 'day';
  const from = minutesOf(start) - 60;
  const to = minutesOf(end) + 60;
  const sunrise = minutesOf(day.sunrise);
  const sunset = minutesOf(day.sunset);
  if (sunrise >= from && sunrise <= to) return 'dawn';
  if (sunset >= from && sunset <= to) return 'dusk';
  return 'day';
}

/** Les 4 facteurs du jour : pression, ciel, vent, lune. */
export function factorsFor(
  hours: readonly HourlyForecast[],
  day: DailyForecast,
  moon: { name: MoonPhaseName; ageInDays: number },
): ActivityFactor[] {
  const factors: ActivityFactor[] = [];
  if (hours.length > 0) {
    const first = hours[0].pressure;
    const last = hours[hours.length - 1].pressure;
    const mean = hours.reduce((sum, h) => sum + h.pressure, 0) / hours.length;
    const trend = pressureTrend(last - first);
    factors.push({
      kind: 'pressure',
      hPa: Math.round(mean),
      trend,
      effect: trend === 'stable' || trend === 'slowDrop' ? 'good' : trend === 'rise' ? 'neutral' : 'bad',
    });
  }
  factors.push({ kind: 'sky', condition: day.condition, effect: skyEffect(day.condition) });
  if (hours.length > 0) {
    const maxKmh = Math.round(Math.max(...hours.map((h) => h.windSpeed)));
    factors.push({ kind: 'wind', maxKmh, effect: maxKmh > 30 ? 'bad' : maxKmh >= 5 && maxKmh <= 20 ? 'good' : 'neutral' });
  }
  factors.push({ kind: 'moon', name: moon.name, effect: isNewOrFullMoon(moon.ageInDays) ? 'good' : 'neutral' });
  return factors;
}

/** Variation de pression sur la journée (5h → 22h). */
function pressureTrend(delta: number): PressureTrend {
  if (delta < -6) return 'strongDrop';
  if (delta <= -2) return 'slowDrop';
  if (delta < 2) return 'stable';
  if (delta <= 6) return 'rise';
  return 'strongRise';
}

function skyEffect(condition: WeatherCondition): FactorEffect {
  if (condition === 'storm' || condition === 'snow') return 'bad';
  if (condition === 'clear' || condition === 'fog') return 'neutral';
  return 'good'; // couvert, éclaircies, bruine, pluie
}

const SYNODIC_MONTH = 29.53;
function isNewOrFullMoon(ageInDays: number): boolean {
  const fromNew = Math.min(ageInDays, SYNODIC_MONTH - ageInDays);
  return fromNew <= 2 || Math.abs(ageInDays - SYNODIC_MONTH / 2) <= 2;
}

/** "2026-11-23T17:05" → 1025 minutes depuis minuit. */
function minutesOf(localDateTime: string): number {
  const [h, m] = localDateTime.slice(11, 16).split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function addOneHour(localDateTime: string): string {
  const hour = Number(localDateTime.slice(11, 13)) + 1;
  return `${localDateTime.slice(0, 11)}${String(hour % 24).padStart(2, '0')}:00`;
}
