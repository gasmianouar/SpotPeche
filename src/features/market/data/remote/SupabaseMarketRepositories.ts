import type { SupabaseClient } from '@supabase/supabase-js';

import { SupabasePhotoStorage } from '@/core/supabase/SupabasePhotoStorage';
import { fromIso, throwIfError, toIso } from '@/core/supabase/supabaseClient';

import { MAX_LISTING_PHOTOS, type MarketListing, type MarketMessage } from '../../domain/entities/MarketListing';
import type { MarketListingRepository, MarketMessageRepository } from '../../domain/repositories/MarketRepositories';

interface ListingRecord {
  id: string;
  seller_id: string | null;
  seller_name: string;
  seller_photo: string | null;
  price_cents: number;
  description: string;
  photos: string[] | null;
  created_at: string;
  sold_at: string | null;
}

const COLUMNS = 'id, seller_id, seller_name, seller_photo, price_cents, description, photos, created_at, sold_at';

/**
 * Annonces sur le serveur (table `market_listings`). Les règles du serveur masquent les annonces
 * des personnes bloquées, remplissent le vendeur depuis le compte connecté et n'acceptent que ses propres photos.
 */
export class SupabaseMarketListingRepository implements MarketListingRepository {
  private readonly photos: SupabasePhotoStorage;

  constructor(private readonly supabase: SupabaseClient) {
    this.photos = new SupabasePhotoStorage(supabase);
  }

  async list(): Promise<MarketListing[]> {
    const records = throwIfError(
      await this.supabase.from('market_listings').select(COLUMNS).order('created_at', { ascending: false }).limit(200),
    ) as ListingRecord[];
    return this.toListings(records ?? []);
  }

  async getById(id: string): Promise<MarketListing | null> {
    const records = throwIfError(await this.supabase.from('market_listings').select(COLUMNS).eq('id', id).limit(1)) as ListingRecord[];
    const [listing] = await this.toListings(records ?? []);
    return listing ?? null;
  }

  async countActiveBySeller(sellerId: string): Promise<number> {
    const { count, error } = await this.supabase
      .from('market_listings')
      .select('id', { count: 'exact', head: true })
      .eq('seller_id', sellerId)
      .is('sold_at', null);
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  async add(listing: MarketListing): Promise<void> {
    const photos = await this.photos.toStoragePaths(listing.photoUris);
    throwIfError(
      await this.supabase.from('market_listings').insert({
        id: listing.id,
        price_cents: listing.priceCents,
        description: listing.description,
        photos,
        created_at: toIso(listing.createdAt),
      }),
    );
  }

  async markSold(listingId: string, soldAt: number): Promise<void> {
    throwIfError(await this.supabase.from('market_listings').update({ sold_at: toIso(soldAt) }).eq('id', listingId));
  }

  private async toListings(records: ListingRecord[]): Promise<MarketListing[]> {
    const urls = await this.photos.toDisplayUrls(records.flatMap((r) => r.photos ?? []));
    return records.map((r) => ({
      id: r.id,
      seller: { id: r.seller_id ?? '', name: r.seller_name, photoUrl: r.seller_photo },
      priceCents: r.price_cents,
      description: r.description,
      photoUris: (r.photos ?? [])
        .slice(0, MAX_LISTING_PHOTOS)
        .map((path) => urls.get(path))
        .filter((url): url is string => Boolean(url)),
      createdAt: fromIso(r.created_at),
      soldAt: r.sold_at ? fromIso(r.sold_at) : null,
    }));
  }
}

/** Messages aux vendeurs (table `market_messages`) : seuls l'expéditeur et le vendeur peuvent les lire. */
export class SupabaseMarketMessageRepository implements MarketMessageRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async add(message: MarketMessage): Promise<void> {
    // L'expéditeur et le destinataire sont remplis par le serveur (impossible d'écrire au nom d'un autre).
    throwIfError(
      await this.supabase.from('market_messages').insert({ id: message.id, listing_id: message.listingId, text: message.text }),
    );
  }
}
