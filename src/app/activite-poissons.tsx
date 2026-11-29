import { useLocalSearchParams } from 'expo-router';

import { FishActivityScreen } from '@/features/fishingForecast/presentation/activity/FishActivityScreen';

// Route « /activite-poissons?lat=…&lon=…&name=… » : ouverte depuis l'indice de pêche de l'écran Météo.
export default function FishActivityRoute() {
  const { lat, lon, name } = useLocalSearchParams<{ lat?: string; lon?: string; name?: string }>();
  const latitude = Number(lat);
  const longitude = Number(lon);
  const coordinates = Number.isFinite(latitude) && Number.isFinite(longitude) && lat && lon ? { latitude, longitude } : null;
  return <FishActivityScreen coordinates={coordinates} placeName={name ?? ''} />;
}
