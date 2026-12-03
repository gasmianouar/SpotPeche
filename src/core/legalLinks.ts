import { Linking } from 'react-native';

/**
 * Pages légales publiques (exigées par Google Play), servies par le serveur Cloudflare de Spot
 * (server/fish-activity-agent/src/legal.ts). Mêmes adresses à déclarer dans la Play Console.
 */
const LEGAL_SITE = 'https://spot-fish-agent.anouargasmi.workers.dev';

export const LEGAL_LINKS = {
  privacy: `${LEGAL_SITE}/confidentialite`,
  terms: `${LEGAL_SITE}/conditions`,
  deleteAccount: `${LEGAL_SITE}/suppression-compte`,
} as const;

export type LegalPage = keyof typeof LEGAL_LINKS;

/** Ouvre la page dans le navigateur du téléphone (une erreur réseau ne doit pas faire planter l'écran). */
export function openLegalPage(page: LegalPage): void {
  Linking.openURL(LEGAL_LINKS[page]).catch(() => undefined);
}
