/** Au plus 3 photos par annonce : moins de mémoire sur le téléphone et moins de stockage sur le serveur. */
export const MAX_LISTING_PHOTOS = 3;
export const LISTING_DESCRIPTION_MIN_LENGTH = 10;
export const LISTING_DESCRIPTION_MAX_LENGTH = 500;
/** Prix maximum : 100 000 €, en centimes. */
export const LISTING_PRICE_MAX_CENTS = 10_000_000;
/** Annonces en vente (pas encore vendues) par personne, au même moment. */
export const MAX_ACTIVE_LISTINGS = 10;
export const MARKET_MESSAGE_MAX_LENGTH = 500;

/** Le vendeur, tel qu'il était au moment de la publication. */
export interface Seller {
  readonly id: string;
  readonly name: string;
  readonly photoUrl: string | null;
}

/** Une annonce du Market : du matériel de pêche vendu par un pêcheur à un autre, en main propre. */
export interface MarketListing {
  readonly id: string;
  readonly seller: Seller;
  /** Prix en centimes d'euro (entier : pas d'erreur d'arrondi). */
  readonly priceCents: number;
  readonly description: string;
  /** 1 à 3 photos : fichiers du téléphone ou adresses du serveur. La première est la photo principale. */
  readonly photoUris: readonly string[];
  /** Date de publication, en millisecondes depuis 1970. */
  readonly createdAt: number;
  /** Date de vente, ou null tant que le matériel est en vente. */
  readonly soldAt: number | null;
}

/** Un message privé envoyé au vendeur depuis une annonce. */
export interface MarketMessage {
  readonly id: string;
  readonly listingId: string;
  readonly senderId: string;
  readonly senderName: string;
  readonly recipientId: string;
  readonly text: string;
  readonly createdAt: number;
}

/**
 * « 65 », « 65,50 », « 65.5 », « 1 200 » → centimes. null si ce n'est pas un prix valable
 * (vide, négatif, plus de 2 décimales, au-delà du maximum).
 */
export function parsePriceCents(text: string): number | null {
  const compact = text.replace(/[\s  €]/g, '').replace(',', '.');
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(compact)) return null;
  const [units, decimals = ''] = compact.split('.');
  const cents = Number(units) * 100 + Number(decimals.padEnd(2, '0'));
  return cents <= LISTING_PRICE_MAX_CENTS ? cents : null;
}
