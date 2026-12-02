import type { MarketListing, MarketMessage } from '../domain/entities/MarketListing';
import type {
  MarketListingRepository,
  MarketMessageRepository,
  SavedListingRepository,
} from '../domain/repositories/MarketRepositories';

/** Annonces en mémoire (tests). */
export class InMemoryMarketListingRepository implements MarketListingRepository {
  readonly items = new Map<string, MarketListing>();

  constructor(initial: MarketListing[] = []) {
    for (const listing of initial) this.items.set(listing.id, listing);
  }

  async list(): Promise<MarketListing[]> {
    return [...this.items.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  async getById(id: string): Promise<MarketListing | null> {
    return this.items.get(id) ?? null;
  }

  async countActiveBySeller(sellerId: string): Promise<number> {
    return [...this.items.values()].filter((l) => l.seller.id === sellerId && l.soldAt === null).length;
  }

  async add(listing: MarketListing): Promise<void> {
    this.items.set(listing.id, listing);
  }

  async markSold(listingId: string, soldAt: number): Promise<void> {
    const listing = this.items.get(listingId);
    if (listing) this.items.set(listingId, { ...listing, soldAt });
  }
}

/** Messages en mémoire (tests). */
export class InMemoryMarketMessageRepository implements MarketMessageRepository {
  readonly items: MarketMessage[] = [];

  async add(message: MarketMessage): Promise<void> {
    this.items.push(message);
  }
}

/** Annonces gardées en mémoire (tests). */
export class InMemorySavedListingRepository implements SavedListingRepository {
  private readonly saved = new Set<string>();

  async listSavedIds(userId: string): Promise<string[]> {
    return [...this.saved].filter((key) => key.startsWith(`${userId}|`)).map((key) => key.slice(userId.length + 1));
  }

  async setSaved(userId: string, listingId: string, saved: boolean): Promise<void> {
    const key = `${userId}|${listingId}`;
    if (saved) this.saved.add(key);
    else this.saved.delete(key);
  }
}
