import { DEFAULT_POSITION, type LocationService, type PlaceNameResolver } from '@/core/location/LocationService';

import type { City } from '../entities/City';
import type { Forecast, Place } from '../entities/Weather';
import type { WeatherRepository } from '../repositories/WeatherRepository';
import { computeFishingIndex, type FishingIndex } from '../services/fishingIndex';
import { moonPhase, type MoonPhaseName } from '../services/moonPhase';

export interface LocalWeather {
  readonly place: Place;
  readonly forecast: Forecast;
  readonly fishingIndex: FishingIndex;
  readonly moonPhase: MoonPhaseName;
}

/**
 * CAS D'USAGE : « la météo là où je suis ».
 *
 * 1. position GPS (ou position par défaut si refusée) ;
 * 2. nom de la ville correspondante ;
 * 3. prévisions pour ces coordonnées ;
 * 4. calculs métier : indice de pêche et phase de lune.
 *
 * Les étapes 2 et 3 partent en parallèle (Promise.all) : l'écran s'affiche plus vite.
 */
/** Nom affiché quand la ville est inconnue (traduit par l'écran). */
export const CURRENT_POSITION_NAME = 'Position actuelle';

export class GetLocalWeather {
  constructor(
    private readonly locationService: LocationService,
    private readonly placeNameResolver: PlaceNameResolver,
    private readonly weatherRepository: WeatherRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(): Promise<LocalWeather> {
    const gpsPosition = await this.locationService.getCurrentPosition().catch(() => null);
    const coordinates = gpsPosition ?? DEFAULT_POSITION;

    const [cityName, forecast] = await Promise.all([
      this.placeNameResolver.getCityName(coordinates),
      this.weatherRepository.getForecast(coordinates),
    ]);

    return this.withAnalysis({ name: cityName ?? CURRENT_POSITION_NAME, coordinates, isFallback: gpsPosition === null }, forecast);
  }

  /** La météo d'une ville choisie avec la recherche (sans GPS). */
  async executeFor(city: City): Promise<LocalWeather> {
    const forecast = await this.weatherRepository.getForecast(city.coordinates);
    return this.withAnalysis({ name: city.name, coordinates: city.coordinates, isFallback: false }, forecast);
  }

  private withAnalysis(place: Place, forecast: Forecast): LocalWeather {
    return {
      place,
      forecast,
      fishingIndex: computeFishingIndex(forecast),
      moonPhase: moonPhase(this.now()).name,
    };
  }
}
