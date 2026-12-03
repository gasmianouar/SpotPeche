// Configuration Expo : app.json, plus une variante « recette » quand APP_VARIANT=recette.
// La recette est une 2e appli (« Spot Recette », identifiant …spotpeche.recette) installée
// À CÔTÉ de l'appli normale : on teste sans toucher à la version de production.
module.exports = ({ config }) => {
  checkPlayStoreBuild();
  if (process.env.APP_VARIANT !== 'recette') return config;
  return {
    ...config,
    name: 'Spot Recette',
    scheme: 'spotpeche-recette',
    ios: { ...config.ios, bundleIdentifier: `${config.ios.bundleIdentifier}.recette` },
    android: { ...config.android, package: `${config.android.package}.recette` },
  };
};

// Garde-fou de la version Google Play (build EAS « production », sur les serveurs d'Expo) :
// sans serveur Supabase, l'appli publiée tournerait en mode local avec le compte démo.
// La compilation s'arrête alors avec un message clair au lieu de produire une appli inutilisable.
function checkPlayStoreBuild() {
  if (process.env.EAS_BUILD !== 'true' || process.env.EAS_BUILD_PROFILE !== 'production') return;
  const problems = [];
  if (!process.env.EXPO_PUBLIC_SUPABASE_URL) problems.push('EXPO_PUBLIC_SUPABASE_URL est vide');
  if (!process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY) problems.push('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY est vide');
  if (process.env.EXPO_PUBLIC_SKIP_LOGIN) problems.push('EXPO_PUBLIC_SKIP_LOGIN doit être vide');
  if (process.env.APP_VARIANT === 'recette') problems.push('APP_VARIANT=recette : ce serait Spot Recette, pas Spot');
  if (problems.length > 0) {
    throw new Error(
      `Version Google Play refusée : ${problems.join(' ; ')}. ` +
        'Lancez configurer-supabase-production.bat (variables EAS de l’environnement « production »).',
    );
  }
}
