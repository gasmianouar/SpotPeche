import type { Coordinates } from '@/shared/domain/Coordinates';

/** Une ville trouvée par la recherche (écran Météo). */
export interface City {
  /** Identifiant stable de la source (sert à dédoublonner). */
  readonly id: string;
  readonly name: string;
  /** Région et pays, pour distinguer deux villes du même nom : « Île-de-France, France ». */
  readonly region: string;
  readonly coordinates: Coordinates;
}
