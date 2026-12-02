import { Stack } from 'expo-router';

/**
 * Market : une pile d'écrans à part.
 *   /market              → les annonces
 *   /market/vendre       → détail du matériel à vendre (prix, 3 photos, description)
 *   /market/signaler/:id → signaler l'annonce ou bloquer le vendeur
 */
export default function MarketLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
