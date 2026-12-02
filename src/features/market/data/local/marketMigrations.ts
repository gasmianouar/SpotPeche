import type { Migration } from '@/core/database/migrations';

/**
 * Base : Market (version 9).
 * La base n'a qu'un seul compteur : 1-4 et 7 pour les spots, 5 la prévision, 6 le quota gratuit, 8 la modération.
 */
export const MARKET_MIGRATIONS: Migration[] = [
  {
    version: 9,
    description: 'Market : annonces, messages aux vendeurs, annonces gardées',
    async up(db) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS market_listings (
          id           TEXT PRIMARY KEY NOT NULL,
          seller_id    TEXT NOT NULL,
          seller_name  TEXT NOT NULL DEFAULT '',
          seller_photo TEXT,
          price_cents  INTEGER NOT NULL,
          description  TEXT NOT NULL,
          photos       TEXT NOT NULL DEFAULT '[]',
          created_at   INTEGER NOT NULL,
          sold_at      INTEGER
        );
        CREATE INDEX IF NOT EXISTS idx_market_listings_created ON market_listings (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_market_listings_seller ON market_listings (seller_id);

        CREATE TABLE IF NOT EXISTS market_messages (
          id           TEXT PRIMARY KEY NOT NULL,
          listing_id   TEXT NOT NULL,
          sender_id    TEXT NOT NULL,
          sender_name  TEXT NOT NULL DEFAULT '',
          recipient_id TEXT NOT NULL,
          text         TEXT NOT NULL,
          created_at   INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_market_messages_listing ON market_messages (listing_id);

        CREATE TABLE IF NOT EXISTS market_saved (
          user_id    TEXT NOT NULL,
          listing_id TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          PRIMARY KEY (user_id, listing_id)
        );
      `);
    },
  },
];
