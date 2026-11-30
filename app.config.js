// Configuration Expo : app.json, plus une variante « recette » quand APP_VARIANT=recette.
// La recette est une 2e appli (« Spot Recette », identifiant …spotpeche.recette) installée
// À CÔTÉ de l'appli normale : on teste sans toucher à la version de production.
module.exports = ({ config }) => {
  if (process.env.APP_VARIANT !== 'recette') return config;
  return {
    ...config,
    name: 'Spot Recette',
    scheme: 'spotpeche-recette',
    ios: { ...config.ios, bundleIdentifier: `${config.ios.bundleIdentifier}.recette` },
    android: { ...config.android, package: `${config.android.package}.recette` },
  };
};
