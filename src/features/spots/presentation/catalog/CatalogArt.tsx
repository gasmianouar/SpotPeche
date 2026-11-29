import { Image, StyleSheet, type ImageStyle, type StyleProp } from 'react-native';

import type { CatalogKind } from '../../domain/entities/Catalog';
import { catalogImage, catalogPhoto } from './catalogImages';

interface Props {
  kind: CatalogKind;
  id: string;
  /** Taille du DESSIN (appâts, ou espèce sans photo). Une photo, elle, remplit tout son cadre. */
  drawingStyle: StyleProp<ImageStyle>;
}

/**
 * Image d'une espèce ou d'un appât : la vraie photo si elle existe (recadrée pour remplir le cadre),
 * sinon le dessin. Le cadre parent doit avoir `overflow: 'hidden'` pour garder ses coins arrondis.
 */
export function CatalogArt({ kind, id, drawingStyle }: Props) {
  const photo = catalogPhoto(kind, id);
  if (photo) return <Image source={photo} style={styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />;
  return <Image source={catalogImage(kind, id)} style={drawingStyle} resizeMode="contain" />;
}

const styles = StyleSheet.create({
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
