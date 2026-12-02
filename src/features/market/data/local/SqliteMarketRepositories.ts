import type { DatabaseProvider } from '@/core/database/openDatabase';
import { parseList } from '@/features/spots/data/local/jsonColumns';

import { MAX_LISTING_PHOTOS, type MarketListing, type MarketMessage } from '../../domain/entities/MarketListing';
import type {
  MarketListingRepository,
  MarketMessageRepository,
  SavedListingRepository,
} from '../../domain/repositories/MarketRepositories';

export interface ListingRow {
  id: string;
  seller_id: string;
  seller_name: string | null;
  seller_photo: string | null;
  price_cents: number;
  description: string;
  photos: string | null;
  created_at: number;
  sold_at: number | null;
}

export function rowToListing(row: ListingRow): MarketListing {
  return {
    id: row.id,
    seller: { id: row.seller_id, name: row.seller_name ?? '', photoUrl: row.seller_photo ?? null },
    priceCents: row.price_cents,
    description: row.description,
    photoUris: parseList(row.photos).slice(0, MAX_LISTING_PHOTOS),
    createdAt: row.created_at,
    soldAt: row.sold_at ?? null,
  };
}

const COLUMNS = 'id, seller_id, seller_name, seller_photo, price_cents, description, photos, created_at, sold_at';

/** Annonces gardées dans SQLite (mode local : développement, démo, recette sans serveur). */
export class SqliteMarketListingRepository implements MarketListingRepository {
  constructor(private readonly getDatabase: DatabaseProvider) {}

  async list(): Promise<MarketListing[]> {
    const db = await this.getDatabase();
    const rows = await db.getAllAsync<ListingRow>(`SELECT ${COLUMNS} FROM market_listings ORDER BY created_at DESC LIMIT 200`);
    return rows.map(rowToListing);
  }

  async getById(id: string): Promise<MarketListing | null> {
    const db = await this.getDatabase();
    const row = await db.getFirstAsync<ListingRow>(`SELECT ${COLUMNS} FROM market_listings WHERE id = ?`, id);
    return row ? rowToListing(row) : null;
  }

  async countActiveBySeller(sellerId: string): Promise<number> {
    const db = await this.getDatabase();
    const row = await db.getFirstAsync<{ n: number }>(
      'SELECT COUNT(*) AS n FROM market_listings WHERE seller_id = ? AND sold_at IS NULL',
      sellerId,
    );
    return row?.n ?? 0;
  }

  async add(listing: MarketListing): Promise<void> {
    const db = await this.getDatabase();
    await db.runAsync(
      `INSERT OR REPLACE INTO market_listings (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      listing.id,
      listing.seller.id,
      listing.seller.name,
      listing.seller.photoUrl,
      listing.priceCents,
      listing.description,
      JSON.stringify(listing.photoUris),
      listing.createdAt,
      listing.soldAt,
    );
  }

  async markSold(listingId: string, soldAt: number): Promise<void> {
    const db = await this.getDatabase();
    await db.runAsync('UPDATE market_listings SET sold_at = ? WHERE id = ? AND sold_at IS NULL', soldAt, listingId);
  }
}

/** Messages aux vendeurs gardés dans SQLite (mode local). */
export class SqliteMarketMessageRepository implements MarketMessageRepository {
  constructor(private readonly getDatabase: DatabaseProvider) {}

  async add(message: MarketMessage): Promise<void> {
    const db = await this.getDatabase();
    await db.runAsync(
      `INSERT OR IGNORE INTO market_messages (id, listing_id, sender_id, sender_name, recipient_id, text, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      message.id,
      message.listingId,
      message.senderId,
      message.senderName,
      message.recipientId,
      message.text,
      message.createdAt,
    );
  }
}

/** Annonces gardées de côté : toujours sur le téléphone (rien n'est envoyé au serveur). */
export class SqliteSavedListingRepository implements SavedListingRepository {
  constructor(
    private readonly getDatabase: DatabaseProvider,
    private readonly now: () => number = () => Date.now(),
  ) {}

  async listSavedIds(userId: string): Promise<string[]> {
    const db = await this.getDatabase();
    const rows = await db.getAllAsync<{ listing_id: string }>('SELECT listing_id FROM market_saved WHERE user_id = ?', userId);
    return rows.map((row) => row.listing_id);
  }

  async setSaved(userId: string, listingId: string, saved: boolean): Promise<void> {
    const db = await this.getDatabase();
    if (saved) {
      await db.runAsync(
        'INSERT OR IGNORE INTO market_saved (user_id, listing_id, created_at) VALUES (?, ?, ?)',
        userId,
        listingId,
        this.now(),
      );
    } else {
      await db.runAsync('DELETE FROM market_saved WHERE user_id = ? AND listing_id = ?', userId, listingId);
    }
  }
}
