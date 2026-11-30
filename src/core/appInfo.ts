import Constants from 'expo-constants';

/**
 * Version de l'appli, lue dans la configuration Expo (app.json → "version").
 * isTestBuild : vrai pour « Spot Recette » (APP_VARIANT=recette dans app.config.js).
 */
export function getAppInfo(): { version: string; isTestBuild: boolean } {
  const config = Constants.expoConfig;
  return {
    version: config?.version ?? '?',
    isTestBuild: config?.android?.package?.endsWith('.recette') === true || config?.name === 'Spot Recette',
  };
}
