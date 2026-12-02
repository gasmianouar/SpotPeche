import type { IdGenerator } from '@/core/ids/IdGenerator';
import type { BlockRepository } from '@/features/moderation/domain/repositories/BlockRepository';

import {
  LISTING_DESCRIPTION_MAX_LENGTH,
  LISTING_DESCRIPTION_MIN_LENGTH,
  MARKET_MESSAGE_MAX_LENGTH,
  MAX_ACTIVE_LISTINGS,
  MAX_LISTING_PHOTOS,
  parsePriceCents,
  type MarketListing,
  type MarketMessage,
  type Seller,
} from '../entities/MarketListing';
import type { MarketListingRepository, MarketMessageRepository, SavedListingRepository } from '../repositories/MarketRepositories';

/** Une annonce, vue par la personne connectée. */
export interface MarketListingView {
  readonly listing: MarketListing;
  readonly isMine: boolean;
  readonly isSaved: boolean;
}

/** CAS D'USAGE : la liste du Market, sans les annonces des personnes que j'ai bloquées. */
export class GetMarketListings {
  constructor(
    private readonly listings: MarketListingRepository,
    private readonly blocks: BlockRepository,
    private readonly saved: SavedListingRepository,
  ) {}

  async execute(userId: string): Promise<MarketListingView[]> {
    const [all, blockedIds, savedIds] = await Promise.all([
      this.listings.list(),
      userId ? this.blocks.listBlockedIds(userId) : Promise.resolve([]),
      userId ? this.saved.listSavedIds(userId) : Promise.resolve([]),
    ]);
    const blocked = new Set(blockedIds);
    const savedSet = new Set(savedIds);
    return [...all]
      .filter((listing) => !blocked.has(listing.seller.id))
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((listing) => ({ listing, isMine: listing.seller.id === userId, isSaved: savedSet.has(listing.id) }));
  }
}

/** CAS D'USAGE : relire une annonce (signalement, blocage du vendeur). */
export class GetMarketListing {
  constructor(private readonly listings: MarketListingRepository) {}

  execute(listingId: string): Promise<MarketListing | null> {
    return this.listings.getById(listingId);
  }
}

export type ListingField = 'photos' | 'price' | 'description' | 'seller' | 'limit';

/** Erreur métier : l'annonce est incomplète. `field` dit quoi corriger. */
export class ListingValidationError extends Error {
  constructor(
    readonly field: ListingField,
    message: string,
  ) {
    super(message);
    this.name = 'ListingValidationError';
  }
}

export interface PublishListingInput {
  priceText: string;
  description: string;
  photoUris: readonly string[];
}

/**
 * CAS D'USAGE : « mettre du matériel en vente ».
 * - 1 à 3 photos, un prix valable, une description de 10 à 500 caractères ;
 * - au plus 10 annonces en vente en même temps par personne.
 */
export class PublishListing {
  constructor(
    private readonly listings: MarketListingRepository,
    private readonly idGenerator: IdGenerator,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: PublishListingInput, seller: Seller): Promise<MarketListing> {
    if (!seller.id) throw new ListingValidationError('seller', 'Connectez-vous pour vendre du matériel.');
    const photoUris = input.photoUris.filter(Boolean);
    if (photoUris.length === 0) throw new ListingValidationError('photos', 'Ajoutez au moins une photo.');
    if (photoUris.length > MAX_LISTING_PHOTOS) {
      throw new ListingValidationError('photos', `${MAX_LISTING_PHOTOS} photos au maximum.`);
    }
    const priceCents = parsePriceCents(input.priceText);
    if (priceCents === null) throw new ListingValidationError('price', 'Indiquez un prix valable.');
    const description = input.description.trim();
    if (description.length < LISTING_DESCRIPTION_MIN_LENGTH || description.length > LISTING_DESCRIPTION_MAX_LENGTH) {
      throw new ListingValidationError('description', 'Décrivez le matériel en quelques mots.');
    }
    if ((await this.listings.countActiveBySeller(seller.id)) >= MAX_ACTIVE_LISTINGS) {
      throw new ListingValidationError('limit', `${MAX_ACTIVE_LISTINGS} annonces en vente au maximum.`);
    }

    const listing: MarketListing = {
      id: this.idGenerator.next(),
      seller,
      priceCents,
      description,
      photoUris,
      createdAt: this.now().getTime(),
      soldAt: null,
    };
    await this.listings.add(listing);
    return listing;
  }
}

export type ContactError = 'empty' | 'tooLong' | 'notFound' | 'sold' | 'own' | 'sender';

export class ContactSellerError extends Error {
  constructor(readonly reason: ContactError) {
    super(reason);
    this.name = 'ContactSellerError';
  }
}

/** CAS D'USAGE : « contacter le vendeur » par un message privé (le numéro de téléphone n'est jamais partagé). */
export class ContactSeller {
  constructor(
    private readonly listings: MarketListingRepository,
    private readonly messages: MarketMessageRepository,
    private readonly idGenerator: IdGenerator,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(listingId: string, text: string, sender: { id: string; name: string }): Promise<MarketMessage> {
    if (!sender.id) throw new ContactSellerError('sender');
    const body = text.trim();
    if (!body) throw new ContactSellerError('empty');
    if (body.length > MARKET_MESSAGE_MAX_LENGTH) throw new ContactSellerError('tooLong');
    const listing = await this.listings.getById(listingId);
    if (!listing) throw new ContactSellerError('notFound');
    if (listing.seller.id === sender.id) throw new ContactSellerError('own');
    if (listing.soldAt !== null) throw new ContactSellerError('sold');

    const message: MarketMessage = {
      id: this.idGenerator.next(),
      listingId,
      senderId: sender.id,
      senderName: sender.name,
      recipientId: listing.seller.id,
      text: body,
      createdAt: this.now().getTime(),
    };
    await this.messages.add(message);
    return message;
  }
}

/** CAS D'USAGE : le vendeur indique que son matériel est vendu (l'annonce reste visible avec « VENDU »). */
export class MarkListingSold {
  constructor(
    private readonly listings: MarketListingRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(listingId: string, userId: string): Promise<void> {
    const listing = await this.listings.getById(listingId);
    if (!listing || listing.seller.id !== userId) throw new Error('Seul le vendeur peut marquer son annonce comme vendue.');
    if (listing.soldAt !== null) return;
    await this.listings.markSold(listingId, this.now().getTime());
  }
}

/** CAS D'USAGE : garder une annonce de côté, ou la retirer. */
export class ToggleSavedListing {
  constructor(private readonly saved: SavedListingRepository) {}

  async execute(userId: string, listingId: string, saved: boolean): Promise<void> {
    if (!userId) return;
    await this.saved.setSaved(userId, listingId, saved);
  }
}
