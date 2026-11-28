import { useRouter } from 'expo-router';

import { useSpotDraftStore } from '@/features/spots/presentation/create/spotDraftStore';
import { RecognitionScreen } from '@/features/spots/presentation/recognition/RecognitionScreen';

// Route « /reconnaissance » : reconnaître un poisson en photo depuis l'accueil (bouton caméra).
// « Ajouter » ouvre un nouveau spot avec cette espèce déjà cochée.
export default function HomeRecognitionRoute() {
  const router = useRouter();
  return (
    <RecognitionScreen
      onAccept={(speciesId) => {
        const draft = useSpotDraftStore.getState();
        draft.reset();
        draft.addItem('species', speciesId);
        router.replace('/nouveau-spot');
        return 'navigated';
      }}
    />
  );
}
