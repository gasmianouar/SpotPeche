import type { MarketListing, MarketMessage } from '../entities/MarketListing';

/**
 * Contrat d'accès aux annonces.
 * Sur le serveur Supabase s'il est configuré, sinon dans la base du téléphone (seul core/di/container.ts choisit).
 */
export interface MarketListingRepository {
  /** Les annonces, la plus récente d'abord. */
  list(): Promise<MarketListing[]>;
  getById(id: string): Promise<MarketListing | null>;
  /** Nombre d'annonces encore en vente de ce vendeur. */
  countActiveBySeller(sellerId: string): Promise<number>;
  add(listing: MarketListing): Promise<void>;
  markSold(listingId: string, soldAt: number): Promise<void>;
}

/** Contrat d'envoi des messages privés aux vendeurs. */
export interface MarketMessageRepository {
  add(message: MarketMessage): Promise<void>;
}

/** Les annonces gardées de côté (bouton signet). Elles restent sur le téléphone. */
export interface SavedListingRepository {
  listSavedIds(userId: string): Promise<string[]>;
  setSaved(userId: string, listingId: string, saved: boolean): Promise<void>;
}
