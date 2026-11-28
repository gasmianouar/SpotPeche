import { reloadAppAsync } from 'expo';
import { I18nManager } from 'react-native';

import { isRtl, type Language } from './languages';

/**
 * Sens de lecture de TOUTE l'app (arabe : de droite à gauche).
 * Android et iOS retournent alors la mise en page (lignes, marges, flèches) tout seuls.
 *
 * - Le sens est TOUJOURS réenregistré : Android/iOS le gardent d'un lancement à l'autre, et un ancien
 *   « droite à gauche » resté enregistré inverserait l'app en français (menu à droite, « + » à gauche).
 * - Le changement ne s'applique qu'au redémarrage : on relance l'app avec reloadAppAsync, qui marche
 *   aussi en version de production (DevSettings.reload ne fait rien hors développement).
 * @returns true si l'app va redémarrer.
 */
export function applyLayoutDirection(language: Language): boolean {
  const rtl = isRtl(language);
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  if (I18nManager.isRTL === rtl) return false;
  reloadAppAsync('Changement du sens de lecture').catch(() => undefined);
  return true;
}
