import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Contrat : réduire une photo avant de l'afficher ou de l'envoyer (moins de mémoire, moins de données). */
export interface PhotoCompressor {
  /** Renvoie l'adresse d'une copie réduite. En cas d'échec, la photo d'origine. */
  compress(uri: string): Promise<string>;
}

/** Côté le plus long d'une photo d'annonce : assez net sur un téléphone, environ 150 à 300 Ko. */
const MAX_SIDE = 1280;

/**
 * Implémentation Expo : la photo est réenregistrée en JPEG réduit.
 * Le réencodage retire aussi ses métadonnées, dont la position GPS de l'appareil photo.
 */
export class ExpoPhotoCompressor implements PhotoCompressor {
  async compress(uri: string): Promise<string> {
    try {
      const image = await ImageManipulator.manipulate(uri, { maxWidth: MAX_SIDE, maxHeight: MAX_SIDE }).renderAsync();
      const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7 });
      return saved.uri;
    } catch {
      return uri;
    }
  }
}
