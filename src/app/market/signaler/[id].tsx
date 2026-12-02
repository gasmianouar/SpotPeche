import { useLocalSearchParams } from 'expo-router';

import { ReportScreen } from '@/features/moderation/presentation/ReportScreen';

// Route « /market/signaler/[id] » : signaler une annonce ou bloquer son vendeur.
export default function ListingReportRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ReportScreen subject={{ kind: 'listing', listingId: id }} />;
}
